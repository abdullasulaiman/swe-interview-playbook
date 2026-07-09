// ============================================================================
// PATTERN 11 — MODIFIED BINARY SEARCH
// Recognize: sorted array/matrix/list + "find element/index/ceiling/next",
//            rotated sorted, "O(log n)". Halve the search space each step.
//            mid = start + (end - start) / 2  (overflow-safe).  Time O(log N).
// ============================================================================
const { check, summary } = require('../lib/structures');

// Search a sorted array whose direction (asc/desc) is unknown.
function orderAgnosticSearch(arr, key) {
  let start = 0, end = arr.length - 1;
  const asc = arr[start] < arr[end];
  while (start <= end) {
    const mid = start + Math.floor((end - start) / 2);
    if (arr[mid] === key) return mid;
    if (asc ? key < arr[mid] : key > arr[mid]) end = mid - 1;
    else start = mid + 1;
  }
  return -1;
}

// Smallest element >= key (index); -1 if key is larger than everything.
function ceilingOfNumber(arr, key) {
  if (key > arr[arr.length - 1]) return -1;
  let start = 0, end = arr.length - 1;
  while (start <= end) {
    const mid = start + Math.floor((end - start) / 2);
    if (key < arr[mid]) end = mid - 1;
    else if (key > arr[mid]) start = mid + 1;
    else return mid;
  }
  return start; // start is the ceiling index once the loop exits
}

// Smallest letter in the (circular) array strictly greater than key.
function nextLetter(letters, key) {
  let start = 0, end = letters.length - 1;
  while (start <= end) {
    const mid = start + Math.floor((end - start) / 2);
    if (key < letters[mid]) end = mid - 1;
    else start = mid + 1;
  }
  return letters[start % letters.length];
}

// First and last index of key ([-1,-1] if absent).
function numberRange(arr, key) {
  const find = (findFirst) => {
    let idx = -1, start = 0, end = arr.length - 1;
    while (start <= end) {
      const mid = start + Math.floor((end - start) / 2);
      if (key < arr[mid]) end = mid - 1;
      else if (key > arr[mid]) start = mid + 1;
      else { idx = mid; if (findFirst) end = mid - 1; else start = mid + 1; }
    }
    return idx;
  };
  return [find(true), find(false)];
}

// Search a rotated sorted array of distinct numbers.
function searchRotated(arr, key) {
  let start = 0, end = arr.length - 1;
  while (start <= end) {
    const mid = start + Math.floor((end - start) / 2);
    if (arr[mid] === key) return mid;
    if (arr[start] <= arr[mid]) {          // left half is sorted
      if (key >= arr[start] && key < arr[mid]) end = mid - 1;
      else start = mid + 1;
    } else {                                // right half is sorted
      if (key > arr[mid] && key <= arr[end]) start = mid + 1;
      else end = mid - 1;
    }
  }
  return -1;
}

// Max value in a bitonic (ascends then descends) array.
function findMaxInBitonic(arr) {
  let start = 0, end = arr.length - 1;
  while (start < end) {
    const mid = start + Math.floor((end - start) / 2);
    if (arr[mid] > arr[mid + 1]) end = mid;   // peak is at mid or to the left
    else start = mid + 1;                     // peak is to the right
  }
  return arr[start];
}

if (require.main === module) {
  check('orderAgnosticSearch asc', orderAgnosticSearch([1, 2, 3, 4, 5, 6, 7], 5), 4);
  check('orderAgnosticSearch desc', orderAgnosticSearch([10, 6, 4], 10), 0);
  check('ceilingOfNumber', ceilingOfNumber([4, 6, 10], 6), 1);
  check('ceilingOfNumber gap', ceilingOfNumber([4, 6, 10], 5), 1);
  check('ceilingOfNumber none', ceilingOfNumber([4, 6, 10], 20), -1);
  check('nextLetter', nextLetter(['a', 'c', 'f', 'h'], 'f'), 'h');
  check('nextLetter wrap', nextLetter(['a', 'c', 'f', 'h'], 'h'), 'a');
  check('numberRange', numberRange([4, 6, 6, 6, 9], 6), [1, 3]);
  check('numberRange absent', numberRange([1, 3, 8, 10, 15], 10), [3, 3]);
  check('searchRotated', searchRotated([10, 15, 1, 3, 8], 15), 1);
  check('searchRotated absent', searchRotated([4, 5, 7, 9, 10, -1, 2], 10), 4);
  check('findMaxInBitonic', findMaxInBitonic([1, 3, 8, 12, 4, 2]), 12);
  summary();
}

module.exports = {
  orderAgnosticSearch, ceilingOfNumber, nextLetter, numberRange,
  searchRotated, findMaxInBitonic,
};
