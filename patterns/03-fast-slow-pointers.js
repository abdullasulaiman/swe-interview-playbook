// ============================================================================
// PATTERN 03 — FAST & SLOW POINTERS (Hare & Tortoise)
// Recognize: linked list / cyclic sequence; cycle detection, find middle,
//            palindrome list, happy number. Two pointers at 1x and 2x speed
//            are guaranteed to meet inside a cycle.  Time O(N), space O(1).
// ============================================================================
const { ListNode, buildList, listToArray, check, summary } = require('../lib/structures');

// Does the list contain a cycle?
function hasCycle(head) {
  let slow = head, fast = head;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) return true;
  }
  return false;
}

// Length of the cycle (0 if none).
function cycleLength(head) {
  let slow = head, fast = head;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) {
      let cur = slow, len = 0;
      do { cur = cur.next; len++; } while (cur !== slow);
      return len;
    }
  }
  return 0;
}

// First node of the cycle (null if none).
function findCycleStart(head) {
  const len = cycleLength(head);
  if (len === 0) return null;
  let p1 = head, p2 = head;
  for (let i = 0; i < len; i++) p2 = p2.next; // move p2 ahead by cycle length
  while (p1 !== p2) { p1 = p1.next; p2 = p2.next; }
  return p1;
}

// Happy number: sum of squared digits eventually reaches 1?
function isHappyNumber(num) {
  const squareSum = (n) => {
    let sum = 0;
    while (n > 0) { const d = n % 10; sum += d * d; n = Math.floor(n / 10); }
    return sum;
  };
  let slow = num, fast = num;
  do {
    slow = squareSum(slow);
    fast = squareSum(squareSum(fast));
  } while (slow !== fast);
  return slow === 1;
}

// Middle node (second middle when length is even).
function middleOfList(head) {
  let slow = head, fast = head;
  while (fast && fast.next) { slow = slow.next; fast = fast.next.next; }
  return slow;
}

// Is the linked list a palindrome? (restores the list before returning)
function isPalindromicList(head) {
  if (!head || !head.next) return true;
  // find middle
  let slow = head, fast = head;
  while (fast && fast.next) { slow = slow.next; fast = fast.next.next; }
  // reverse second half
  let secondHead = reverse(slow);
  const copy = secondHead;
  let p1 = head, p2 = secondHead, isPalindrome = true;
  while (p1 && p2) {
    if (p1.value !== p2.value) { isPalindrome = false; break; }
    p1 = p1.next; p2 = p2.next;
  }
  reverse(copy); // restore
  return isPalindrome;
}

function reverse(head) {
  let prev = null, cur = head;
  while (cur) { const next = cur.next; cur.next = prev; prev = cur; cur = next; }
  return prev;
}

// Rearrange a -> b -> c -> d ... into a -> last -> b -> second-last -> ...
function reorderList(head) {
  if (!head || !head.next) return head;
  let slow = head, fast = head;
  while (fast && fast.next) { slow = slow.next; fast = fast.next.next; }
  let second = reverse(slow);
  let first = head;
  while (first && second) {
    let tmp = first.next; first.next = second; first = tmp;
    tmp = second.next; second.next = first; second = tmp;
  }
  if (first) first.next = null;
  return head;
}

if (require.main === module) {
  // Build 1->2->3->4->5->6 and add a cycle back to node 3.
  const head = buildList([1, 2, 3, 4, 5, 6]);
  check('hasCycle none', hasCycle(head), false);
  let node3 = head.next.next;
  let tail = head; while (tail.next) tail = tail.next;
  tail.next = node3; // create cycle
  check('hasCycle yes', hasCycle(head), true);
  check('cycleLength', cycleLength(head), 4);
  check('findCycleStart', findCycleStart(head).value, 3);
  tail.next = null; // remove cycle

  check('isHappyNumber 23', isHappyNumber(23), true);
  check('isHappyNumber 12', isHappyNumber(12), false);
  check('middleOfList', middleOfList(buildList([1, 2, 3, 4, 5])).value, 3);
  check('middleOfList even', middleOfList(buildList([1, 2, 3, 4, 5, 6])).value, 4);
  check('isPalindromicList', isPalindromicList(buildList([2, 4, 6, 4, 2])), true);
  check('isPalindromicList false', isPalindromicList(buildList([2, 4, 6, 4, 2, 2])), false);
  check('reorderList', listToArray(reorderList(buildList([2, 4, 6, 8, 10, 12]))),
    [2, 12, 4, 10, 6, 8]);
  summary();
}

module.exports = {
  hasCycle, cycleLength, findCycleStart, isHappyNumber, middleOfList,
  isPalindromicList, reorderList,
};
