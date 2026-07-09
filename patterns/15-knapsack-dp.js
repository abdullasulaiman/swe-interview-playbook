// ============================================================================
// PATTERN 15 — 0/1 KNAPSACK (DYNAMIC PROGRAMMING)   (not in the PDF)
// Recognize: choose a subset under a capacity/target; "can we make sum S",
//            "max value within weight W", partition into equal sums. Each item
//            is taken once. Build a DP table over (items, capacity).
//            Time O(N * C), space O(C) with the rolling 1-D array.
// ============================================================================
const { check, summary } = require('../lib/structures');

// Max profit choosing items (each once) without exceeding capacity.
function solveKnapsack(profits, weights, capacity) {
  const dp = new Array(capacity + 1).fill(0);
  for (let i = 0; i < profits.length; i++) {
    // iterate capacity downward so each item is used at most once
    for (let c = capacity; c >= weights[i]; c--) {
      dp[c] = Math.max(dp[c], profits[i] + dp[c - weights[i]]);
    }
  }
  return dp[capacity];
}

// Can the set be partitioned into two subsets of equal sum?
function canPartition(nums) {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % 2 !== 0) return false;
  return subsetSum(nums, total / 2);
}

// Is there a subset summing exactly to `target`?
function subsetSum(nums, target) {
  const dp = new Array(target + 1).fill(false);
  dp[0] = true;
  for (const num of nums) {
    for (let s = target; s >= num; s--) {
      dp[s] = dp[s] || dp[s - num];
    }
  }
  return dp[target];
}

// Number of subsets summing exactly to `target`.
function countSubsetSum(nums, target) {
  const dp = new Array(target + 1).fill(0);
  dp[0] = 1;
  for (const num of nums) {
    for (let s = target; s >= num; s--) {
      dp[s] += dp[s - num];
    }
  }
  return dp[target];
}

// Minimum difference between the sums of two subsets.
function minSubsetSumDifference(nums) {
  const total = nums.reduce((a, b) => a + b, 0);
  const half = Math.floor(total / 2);
  const dp = new Array(half + 1).fill(false);
  dp[0] = true;
  for (const num of nums) {
    for (let s = half; s >= num; s--) dp[s] = dp[s] || dp[s - num];
  }
  for (let s = half; s >= 0; s--) {
    if (dp[s]) return total - 2 * s; // s is the largest achievable sum <= total/2
  }
  return total;
}

// Ways to assign + / - to reach `target` (Target Sum) — reduces to a subset sum.
function targetSum(nums, target) {
  const total = nums.reduce((a, b) => a + b, 0);
  if (Math.abs(target) > total || (total + target) % 2 !== 0) return 0;
  return countSubsetSum(nums, (total + target) / 2);
}

if (require.main === module) {
  check('solveKnapsack', solveKnapsack([1, 6, 10, 16], [1, 2, 3, 5], 7), 22);
  check('solveKnapsack cap6', solveKnapsack([1, 6, 10, 16], [1, 2, 3, 5], 6), 17);
  check('canPartition true', canPartition([1, 2, 3, 4]), true);
  check('canPartition false', canPartition([1, 1, 3, 4, 7]), true); // 1+3+4 = 1+7
  check('canPartition odd', canPartition([2, 3, 4, 6]), false); // total 15 is odd
  check('subsetSum true', subsetSum([1, 2, 3, 7], 6), true);
  check('subsetSum false', subsetSum([1, 3, 4, 8], 6), false);
  check('countSubsetSum', countSubsetSum([1, 1, 2, 3], 4), 3);
  check('minSubsetSumDifference', minSubsetSumDifference([1, 2, 3, 9]), 3);
  check('minSubsetSumDifference 2', minSubsetSumDifference([1, 3, 100, 4]), 92);
  check('targetSum', targetSum([1, 1, 2, 3], 1), 3);
  summary();
}

module.exports = {
  solveKnapsack, canPartition, subsetSum, countSubsetSum,
  minSubsetSumDifference, targetSum,
};
