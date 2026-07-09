// ============================================================================
// PATTERN 13 — TOP 'K' ELEMENTS (visualizer module)
// Mirrors patterns/13-top-k-elements.js -> findKLargest
// ============================================================================
Patterns.register({
  id: 'top-k-elements',
  number: '13',
  title: "Top 'K' Elements",
  recognize: '"top / smallest / largest / most frequent K", "K closest" — keep a heap of size K instead of sorting everything',
  problem: 'Find the K Largest Numbers — keep a MIN-heap of size K while scanning: push every number, and whenever the heap grows past K, pop its root (the smallest of the candidates). Whatever survives is the top K.',
  complexity: 'Time O(N log K) · Space O(K)',
  code: [
    'function findKLargest(nums, k) {',
    '  const heap = MinHeap();',
    '  for (const n of nums) {',
    '    heap.push(n);',
    '    if (heap.size() > k) heap.pop();',
    '  }',
    '  return heap.data.slice().sort((a, b) => a - b);',
    '}',
  ],

  build() {
    const nums = [3, 1, 5, 12, 2, 11];
    const k = 3;
    const steps = [];

    // -- tiny min-heap (values only), matching lib/structures.js behavior
    const heap = [];
    const push = (v) => {
      heap.push(v);
      let i = heap.length - 1;
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (heap[p] <= heap[i]) break;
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
          if (l < heap.length && heap[l] < heap[s]) s = l;
          if (r < heap.length && heap[r] < heap[s]) s = r;
          if (s === i) break;
          [heap[i], heap[s]] = [heap[s], heap[i]];
          i = s;
        }
      }
      return top;
    };

    // heap array -> tree for Render.tree (node id = value; values are unique)
    const heapTree = (idx = 0) => {
      if (idx >= heap.length) return null;
      return {
        id: 'v' + heap[idx],
        value: heap[idx],
        left: heapTree(2 * idx + 1),
        right: heapTree(2 * idx + 2),
      };
    };

    const view = (activeIdx, highlights, note) => ({
      type: 'dual',
      left: {
        title: 'input',
        view: {
          type: 'track',
          slots: nums.map((v, i) => ({
            key: i, label: v,
            cls: i === activeIdx ? 'active' : (i < activeIdx || activeIdx === -1 ? 'dim' : ''),
          })),
          pointers: activeIdx >= 0 ? [{ key: 'n', label: 'n', slot: activeIdx }] : [],
        },
      },
      right: {
        title: `min-heap (size ≤ ${k})`,
        view: heap.length
          ? { type: 'tree', tree: heapTree(), highlights: highlights || {} }
          : { type: 'track', slots: [{ key: 'empty', label: '∅', cls: 'dim' }] },
      },
      caption: `nums = [${nums.join(', ')}], k = ${k}`,
      note,
    });

    steps.push({
      line: 1,
      label: 'Setup',
      narration: `We want the ${k} largest numbers. Trick: keep a MIN-heap of size ${k}. Its root is always the weakest of our current best ${k} — the number "on the bubble" — so it's the one to evict when something bigger arrives.`,
      view: view(-2, {}, 'heap = ∅'),
    });

    nums.forEach((n, i) => {
      push(n);
      steps.push({
        line: 3,
        label: `n = ${n} — push`,
        narration: `Push ${n} into the min-heap. The smallest value sifts to the root. Heap now holds [${heap.join(', ')}] (size ${heap.length}).`,
        view: view(i, { ['v' + n]: 'active' }, `push(${n}) → size ${heap.length}`),
      });

      if (heap.length > k) {
        const evictee = heap[0];
        steps.push({
          line: 4,
          label: `size ${heap.length} > k — pop root`,
          narration: `Heap size ${heap.length} exceeds k=${k}. The root ${evictee} is the smallest of these ${heap.length} candidates — it can never be in the top ${k}, so evict it.`,
          view: view(i, { ['v' + evictee]: 'path' }, `pop() will remove root ${evictee}`),
        });
        pop();
        steps.push({
          line: 4,
          label: `evicted ${evictee}`,
          narration: `${evictee} is gone. The surviving ${k} — [${heap.join(', ')}] — are the ${k} largest seen so far.`,
          view: view(i, {}, `heap = [${heap.join(', ')}]`),
        });
      }
    });

    const result = heap.slice().sort((a, b) => a - b);
    steps.push({
      line: 6,
      label: 'Done',
      narration: `All ${nums.length} numbers processed with only ${k} heap slots. The heap holds the ${k} largest: sorted, that's [${result.join(', ')}]. Cost: N pushes/pops on a heap of size K → O(N log K), beating a full O(N log N) sort.`,
      view: view(-1, Object.fromEntries(heap.map((v) => ['v' + v, 'match'])), `return [${result.join(', ')}]`),
    });

    return steps;
  },
});
