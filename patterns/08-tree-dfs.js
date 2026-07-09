// ============================================================================
// PATTERN 08 — TREE DEPTH-FIRST SEARCH
// Recognize: root-to-leaf paths; path sum, path sequence, count paths,
//            diameter, max path sum. Recurse carrying state; backtrack by
//            popping on the way up.  Time O(N) (some O(N^2)), space O(H).
// ============================================================================
const { buildTree, check, summary } = require('../lib/structures');

// Is there a root-to-leaf path summing to `sum`?
function hasPathSum(node, sum) {
  if (!node) return false;
  if (node.value === sum && !node.left && !node.right) return true;
  return hasPathSum(node.left, sum - node.value) ||
         hasPathSum(node.right, sum - node.value);
}

// All root-to-leaf paths summing to `sum`.
function allPathsForSum(root, sum) {
  const result = [];
  const dfs = (node, remaining, path) => {
    if (!node) return;
    path.push(node.value);
    if (node.value === remaining && !node.left && !node.right) {
      result.push([...path]);
    } else {
      dfs(node.left, remaining - node.value, path);
      dfs(node.right, remaining - node.value, path);
    }
    path.pop(); // backtrack
  };
  dfs(root, sum, []);
  return result;
}

// Sum of all root-to-leaf numbers (each path is a decimal number).
function sumOfPathNumbers(root) {
  const dfs = (node, pathNum) => {
    if (!node) return 0;
    pathNum = pathNum * 10 + node.value;
    if (!node.left && !node.right) return pathNum;
    return dfs(node.left, pathNum) + dfs(node.right, pathNum);
  };
  return dfs(root, 0);
}

// Is `sequence` a root-to-leaf path?
function hasPathSequence(root, sequence) {
  const dfs = (node, index) => {
    if (!node) return false;
    if (index >= sequence.length || node.value !== sequence[index]) return false;
    if (!node.left && !node.right && index === sequence.length - 1) return true;
    return dfs(node.left, index + 1) || dfs(node.right, index + 1);
  };
  return dfs(root, 0);
}

// Count all downward paths (any node to any descendant) summing to S.
function countPathsForSum(root, S) {
  const dfs = (node, path) => {
    if (!node) return 0;
    path.push(node.value);
    let count = 0, sum = 0;
    for (let i = path.length - 1; i >= 0; i--) {
      sum += path[i];
      if (sum === S) count++;
    }
    count += dfs(node.left, path) + dfs(node.right, path);
    path.pop(); // backtrack
    return count;
  };
  return dfs(root, []);
}

// Diameter: number of nodes on the longest path between two leaves.
function treeDiameter(root) {
  let diameter = 0;
  const height = (node) => {
    if (!node) return 0;
    const left = height(node.left);
    const right = height(node.right);
    diameter = Math.max(diameter, left + right + 1);
    return Math.max(left, right) + 1;
  };
  height(root);
  return diameter;
}

// Maximum path sum between any two nodes.
function maxPathSum(root) {
  let max = -Infinity;
  const dfs = (node) => {
    if (!node) return 0;
    const left = Math.max(dfs(node.left), 0);   // ignore negative contributions
    const right = Math.max(dfs(node.right), 0);
    max = Math.max(max, left + right + node.value);
    return Math.max(left, right) + node.value;
  };
  dfs(root);
  return max;
}

if (require.main === module) {
  const t = buildTree([12, 7, 1, 4, null, 10, 5]);
  check('hasPathSum true', hasPathSum(t, 23), true);   // 12 -> 7 -> 4
  check('hasPathSum false', hasPathSum(t, 16), false);
  check('allPathsForSum', allPathsForSum(buildTree([12, 7, 1, 4, null, 10, 5]), 23),
    [[12, 7, 4], [12, 1, 10]]);
  check('sumOfPathNumbers', sumOfPathNumbers(buildTree([1, 0, 1, 1, null, 6, 5])), 332);
  check('hasPathSequence true', hasPathSequence(buildTree([1, 0, 1, 1, null, 6, 5]), [1, 1, 6]), true);
  check('hasPathSequence false', hasPathSequence(buildTree([1, 0, 1, 1, null, 6, 5]), [1, 0, 7]), false);
  check('countPathsForSum', countPathsForSum(buildTree([12, 7, 1, 4, 5, 10, 5]), 11), 2);
  check('treeDiameter', treeDiameter(buildTree([1, 2, 3, null, null, 4, 5, 6, 7])), 5);
  check('maxPathSum', maxPathSum(buildTree([1, 2, 3])), 6);
  check('maxPathSum neg', maxPathSum(buildTree([-1, -3])), -1);
  summary();
}

module.exports = {
  hasPathSum, allPathsForSum, sumOfPathNumbers, hasPathSequence,
  countPathsForSum, treeDiameter, maxPathSum,
};
