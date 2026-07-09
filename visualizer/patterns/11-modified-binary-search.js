// ============================================================================
// PATTERN 11 — MODIFIED BINARY SEARCH (visualizer module)
// Mirrors patterns/11-modified-binary-search.js -> orderAgnosticSearch
// ============================================================================
Patterns.register({
  id: 'modified-binary-search',
  number: '11',
  title: 'Modified Binary Search',
  recognize: 'sorted array/matrix/list + "find element/index/ceiling/next", rotated sorted array, "O(log n)"',
  problem: 'Order-Agnostic Binary Search — search a sorted array whose ascending/descending direction is not known up front, halving the search space each step until the key is found (also covers ceilings, rotated-array search, and bitonic-array max — see source file).',
  complexity: 'Time O(log N) · Space O(1)',
  code: [
    "function orderAgnosticSearch(arr, key) {",
    "  let start = 0, end = arr.length - 1;",
    "  const asc = arr[start] < arr[end];",
    "  while (start <= end) {",
    "    const mid = start + Math.floor((end - start) / 2);",
    "    if (arr[mid] === key) return mid;",
    "    if (asc ? key < arr[mid] : key > arr[mid]) end = mid - 1;",
    "    else start = mid + 1;",
    "  }",
    "  return -1;",
    "}",
  ],

  build() {
    const arr = [1, 2, 3, 4, 5, 6, 7];
    const key = 5;
    const steps = [];

    const slotsFor = (start, end, extraCls = {}) => arr.map((v, i) => {
      let cls = '';
      if (i < start || i > end) cls = 'dim';
      if (extraCls[i]) cls = (cls + ' ' + extraCls[i]).trim();
      return { key: i, label: v, cls };
    });

    const pointersFor = (start, mid, end) => {
      const p = [{ key: 'start', label: 'start', slot: start }];
      if (mid !== undefined) p.push({ key: 'mid', label: 'mid', slot: mid });
      p.push({ key: 'end', label: 'end', slot: end });
      return p;
    };

    let start = 0, end = arr.length - 1;
    const asc = arr[start] < arr[end];

    steps.push({
      line: 2,
      label: 'Setup — detect direction',
      narration: `arr[start]=${arr[start]} and arr[end]=${arr[end]}. Since ${arr[start]} < ${arr[end]}, the array is ascending — we'll use ascending-direction comparisons throughout.`,
      view: {
        type: 'track',
        slots: slotsFor(start, end),
        pointers: pointersFor(start, undefined, end),
        caption: `arr = [${arr.join(', ')}], key = ${key}`,
        note: `asc = ${asc}`,
      },
    });

    let found = -1;
    while (start <= end) {
      const mid = start + Math.floor((end - start) / 2);

      if (arr[mid] === key) {
        found = mid;
        steps.push({
          line: 5,
          label: `start=${start}, end=${end} → mid=${mid}`,
          narration: `mid = ${start} + floor((${end} - ${start}) / 2) = ${mid}. arr[${mid}] = ${arr[mid]}, which equals key (${key}) — found it!`,
          view: {
            type: 'track',
            slots: slotsFor(start, end, { [mid]: 'match' }),
            pointers: pointersFor(start, mid, end),
            caption: `arr = [${arr.join(', ')}], key = ${key}`,
            note: `return ${mid}`,
          },
        });
        break;
      }

      const goLeft = asc ? key < arr[mid] : key > arr[mid];
      const cond = asc ? `key(${key}) < arr[mid](${arr[mid]})` : `key(${key}) > arr[mid](${arr[mid]})`;
      const dir = asc ? 'Ascending' : 'Descending';
      const narrowNarr = goLeft
        ? `${dir} order: is ${cond}? Yes — the answer must be to the left. Discard indices ${mid}..${end} and move end to ${mid - 1}.`
        : `${dir} order: is ${cond}? No — the answer must be to the right. Discard indices ${start}..${mid} and move start to ${mid + 1}.`;

      steps.push({
        line: 6,
        label: `start=${start}, end=${end} → mid=${mid}`,
        narration: `mid = ${start} + floor((${end} - ${start}) / 2) = ${mid}. arr[${mid}] = ${arr[mid]}, not equal to key (${key}). ${narrowNarr}`,
        view: {
          type: 'track',
          slots: slotsFor(start, end, { [mid]: 'active' }),
          pointers: pointersFor(start, mid, end),
          caption: `arr = [${arr.join(', ')}], key = ${key}`,
          note: `arr[mid]=${arr[mid]}, key=${key}`,
        },
      });

      if (goLeft) end = mid - 1;
      else start = mid + 1;
    }

    steps.push({
      line: 9,
      label: 'Done',
      narration: found !== -1
        ? `Search complete: key ${key} found at index ${found} (value ${arr[found]}).`
        : `Search complete: key ${key} was not found in the array — return -1.`,
      view: {
        type: 'track',
        slots: arr.map((v, i) => ({ key: i, label: v, cls: i === found ? 'match' : (found !== -1 ? 'dim' : '') })),
        pointers: [],
        caption: `arr = [${arr.join(', ')}], key = ${key}`,
        note: found !== -1 ? `return ${found}` : 'return -1',
      },
    });

    return steps;
  },
});
