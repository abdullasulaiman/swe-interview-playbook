// ============================================================================
// PATTERN 02 — TWO POINTERS
// Recognize: sorted input; find pair/triplet/quad with a target; remove/dedupe
//            in place; compare from both ends. Converge two indices instead of
//            nesting loops.  Pair O(N), triplet O(N^2), quad O(N^3).
// ============================================================================
const { check, summary } = require('../lib/structures');

// Indices of a pair summing to target in a SORTED array ([-1,-1] if none).
function pairWithTargetSum(arr, target) {
  let start = 0, end = arr.length - 1;
  while (start < end) {
    const sum = arr[start] + arr[end];
    if (sum === target) return [start, end];
    if (sum < target) start++;
    else end--;
  }
  return [-1, -1];
}

// Remove duplicates in place in a sorted array; return new length.
function removeDuplicates(arr) {
  let nextNonDup = 1;
  for (let i = 1; i < arr.length; i++) {
    if (arr[nextNonDup - 1] !== arr[i]) arr[nextNonDup++] = arr[i];
  }
  return nextNonDup;
}

// Squares of a sorted array, sorted ascending.
function makeSquares(arr) {
  const n = arr.length;
  const squares = new Array(n).fill(0);
  let start = 0, end = n - 1, pos = n - 1;
  while (start <= end) {
    const a = arr[start] * arr[start];
    const b = arr[end] * arr[end];
    if (a > b) { squares[pos--] = a; start++; }
    else { squares[pos--] = b; end--; }
  }
  return squares;
}

// All unique triplets that sum to zero.
function tripletSumToZero(arr) {
  arr.sort((a, b) => a - b);
  const triplets = [];
  for (let i = 0; i < arr.length - 2; i++) {
    if (i > 0 && arr[i] === arr[i - 1]) continue; // skip duplicate anchors
    let start = i + 1, end = arr.length - 1;
    while (start < end) {
      const sum = arr[i] + arr[start] + arr[end];
      if (sum === 0) {
        triplets.push([arr[i], arr[start], arr[end]]);
        start++; end--;
        while (start < end && arr[start] === arr[start - 1]) start++;
        while (start < end && arr[end] === arr[end + 1]) end--;
      } else if (sum < 0) start++;
      else end--;
    }
  }
  return triplets;
}

// Sum of the triplet whose sum is closest to target.
function tripletSumCloseToTarget(arr, target) {
  arr.sort((a, b) => a - b);
  let smallestDiff = Infinity;
  for (let i = 0; i < arr.length - 2; i++) {
    let start = i + 1, end = arr.length - 1;
    while (start < end) {
      const diff = target - arr[i] - arr[start] - arr[end];
      if (diff === 0) return target;
      if (Math.abs(diff) < Math.abs(smallestDiff) ||
          (Math.abs(diff) === Math.abs(smallestDiff) && diff > smallestDiff)) {
        smallestDiff = diff;
      }
      if (diff > 0) start++; else end--;
    }
  }
  return target - smallestDiff;
}

// Count triplets with sum strictly less than target.
function tripletsWithSmallerSum(arr, target) {
  arr.sort((a, b) => a - b);
  let count = 0;
  for (let i = 0; i < arr.length - 2; i++) {
    let start = i + 1, end = arr.length - 1;
    while (start < end) {
      if (arr[i] + arr[start] + arr[end] < target) {
        count += end - start; // every element between start..end also works
        start++;
      } else end--;
    }
  }
  return count;
}

// Count contiguous subarrays with product < target (positive numbers).
function subarraysWithProductLessThan(arr, target) {
  let product = 1, start = 0, count = 0;
  for (let end = 0; end < arr.length; end++) {
    product *= arr[end];
    while (product >= target && start <= end) product /= arr[start++];
    count += end - start + 1; // subarrays ending at `end`
  }
  return count;
}

// Sort an array of 0s, 1s, 2s in place (Dutch National Flag).
function dutchFlagSort(arr) {
  let low = 0, high = arr.length - 1, i = 0;
  while (i <= high) {
    if (arr[i] === 0) { [arr[i], arr[low]] = [arr[low], arr[i]]; i++; low++; }
    else if (arr[i] === 1) i++;
    else { [arr[i], arr[high]] = [arr[high], arr[i]]; high--; }
  }
  return arr;
}

