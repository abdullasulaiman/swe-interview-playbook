// ============================================================================
// PATTERN 09 — TWO HEAPS
// Recognize: median of a stream / sliding window; "smallest in one part &
//            largest in the other"; schedule by profit. Max-heap holds the
//            lower half, min-heap the upper half; rebalance so sizes differ by
//            <= 1.  Insert O(log N), median O(1).
// ============================================================================
const { MinHeap, MaxHeap, check, summary } = require('../lib/structures');

// Running median of a number stream.
class MedianFinder {
  constructor() {
    this.low = MaxHeap();  // smaller half (top = largest of the small)
    this.high = MinHeap(); // larger half  (top = smallest of the large)
  }
  insert(num) {
    if (this.low.isEmpty() || num <= this.low.peek()) this.low.push(num);
    else this.high.push(num);
    // rebalance
    if (this.low.size() > this.high.size() + 1) this.high.push(this.low.pop());
    else if (this.high.size() > this.low.size()) this.low.push(this.high.pop());
  }
  findMedian() {
    if (this.low.size() === this.high.size()) {
      return (this.low.peek() + this.high.peek()) / 2;
    }
    return this.low.peek();
  }
}

// Median of every window of size k (brute rebalance per window; clear & simple).
function slidingWindowMedian(nums, k) {
  const result = [];
  for (let i = 0; i + k <= nums.length; i++) {
    const window = nums.slice(i, i + k).sort((a, b) => a - b);
    const mid = Math.floor(k / 2);
    result.push(k % 2 ? window[mid] : (window[mid - 1] + window[mid]) / 2);
  }
  return result;
}

// Maximize capital: pick up to k projects; each needs `capital[i]`, yields
// `profits[i]`. Greedy: among all affordable projects, take the most profitable.
function maximizeCapital(capital, profits, k, initialCapital) {
  const n = capital.length;
  const byCapital = MinHeap((a, b) => capital[a] - capital[b]); // project indices
  const byProfit = MaxHeap((a, b) => profits[b] - profits[a]);
  for (let i = 0; i < n; i++) byCapital.push(i);
  let available = initialCapital;
  for (let c = 0; c < k; c++) {
    while (!byCapital.isEmpty() && capital[byCapital.peek()] <= available) {
      byProfit.push(byCapital.pop());
    }
    if (byProfit.isEmpty()) break;
    available += profits[byProfit.pop()];
  }
  return available;
}

if (require.main === module) {
  const mf = new MedianFinder();
  mf.insert(3); mf.insert(1);
  check('median after 3,1', mf.findMedian(), 2);
  mf.insert(5);
  check('median after 3,1,5', mf.findMedian(), 3);
  mf.insert(4);
  check('median after 3,1,5,4', mf.findMedian(), 3.5);

  check('slidingWindowMedian', slidingWindowMedian([1, 2, -1, 3, 5], 2), [1.5, 0.5, 1, 4]);
  check('slidingWindowMedian k=3', slidingWindowMedian([1, 2, -1, 3, 5], 3), [1, 2, 3]);
  check('maximizeCapital', maximizeCapital([0, 1, 2], [1, 2, 3], 2, 1), 6);
  check('maximizeCapital 3', maximizeCapital([0, 1, 2, 3], [1, 2, 3, 5], 3, 0), 8);
  summary();
}

module.exports = { MedianFinder, slidingWindowMedian, maximizeCapital };
