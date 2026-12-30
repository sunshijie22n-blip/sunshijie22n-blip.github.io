// Run with: node tpr-model.test.cjs
const assert = require("node:assert/strict");
const { edges, relays, evaluate, balance, optimize } = require("./tpr-model.js");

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
  assert.throws(() => evaluate(["D"], 5, 100, invalid), RangeError);
  assert.throws(() => balance(["A", "B"], 5, 40, invalid), RangeError);
  assert.throws(() => optimize(5, invalid), RangeError);
}

// Check both optimizers against exhaustive link-by-link evaluation.
for (const demand of [0, 1, 10, 14, 15, 20]) {
  for (const capacities of [{}, limits, { AC: 20, DT: 12, SD: 3 }]) {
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
console.log("TPR capacity, shared-load, balancing and optimization checks passed.");
