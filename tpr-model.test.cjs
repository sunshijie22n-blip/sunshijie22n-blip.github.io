// Run with: node tpr-model.test.cjs
const assert = require("node:assert/strict");
const { edges, relays, route, direct, evaluate, balance, optimize } = require("./tpr-model.js");

// Two legs meet at a relay, even with only one share of the demand.
assert.deepEqual(route("C").legs, [
  { nodes: ["S", "A", "C"], edges: ["SA", "AC"], delay: 4 },
  { nodes: ["C", "F", "T"], edges: ["CF", "FT"], delay: 5 }
]);
for (const relay of relays) {
  const path = route(relay);
  assert.equal(path.legs.length, 2);
  const [first, second] = path.legs;
  assert.equal(first.nodes.at(-1), relay);
  assert.equal(second.nodes[0], relay);
  assert.deepEqual([...first.nodes, ...second.nodes.slice(1)], path.nodes);
  assert.deepEqual([...first.edges, ...second.edges], path.edges);
  assert.equal(first.delay + second.delay, path.delay);
  assert.equal(evaluate([relay], 10).routes[0].legs, path.legs);
  for (const leg of path.legs) {
    assert.ok(Object.isFrozen(leg) && Object.isFrozen(leg.nodes) && Object.isFrozen(leg.edges));
    assert.equal(leg.delay, leg.edges.reduce((sum, id) => sum + edges.find(e => e.id === id).delay, 0));
  }
}

const baseline = direct(10);
assert.deepEqual(baseline.routes, [{
  nodes: ["S", "D", "T"], edges: ["SD", "DT"], delay: 4, relay: null, legs: [], percent: 100, flow: 10
}]);
assert.deepEqual(baseline.links.filter(e => e.utilization > 1).map(e => e.id), ["SD", "DT"]);
assert.equal(baseline.maxUtilization, 10 / 6);
assert.equal(direct(10, { DT: 20 }).maxUtilization, 10 / 7);
assert.equal(direct(0).maxUtilization, 0);
assert.throws(() => direct(21), RangeError);

const split = evaluate(["C", "E"], 10, 50);
assert.deepEqual(split.routes.map(r => r.flow), [5, 5]);
assert.deepEqual(split.routes.map(r => r.legs.length), [2, 2]);
assert.equal(split.maxUtilization, 5 / 6);
const overlap = evaluate(["C", "A"], 10, 50);
assert.deepEqual(overlap.routes.map(r => r.flow), [5, 5]);
assert.equal(overlap.links.find(e => e.id === "SA").load, 10);
assert.equal(overlap.maxUtilization, 10 / 9);

const limits = Object.freeze({ SA: 4, EG: 1 });
const shared = evaluate(["C", "A"], 10, 37, limits).links.find(e => e.id === "SA");
assert.equal(shared.load, 10);
assert.equal(shared.utilization, 2.5);
assert.equal(edges.find(e => e.id === "SA").capacity, 9);
assert.equal(evaluate(["C", "A"], 10, 37).maxUtilization, 10 / 9);
assert.equal(balance(["C", "A"], 10, 37, limits), 37);
assert.equal(balance(["C", "E"], 10, 50), 43);
assert.equal(balance(["C", "E"], 10, 50, limits), 80);
assert.deepEqual(optimize(0), { relays: ["C", "E"], split: 50 });
assert.deepEqual(optimize(14), { relays: ["E", "F"], split: 53 });
assert.equal(evaluate(["E", "F"], 14, 53).maxUtilization, 0.94);
assert.notDeepEqual(optimize(14, limits), optimize(14));

for (const invalid of [{ SA: 0 }, { SA: 21 }, { DT: 3.5 }, { XX: 4 }]) {
  assert.throws(() => direct(5, invalid), RangeError);
  assert.throws(() => evaluate(["D"], 5, 100, invalid), RangeError);
  assert.throws(() => balance(["A", "B"], 5, 40, invalid), RangeError);
  assert.throws(() => optimize(5, invalid), RangeError);
}

// Check both optimizers against exhaustive link-by-link evaluation.
for (const demand of [0, 1, 10, 14, 15, 20]) {
  for (const capacities of [{}, limits, { AC: 20, DT: 12, SD: 3 }]) {
    const reference = direct(demand, capacities);
    assert.deepEqual(reference.links, evaluate(["D"], demand, 100, capacities).links);
    for (const result of [reference, evaluate(["C", "E"], demand, 37, capacities)]) {
      for (const cut of [e => e.from === "S", e => e.to === "T"]) {
        const units = result.links.filter(cut).reduce((sum, e) => sum + Math.round(e.load * 100), 0);
        assert.equal(units, 100 * demand);
      }
    }
    let minimum = Infinity, bestMixed = Infinity;
    for (const [i, first] of relays.entries()) {
      for (const second of relays.slice(i + 1)) {
        const pair = [first, second];
        const scores = Array.from({ length: 101 }, (_, split) =>
          evaluate(pair, demand, split, capacities).maxUtilization);
        bestMixed = Math.min(bestMixed, ...scores.slice(1, 100));
        const best = Math.min(...scores);
        minimum = Math.min(minimum, best);
        for (const original of [0, 37, 100]) {
          const chosen = balance(pair, demand, original, capacities);
          assert.equal(scores[chosen], best);
          assert.ok(scores.every((score, p) => score > best ||
            Math.abs(p - original) >= Math.abs(chosen - original)));
        }
      }
    }
    const plan = optimize(demand, capacities);
    assert.equal(evaluate(plan.relays, demand, plan.split, capacities).maxUtilization, minimum);
    if (bestMixed === minimum) assert.ok(plan.split > 0 && plan.split < 100);
  }
}
console.log("Shortest path, TPR legs, capacity, shared-load, balancing and optimization checks passed.");
