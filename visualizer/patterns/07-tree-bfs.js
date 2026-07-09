// ============================================================================
// PATTERN 07 — TREE BREADTH-FIRST SEARCH (visualizer module)
// Mirrors patterns/07-tree-bfs.js -> levelOrder
// ============================================================================
Patterns.register({
  id: 'tree-bfs',
  number: '07',
  title: 'Tree BFS',
  recognize: 'level-by-level tree work; level order, per-level value, min depth, right/left view, connect siblings, zigzag',
  problem: 'Level Order Traversal — group a binary tree\'s node values level by level using a queue, freezing `size = queue.length` at the top of each pass so exactly that many nodes are dequeued (and their children enqueued) before the next level starts (the same queue skeleton also drives zigzag order, level averages, min depth, right-side view, and connecting level siblings — see patterns/07-tree-bfs.js).',
  complexity: 'Time O(N) · Space O(W) where W is the tree\'s max width',
  code: [
    "function levelOrder(root) {",
    "  const result = [];",
    "  if (!root) return result;",
    "  const queue = [root];",
    "  while (queue.length) {",
    "    const size = queue.length, level = [];",
    "    for (let i = 0; i < size; i++) {",
    "      const node = queue.shift();",
    "      level.push(node.value);",
    "      if (node.left) queue.push(node.left);",
    "      if (node.right) queue.push(node.right);",
    "    }",
    "    result.push(level);",
    "  }",
    "  return result;",
    "}",
  ],

  build() {
    const tree = {
      id: 'a', value: 12,
      left: { id: 'b', value: 7, left: { id: 'd', value: 9, left: null, right: null }, right: { id: 'e', value: 2, left: null, right: null } },
      right: { id: 'c', value: 1, left: { id: 'f', value: 10, left: null, right: null }, right: { id: 'g', value: 5, left: null, right: null } },
    };

    const steps = [];
    const result = [];
    const visited = new Set();
    let activeId = null;

    const highlightsFor = () => {
      const h = {};
      visited.forEach((id) => { h[id] = 'visited'; });
      queue.forEach((n) => { h[n.id] = 'queued'; });
      if (activeId) h[activeId] = 'active';
      return h;
    };

    const sidePanel = () => ({
      title: 'Queue',
      items: queue.map((n) => String(n.value)),
    });

    const resultStr = () => '[' + result.map((lvl) => '[' + lvl.join(',') + ']').join(', ') + ']';

    const pushStep = (line, label, narration, note) => {
      steps.push({
        line,
        label,
        narration,
        view: {
          type: 'tree',
          tree,
          highlights: highlightsFor(),
          sidePanel: sidePanel(),
          caption: 'levelOrder(root)',
          note,
        },
      });
    };

    // ---- real BFS, instrumented -------------------------------------------
    const queue = [tree];

    pushStep(3, 'Setup', 'Push the root (12) onto the queue. result = [] so far.', 'result = []');

    while (queue.length) {
      const size = queue.length;
      const level = [];

      pushStep(
        5,
        `Freeze level size · size = ${size}`,
        `queue.length is frozen at size=${size} for this pass — exactly ${size} node${size === 1 ? '' : 's'} belong to the current level, even though children get pushed onto this same queue below.`,
        `queue = [${queue.map((n) => n.value).join(', ')}]`
      );

      for (let i = 0; i < size; i++) {
        if (activeId) visited.add(activeId);
        const node = queue.shift();
        activeId = node.id;
        level.push(node.value);

        pushStep(
          7,
          `Dequeue · node ${node.value}`,
          `Dequeue node ${node.value} (i=${i} of this level) and push its value onto level. level = [${level.join(', ')}].`,
          `queue = [${queue.map((n) => n.value).join(', ')}]`
        );

        if (node.left) {
          queue.push(node.left);
          pushStep(
            9,
            `Enqueue left · ${node.left.value}`,
            `Node ${node.value} has a left child (${node.left.value}) — push it onto the queue for the next level.`,
            `queue = [${queue.map((n) => n.value).join(', ')}]`
          );
        }
        if (node.right) {
          queue.push(node.right);
          pushStep(
            10,
            `Enqueue right · ${node.right.value}`,
            `Node ${node.value} has a right child (${node.right.value}) — push it onto the queue for the next level.`,
            `queue = [${queue.map((n) => n.value).join(', ')}]`
          );
        }
      }

      result.push(level);

      pushStep(
        12,
        `Level complete · [${level.join(', ')}]`,
        `All ${size} node${size === 1 ? '' : 's'} of this level are processed. result.push([${level.join(', ')}]).`,
        `levels so far: ${resultStr()}`
      );
    }

    if (activeId) visited.add(activeId);
    activeId = null;

    pushStep(
      14,
      'Done',
      `The queue is empty — every node has been visited level by level. Return result = ${resultStr()}.`,
      `return ${resultStr()}`
    );

    return steps;
  },
});
