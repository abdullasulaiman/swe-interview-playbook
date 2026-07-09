// ============================================================================
// PATTERN 10 — SUBSETS
// Recognize: "all subsets / permutations / combinations", generate parentheses,
//            all abbreviations. BFS build-up: extend every existing partial
//            result with each new element.  Subsets O(N*2^N), perms O(N*N!).
// ============================================================================
const { check, summary } = require('../lib/structures');

// All subsets of a set with distinct elements.
function subsets(nums) {
  const result = [[]];
  for (const num of nums) {
    const n = result.length;
    for (let i = 0; i < n; i++) result.push([...result[i], num]);
  }
  return result;
}

// All distinct subsets when the input may contain duplicates.
function subsetsWithDuplicates(nums) {
  nums.sort((a, b) => a - b);
  const result = [[]];
  let start = 0;
  for (let i = 0; i < nums.length; i++) {
    // if current == previous, only extend subsets added in the previous step
    const from = (i > 0 && nums[i] === nums[i - 1]) ? start : 0;
    const end = result.length;
    start = end;
    for (let j = from; j < end; j++) result.push([...result[j], nums[i]]);
  }
  return result;
}

// All permutations of distinct numbers (BFS: insert num at every position).
function permutations(nums) {
  let perms = [[]];
  for (const num of nums) {
    const next = [];
    for (const perm of perms) {
      for (let i = 0; i <= perm.length; i++) {
        const copy = [...perm];
        copy.splice(i, 0, num);
        next.push(copy);
      }
    }
    perms = next;
  }
  return perms;
}

// All strings from toggling the case of each letter (digits unchanged).
function letterCasePermutations(str) {
  let perms = [''];
  for (const ch of str) {
    const next = [];
    for (const p of perms) {
      if (ch >= '0' && ch <= '9') next.push(p + ch);
      else { next.push(p + ch.toLowerCase()); next.push(p + ch.toUpperCase()); }
    }
    perms = next;
  }
  return perms;
}

// All combinations of n pairs of balanced parentheses.
function generateParentheses(n) {
  const result = [];
  const backtrack = (current, open, close) => {
    if (current.length === 2 * n) { result.push(current); return; }
    if (open < n) backtrack(current + '(', open + 1, close);
    if (close < open) backtrack(current + ')', open, close + 1);
  };
  backtrack('', 0, 0);
  return result;
}

// All distinct results from adding parentheses to an expression (memoized
// divide-and-conquer: split at every operator, combine left × right).
function diffWaysToCompute(input) {
  const memo = new Map();
  const solve = (expr) => {
    if (memo.has(expr)) return memo.get(expr);
    if (/^\d+$/.test(expr)) return [parseInt(expr, 10)];
    const res = [];
    for (let i = 0; i < expr.length; i++) {
      const ch = expr[i];
      if (ch === '+' || ch === '-' || ch === '*') {
        for (const l of solve(expr.slice(0, i))) {
          for (const r of solve(expr.slice(i + 1))) {
            res.push(ch === '+' ? l + r : ch === '-' ? l - r : l * r);
          }
        }
      }
    }
    memo.set(expr, res);
    return res;
  };
  return solve(input).sort((a, b) => a - b);
}

// Count of structurally unique BSTs storing values 1..n (Catalan numbers).
function countUniqueBSTs(n) {
  const dp = new Array(n + 1).fill(0);
  dp[0] = dp[1] = 1;
  for (let nodes = 2; nodes <= n; nodes++) {
    for (let root = 1; root <= nodes; root++) {
      dp[nodes] += dp[root - 1] * dp[nodes - root]; // left subtrees × right subtrees
    }
  }
  return dp[n];
}

if (require.main === module) {
  check('subsets', subsets([1, 5, 3]),
    [[], [1], [5], [1, 5], [3], [1, 3], [5, 3], [1, 5, 3]]);
  check('subsetsWithDuplicates', subsetsWithDuplicates([1, 3, 3]),
    [[], [1], [3], [1, 3], [3, 3], [1, 3, 3]]);
  check('permutations count', permutations([1, 3, 5]).length, 6);
  check('permutations', permutations([1, 2]), [[2, 1], [1, 2]]);
  check('letterCasePermutations', letterCasePermutations('a1b'),
    ['a1b', 'a1B', 'A1b', 'A1B']);
  check('generateParentheses', generateParentheses(2),
    ['(())', '()()']);
  check('diffWaysToCompute', diffWaysToCompute('2*3-4-5'), [-12, -7, -3, 7, 8]);
  check('countUniqueBSTs', countUniqueBSTs(3), 5);
  summary();
}

module.exports = {
  subsets, subsetsWithDuplicates, permutations, letterCasePermutations,
  generateParentheses, diffWaysToCompute, countUniqueBSTs,
};
