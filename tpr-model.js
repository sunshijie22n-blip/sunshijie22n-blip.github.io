"use strict";

// A single S → T demand. Capacity and flow are in Gbit/s, delay in ms.
const TPR = (() => {
  const nodes = {
    S: [28, 134], A: [128, 56], B: [128, 212],
    C: [250, 31], D: [250, 134], E: [250, 237],
    F: [372, 56], G: [372, 212], T: [472, 134]
  };
  const relays = ["A", "B", "C", "D", "E", "F", "G"];
  const edges = [
    ["SA", 9, 2], ["SB", 10, 2], ["SD", 7, 2],
    ["AC", 6, 2], ["AD", 8, 2], ["BD", 8, 3], ["BE", 10, 2],
    ["CF", 9, 3], ["DF", 9, 2], ["DG", 10, 3], ["DT", 6, 2], ["EG", 8, 2],
    ["FT", 10, 2], ["GT", 10, 2]
  ].map(([id, capacity, delay]) => ({ id, from: id[0], to: id[1], capacity, delay }));

  // All arcs point right, so increasing x is a topological order.
  const order = Object.keys(nodes).sort((a, b) => nodes[a][0] - nodes[b][0]);
  function segment(start, ids, delay) {
    return Object.freeze({
      nodes: Object.freeze([start, ...ids.map(id => id[1])]),
      edges: Object.freeze(ids),
      delay
    });
  }
  function shortest(start, end) {
    const paths = new Map([[start, { edges: [], delay: 0 }]]);
    for (const from of order) {
      const path = paths.get(from);
      if (from === end) return segment(start, path.edges, path.delay);
      if (!path) continue;
      for (const edge of edges) {
        if (edge.from !== from) continue;
        const delay = path.delay + edge.delay;
        if (delay < (paths.get(edge.to)?.delay ?? Infinity)) {
          paths.set(edge.to, { edges: [...path.edges, edge.id], delay });
        }
      }
    }
  }

  // A node traversed en route to T is not necessarily a designated relay.
  const baseline = Object.freeze({ ...shortest("S", "T"), relay: null, legs: Object.freeze([]) });
  const paths = new Map();
  for (const relay of relays) {
    const first = shortest("S", relay);
    const second = shortest(relay, "T");
    paths.set(relay, Object.freeze({
      ...segment("S", [...first.edges, ...second.edges], first.delay + second.delay),
      relay, legs: Object.freeze([first, second])
    }));
  }
  function route(relay) {
    if (!paths.has(relay)) throw new RangeError("Unknown relay");
    return paths.get(relay);
  }

  function checkDemand(demand) {
    if (!Number.isInteger(demand) || demand < 0 || demand > 20) {
      throw new RangeError("Demand must be an integer from 0 to 20");
    }
  }
  function capacityMap(overrides) {
    if (!overrides || typeof overrides !== "object" || Array.isArray(overrides)) {
      throw new TypeError("Expected a map of link capacities");
    }
    const capacities = Object.create(null);
    for (const edge of edges) capacities[edge.id] = edge.capacity;
    for (const [id, value] of Object.entries(overrides)) {
      if (!(id in capacities) || !Number.isInteger(value) || value < 1 || value > 20) {
        throw new RangeError("Expected an existing link and a capacity from 1 to 20");
      }
      capacities[id] = value;
    }
    return capacities;
  }

  function checkSelection(selected, split) {
    if (!Array.isArray(selected) || selected.length < 1 || selected.length > 2 ||
        new Set(selected).size !== selected.length) {
      throw new RangeError("Select one or two distinct relays");
    }
    if (selected.length === 2 && (!Number.isInteger(split) || split < 0 || split > 100)) {
      throw new RangeError("Split must be an integer percentage");
    }
  }
  function evaluate(selected, demand, split = 50, capacities = {}) {
    checkSelection(selected, split);
    return loadPaths(selected.map(route), demand, selected.length === 1 ? 100 : split, capacities);
  }
  function direct(demand, capacities = {}) {
    return loadPaths([baseline], demand, 100, capacities);
  }
  function loadPaths(selected, demand, split, capacities) {
    checkDemand(demand);
    const limits = capacityMap(capacities);
    // Sum in hundredths to avoid rounding errors at the capacity threshold.
    const loads = Object.create(null);
    const routes = selected.map((path, i) => {
      const percent = i === 0 ? split : 100 - split;
      const units = demand * percent;
      for (const id of path.edges) loads[id] = (loads[id] || 0) + units;
      return { ...path, percent, flow: units / 100 };
    });
    const links = edges.map(edge => {
      const units = loads[edge.id] || 0;
      const capacity = limits[edge.id];
      return { ...edge, capacity, load: units / 100, utilization: units / (100 * capacity) };
    });
    return { routes, links, maxUtilization: Math.max(...links.map(link => link.utilization)) };
  }

  // For a fixed pair, links carry either one share or the whole demand.
  // Only the lowest capacity in each group affects the peak. Multiplying by
  // demand / 100 would scale all candidates equally for positive demands.
  function pairScore(first, second, limits) {
    let left = Infinity, right = Infinity, shared = Infinity;
    for (const id of first.edges) {
      if (second.edges.includes(id)) shared = Math.min(shared, limits[id]);
      else left = Math.min(left, limits[id]);
    }
    for (const id of second.edges) {
      if (!first.edges.includes(id)) right = Math.min(right, limits[id]);
    }
    return split => Math.max(split / left, (100 - split) / right, 100 / shared);
  }

  function balance(selected, demand, split = 50, capacities = {}) {
    checkDemand(demand);
    checkSelection(selected, split);
    if (selected.length !== 2) throw new RangeError("Balancing requires two relays");
    const score = pairScore(route(selected[0]), route(selected[1]), capacityMap(capacities));
    if (!demand) return split;
    let best = split, peak = score(split);
    for (let p = 0; p <= 100; p++) {
      const candidate = score(p);
      if (candidate < peak || (candidate === peak && Math.abs(p - split) < Math.abs(best - split))) {
        best = p;
        peak = candidate;
      }
    }
    return best;
  }

  function optimize(demand, capacities = {}) {
    checkDemand(demand);
    const limits = capacityMap(capacities);
    if (demand === 0) return { relays: ["C", "E"], split: 50 };
    let best;
    for (let i = 0; i < relays.length; i++) {
      for (let j = i + 1; j < relays.length; j++) {
        const first = route(relays[i]), second = route(relays[j]);
        const score = pairScore(first, second, limits);
        for (let split = 0; split <= 100; split++) {
          const peak = score(split);
          const single = split === 0 || split === 100;
          const delay = first.delay * split + second.delay * (100 - split);
          // Favor two active paths on equal peaks, then lower weighted delay.
          if (!best || peak < best.peak || (peak === best.peak &&
              (single !== best.single ? !single : delay < best.delay))) {
            best = { pair: [relays[i], relays[j]], split, peak, single, delay };
          }
        }
      }
    }
    return { relays: best.pair, split: best.split };
  }
  return { nodes, relays, edges, route, direct, evaluate, balance, optimize };
})();

if (typeof module !== "undefined" && module.exports) module.exports = TPR;
