// ============================================================================
// PATTERN 16 — TOPOLOGICAL SORT (visualizer module)
// Mirrors patterns/16-topological-sort.js -> topologicalSort (Kahn's algorithm)
// ============================================================================
Patterns.register({
  id: 'topological-sort',
  number: '16',
  title: 'Topological Sort',
  recognize: 'dependencies/prerequisites, "can all tasks finish", "find a valid build order", alien dictionary — a DAG where some things must come before others',
  problem: "Kahn's algorithm on a 6-vertex DAG with edges 5→2, 5→0, 4→0, 4→1, 2→3, 3→1. Repeatedly emit a vertex with in-degree 0 (no unmet prerequisites), then \"remove\" it by decrementing its neighbors' in-degrees. If every vertex gets emitted, that emission order is a valid topological order.",
  complexity: 'Time O(V + E) · Space O(V + E)',
  code: [
    'function topologicalSort(vertexCount, edges) {',
    '  const inDegree = new Array(vertexCount).fill(0);',
    '  const graph = Array.from({ length: vertexCount }, () => []);',
    '  for (const [from, to] of edges) { graph[from].push(to); inDegree[to]++; }',
    '  const queue = [];',
    '  for (let i = 0; i < vertexCount; i++) if (inDegree[i] === 0) queue.push(i);',
    '  const order = [];',
    '  while (queue.length) {',
    '    const node = queue.shift();',
    '    order.push(node);',
    '    for (const next of graph[node]) if (--inDegree[next] === 0) queue.push(next);',
    '  }',
    "  return order.length === vertexCount ? order : []; // [] => cycle",
    '}',
  ],

  build() {
    const vertexCount = 6;
    const edges = [[5, 2], [5, 0], [4, 0], [4, 1], [2, 3], [3, 1]];
    const POS = {
      4: { x: 70, y: 34 }, 5: { x: 270, y: 34 },
      0: { x: 160, y: 112 }, 2: { x: 316, y: 112 },
      1: { x: 100, y: 196 }, 3: { x: 246, y: 196 },
    };
    const steps = [];

    const inDegree = new Array(vertexCount).fill(0);
    const graph = Array.from({ length: vertexCount }, () => []);
    for (const [from, to] of edges) { graph[from].push(to); inDegree[to]++; }

    const queue = [];
    const order = [];
    const state = {}; // node -> '', 'queued', 'active', 'match'

    const view = (activeEdgesFrom, dimEdgesFrom, note) => ({
      type: 'graph',
      width: 380,
      height: 240,
      nodes: Array.from({ length: vertexCount }, (_, i) => ({
        id: i,
        label: i,
        x: POS[i].x,
        y: POS[i].y,
        cls: state[i] || '',
        badge: state[i] === 'match' ? '✓' : `in:${inDegree[i]}`,
      })),
      edges: edges.map(([f, t]) => ({
        from: f, to: t,
        cls: f === activeEdgesFrom ? 'active' : (dimEdgesFrom.has(f) ? 'dim' : ''),
      })),
      sidePanel: { title: 'order', items: order.map((v, i) => ({ key: 'o' + v, text: `${i + 1}. node ${v}` })) },
      caption: `queue = [${queue.join(', ')}]`,
      note,
    });

    const processed = new Set();

    steps.push({
      line: 3,
      label: 'Setup — count in-degrees',
      narration: 'Build the adjacency list and count each vertex\'s in-degree (how many prerequisites point AT it): node 0 has 2, node 1 has 2, node 2 has 1, node 3 has 1 — and nodes 4 and 5 have none.',
      view: view(-1, processed, 'inDegree = [2, 2, 1, 1, 0, 0]'),
    });

    for (let i = 0; i < vertexCount; i++) if (inDegree[i] === 0) { queue.push(i); state[i] = 'queued'; }
    steps.push({
      line: 5,
      label: 'Seed the queue',
      narration: `Vertices with in-degree 0 have no unmet prerequisites — they can go first. Queue nodes ${queue.join(' and ')}.`,
      view: view(-1, processed, 'sources found'),
    });

    while (queue.length) {
      const node = queue.shift();
      order.push(node);
      state[node] = 'active';

      const targets = graph[node];
      steps.push({
        line: 9,
        label: `emit node ${node}`,
        narration: `Dequeue node ${node} and append it to the order — position ${order.length}. ` +
          (targets.length
            ? `Now "remove" it: each edge out of ${node} (to ${targets.join(', ')}) represents a prerequisite that is now satisfied.`
            : `It has no outgoing edges, so nothing else is unblocked by it.`),
        view: view(node, processed, `order.push(${node})`),
      });

      const unblocked = [];
      for (const next of graph[node]) {
        if (--inDegree[next] === 0) { queue.push(next); state[next] = 'queued'; unblocked.push(next); }
      }
      processed.add(node);
      state[node] = 'match';
      steps.push({
        line: 10,
        label: `node ${node} done`,
        narration: (targets.length
          ? `Decrement in-degrees of ${targets.join(', ')}. `
          : '') +
          (unblocked.length
            ? `Node${unblocked.length > 1 ? 's' : ''} ${unblocked.join(', ')} just hit in-degree 0 — all prerequisites met, into the queue.`
            : `No vertex dropped to in-degree 0 this time.`),
        view: view(-1, processed, unblocked.length ? `queued: ${unblocked.join(', ')}` : 'no new sources'),
      });
    }

    steps.push({
      line: 12,
      label: 'Done',
      narration: `All ${vertexCount} vertices emitted: order = [${order.join(', ')}] — every edge points forward in this sequence. If a cycle existed, some vertices would never reach in-degree 0 and order.length < vertexCount would signal it.`,
      view: view(-1, processed, `return [${order.join(', ')}]`),
    });

    return steps;
  },
});