// All unique quadruplets that sum to target.
function quadrupleSumToTarget(arr, target) {
  arr.sort((a, b) => a - b);
  const quads = [];
  for (let i = 0; i < arr.length - 3; i++) {
    if (i > 0 && arr[i] === arr[i - 1]) continue;
    for (let j = i + 1; j < arr.length - 2; j++) {
      if (j > i + 1 && arr[j] === arr[j - 1]) continue;
      let start = j + 1, end = arr.length - 1;
      while (start < end) {
        const sum = arr[i] + arr[j] + arr[start] + arr[end];
        if (sum === target) {
          quads.push([arr[i], arr[j], arr[start], arr[end]]);
          start++; end--;
          while (start < end && arr[start] === arr[start - 1]) start++;
          while (start < end && arr[end] === arr[end + 1]) end--;
        } else if (sum < target) start++;
        else end--;
      }
    }
  }
  return quads;
}

// Compare two strings that contain backspaces ('#').
function backspaceCompare(str1, str2) {
  const nextValid = (str, index) => {
    let backspaces = 0;
    while (index >= 0) {
      if (str[index] === '#') backspaces++;
      else if (backspaces > 0) backspaces--;
      else break;
      index--;
    }
    return index;
  };
  let i = str1.length - 1, j = str2.length - 1;
  while (i >= 0 || j >= 0) {
    i = nextValid(str1, i);
    j = nextValid(str2, j);
    if (i < 0 && j < 0) return true;
    if (i < 0 || j < 0) return false;
    if (str1[i] !== str2[j]) return false;
    i--; j--;
  }
  return true;
}

// Length of the smallest subarray that, once sorted, sorts the whole array.
function minWindowSort(arr) {
  let low = 0, high = arr.length - 1;
  while (low < arr.length - 1 && arr[low] <= arr[low + 1]) low++;
  if (low === arr.length - 1) return 0; // already sorted
  while (high > 0 && arr[high] >= arr[high - 1]) high--;
  let subMax = -Infinity, subMin = Infinity;
  for (let k = low; k <= high; k++) {
    subMax = Math.max(subMax, arr[k]);
    subMin = Math.min(subMin, arr[k]);
  }
  while (low > 0 && arr[low - 1] > subMin) low--;
  while (high < arr.length - 1 && arr[high + 1] < subMax) high++;
  return high - low + 1;
}

if (require.main === module) {
  check('pairWithTargetSum', pairWithTargetSum([1, 2, 3, 4, 6], 6), [1, 3]);
  const dedup = [2, 3, 3, 3, 6, 9, 9];
  check('removeDuplicates', removeDuplicates(dedup), 4);
  check('makeSquares', makeSquares([-2, -1, 0, 2, 3]), [0, 1, 4, 4, 9]);
  check('tripletSumToZero', tripletSumToZero([-3, 0, 1, 2, -1, 1, -2]),
    [[-3, 1, 2], [-2, 0, 2], [-2, 1, 1], [-1, 0, 1]]);
  check('tripletSumCloseToTarget', tripletSumCloseToTarget([-2, 0, 1, 2], 2), 1);
  check('tripletsWithSmallerSum', tripletsWithSmallerSum([-1, 0, 2, 3], 3), 2);
  check('subarraysWithProductLessThan', subarraysWithProductLessThan([2, 5, 3, 10], 30), 6);
  check('dutchFlagSort', dutchFlagSort([1, 0, 2, 1, 0]), [0, 0, 1, 1, 2]);
  check('quadrupleSumToTarget', quadrupleSumToTarget([4, 1, 2, -1, 1, -3], 1),
    [[-3, -1, 1, 4], [-3, 1, 1, 2]]);
  check('backspaceCompare', backspaceCompare('xy#z', 'xzz#'), true);
  check('backspaceCompare false', backspaceCompare('xy#z', 'xyz#'), false);
  check('minWindowSort', minWindowSort([1, 2, 5, 3, 7, 10, 9, 12]), 5);
  summary();
}

module.exports = {
  pairWithTargetSum, removeDuplicates, makeSquares, tripletSumToZero,
  tripletSumCloseToTarget, tripletsWithSmallerSum, subarraysWithProductLessThan,
  dutchFlagSort, quadrupleSumToTarget, backspaceCompare, minWindowSort,
};
