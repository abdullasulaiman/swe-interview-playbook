// ============================================================================
// PATTERN 05 — CYCLIC SORT
// Recognize: array of n numbers in range [1..n] or [0..n]; find missing /
//            duplicate / corrupt; "O(n) & no extra space". Put each value at
//            index value-1 via swaps; misplaced slots reveal the answer.
//            Time O(n), space O(1). Key: don't advance i after a swap.
// ============================================================================
const { check, summary } = require('../lib/structures');

// Sort numbers 1..n in place.
function cyclicSort(nums) {
  let i = 0;
  while (i < nums.length) {
    const j = nums[i] - 1;
    if (nums[i] !== nums[j]) [nums[i], nums[j]] = [nums[j], nums[i]];
    else i++;
  }
  return nums;
}

// Missing number from range [0..n] (array holds n distinct values).
function findMissingNumber(nums) {
  let i = 0;
  const n = nums.length;
  while (i < n) {
    const j = nums[i];
    if (nums[i] < n && nums[i] !== nums[j]) [nums[i], nums[j]] = [nums[j], nums[i]];
    else i++;
  }
  for (i = 0; i < n; i++) if (nums[i] !== i) return i;
  return n;
}

// All numbers in [1..n] missing from the array.
function findAllMissingNumbers(nums) {
  let i = 0;
  while (i < nums.length) {
    const j = nums[i] - 1;
    if (nums[i] !== nums[j]) [nums[i], nums[j]] = [nums[j], nums[i]];
    else i++;
  }
  const missing = [];
  for (i = 0; i < nums.length; i++) if (nums[i] !== i + 1) missing.push(i + 1);
  return missing;
}

// The single duplicated number in [1..n] (n+1 numbers), no array mutation kept.
function findDuplicate(nums) {
  let i = 0;
  while (i < nums.length) {
    if (nums[i] !== i + 1) {
      const j = nums[i] - 1;
      if (nums[i] !== nums[j]) [nums[i], nums[j]] = [nums[j], nums[i]];
      else return nums[i]; // both slots equal -> duplicate
    } else i++;
  }
  return -1;
}

// All numbers appearing twice in [1..n].
function findAllDuplicates(nums) {
  let i = 0;
  while (i < nums.length) {
    const j = nums[i] - 1;
    if (nums[i] !== nums[j]) [nums[i], nums[j]] = [nums[j], nums[i]];
    else i++;
  }
  const dups = [];
  for (i = 0; i < nums.length; i++) if (nums[i] !== i + 1) dups.push(nums[i]);
  return dups.sort((a, b) => a - b);
}

// [duplicated, missing] pair.
function findCorruptPair(nums) {
  let i = 0;
  while (i < nums.length) {
    const j = nums[i] - 1;
    if (nums[i] !== nums[j]) [nums[i], nums[j]] = [nums[j], nums[i]];
    else i++;
  }
  for (i = 0; i < nums.length; i++) if (nums[i] !== i + 1) return [nums[i], i + 1];
  return [-1, -1];
}

// Smallest missing positive number.
function firstMissingPositive(nums) {
  let i = 0;
  const n = nums.length;
  while (i < n) {
    const j = nums[i] - 1;
    if (nums[i] > 0 && nums[i] <= n && nums[i] !== nums[j]) {
      [nums[i], nums[j]] = [nums[j], nums[i]];
    } else i++;
  }
  for (i = 0; i < n; i++) if (nums[i] !== i + 1) return i + 1;
  return n + 1;
}

// First k missing positive numbers.
function firstKMissingPositive(nums, k) {
  const n = nums.length;
  let i = 0;
  while (i < n) {
    const j = nums[i] - 1;
    if (nums[i] > 0 && nums[i] <= n && nums[i] !== nums[j]) {
      [nums[i], nums[j]] = [nums[j], nums[i]];
    } else i++;
  }
  const missing = [];
  const extras = new Set();
  for (i = 0; i < n && missing.length < k; i++) {
    if (nums[i] !== i + 1) { missing.push(i + 1); extras.add(nums[i]); }
  }
  let candidate = n + 1;
  while (missing.length < k) {
    if (!extras.has(candidate)) missing.push(candidate);
    candidate++;
  }
  return missing;
}

if (require.main === module) {
  check('cyclicSort', cyclicSort([3, 1, 5, 4, 2]), [1, 2, 3, 4, 5]);
  check('findMissingNumber', findMissingNumber([4, 0, 3, 1]), 2);
  check('findMissingNumber 7', findMissingNumber([8, 3, 5, 2, 4, 6, 0, 1]), 7);
  check('findAllMissingNumbers', findAllMissingNumbers([2, 3, 1, 8, 2, 3, 5, 1]), [4, 6, 7]);
  check('findDuplicate', findDuplicate([1, 4, 4, 3, 2]), 4);
  check('findAllDuplicates', findAllDuplicates([3, 4, 4, 5, 5]), [4, 5]);
  check('findCorruptPair', findCorruptPair([3, 1, 2, 5, 2]), [2, 4]);
  check('firstMissingPositive', firstMissingPositive([-3, 1, 5, 4, 2]), 3);
  check('firstMissingPositive 4', firstMissingPositive([3, 2, 5, 1]), 4);
  check('firstKMissingPositive', firstKMissingPositive([3, -1, 4, 5, 5], 3), [1, 2, 6]);
  check('firstKMissingPositive 2', firstKMissingPositive([2, 1, 3, 6, 5], 2), [4, 7]);
  summary();
}

module.exports = {
  cyclicSort, findMissingNumber, findAllMissingNumbers, findDuplicate,
  findAllDuplicates, findCorruptPair, firstMissingPositive, firstKMissingPositive,
};
