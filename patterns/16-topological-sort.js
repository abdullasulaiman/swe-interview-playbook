// ============================================================================
// PATTERN 16 — TOPOLOGICAL SORT   (not in the PDF; standard Grokking pattern)
// Recognize: ordering with dependencies / prerequisites, "can all tasks finish",
//            build a valid order, cycle detection in a directed graph, alien
//            dictionary. Kahn's algorithm: repeatedly emit nodes with in-degree
//            0.  Time O(V + E).  If fewer than V nodes are emitted, there's a cycle.
// ============================================================================
const { check, summary } = require('../lib/structures');

// Topological order of `vertexCount` nodes given directed edges [from, to].
// Returns [] if the graph has a cycle.
function topologicalSort(vertexCount, edges) {
  const inDegree = new Array(vertexCount).fill(0);
  const graph = Array.from({ length: vertexCount }, () => []);
  for (const [from, to] of edges) { graph[from].push(to); inDegree[to]++; }
  const queue = [];
  for (let i = 0; i < vertexCount; i++) if (inDegree[i] === 0) queue.push(i);
  const order = [];
  while (queue.length) {
    const node = queue.shift();
    order.push(node);
    for (const next of graph[node]) if (--inDegree[next] === 0) queue.push(next);
  }
  return order.length === vertexCount ? order : []; // [] => cycle
}

// Can all tasks finish given prerequisites [task, prerequisite]?
function canFinishTasks(taskCount, prerequisites) {
  const edges = prerequisites.map(([task, pre]) => [pre, task]); // pre -> task
  return topologicalSort(taskCount, edges).length === taskCount;
}

// A valid order to finish all tasks ([] if impossible).
function findTaskOrder(taskCount, prerequisites) {
  const edges = prerequisites.map(([task, pre]) => [pre, task]);
  return topologicalSort(taskCount, edges);
}

// Order of letters in an alien language from a sorted word list ('' if invalid).
function alienDictionaryOrder(words) {
  const graph = new Map();
  const inDegree = new Map();
  for (const word of words) for (const ch of word) {
    if (!graph.has(ch)) { graph.set(ch, new Set()); inDegree.set(ch, 0); }
  }
  for (let i = 0; i < words.length - 1; i++) {
    const w1 = words[i], w2 = words[i + 1];
    const len = Math.min(w1.length, w2.length);
    let j = 0;
    for (; j < len; j++) {
      if (w1[j] !== w2[j]) {
        if (!graph.get(w1[j]).has(w2[j])) {
          graph.get(w1[j]).add(w2[j]);
          inDegree.set(w2[j], inDegree.get(w2[j]) + 1);
        }
        break;
      }
    }
    // invalid: a longer word appears before its own prefix ("abc" before "ab")
    if (j === len && w1.length > w2.length) return '';
  }
  const queue = [];
  for (const [ch, deg] of inDegree) if (deg === 0) queue.push(ch);
  queue.sort(); // deterministic order among equal candidates
  let order = '';
  while (queue.length) {
    const ch = queue.shift();
    order += ch;
    const nexts = [...graph.get(ch)].sort();
    for (const next of nexts) {
      inDegree.set(next, inDegree.get(next) - 1);
      if (inDegree.get(next) === 0) { queue.push(next); queue.sort(); }
    }
  }
  return order.length === inDegree.size ? order : ''; // cycle => ''
}

if (require.main === module) {
  check('topologicalSort', topologicalSort(4, [[3, 2], [3, 0], [2, 0], [2, 1]]),
    [3, 2, 0, 1]);
  check('topologicalSort cycle', topologicalSort(3, [[0, 1], [1, 2], [2, 0]]), []);
  check('canFinishTasks true', canFinishTasks(3, [[1, 0], [2, 1]]), true);
  check('canFinishTasks false', canFinishTasks(2, [[1, 0], [0, 1]]), false);
  check('findTaskOrder', findTaskOrder(3, [[1, 0], [2, 0]]), [0, 1, 2]);
  check('alienDictionaryOrder', alienDictionaryOrder(['ba', 'bc', 'ac', 'cab']), 'bac');
  check('alienDictionaryOrder invalid', alienDictionaryOrder(['abc', 'ab']), '');
  summary();
}

module.exports = {
  topologicalSort, canFinishTasks, findTaskOrder, alienDictionaryOrder,
};
