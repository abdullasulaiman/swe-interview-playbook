// ============================================================================
// PATTERN 07 — TREE BREADTH-FIRST SEARCH
// Recognize: level-by-level tree work; level order, per-level value, min depth,
//            right/left view, connect siblings, zigzag. Queue + freeze the
//            level size at the top of each loop.  Time O(N), space O(W).
// ============================================================================
const { buildTree, check, summary } = require('../lib/structures');

// Level-order traversal: array of levels.
function levelOrder(root) {
  const result = [];
  if (!root) return result;
  const queue = [root];
  while (queue.length) {
    const size = queue.length, level = [];
    for (let i = 0; i < size; i++) {
      const node = queue.shift();
      level.push(node.value);
      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);
    }
    result.push(level);
  }
  return result;
}

// Levels bottom-up.
function reverseLevelOrder(root) {
  const result = [];
  if (!root) return result;
  const queue = [root];
  while (queue.length) {
    const size = queue.length, level = [];
    for (let i = 0; i < size; i++) {
      const node = queue.shift();
      level.push(node.value);
      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);
    }
    result.unshift(level);
  }
  return result;
}

// Zigzag (boustrophedon) level order.
function zigzagLevelOrder(root) {
  const result = [];
  if (!root) return result;
  const queue = [root];
  let leftToRight = true;
  while (queue.length) {
    const size = queue.length, level = [];
    for (let i = 0; i < size; i++) {
      const node = queue.shift();
      if (leftToRight) level.push(node.value);
      else level.unshift(node.value);
      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);
    }
    result.push(level);
    leftToRight = !leftToRight;
  }
  return result;
}

// Average value per level.
function levelAverages(root) {
  const result = [];
  if (!root) return result;
  const queue = [root];
  while (queue.length) {
    const size = queue.length;
    let sum = 0;
    for (let i = 0; i < size; i++) {
      const node = queue.shift();
      sum += node.value;
      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);
    }
    result.push(sum / size);
  }
  return result;
}

// Minimum depth (levels to the nearest leaf).
function minDepth(root) {
  if (!root) return 0;
  const queue = [root];
  let depth = 0;
  while (queue.length) {
    depth++;
    const size = queue.length;
    for (let i = 0; i < size; i++) {
      const node = queue.shift();
      if (!node.left && !node.right) return depth;
      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);
    }
  }
  return depth;
}

// Right-side view (rightmost node of each level).
function rightView(root) {
  const result = [];
  if (!root) return result;
  const queue = [root];
  while (queue.length) {
    const size = queue.length;
    for (let i = 0; i < size; i++) {
      const node = queue.shift();
      if (i === size - 1) result.push(node.value);
      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);
    }
  }
  return result;
}

// Connect each node to its level-order sibling via `.next`; return the root.
// Helper below reads those pointers back out level-by-level to verify.
function connectLevelSiblings(root) {
  if (!root) return root;
  const queue = [root];
  while (queue.length) {
    const size = queue.length;
    let prev = null;
    for (let i = 0; i < size; i++) {
      const node = queue.shift();
      if (prev) prev.next = node;
      prev = node;
      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);
    }
  }
  return root;
}

function readNextPointers(root) {
  const out = [];
  let levelStart = root;
  while (levelStart) {
    const level = [];
    let cur = levelStart;
    let nextStart = null;
    while (cur) {
      level.push(cur.value);
      if (!nextStart) nextStart = cur.left || cur.right;
      cur = cur.next;
    }
    out.push(level);
    levelStart = nextStart;
  }
  return out;
}

if (require.main === module) {
  const t = buildTree([12, 7, 1, 9, 2, 10, 5]);
  check('levelOrder', levelOrder(t), [[12], [7, 1], [9, 2, 10, 5]]);
  check('reverseLevelOrder', reverseLevelOrder(t), [[9, 2, 10, 5], [7, 1], [12]]);
  check('zigzagLevelOrder', zigzagLevelOrder(buildTree([1, 2, 3, 4, 5, 6, 7])),
    [[1], [3, 2], [4, 5, 6, 7]]);
  check('levelAverages', levelAverages(t), [12, 4, 6.5]);
  check('minDepth', minDepth(buildTree([12, 7, 1, null, null, 10, 5])), 2);
  check('rightView', rightView(t), [12, 1, 5]);
  check('connectLevelSiblings', readNextPointers(connectLevelSiblings(buildTree([12, 7, 1, 9, 2, 10, 5]))),
    [[12], [7, 1], [9, 2, 10, 5]]);
  summary();
}

module.exports = {
  levelOrder, reverseLevelOrder, zigzagLevelOrder, levelAverages, minDepth,
  rightView, connectLevelSiblings,
};
