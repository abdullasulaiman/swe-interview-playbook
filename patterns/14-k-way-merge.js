// ============================================================================
// PATTERN 14 — K-WAY MERGE   (not in the PDF; standard Grokking pattern)
// Recognize: "merge K sorted lists/arrays", "Kth smallest across M lists",
//            "smallest range covering all lists". Seed a min-heap with the head
//            of each list; each pop pulls the global-next element and pushes its
//            successor.  Time O(N log K).
// ============================================================================
const { Heap, MinHeap, ListNode, buildList, listToArray, check, summary } = require('../lib/structures');

// Merge K sorted arrays into one sorted array.
function mergeKSortedArrays(arrays) {
  // heap entries: [value, listIndex, elemIndex]
  const heap = MinHeap((a, b) => a[0] - b[0]);
  arrays.forEach((arr, i) => { if (arr.length) heap.push([arr[0], i, 0]); });
  const result = [];
  while (!heap.isEmpty()) {
    const [val, list, idx] = heap.pop();
    result.push(val);
    if (idx + 1 < arrays[list].length) heap.push([arrays[list][idx + 1], list, idx + 1]);
  }
  return result;
}

// Merge K sorted linked lists; returns the head of the merged list.
function mergeKSortedLists(lists) {
  const heap = new Heap((a, b) => a.value - b.value);
  for (const node of lists) if (node) heap.push(node);
  const dummy = new ListNode(0);
  let tail = dummy;
  while (!heap.isEmpty()) {
    const node = heap.pop();
    tail.next = node;
    tail = node;
    if (node.next) heap.push(node.next);
  }
  tail.next = null;
  return dummy.next;
}

// Kth smallest number among M sorted arrays.
function kthSmallestInMArrays(arrays, k) {
  const heap = MinHeap((a, b) => a[0] - b[0]);
  arrays.forEach((arr, i) => { if (arr.length) heap.push([arr[0], i, 0]); });
  let count = 0;
  while (!heap.isEmpty()) {
    const [val, list, idx] = heap.pop();
    if (++count === k) return val;
    if (idx + 1 < arrays[list].length) heap.push([arrays[list][idx + 1], list, idx + 1]);
  }
  return -1;
}

// Kth smallest element in a row+column sorted n x n matrix (merge rows).
function kthSmallestInSortedMatrix(matrix, k) {
  const heap = MinHeap((a, b) => a[0] - b[0]); // [value, row, col]
  const n = matrix.length;
  for (let r = 0; r < Math.min(n, k); r++) heap.push([matrix[r][0], r, 0]);
  let count = 0;
  while (!heap.isEmpty()) {
    const [val, r, c] = heap.pop();
    if (++count === k) return val;
    if (c + 1 < matrix[r].length) heap.push([matrix[r][c + 1], r, c + 1]);
  }
  return -1;
}

// Smallest range [start, end] that includes at least one number from each list.
function smallestRange(lists) {
  const heap = MinHeap((a, b) => a[0] - b[0]); // [value, listIndex, elemIndex]
  let currentMax = -Infinity;
  lists.forEach((list, i) => {
    if (list.length) { heap.push([list[0], i, 0]); currentMax = Math.max(currentMax, list[0]); }
  });
  let rangeStart = 0, rangeEnd = Infinity;
  while (heap.size() === lists.length) { // every list still represented
    const [val, list, idx] = heap.pop();
    if (currentMax - val < rangeEnd - rangeStart) { rangeStart = val; rangeEnd = currentMax; }
    if (idx + 1 < lists[list].length) {
      const next = lists[list][idx + 1];
      heap.push([next, list, idx + 1]);
      currentMax = Math.max(currentMax, next);
    }
  }
  return [rangeStart, rangeEnd];
}

if (require.main === module) {
  check('mergeKSortedArrays', mergeKSortedArrays([[2, 6, 8], [3, 6, 7], [1, 3, 4]]),
    [1, 2, 3, 3, 4, 6, 6, 7, 8]);
  check('mergeKSortedLists', listToArray(mergeKSortedLists(
    [buildList([2, 6, 8]), buildList([3, 6, 7]), buildList([1, 3, 4])])),
    [1, 2, 3, 3, 4, 6, 6, 7, 8]);
  check('kthSmallestInMArrays', kthSmallestInMArrays([[2, 6, 8], [3, 6, 7], [1, 3, 4]], 5), 4);
  check('kthSmallestInSortedMatrix', kthSmallestInSortedMatrix(
    [[2, 6, 8], [3, 7, 10], [5, 8, 11]], 5), 7);
  check('smallestRange', smallestRange([[1, 5, 8], [4, 12], [7, 8, 10]]), [4, 7]);
  summary();
}

module.exports = {
  mergeKSortedArrays, mergeKSortedLists, kthSmallestInMArrays,
  kthSmallestInSortedMatrix, smallestRange,
};
