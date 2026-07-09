// ============================================================================
// PATTERN 08 — TREE DEPTH-FIRST SEARCH (visualizer module)
// Mirrors patterns/08-tree-dfs.js -> allPathsForSum
// ============================================================================
Patterns.register({
  id: 'tree-dfs',
  number: '08',
  title: 'Tree DFS',
  recognize: 'root-to-leaf paths; path sum, path sequence, count paths, diameter, max path sum',
  problem: 'Path Sum II — find all root-to-leaf paths whose values sum to a target, using recursion that carries the running remainder and backtracks by popping the path array on the way back up (the same pattern also covers tree diameter and max path sum — see source file).',
  complexity: 'Time O(N) (some variants O(N^2)) · Space O(H) for the recursion stack',
  code: [
    "function allPathsForSum(root, sum) {",
    "  const result = [];",
    "  const dfs = (node, remaining, path) => {",
    "    if (!node) return;",
    "    path.push(node.value);",
    "    if (node.value === remaining && !node.left && !node.right) {",
    "      result.push([...path]);",
    "    } else {",
    "      dfs(node.left, remaining - node.value, path);",
    "      dfs(node.right, remaining - node.value, path);",
    "    }",
    "    path.pop(); // backtrack",
    "  };",
    "  dfs(root, sum, []);",
    "  return result;",
    "}",
  ],

  build() {
    const tree = {
      id: 'a', value: 12,
      left: { id: 'b', value: 7, left: { id: 'd', value: 4, left: null, right: null }, right: null },
      right: { id: 'c', value: 1, left: { id: 'e', value: 10, left: null, right: null }, right: { id: 'f', value: 5, left: null, right: null } },
    };
    const target = 23;
    const steps = [];

    // --- real state driven by the actual recursion below (not hand-scripted) ---
    const result = [];      // completed paths, like the real `result`
    const path = [];        // current path VALUES, like the real `path`
    const idPath = [];      // parallel array of node ids (for highlighting)
    const visited = new Set(); // ids fully backtracked out of

    // Normal per-step highlights: visited nodes dim, ancestors still on the
    // call stack get 'path', and the node just entered/being processed gets
    // 'active'.
    const computeHighlights = (activeId) => {
      const h = {};
      visited.forEach((id) => { h[id] = 'visited'; });
      idPath.forEach((id) => { h[id] = 'path'; });
      if (activeId) h[activeId] = 'active';
      return h;
    };

    // Highlights for the single step right after a leaf match: the whole
    // current path (root down to the matching leaf) lights up as 'match'.
    const computeMatchHighlights = () => {
      const h = {};
      visited.forEach((id) => { h[id] = 'visited'; });
      idPath.forEach((id) => { h[id] = 'match'; });
      return h;
    };

    const sidePanel = () => ({ title: 'Path (sum so far)', items: path.map(String) });
    const foundStr = () => JSON.stringify(result);

    steps.push({
      line: 13,
      label: 'Setup',
      narration: `Call dfs(root, remaining=${target}, path=[]). We'll recurse root-to-leaf, tracking the running remainder and the path so far, and record any path whose sum hits ${target} exactly at a leaf.`,
      view: {
        type: 'tree',
        tree,
        highlights: {},
        sidePanel: { title: 'Path (sum so far)', items: [] },
        caption: `allPathsForSum(root, ${target})`,
        note: `remaining to find: ${target} · found so far: []`,
      },
    });

    // Real recursive DFS, instrumented with step-pushing at node-entry,
    // leaf-match, and backtrack.
    const dfs = (node, remaining) => {
      if (!node) return;

      path.push(node.value);
      idPath.push(node.id);

      const nextRemaining = remaining - node.value;
      const isLeaf = !node.left && !node.right;

      steps.push({
        line: 4,
        label: `Enter node ${node.value}`,
        narration: `Enter node ${node.value} (path ${path.join('→')}). remaining coming in is ${remaining}${isLeaf ? `, and this is a leaf` : ''}.`,
        view: {
          type: 'tree',
          tree,
          highlights: computeHighlights(node.id),
          sidePanel: sidePanel(),
          caption: `dfs(${node.value}, remaining=${remaining})`,
          note: `remaining to find: ${remaining} - ${node.value} = ${nextRemaining} · found so far: ${foundStr()}`,
        },
      });

      if (node.value === remaining && isLeaf) {
        result.push([...path]);
        steps.push({
          line: 6,
          label: `Leaf match!`,
          narration: `Enter node ${node.value} (path ${path.join('→')}). remaining is ${remaining}, and node.value is ${node.value}, and it's a leaf — path sums to ${target}! Record [${path.join(',')}].`,
          view: {
            type: 'tree',
            tree,
            highlights: computeMatchHighlights(),
            sidePanel: sidePanel(),
            caption: `dfs(${node.value}, remaining=${remaining})`,
            note: `remaining to find: 0 · found so far: ${foundStr()}`,
          },
        });
      } else {
        dfs(node.left, nextRemaining);
        dfs(node.right, nextRemaining);
      }

      steps.push({
        line: 11,
        label: `Backtrack from ${node.value}`,
        narration: `Backtracking out of node ${node.value}. Pop it off the path — path is now [${path.slice(0, -1).join(',')}].`,
        view: {
          type: 'tree',
          tree,
          highlights: computeHighlights(node.id),
          sidePanel: sidePanel(),
          caption: `dfs(${node.value}, remaining=${remaining}) returning`,
          note: `found so far: ${foundStr()}`,
        },
      });

      idPath.pop();
      path.pop();
      visited.add(node.id);
    };

    dfs(tree, target);

    steps.push({
      line: 14,
      label: 'Done',
      narration: `dfs has returned all the way to the root. The paths that sum to ${target} are [${result.map((p) => `[${p.join(',')}]`).join(', ')}].`,
      view: {
        type: 'tree',
        tree,
        highlights: computeHighlights(null),
        sidePanel: { title: 'Path (sum so far)', items: [] },
        caption: `return result`,
        note: `found so far: ${foundStr()}`,
      },
    });

    return steps;
  },
});
