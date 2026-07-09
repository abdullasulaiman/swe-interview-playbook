// ============================================================================
// PATTERN 09 — TWO HEAPS (visualizer module)
// Mirrors patterns/09-two-heaps.js -> MedianFinder (insert / findMedian)
// A max-heap ("low") holds the smaller half of the stream, a min-heap
// ("high") holds the larger half; they're kept the same size (+/-1) so the
// median is always available from the tops in O(1).
// ============================================================================

// Compact binary heap — same logic as the repo's lib/structures.js Heap class.
class Heap {
  constructor(compare) { this.data = []; this.compare = compare; }
  size() { return this.data.length; }
  isEmpty() { return this.data.length === 0; }
  peek() { return this.data[0]; }
  push(value) {
    const d = this.data; d.push(value);
    let i = d.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.compare(d[i], d[p]) < 0) { [d[i], d[p]] = [d[p], d[i]]; i = p; } else break;
    }
  }
  pop() {
    const d = this.data; const top = d[0]; const last = d.pop();
    if (d.length > 0) {
      d[0] = last; let i = 0; const n = d.length;
      while (true) {
        let smallest = i; const l = 2 * i + 1, r = 2 * i + 2;
        if (l < n && this.compare(d[l], d[smallest]) < 0) smallest = l;
        if (r < n && this.compare(d[r], d[smallest]) < 0) smallest = r;
        if (smallest === i) break;
        [d[i], d[smallest]] = [d[smallest], d[i]]; i = smallest;
      }
    }
    return top;
  }
}

