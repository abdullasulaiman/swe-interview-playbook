// ============================================================================
// PATTERN 03 — FAST & SLOW POINTERS (visualizer module)
// Mirrors patterns/03-fast-slow-pointers.js -> middleOfList
// ============================================================================
Patterns.register({
  id: 'fast-slow-pointers',
  number: '03',
  title: 'Fast & Slow Pointers',
  recognize: 'linked list / cyclic sequence; cycle detection, find middle, palindrome list, happy number',
  problem: 'Middle of the Linked List — find the middle node of a singly linked list in one pass by walking a slow pointer 1 node at a time and a fast pointer 2 nodes at a time; the same 1x/2x-speed trick (see source file) also detects cycles, checks whether a list is a palindrome, and solves the "happy number" problem.',
  complexity: 'Time O(N) · Space O(1)',
  code: [
    "function middleOfList(head) {",
    "  let slow = head, fast = head;",
    "  while (fast && fast.next) { slow = slow.next; fast = fast.next.next; }",
    "  return slow;",
    "}",
  ],

  build() {
    const values = [1, 2, 3, 4, 5, 6];
    // Represent the list as a plain array of node objects; `next` is an index
    // into this array (or null for the tail), mirroring real node.next links.
    const nodes = values.map((v, i) => ({
      key: 'n' + i,
      value: v,
      next: i < values.length - 1 ? i + 1 : null,
    }));

    const steps = [];

    // Build the linkedList view for a given (slow index, "fast display" index,
    // optional match index). fastDisplay is where the fast pointer's tag is
    // drawn — it stays pinned to the last real node fast has visited even in
    // the step where fast's true value becomes null (fast ran off the list).
    const nodesFor = (slowIdx, fastDisplayIdx, matchIdx) => nodes.map((n, i) => {
      const labels = [];
      if (i === slowIdx) labels.push('slow');
      if (i === fastDisplayIdx) labels.push('fast');
      let cls = '';
      if (matchIdx != null && i === matchIdx) cls = 'match';
      else if (i === fastDisplayIdx) cls = 'active';
      return { key: n.key, value: n.value, cls, labels };
    });

    const linksFor = () => nodes.slice(0, -1).map(() => ({ dim: false }));

    steps.push({
      line: 1,
      label: 'Setup',
      narration: `Both pointers start at head: slow = ${values[0]} (index 0), fast = ${values[0]} (index 0). Each loop pass, slow moves 1 node while fast moves 2.`,
      view: {
        type: 'linkedList',
        nodes: nodesFor(0, 0, null),
        links: linksFor(),
        tail: '∅',
        caption: `list = [${values.join(', ')}]`,
        note: 'slow = head, fast = head',
      },
    });

    let slow = 0;
    let fast = 0; // index, or null once fast runs off the end of the list
    let iter = 0;

    while (fast !== null && nodes[fast].next !== null) {
      iter++;
      const prevSlow = slow, prevFast = fast;
      slow = nodes[slow].next;
      const midFast = nodes[fast].next;       // fast.next
      const nextFast = nodes[midFast].next;   // fast.next.next
      fast = nextFast;
      const fastDisplay = fast !== null ? fast : midFast;

      const stopping = fast === null;
      steps.push({
        line: 2,
        label: `Advance · iteration ${iter}`,
        narration: stopping
          ? `slow moves from ${values[prevSlow]} to ${values[slow]} (index ${slow}). fast tries to move two nodes from ${values[prevFast]}: it reaches ${values[midFast]} (index ${midFast}), but that node's next is ∅ — fast falls off the list, so the loop stops.`
          : `slow moves from ${values[prevSlow]} to ${values[slow]} (index ${slow}). fast moves two nodes from ${values[prevFast]} to ${values[fast]} (index ${fast}).`,
        view: {
          type: 'linkedList',
          nodes: nodesFor(slow, fastDisplay, null),
          links: linksFor(),
          tail: '∅',
          caption: `list = [${values.join(', ')}]`,
          note: stopping
            ? `slow = index ${slow} (${values[slow]})  ·  fast = ∅ → while (fast && fast.next) is now false`
            : `slow = index ${slow} (${values[slow]})  ·  fast = index ${fast} (${values[fast]})`,
        },
      });
    }

    steps.push({
      line: 3,
      label: 'Done',
      narration: `fast has run off the end of the list, so the loop exits. The middle node is slow, which sits at index ${slow} with value ${values[slow]} — the second of the two middles in this even-length, 6-node list.`,
      view: {
        type: 'linkedList',
        nodes: nodesFor(slow, null, slow),
        links: linksFor(),
        tail: '∅',
        caption: `list = [${values.join(', ')}]`,
        note: `return slow → ${values[slow]}`,
      },
    });

    return steps;
  },
});
