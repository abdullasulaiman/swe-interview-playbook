// ============================================================================
// PATTERN 12 — BITWISE XOR
// Recognize: "every number appears twice except…", missing number without
//            overflow, complement, bit flips. XOR cancels pairs:
//            a ^ a = 0,  a ^ 0 = a,  and it is commutative & associative.
//            Time O(N), space O(1).
// ============================================================================
const { check, summary } = require('../lib/structures');

// Missing number in [1..n] given an array of the other n-1 values.
function findMissingNumber(arr) {
  const n = arr.length + 1;
  let x1 = 0;
  for (let i = 1; i <= n; i++) x1 ^= i;   // XOR of 1..n
  let x2 = 0;
  for (const v of arr) x2 ^= v;           // XOR of the array
  return x1 ^ x2;                          // survivors cancel; missing remains
}

// The one number that appears an odd number of times (others appear twice).
function singleNumber(arr) {
  let x = 0;
  for (const v of arr) x ^= v;
  return x;
}

// The two numbers that each appear once (all others appear twice).
function twoSingleNumbers(nums) {
  let n1xn2 = 0;
  for (const v of nums) n1xn2 ^= v;       // = num1 ^ num2
  // isolate the rightmost set bit — a bit where num1 and num2 differ
  const rightmostSetBit = n1xn2 & -n1xn2;
  let num1 = 0, num2 = 0;
  for (const v of nums) {
    if (v & rightmostSetBit) num1 ^= v;   // group A
    else num2 ^= v;                        // group B
  }
  return [num1, num2].sort((a, b) => a - b);
}

// Complement of a non-negative integer's binary representation.
function bitwiseComplement(num) {
  if (num === 0) return 1;
  let bitCount = 0, n = num;
  while (n > 0) { bitCount++; n >>= 1; }
  const allBitsSet = Math.pow(2, bitCount) - 1;
  return num ^ allBitsSet;                 // complement = num ^ allBitsSet
}

// Flip each row horizontally, then invert every bit (0<->1).
function flipAndInvertMatrix(matrix) {
  return matrix.map((row) => row.reverse().map((bit) => bit ^ 1));
}

if (require.main === module) {
  check('findMissingNumber', findMissingNumber([1, 5, 2, 6, 4]), 3);
  check('singleNumber', singleNumber([1, 4, 2, 1, 3, 2, 3]), 4);
  check('twoSingleNumbers', twoSingleNumbers([1, 4, 2, 1, 3, 5, 6, 2, 3, 5]), [4, 6]);
  check('bitwiseComplement 8', bitwiseComplement(8), 7);
  check('bitwiseComplement 10', bitwiseComplement(10), 5);
  check('flipAndInvertMatrix', flipAndInvertMatrix([[1, 0, 1], [1, 1, 1], [0, 0, 0]]),
    [[0, 1, 0], [0, 0, 0], [1, 1, 1]]);
  summary();
}

module.exports = {
  findMissingNumber, singleNumber, twoSingleNumbers, bitwiseComplement,
  flipAndInvertMatrix,
};
