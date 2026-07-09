// ============================================================================
// PATTERN 14 — K-WAY MERGE (visualizer module)
// Mirrors patterns/14-k-way-merge.js -> mergeKSortedArrays
// ============================================================================
Patterns.register({
  id: 'k-way-merge',
  number: '14',
  title: 'K-way Merge',
  recognize: '"merge K sorted lists/arrays", "Kth smallest across M lists", "smallest range covering K lists" — a min-heap over the K current heads',
  problem: 'Merge K Sorted Arrays — put the FIRST element of every array into a min-heap. Repeatedly pop the smallest (it is the globally next value), append it to the result, and push the popped element’s successor from the SAME array.',
  complexity: 'Time O(N log K) · Space O(K)',
  code: [
    'function mergeKSortedArrays(arrays) {',
    '  // heap entries: [value, listIndex, elemIndex]',
    '  const heap = MinHeap((a, b) => a[0] - b[0]);',
    '  arrays.forEach((arr, i) => { if (arr.length) heap.push([arr[0], i, 0]); });',
    '  const result = [];',
    '  while (!heap.isEmpty()) {',
    '    const [val, list, idx] = heap.pop();',
    '    result.push(val);',
    '    if (idx + 1 < arrays[list].length) heap.push([arrays[list][idx + 1], list, idx + 1]);',
    '  }',
    '  return result;',
    '}',
  ],

  build() {
    const arrays = [[2, 6, 8], [3, 6, 7], [1, 3, 4]];
    const steps = [];

    // -- min-heap of [value, list, idx] ordered by value
    const heap = [];
    const less = (a, b) => a[0] < b[0];
    const push = (e) => {
      heap.push(e);
      let i = heap.length - 1;
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (!less(heap[i], heap[p])) break;
        [heap[p], heap[i]] = [heap[i], heap[p]];
        i = p;
      }
    };
    const pop = () => {
      const top = heap[0];
      const last = heap.pop();
      if (heap.length) {
        heap[0] = last;
        let i = 0;
        for (;;) {
          const l = 2 * i + 1, r = 2 * i + 2;
          let s = i;
          if (l < heap.length && less(heap[l], heap[s])) s = l;
          if (r < heap.length && less(heap[r], heap[s])) s = r;
          if (s === i) break;
          [heap[i], heap[s]] = [heap[s], heap[i]];
          i = s;
        }
      }
      return top;
    };

    // heap array -> tree; node id is stable per (list, idx) entry
    const heapTree = (idx = 0) => {
      if (idx >= heap.length) return null;
      const [v, l, e] = heap[idx];
      return {
        id: `l${l}e${e}`,
        value: `${v}·L${l + 1}`,
        left: heapTree(2 * idx + 1),
        right: heapTree(2 * idx + 2),
      };
    };

    // consumed[i] = how many elements of arrays[i] are already in result
    const consumed = [0, 0, 0];
    const result = [];

    // one combined slot row: L1 | L2 | L3 with separators
    const slots = (activeKey) => {
      const out = [];
      arrays.forEach((arr, li) => {
        if (li > 0) out.push({ key: `sep${li}`, label: '¦', cls: 'dim' });
        arr.forEach((v, ei) => {
          const key = `l${li}e${ei}`;
          let cls = '';
          if (ei < consumed[li]) cls = 'done';
          const inHeap = heap.some(([, hl, he]) => hl === li && he === ei);
          if (inHeap) cls = 'in-window';
          if (key === activeKey) cls = 'active';
          out.push({ key, label: v, cls });
        });
      });
      return out;
    };

    const view = (activeKey, highlights, note) => ({
      type: 'dual',
      left: {
        title: 'the K sorted arrays (heads highlighted)',
        view: { type: 'track', slots: slots(activeKey), pointers: [] },
      },
      right: {
        title: 'min-heap of heads [value·list]',
        view: heap.length
          ? { type: 'tree', tree: heapTree(), highlights: highlights || {} }
          : { type: 'track', slots: [{ key: 'empty', label: '∅', cls: 'dim' }] },
      },
      caption: `result = [${result.join(', ')}]`,
      note,
    });

    steps.push({
      line: 2,
      label: 'Setup',
      narration: 'Three sorted arrays: [2,6,8], [3,6,7], [1,3,4]. The next value of the merged output must be one of the K current heads — so we only ever compare K candidates in a min-heap, never all N values.',
      view: view(null, {}, 'heap = ∅'),
    });

    arrays.forEach((arr, i) => push([arr[0], i, 0]));
    steps.push({
      line: 3,
      label: 'Seed the heap',
      narration: `Push each array's first element: 2 (L1), 3 (L2), 1 (L3). The heap orders them by value, so its root is the global minimum: 1 from L3.`,
      view: view(null, { l2e0: 'active' }, 'heap seeded with 3 heads'),
    });

    while (heap.length) {
      const [val, list, idx] = pop();
      consumed[list] = idx + 1;
      result.push(val);

      const hasNext = idx + 1 < arrays[list].length;
      const nextVal = hasNext ? arrays[list][idx + 1] : null;
      steps.push({
        line: 7,
        label: `pop ${val} (L${list + 1})`,
        narration: `Pop the root: ${val} from L${list + 1} — the smallest of all remaining heads, so it's safely the next merged value. result = [${result.join(', ')}].` +
          (hasNext
            ? ` L${list + 1}'s next element ${nextVal} becomes a head.`
            : ` L${list + 1} is exhausted — nothing to replace it with.`),
        view: view(`l${list}e${idx}`, {}, `result.push(${val})`),
      });

      if (hasNext) {
        push([nextVal, list, idx + 1]);
        steps.push({
          line: 8,
          label: `push ${nextVal} (L${list + 1})`,
          narration: `Push ${nextVal}, the successor from the same array L${list + 1}. The heap re-orders; its root is again the global minimum of the current heads.`,
          view: view(null, { [`l${list}e${idx + 1}`]: 'active' }, `heap size ${heap.length}`),
        });
      }
    }

    steps.push({
      line: 10,
      label: 'Done',
      narration: `The heap is empty — every element flowed through it exactly once. Merged result: [${result.join(', ')}]. Cost: N elements × log K heap operations = O(N log K); the heap never held more than K = 3 entries.`,
      view: {
        type: 'track',
        slots: result.map((v, i) => ({ key: 'r' + i, label: v, cls: 'match' })),
        pointers: [],
        caption: `return [${result.join(', ')}]`,
      },
    });

    return steps;
  },
});
