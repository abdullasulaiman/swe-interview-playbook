// ============================================================================
// PATTERN 13 — TOP 'K' ELEMENTS   (not in the PDF; standard Grokking pattern)
// Recognize: "top / smallest / largest / most frequent K", "K closest".
//            Keep a heap of size K. For the K largest use a MIN-heap (evict the
//            smallest); for the K smallest use a MAX-heap.  Time O(N log K).
// Reminder: Heap.compare(a,b) < 0 means `a` sits on top (is popped first).
// ============================================================================
const { Heap, MinHeap, MaxHeap, check, summary } = require('../lib/structures');

// Kth largest number.
function findKthLargest(nums, k) {
  const heap = MinHeap(); // smallest of the K largest stays on top
  for (const n of nums) {
    heap.push(n);
    if (heap.size() > k) heap.pop();
  }
  return heap.peek();
}

// K largest numbers (order not significant).
function findKLargest(nums, k) {
  const heap = MinHeap();
  for (const n of nums) {
    heap.push(n);
    if (heap.size() > k) heap.pop();
  }
  return heap.data.slice().sort((a, b) => a - b);
}

// Kth smallest number.
function findKthSmallest(nums, k) {
  const heap = MaxHeap(); // largest of the K smallest stays on top
  for (const n of nums) {
    heap.push(n);
    if (heap.size() > k) heap.pop();
  }
  return heap.peek();
}

// K points closest to the origin. points: [[x, y], ...]
function kClosestPointsToOrigin(points, k) {
  const dist = (p) => p[0] * p[0] + p[1] * p[1];
  // keep the K closest -> evict the farthest -> largest distance on top
  const heap = new Heap((a, b) => dist(b) - dist(a));
  for (const p of points) {
    heap.push(p);
    if (heap.size() > k) heap.pop();
  }
  return heap.data.slice().sort((a, b) => dist(a) - dist(b));
}

// Minimum cost to connect all ropes (cost = sum of the two joined each time).
function connectRopesMinCost(lengths) {
  const heap = MinHeap();
  for (const l of lengths) heap.push(l);
  let cost = 0;
  while (heap.size() > 1) {
    const joined = heap.pop() + heap.pop();
    cost += joined;
    heap.push(joined);
  }
  return cost;
}

// K most frequent numbers.
function topKFrequent(nums, k) {
  const freq = new Map();
  for (const n of nums) freq.set(n, (freq.get(n) || 0) + 1);
  // keep K most frequent -> evict least frequent -> smallest freq on top
  const heap = new Heap((a, b) => freq.get(a) - freq.get(b));
  for (const n of freq.keys()) {
    heap.push(n);
    if (heap.size() > k) heap.pop();
  }
  // tie-break by value descending so the result is deterministic
  return heap.data.slice().sort((a, b) => freq.get(b) - freq.get(a) || b - a);
}

// Sort characters by decreasing frequency (ties broken by char code).
function frequencySort(str) {
  const freq = new Map();
  for (const c of str) freq.set(c, (freq.get(c) || 0) + 1);
  const heap = new Heap((a, b) =>
    freq.get(b) - freq.get(a) || a.charCodeAt(0) - b.charCodeAt(0)); // most frequent, then a..z
  for (const c of freq.keys()) heap.push(c);
  let result = '';
  while (!heap.isEmpty()) {
    const c = heap.pop();
    result += c.repeat(freq.get(c));
  }
  return result;
}

// Kth largest element seen in a growing stream.
class KthLargestInStream {
  constructor(k, nums = []) {
    this.k = k;
    this.heap = MinHeap();
    for (const n of nums) this.add(n);
  }
  add(num) {
    this.heap.push(num);
    if (this.heap.size() > this.k) this.heap.pop();
    return this.heap.peek();
  }
}

// K numbers closest to x in a SORTED array (binary search for the left edge of
// the k-window, then compare the two candidates just outside it).
function findClosestElements(arr, k, x) {
  let lo = 0, hi = arr.length - k;
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (x - arr[mid] > arr[mid + k] - x) lo = mid + 1; // window better if shifted right
    else hi = mid;
  }
  return arr.slice(lo, lo + k);
}

if (require.main === module) {
  check('findKthLargest', findKthLargest([3, 1, 5, 12, 2, 11], 3), 5);
  check('findKLargest', findKLargest([3, 1, 5, 12, 2, 11], 3), [5, 11, 12]);
  check('findKthSmallest', findKthSmallest([1, 5, 12, 2, 11, 5], 3), 5);
  check('kClosestPointsToOrigin', kClosestPointsToOrigin([[1, 3], [3, 4], [2, -1]], 2),
    [[2, -1], [1, 3]]);
  check('connectRopesMinCost', connectRopesMinCost([1, 3, 11, 5]), 33);
  check('topKFrequent', topKFrequent([1, 3, 5, 12, 11, 12, 11], 2), [12, 11]);
  check('frequencySort', frequencySort('Programming'), 'ggmmrrPaino');
  const stream = new KthLargestInStream(3, [4, 5, 8, 2]);
  check('KthLargestInStream add 3', stream.add(3), 4);
  check('KthLargestInStream add 9', stream.add(9), 5);
  check('findClosestElements', findClosestElements([1, 2, 3, 4, 5], 4, 3), [1, 2, 3, 4]);
  check('findClosestElements edge', findClosestElements([1, 2, 3, 4, 5], 4, -1), [1, 2, 3, 4]);
  summary();
}

module.exports = {
  findKthLargest, findKLargest, findKthSmallest, kClosestPointsToOrigin,
  connectRopesMinCost, topKFrequent, frequencySort, KthLargestInStream,
  findClosestElements,
};
