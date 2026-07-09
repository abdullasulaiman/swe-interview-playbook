// Shared data structures & helpers used across the pattern files.
// Run any pattern file directly, e.g.  node patterns/01-sliding-window.js

// ---------------------------------------------------------------- LinkedList
class ListNode {
  constructor(value, next = null) {
    this.value = value;
    this.next = next;
  }
}

// Build a singly linked list from an array; returns the head.
function buildList(arr) {
  let head = null;
  for (let i = arr.length - 1; i >= 0; i--) head = new ListNode(arr[i], head);
  return head;
}

// Serialize a list to an array (stops after `limit` nodes to survive cycles).
function listToArray(head, limit = 100) {
  const out = [];
  let cur = head;
  while (cur && out.length < limit) {
    out.push(cur.value);
    cur = cur.next;
  }
  return out;
}

// ---------------------------------------------------------------- Binary tree
class TreeNode {
  constructor(value, left = null, right = null) {
    this.value = value;
    this.left = left;
    this.right = right;
    this.next = null; // used by "connect siblings" problems
  }
}

// Build a tree from a level-order array (LeetCode style, `null` = missing child).
function buildTree(arr) {
  if (!arr || arr.length === 0 || arr[0] == null) return null;
  const root = new TreeNode(arr[0]);
  const queue = [root];
  let i = 1;
  while (i < arr.length) {
    const node = queue.shift();
    if (i < arr.length && arr[i] != null) {
      node.left = new TreeNode(arr[i]);
      queue.push(node.left);
    }
    i++;
    if (i < arr.length && arr[i] != null) {
      node.right = new TreeNode(arr[i]);
      queue.push(node.right);
    }
    i++;
  }
  return root;
}

// ---------------------------------------------------------------- Binary heap
// Generic heap. `compare(a, b) < 0` means `a` sits closer to the top.
class Heap {
  constructor(compare) {
    this.data = [];
    this.compare = compare;
  }
  size() { return this.data.length; }
  isEmpty() { return this.data.length === 0; }
  peek() { return this.data[0]; }
  push(value) {
    const d = this.data;
    d.push(value);
    let i = d.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.compare(d[i], d[p]) < 0) { [d[i], d[p]] = [d[p], d[i]]; i = p; }
      else break;
    }
    return this;
  }
  pop() {
    const d = this.data;
    const top = d[0];
    const last = d.pop();
    if (d.length > 0) {
      d[0] = last;
      let i = 0;
      const n = d.length;
      while (true) {
        let smallest = i;
        const l = 2 * i + 1, r = 2 * i + 2;
        if (l < n && this.compare(d[l], d[smallest]) < 0) smallest = l;
        if (r < n && this.compare(d[r], d[smallest]) < 0) smallest = r;
        if (smallest === i) break;
        [d[i], d[smallest]] = [d[smallest], d[i]];
        i = smallest;
      }
    }
    return top;
  }
}
const MinHeap = (compare = (a, b) => a - b) => new Heap(compare);
const MaxHeap = (compare = (a, b) => b - a) => new Heap(compare);

// ---------------------------------------------------------------- Tiny test helper
let _pass = 0, _fail = 0;
function check(label, got, expected) {
  const g = JSON.stringify(got);
  const e = JSON.stringify(expected);
  const ok = g === e;
  if (ok) _pass++; else _fail++;
  console.log(`${ok ? '  ok ' : ' FAIL'}  ${label}` + (ok ? '' : `\n        got:      ${g}\n        expected: ${e}`));
}
function summary() {
  console.log(`\n${_pass} passed, ${_fail} failed`);
  _pass = 0; _fail = 0;
}

module.exports = {
  ListNode, buildList, listToArray,
  TreeNode, buildTree,
  Heap, MinHeap, MaxHeap,
  check, summary,
};
