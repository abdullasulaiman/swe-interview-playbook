// ============================================================================
// PATTERN 06 — IN-PLACE REVERSAL OF A LINKEDLIST
// Recognize: reverse a list / sub-list in place; reverse in groups of k; rotate.
//            Three pointers (previous, current, next) re-link nodes backward.
//            Time O(N), space O(1). Key: cache `next` before overwriting it.
// ============================================================================
const { buildList, listToArray, check, summary } = require('../lib/structures');

// Reverse the whole list; return new head.
function reverse(head) {
  let prev = null, cur = head;
  while (cur) {
    const next = cur.next;
    cur.next = prev;
    prev = cur;
    cur = next;
  }
  return prev;
}

// Reverse the sub-list between positions p and q (1-indexed).
function reverseSubList(head, p, q) {
  if (p === q) return head;
  let cur = head, prev = null, i = 1;
  while (cur && i < p) { prev = cur; cur = cur.next; i++; }
  const lastOfFirst = prev;      // node before the sub-list
  const lastOfSub = cur;         // becomes the tail of the reversed sub-list
  let next = null;
  i = 0;
  while (cur && i < q - p + 1) {
    next = cur.next;
    cur.next = prev;
    prev = cur;
    cur = next;
    i++;
  }
  if (lastOfFirst) lastOfFirst.next = prev; else head = prev;
  lastOfSub.next = cur;          // connect to the remainder
  return head;
}

// Reverse every k-element sub-list; a trailing group < k is also reversed.
function reverseEveryKElements(head, k) {
  if (k <= 1 || !head) return head;
  let cur = head, prev = null;
  while (true) {
    const lastOfPrev = prev;
    const lastOfSub = cur;
    let next = null, i = 0;
    while (cur && i < k) {
      next = cur.next;
      cur.next = prev;
      prev = cur;
      cur = next;
      i++;
    }
    if (lastOfPrev) lastOfPrev.next = prev; else head = prev;
    lastOfSub.next = cur;
    if (!cur) break;
    prev = lastOfSub;
  }
  return head;
}

// Reverse k, skip k, repeat.
function reverseAlternatingK(head, k) {
  if (k <= 1 || !head) return head;
  let cur = head, prev = null;
  while (cur) {
    const lastOfPrev = prev;
    const lastOfSub = cur;
    let next = null, i = 0;
    while (cur && i < k) {          // reverse k
      next = cur.next;
      cur.next = prev;
      prev = cur;
      cur = next;
      i++;
    }
    if (lastOfPrev) lastOfPrev.next = prev; else head = prev;
    lastOfSub.next = cur;
    i = 0;
    while (cur && i < k) { prev = cur; cur = cur.next; i++; } // skip k
  }
  return head;
}

// Rotate the list to the right by k.
function rotateList(head, k) {
  if (!head || !head.next || k <= 0) return head;
  let last = head, length = 1;
  while (last.next) { last = last.next; length++; }
  last.next = head; // make it circular
  k %= length;
  const skip = length - k;
  let newTail = head;
  for (let i = 0; i < skip - 1; i++) newTail = newTail.next;
  const newHead = newTail.next;
  newTail.next = null;
  return newHead;
}

if (require.main === module) {
  check('reverse', listToArray(reverse(buildList([2, 4, 6, 8, 10]))), [10, 8, 6, 4, 2]);
  check('reverseSubList', listToArray(reverseSubList(buildList([1, 2, 3, 4, 5]), 2, 4)),
    [1, 4, 3, 2, 5]);
  check('reverseEveryKElements', listToArray(reverseEveryKElements(buildList([1, 2, 3, 4, 5, 6, 7, 8]), 3)),
    [3, 2, 1, 6, 5, 4, 8, 7]);
  check('reverseAlternatingK', listToArray(reverseAlternatingK(buildList([1, 2, 3, 4, 5, 6, 7, 8]), 2)),
    [2, 1, 3, 4, 6, 5, 7, 8]);
  check('rotateList', listToArray(rotateList(buildList([1, 2, 3, 4, 5, 6]), 3)),
    [4, 5, 6, 1, 2, 3]);
  summary();
}

module.exports = {
  reverse, reverseSubList, reverseEveryKElements, reverseAlternatingK, rotateList,
};
