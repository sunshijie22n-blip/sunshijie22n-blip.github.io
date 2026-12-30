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
  function shortest(start, end) {
    const paths = new Map([[start, { edges: [], delay: 0 }]]);
    for (const from of order) {
      const path = paths.get(from);
      if (from === end) return path;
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

  const paths = new Map();
  for (const relay of relays) {
    const first = shortest("S", relay);
    const second = shortest(relay, "T");
    const ids = [...first.edges, ...second.edges];
    paths.set(relay, Object.freeze({
      relay, edges: Object.freeze(ids), nodes: Object.freeze(["S", ...ids.map(id => id[1])]),
      delay: first.delay + second.delay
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
  function evaluate(selected, demand, split = 50) {
    checkDemand(demand);
    if (!Array.isArray(selected) || selected.length < 1 || selected.length > 2 ||
        new Set(selected).size !== selected.length) {
      throw new RangeError("Select one or two distinct relays");
    }
    if (selected.length === 1) split = 100;
    if (!Number.isInteger(split) || split < 0 || split > 100) {
      throw new RangeError("Split must be an integer percentage");
    }
    // Sum in hundredths to avoid rounding errors at the capacity threshold.
    const loads = Object.create(null);
    const routes = selected.map((relay, i) => {
      const path = route(relay);
      const percent = i === 0 ? split : 100 - split;
      const units = demand * percent;
      for (const id of path.edges) loads[id] = (loads[id] || 0) + units;
      return { ...path, percent, flow: units / 100 };
    });
    const links = edges.map(edge => {
      const units = loads[edge.id] || 0;
      return { ...edge, load: units / 100, utilization: units / (100 * edge.capacity) };
    });
    return { routes, links, maxUtilization: Math.max(...links.map(link => link.utilization)) };
  }

  // Every link load scales with demand. Solve once at unit demand, breaking
  // ties by average delay, then by the fixed relay and percentage order.
  let best;
  function optimize(demand) {
    checkDemand(demand);
    if (demand === 0) return { relays: ["C", "E"], split: 50 };
    if (!best) {
      for (let i = 0; i < relays.length; i++) {
        for (let j = i + 1; j < relays.length; j++) {
          const pair = [relays[i], relays[j]];
          for (let split = 1; split < 100; split++) {
            const { routes, maxUtilization } = evaluate(pair, 1, split);
            const delay = routes[0].delay * split + routes[1].delay * (100 - split);
            if (!best || maxUtilization < best.maxUtilization ||
                (maxUtilization === best.maxUtilization && delay < best.delay)) {
              best = { pair, split, maxUtilization, delay };
            }
          }
        }
      }
    }
    return { relays: [...best.pair], split: best.split };
  }
  return { nodes, relays, edges, route, evaluate, optimize };
})();

if (typeof module !== "undefined" && module.exports) module.exports = TPR;
