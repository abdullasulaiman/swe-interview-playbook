// ============================================================================
// PATTERN 10 — SUBSETS (visualizer module)
// Mirrors patterns/10-subsets.js -> subsets
// ============================================================================
Patterns.register({
  id: 'subsets',
  number: '10',
  title: 'Subsets',
  recognize: '"all subsets / permutations / combinations", generate parentheses, all abbreviations',
  problem: 'All Subsets — generate every subset of a set with distinct elements by BFS-style extension: for each new number, extend every subset already in the result with it. (The same fan-out-and-extend idea also drives permutations, letter-case permutations, and generating balanced parentheses — see the source file.)',
  complexity: 'Time O(N·2^N) · Space O(N·2^N)',
  code: [
    "function subsets(nums) {",
    "  const result = [[]];",
    "  for (const num of nums) {",
    "    const n = result.length;",
    "    for (let i = 0; i < n; i++) result.push([...result[i], num]);",
    "  }",
    "  return result;",
    "}",
  ],

  build() {
    const nums = [1, 5, 3];
    const steps = [];

    const label = (arr) => '[' + arr.join(',') + ']';

    // Each entry: { key, label, cls }. Keys are permanent, assigned at creation.
    const subsetMeta = [];
    let nextKey = 0;

    const slotsSnapshot = (highlightKeys) => subsetMeta.map((m) => ({
      key: m.key,
      label: m.label,
      cls: highlightKeys.has(m.key) ? 'match' : 'done',
    }));

    // ---- run the real algorithm, recording a step every time a subset is pushed ----
    const result = [[]];
    subsetMeta.push({ key: 's' + nextKey, label: label(result[0]) });
    nextKey++;

    steps.push({
      line: 1,
      label: 'Setup',
      narration: `Start result with just the empty subset: result = [[]]. We'll process each number in nums = [${nums.join(', ')}] and extend every subset currently in result with it.`,
      view: {
        type: 'track',
        slots: slotsSnapshot(new Set(['s0'])),
        pointers: [],
        caption: `nums = [${nums.join(', ')}]`,
        note: 'result = [[]]  ·  1 subset',
      },
    });

    for (const num of nums) {
      const n = result.length;

      steps.push({
        line: 4,
        label: `num=${num} → extend existing subsets`,
        narration: `Take num=${num}. There are currently n=${n} subsets in result (indices 0..${n - 1}); each will be extended with ${num} and pushed as a new subset.`,
        view: {
          type: 'track',
          slots: slotsSnapshot(new Set()),
          pointers: [],
          caption: `nums = [${nums.join(', ')}]`,
          note: `n = ${n}  ·  result has ${result.length} subsets so far`,
        },
      });

      for (let i = 0; i < n; i++) {
        const from = result[i];
        const extended = [...from, num];
        result.push(extended);
        const key = 's' + nextKey;
        nextKey++;
        subsetMeta.push({ key, label: label(extended) });

        steps.push({
          line: 4,
          label: `num=${num} → extend existing subsets`,
          narration: `Extend ${label(from)} with ${num} → ${label(extended)}. result now has ${result.length} subsets.`,
          view: {
            type: 'track',
            slots: slotsSnapshot(new Set([key])),
            pointers: [],
            caption: `nums = [${nums.join(', ')}]`,
            note: `pushed ${label(extended)}  ·  result has ${result.length} subsets`,
          },
        });
      }
    }

    steps.push({
      line: 6,
      label: 'Done',
      narration: `Every number has been processed. result now holds all ${result.length} subsets of [${nums.join(', ')}]: ${result.map(label).join(', ')}.`,
      view: {
        type: 'track',
        slots: slotsSnapshot(new Set()),
        pointers: [],
        caption: `nums = [${nums.join(', ')}]`,
        note: `return result  ·  ${result.length} subsets`,
      },
    });

    return steps;
  },
});
