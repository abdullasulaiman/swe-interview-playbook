// ============================================================================
// PATTERN 05 — CYCLIC SORT (visualizer module)
// Mirrors patterns/05-cyclic-sort.js -> cyclicSort
// ============================================================================
Patterns.register({
  id: 'cyclic-sort',
  number: '05',
  title: 'Cyclic Sort',
  recognize: 'array of n numbers in range [1..n]; find missing/duplicate/corrupt; "O(n), no extra space"',
  problem: 'Cyclic Sort — given an array holding the numbers 1..n (one array slot per number), sort it in place by repeatedly swapping each number to its "home" index (value v belongs at index v-1). The same swap-to-home-index technique — just tweaking the equality check — also finds missing numbers, duplicates, and corrupt pairs without extra space (see patterns/05-cyclic-sort.js in the algorithms source).',
  complexity: 'Time O(n) · Space O(1)',
  code: [
    "function cyclicSort(nums) {",
    "  let i = 0;",
    "  while (i < nums.length) {",
    "    const j = nums[i] - 1;",
    "    if (nums[i] !== nums[j]) [nums[i], nums[j]] = [nums[j], nums[i]];",
    "    else i++;",
    "  }",
    "  return nums;",
    "}",
  ],

  build() {
    const nums = [3, 1, 5, 4, 2];
    const steps = [];

    // Render the CURRENT array order. Keys are by VALUE identity (not index)
    // so that when two values swap positions, the shared rendering engine
    // slides the same chip to its new slot instead of flickering.
    const renderSlots = (arr, { active = [], swap = [], doneUpTo = 0 } = {}) =>
      arr.map((v, idx) => {
        let cls = '';
        if (idx < doneUpTo) cls = 'done';
        if (active.includes(idx)) cls = 'active';
        if (swap.includes(idx)) cls = 'swap';
        return { key: 'v' + v, label: String(v), cls };
      });

    const pointerFor = (i) => [{ key: 'i', label: 'i', slot: i }];

    steps.push({
      line: 1,
      label: 'Setup',
      narration: `We have n=${nums.length} numbers holding the values 1..${nums.length} in some order. Cyclic sort walks i from 0 to n, and at each step tries to place the value sitting at index i into its "home" index (value-1).`,
      view: {
        type: 'track',
        slots: renderSlots(nums),
        pointers: pointerFor(0),
        caption: `nums = [${nums.join(', ')}]`,
        note: 'i = 0',
      },
    });

    // ---- run the real algorithm, pushing a step at every comparison/swap ----
    let i = 0;
    while (i < nums.length) {
      const j = nums[i] - 1;

      steps.push({
        line: 3,
        label: `i=${i}: compare nums[${i}] and nums[${j}]`,
        narration: `nums[${i}] = ${nums[i]} belongs at index ${j} (value ${nums[i]} − 1). Compare nums[${i}] = ${nums[i]} with nums[${j}] = ${nums[j]}.`,
        view: {
          type: 'track',
          slots: renderSlots(nums, { active: i === j ? [i] : [i, j], doneUpTo: i }),
          pointers: pointerFor(i),
          caption: `nums = [${nums.join(', ')}]`,
          note: `j = nums[${i}] - 1 = ${j}`,
        },
      });

      if (nums[i] !== nums[j]) {
        const before = nums.slice();
        [nums[i], nums[j]] = [nums[j], nums[i]];
        steps.push({
          line: 4,
          label: `i=${i}: swap nums[${i}] and nums[${j}]`,
          narration: `nums[${i}] = ${before[i]} ≠ nums[${j}] = ${before[j]}, so swap them. Now nums[${i}] = ${nums[i]} and nums[${j}] = ${nums[j]}. i stays at ${i}.`,
          view: {
            type: 'track',
            slots: renderSlots(nums, { swap: [i, j], doneUpTo: i }),
            pointers: pointerFor(i),
            caption: `nums = [${nums.join(', ')}]`,
            note: `swapped values ${nums[i]} and ${nums[j]}`,
          },
        });
      } else {
        i++;
        steps.push({
          line: 5,
          label: `i=${i - 1}: already home`,
          narration: `nums[${i - 1}] = ${nums[i - 1]} already equals ${i - 1 + 1} (its home value), so index ${i - 1} is fixed. Advance i to ${i}.`,
          view: {
            type: 'track',
            slots: renderSlots(nums, { doneUpTo: i }),
            pointers: pointerFor(i),
            caption: `nums = [${nums.join(', ')}]`,
            note: `i = ${i}`,
          },
        });
      }
    }

    steps.push({
      line: 7,
      label: 'Done',
      narration: `i has reached ${i} = nums.length, so every value sits at its home index. nums is now sorted in place: [${nums.join(', ')}].`,
      view: {
        type: 'track',
        slots: renderSlots(nums, { doneUpTo: nums.length }),
        pointers: [],
        caption: `nums = [${nums.join(', ')}]`,
        note: `return [${nums.join(', ')}]`,
      },
    });

    return steps;
  },
});
