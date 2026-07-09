// ============================================================================
// PATTERN 02 — TWO POINTERS (visualizer module)
// Mirrors patterns/02-two-pointers.js -> pairWithTargetSum
// ============================================================================
Patterns.register({
  id: 'two-pointers',
  number: '02',
  title: 'Two Pointers',
  recognize: 'sorted input; find pair/triplet/quad with a target; remove/dedupe in place; compare from both ends',
  problem: 'Pair with Target Sum — given a SORTED array, find the indices of the two numbers that add up to a target value (return [-1,-1] if none exist); the same start/end-converging technique also handles triplet sums, in-place dedup, and Dutch-flag-style sorting (see the source file).',
  complexity: 'Time O(N) · Space O(1)',
  code: [
    "function pairWithTargetSum(arr, target) {",
    "  let start = 0, end = arr.length - 1;",
    "  while (start < end) {",
    "    const sum = arr[start] + arr[end];",
    "    if (sum === target) return [start, end];",
    "    if (sum < target) start++;",
    "    else end--;",
    "  }",
    "  return [-1, -1];",
    "}",
  ],

  build() {
    const arr = [1, 2, 3, 4, 6];
    const target = 6;
    const steps = [];

    const slotsFor = (extraCls = {}) => arr.map((v, i) => ({
      key: i,
      label: v,
      cls: extraCls[i] || '',
    }));

    const pointersFor = (start, end) => [
      { key: 'start', label: 'start', slot: start },
      { key: 'end', label: 'end', slot: end },
    ];

    let start = 0, end = arr.length - 1;

    steps.push({
      line: 1,
      label: 'Setup',
      narration: `arr is sorted: [${arr.join(', ')}], target = ${target}. Place start at index 0 and end at the last index (${end}); they'll converge toward each other.`,
      view: {
        type: 'track',
        slots: slotsFor(),
        pointers: pointersFor(start, end),
        caption: `arr = [${arr.join(', ')}], target = ${target}`,
        note: `start = ${start}, end = ${end}`,
      },
    });

    let result = null;
    while (start < end) {
      const sum = arr[start] + arr[end];

      steps.push({
        line: 3,
        label: `Compare · start=${start}, end=${end}`,
        narration: `Compare arr[start]=${arr[start]} (index ${start}) with arr[end]=${arr[end]} (index ${end}): sum = ${arr[start]} + ${arr[end]} = ${sum}.`,
        view: {
          type: 'track',
          slots: slotsFor({ [start]: 'active', [end]: 'active' }),
          pointers: pointersFor(start, end),
          caption: `arr = [${arr.join(', ')}], target = ${target}`,
          note: `sum = ${sum}  ·  target = ${target}`,
        },
      });

      if (sum === target) {
        result = [start, end];
        steps.push({
          line: 4,
          label: `Match · start=${start}, end=${end}`,
          narration: `sum ${sum} === target ${target} — found it! The pair is arr[${start}]=${arr[start]} and arr[${end}]=${arr[end]}, at indices [${start}, ${end}].`,
          view: {
            type: 'track',
            slots: slotsFor({ [start]: 'match', [end]: 'match' }),
            pointers: pointersFor(start, end),
            caption: `arr = [${arr.join(', ')}], target = ${target}`,
            note: `return [${start}, ${end}]`,
          },
        });
        break;
      } else if (sum < target) {
        const oldStart = start;
        start++;
        steps.push({
          line: 5,
          label: `Sum too small · start=${oldStart} → ${start}`,
          narration: `sum ${sum} < target ${target}, so arr[start]=${arr[oldStart]} is too small a contribution. Move start right (${oldStart} → ${start}) to try a bigger value.`,
          view: {
            type: 'track',
            slots: slotsFor({ [oldStart]: 'bad', [end]: 'active' }),
            pointers: pointersFor(start, end),
            caption: `arr = [${arr.join(', ')}], target = ${target}`,
            note: `start = ${start}, end = ${end}`,
          },
        });
      } else {
        const oldEnd = end;
        end--;
        steps.push({
          line: 6,
          label: `Sum too large · end=${oldEnd} → ${end}`,
          narration: `sum ${sum} > target ${target}, so arr[end]=${arr[oldEnd]} is too large a contribution. Move end left (${oldEnd} → ${end}) to try a smaller value.`,
          view: {
            type: 'track',
            slots: slotsFor({ [start]: 'active', [oldEnd]: 'bad' }),
            pointers: pointersFor(start, end),
            caption: `arr = [${arr.join(', ')}], target = ${target}`,
            note: `start = ${start}, end = ${end}`,
          },
        });
      }
    }

    if (result) {
      steps.push({
        line: 4,
        label: 'Done',
        narration: `Found a pair summing to ${target}: arr[${result[0]}]=${arr[result[0]]} + arr[${result[1]}]=${arr[result[1]]} = ${target}. Returned indices [${result[0]}, ${result[1]}].`,
        view: {
          type: 'track',
          slots: slotsFor({ [result[0]]: 'match done', [result[1]]: 'match done' }),
          pointers: pointersFor(result[0], result[1]),
          caption: `arr = [${arr.join(', ')}], target = ${target}`,
          note: `return [${result[0]}, ${result[1]}]`,
        },
      });
    } else {
      steps.push({
        line: 8,
        label: 'Done',
        narration: `start and end met without finding a pair summing to ${target}. Returned [-1, -1].`,
        view: {
          type: 'track',
          slots: slotsFor(),
          pointers: pointersFor(start, end),
          caption: `arr = [${arr.join(', ')}], target = ${target}`,
          note: 'return [-1, -1]',
        },
      });
    }

    return steps;
  },
});
