// ============================================================================
// PATTERN 06 — IN-PLACE REVERSAL OF A LINKEDLIST (visualizer module)
// Mirrors patterns/06-linkedlist-reversal.js -> reverse
// ============================================================================
Patterns.register({
  id: 'linkedlist-reversal',
  number: '06',
  title: 'In-place LinkedList Reversal',
  recognize: 'reverse a list / sub-list in place; reverse in groups of k; rotate',
  problem: 'Reverse a LinkedList — reverse an entire singly linked list in place using three pointers (prev, cur, next) so no extra memory is needed; the same re-linking technique also reverses just a sub-list between two positions, reverses every k nodes in groups, and rotates a list by k (see patterns/06-linkedlist-reversal.js for those variants).',
  complexity: 'Time O(N) · Space O(1)',
  code: [
    "function reverse(head) {",
    "  let prev = null, cur = head;",
    "  while (cur) {",
    "    const next = cur.next;",
    "    cur.next = prev;",
    "    prev = cur;",
    "    cur = next;",
    "  }",
    "  return prev;",
    "}",
  ],

  build() {
    const values = [2, 4, 6, 8, 10];
    const steps = [];

    // ---- build the REAL linked list the algorithm operates on ----
    let head = null, tail = null;
    const realNodes = [];
    values.forEach((v) => {
      const node = { value: v, next: null };
      realNodes.push(node);
      if (!head) head = node; else tail.next = node;
      tail = node;
    });

    // Fixed physical slots for the visual: 0 = the ∅ terminator, 1..5 = n0..n4.
    // This array NEVER gets reordered — only the `links`/`labels` change.
    const vidx = new Map();
    realNodes.forEach((n, i) => vidx.set(n, i + 1));

    const nodeDefs = [
      { key: 'null', value: '∅' },
      { key: 'n0', value: 2 },
      { key: 'n1', value: 4 },
      { key: 'n2', value: 6 },
      { key: 'n3', value: 8 },
      { key: 'n4', value: 10 },
    ];

    // links[i] is the gap between nodeDefs[i] and nodeDefs[i+1]; mutated in
    // place as the real algorithm reassigns `cur.next`, so completed flips stay
    // reversed for the rest of the run.
    const linkState = [{}, {}, {}, {}, {}];
    const snapshotLinks = (activeIdx) => linkState.map((l, i) => ({ ...l, active: i === activeIdx }));

    const nodesFor = (prevVIdx, curVIdx) => nodeDefs.map((n, i) => {
      const labels = [];
      if (i === prevVIdx) labels.push('prev');
      if (i === curVIdx) labels.push('cur');
      return { key: n.key, value: n.value, cls: i === 0 ? 'dim' : '', labels };
    });

    // ---- run the REAL algorithm, tracking visual slot indices alongside it ----
    let prev = null, cur = head;
    let prevVIdx = 0, curVIdx = vidx.get(cur); // 0 = the ∅ node

    steps.push({
      line: 1,
      label: 'Setup',
      narration: `Three pointers: prev = ∅, cur = ${cur.value}. We'll walk the list once, flipping each node's next pointer to point back at prev as we pass it.`,
      view: {
        type: 'linkedList',
        nodes: nodesFor(prevVIdx, curVIdx),
        links: snapshotLinks(-1),
        caption: `prev = ∅, cur = ${cur.value}`,
        note: 'List so far (unchanged): 2 -> 4 -> 6 -> 8 -> 10 -> ∅',
      },
    });

    while (cur) {
      const curValue = cur.value;
      const next = cur.next;
      const nextVIdx = next ? vidx.get(next) : 0;

      const forwardGap = curVIdx;   // old cur -> next link, about to go stale
      const backwardGap = prevVIdx; // becomes the new reversed prev <- cur link

      cur.next = prev; // <-- the pivotal line being visualized: cur.next = prev

      if (forwardGap <= 4) linkState[forwardGap] = { dim: true };
      linkState[backwardGap] = { reversed: true };

      // the value cur.next now points at (the OLD prev, i.e. nodeDefs[backwardGap])
      const pointsAtValue = backwardGap === 0 ? '∅' : nodeDefs[backwardGap].value;

      // advance pointers, mirroring `prev = cur; cur = next;`
      prev = cur;
      cur = next;
      const newPrevVIdx = curVIdx;
      const newCurVIdx = nextVIdx;

      const curLabelValue = cur ? cur.value : 'null';

      steps.push({
        line: 4,
        label: `Reverse link · cur was ${curValue}`,
        narration: cur
          ? `cur.next = prev: ${curValue} now points back to ${pointsAtValue}. Advancing, prev = ${curValue} and cur = ${curLabelValue}.`
          : `cur.next = prev: ${curValue} now points back to ${pointsAtValue}. Advancing, prev = ${curValue} and cur = null — the while loop ends.`,
        view: {
          type: 'linkedList',
          nodes: nodesFor(newPrevVIdx, newCurVIdx),
          links: snapshotLinks(backwardGap),
          caption: `prev = ${curValue}, cur = ${curLabelValue}`,
          note: `Cached next before overwriting: next = ${next ? next.value : 'null'}`,
        },
      });

      prevVIdx = newPrevVIdx;
      curVIdx = newCurVIdx;
    }

    steps.push({
      line: 8,
      label: 'Done',
      narration: `cur is null, so the loop exits and we return prev — the new head, ${prev.value}. Reading the reversed chain: ${values.slice().reverse().join(' -> ')} -> ∅.`,
      view: {
        type: 'linkedList',
        nodes: nodesFor(prevVIdx, curVIdx),
        links: snapshotLinks(-1),
        caption: `return prev  ·  new head = ${prev.value}`,
        note: `Reversed list: ${values.slice().reverse().join(', ')}`,
      },
    });

    return steps;
  },
});
