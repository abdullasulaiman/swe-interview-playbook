// ============================================================================
// PATTERN 15 — 0/1 KNAPSACK (DP) (visualizer module)
// Mirrors patterns/15-knapsack-dp.js -> solveKnapsack (1-D optimized table)
// ============================================================================
Patterns.register({
  id: 'knapsack-dp',
  number: '15',
  title: '0/1 Knapsack (DP)',
  recognize: 'choose a subset under a capacity/target — max profit, "can we make sum S", equal partition. Each item used at most once',
  problem: 'Classic knapsack: items with profits [1, 6, 10, 16] and weights [1, 2, 3, 5], capacity 7. dp[c] = best profit achievable with capacity c. For each item, sweep capacity DOWNWARD so the item is counted at most once (0/1, not unbounded).',
  complexity: 'Time O(N·C) · Space O(C)',
  code: [
    'function solveKnapsack(profits, weights, capacity) {',
    '  const dp = new Array(capacity + 1).fill(0);',
    '  for (let i = 0; i < profits.length; i++) {',
    '    // iterate capacity downward so each item is used at most once',
    '    for (let c = capacity; c >= weights[i]; c--) {',
    '      dp[c] = Math.max(dp[c], profits[i] + dp[c - weights[i]]);',
    '    }',
    '  }',
    '  return dp[capacity];',
    '}',
  ],

  build() {
    const profits = [1, 6, 10, 16];
    const weights = [1, 2, 3, 5];
    const capacity = 7;
    const steps = [];

    const dp = new Array(capacity + 1).fill(0);

    const view = (cur, cls, srcIdx, itemIdx, note) => ({
      type: 'bits',
      rows: [
        {
          key: 'cap',
          label: 'capacity c',
          bits: dp.map((_, c) => ({
            key: 'c' + c,
            val: c,
            cls: c === cur ? 'active' : '',
          })),
        },
        {
          key: 'dp',
          label: 'dp[c]',
          bits: dp.map((v, c) => ({
            key: 'd' + c,
            val: v,
            cls: c === cur ? (cls || 'active') : (c === srcIdx ? 'active' : ''),
          })),
        },
      ],
      caption: itemIdx != null
        ? `item ${itemIdx + 1} of ${profits.length}: profit ${profits[itemIdx]}, weight ${weights[itemIdx]}`
        : `profits = [${profits.join(', ')}], weights = [${weights.join(', ')}], capacity = ${capacity}`,
      note,
    });

    steps.push({
      line: 1,
      label: 'Setup',
      narration: `dp[c] answers: "best profit if my knapsack held only c units?" Start all zeros — with no items considered, every capacity earns 0. We'll fold in one item at a time.`,
      view: view(null, null, null, null, 'dp initialized to 0'),
    });

    for (let i = 0; i < profits.length; i++) {
      steps.push({
        line: 2,
        label: `item ${i + 1}: profit ${profits[i]}, weight ${weights[i]}`,
        narration: `Consider item ${i + 1} (profit ${profits[i]}, weight ${weights[i]}). Sweep c from ${capacity} DOWN to ${weights[i]}: going downward means dp[c − ${weights[i]}] still reflects the PREVIOUS row (item not yet used), enforcing the 0/1 rule.`,
        view: view(null, null, null, i, `sweep c = ${capacity} → ${weights[i]}`),
      });

      for (let c = capacity; c >= weights[i]; c--) {
        const skip = dp[c];
        const take = profits[i] + dp[c - weights[i]];
        const better = take > skip;
        const old = dp[c];
        if (better) dp[c] = take;
        steps.push({
          line: 5,
          label: `c = ${c}`,
          narration: better
            ? `c=${c}: skip keeps ${skip}; taking item ${i + 1} gives ${profits[i]} + dp[${c - weights[i]}] = ${profits[i]} + ${take - profits[i]} = ${take}. Taking wins — dp[${c}]: ${old} → ${take}.`
            : `c=${c}: skip keeps ${skip}; taking item ${i + 1} gives ${profits[i]} + dp[${c - weights[i]}] = ${take}. Skip wins — dp[${c}] stays ${skip}.`,
          view: view(c, better ? 'match' : 'active', c - weights[i], i,
            `max(${skip}, ${profits[i]} + dp[${c - weights[i]}]) = ${dp[c]}`),
        });
      }
    }

    steps.push({
      line: 8,
      label: 'Done',
      narration: `All items folded in. dp[${capacity}] = ${dp[capacity]} — the best profit for capacity ${capacity} (items 2 and 4: weights 2+5=7, profits 6+16=22). One row of ${capacity + 1} cells did the work of an N×C table.`,
      view: {
        type: 'bits',
        rows: [
          { key: 'cap', label: 'capacity c', bits: dp.map((_, c) => ({ key: 'c' + c, val: c, cls: '' })) },
        ],
        result: {
          label: 'dp[c]',
          bits: dp.map((v, c) => ({ key: 'd' + c, val: v, cls: c === capacity ? 'match' : '' })),
        },
        caption: `return dp[${capacity}] = ${dp[capacity]}`,
      },
    });

    return steps;
  },
});