Patterns.register({
  id: 'two-heaps',
  number: '09',
  title: 'Two Heaps',
  recognize: 'median of a stream / sliding window; "smallest in one part & largest in the other"; schedule by profit',
  problem: 'Find Median from Data Stream — maintain the running median of a stream of numbers using a max-heap for the lower half and a min-heap for the upper half (the pattern also covers sliding-window medians and the "maximize capital" project-scheduling problem — see the reference source file).',
  complexity: 'Insert O(log N) · Median O(1)',
  code: [
    "  insert(num) {",
    "    if (this.low.isEmpty() || num <= this.low.peek()) this.low.push(num);",
    "    else this.high.push(num);",
    "    // rebalance",
    "    if (this.low.size() > this.high.size() + 1) this.high.push(this.low.pop());",
    "    else if (this.high.size() > this.low.size()) this.low.push(this.high.pop());",
    "  }",
    "  findMedian() {",
    "    if (this.low.size() === this.high.size()) {",
    "      return (this.low.peek() + this.high.peek()) / 2;",
    "    }",
    "    return this.low.peek();",
    "  }",
  ],

  build() {
    const stream = [3, 1, 5, 4];
    const steps = [];

    // Real heap objects — the actual algorithm decisions are driven by these,
    // not by the display code below.
    const low = new Heap((a, b) => b - a);  // max-heap: largest of the lower half on top
    const high = new Heap((a, b) => a - b); // min-heap: smallest of the upper half on top

    // DISPLAY ONLY: heap contents are sorted for readability. `low` is shown
    // descending (its first/top chip is the max — what peek() returns),
    // `high` is shown ascending (its first/top chip is the min — what
    // peek() returns). The real algorithm never looks at this sorted order;
    // it only ever calls push/pop/peek on the actual Heap objects above.
    const slotsFor = (heapData, order, justValue) => {
      const sorted = [...heapData].sort((a, b) => (order === 'desc' ? b - a : a - b));
      if (sorted.length === 0) return [];
      return sorted.map((v, i) => {
        let cls = i === 0 ? 'active' : '';
        if (v === justValue) cls = (cls + ' match').trim();
        return { key: 'v' + v, label: String(v), cls };
      });
    };

    const median = () => (low.size() === high.size()
      ? (low.peek() + high.peek()) / 2
      : low.peek());

    const fmtHeap = (heapData, order) => {
      const sorted = [...heapData].sort((a, b) => (order === 'desc' ? b - a : a - b));
      return sorted.length ? '{' + sorted.join(',') + '}' : '{}';
    };

    const makeStep = ({ line, label, narration, justLow, justHigh, note }) => ({
      line,
      label,
      narration,
      view: {
        type: 'dual',
        left: {
          title: 'low (max-heap) — smaller half',
          view: {
            type: 'track',
            slots: slotsFor(low.data, 'desc', justLow),
            pointers: [],
            caption: `low = ${fmtHeap(low.data, 'desc')}  (top = ${low.isEmpty() ? '—' : low.peek()})`,
          },
        },
        right: {
          title: 'high (min-heap) — larger half',
          view: {
            type: 'track',
            slots: slotsFor(high.data, 'asc', justHigh),
            pointers: [],
            caption: `high = ${fmtHeap(high.data, 'asc')}  (top = ${high.isEmpty() ? '—' : high.peek()})`,
          },
        },
        note: note != null ? note : `median = ${median()}`,
      },
    });

    steps.push({
      line: null,
      label: 'Setup',
      narration: `We insert the stream ${JSON.stringify(stream)} one number at a time. "low" is a max-heap holding the smaller half, "high" is a min-heap holding the larger half, kept within one element of each other so the median is always the top(s).`,
      view: {
        type: 'dual',
        left: { title: 'low (max-heap) — smaller half', view: { type: 'track', slots: [], pointers: [] } },
        right: { title: 'high (min-heap) — larger half', view: { type: 'track', slots: [], pointers: [] } },
        note: 'median = —  (nothing inserted yet)',
      },
    });

    // ---- insert(3) --------------------------------------------------------
    {
      const num = 3;
      low.push(num); // low.isEmpty() so it goes straight into low
      steps.push(makeStep({
        line: 1,
        label: `insert(${num})`,
        narration: `low is empty, so ${num} goes straight into low. low = {3}, high = {}. Sizes are 1 and 0 — within one of each other, no rebalance needed.`,
        justLow: num,
      }));
      // rebalance check: low.size()=1 > high.size()+1=1 -> false; high.size()=0 > low.size()=1 -> false
    }

    // ---- insert(1) --------------------------------------------------------
    {
      const num = 1;
      const lowPeekBefore = low.peek();
      low.push(num); // 1 <= low.peek() (3)
      steps.push(makeStep({
        line: 1,
        label: `insert(${num})`,
        narration: `${num} <= low.peek() (${lowPeekBefore}), so it goes into low. low = {3,1}, high = {}. Sizes are now 2 and 0 — low has more than one extra element, so we rebalance next.`,
        justLow: num,
      }));
      // rebalance: low.size()=2 > high.size()+1=1 -> true
      const moved = low.pop();
      high.push(moved);
      steps.push(makeStep({
        line: 4,
        label: `rebalance after insert(${num})`,
        narration: `low (2) has more than one extra element over high (0), so pop low's max (${moved}) and push it into high. Now low = {1}, high = {3}. Sizes are equal (1,1), so median = (${low.peek()}+${high.peek()})/2 = ${median()}.`,
        justHigh: moved,
      }));
    }

    // ---- insert(5) --------------------------------------------------------
    {
      const num = 5;
      const lowPeekBefore = low.peek();
      // num <= low.peek()? 5 <= 1 -> false -> goes into high
      high.push(num);
      steps.push(makeStep({
        line: 2,
        label: `insert(${num})`,
        narration: `${num} > low.peek() (${lowPeekBefore}), so it goes into high. low = {1}, high = {3,5}. Sizes are now 1 and 2 — high has one extra element, so we rebalance next.`,
        justHigh: num,
      }));
      // rebalance: low.size()=1 > high.size()+1=3 -> false; high.size()=2 > low.size()=1 -> true
      const moved = high.pop();
      low.push(moved);
      steps.push(makeStep({
        line: 5,
        label: `rebalance after insert(${num})`,
        narration: `high (2) has more elements than low (1), so pop high's min (${moved}) and push it into low. Now low = {3,1}, high = {5}. Sizes are 2 and 1, low holds the extra element, so median = low.peek() = ${median()}.`,
        justLow: moved,
      }));
    }

    // ---- insert(4) --------------------------------------------------------
    {
      const num = 4;
      const lowPeekBefore = low.peek();
      // num <= low.peek()? 4 <= 3 -> false -> goes into high
      high.push(num);
      steps.push(makeStep({
        line: 2,
        label: `insert(${num})`,
        narration: `${num} > low.peek() (${lowPeekBefore}), so it goes into high. low = {3,1}, high = {4,5}. Sizes are now 2 and 2 — balanced, no rebalance needed. median = (low.peek()+high.peek())/2 = (${low.peek()}+${high.peek()})/2 = ${median()}.`,
      }));
      // rebalance: low.size()=2 > high.size()+1=3 -> false; high.size()=2 > low.size()=2 -> false
    }

    steps.push({
      line: 7,
      label: 'Done',
      narration: `Stream ${JSON.stringify(stream)} fully inserted. Final state: low = {3,1} (max = ${low.peek()}), high = {4,5} (min = ${high.peek()}). Sizes are balanced (2,2), so the median is (${low.peek()}+${high.peek()})/2 = ${median()}.`,
      view: {
        type: 'dual',
        left: {
          title: 'low (max-heap) — smaller half',
          view: { type: 'track', slots: slotsFor(low.data, 'desc'), pointers: [] },
        },
        right: {
          title: 'high (min-heap) — larger half',
          view: { type: 'track', slots: slotsFor(high.data, 'asc'), pointers: [] },
        },
        note: `return ${median()}`,
      },
    });

    return steps;
  },
});
