// ============================================================================
// PATTERN 01 — SLIDING WINDOW
// Recognize: contiguous subarray/substring, "size k", longest/shortest,
//            "at most K distinct". Grow with the right edge; shrink from the
//            left when the window breaks a constraint.  Time O(N).
// ============================================================================
const { check, summary } = require('../lib/structures');

// Fixed window: max sum of any subarray of size k.
function maxSubarraySumOfSizeK(arr, k) {
  let windowSum = 0, windowStart = 0, maxSum = 0;
  for (let windowEnd = 0; windowEnd < arr.length; windowEnd++) {
    windowSum += arr[windowEnd];
    if (windowEnd >= k - 1) {
      maxSum = Math.max(maxSum, windowSum);
      windowSum -= arr[windowStart++];
    }
  }
  return maxSum;
}

// Variable window: length of the smallest subarray with sum >= S (0 if none).
function smallestSubarrayWithSum(arr, s) {
  let windowSum = 0, windowStart = 0, minLen = Infinity;
  for (let windowEnd = 0; windowEnd < arr.length; windowEnd++) {
    windowSum += arr[windowEnd];
    while (windowSum >= s) {
      minLen = Math.min(minLen, windowEnd - windowStart + 1);
      windowSum -= arr[windowStart++];
    }
  }
  return minLen === Infinity ? 0 : minLen;
}

// Longest substring with no more than K distinct characters.
function longestSubstringKDistinct(str, k) {
  let windowStart = 0, maxLen = 0;
  const freq = {};
  for (let windowEnd = 0; windowEnd < str.length; windowEnd++) {
    const right = str[windowEnd];
    freq[right] = (freq[right] || 0) + 1;
    while (Object.keys(freq).length > k) {
      const left = str[windowStart++];
      if (--freq[left] === 0) delete freq[left];
    }
    maxLen = Math.max(maxLen, windowEnd - windowStart + 1);
  }
  return maxLen;
}

// Fruits into baskets == longest subarray with at most 2 distinct.
function fruitsIntoBaskets(fruits) {
  return longestSubstringKDistinct(fruits.join(''), 2);
}

// Longest substring without repeating characters.
function longestNoRepeatSubstring(str) {
  let windowStart = 0, maxLen = 0;
  const lastIndex = {};
  for (let windowEnd = 0; windowEnd < str.length; windowEnd++) {
    const right = str[windowEnd];
    if (right in lastIndex) {
      windowStart = Math.max(windowStart, lastIndex[right] + 1);
    }
    lastIndex[right] = windowEnd;
    maxLen = Math.max(maxLen, windowEnd - windowStart + 1);
  }
  return maxLen;
}

// Longest substring with same letters after replacing at most k characters.
function longestSubstringAfterReplacement(str, k) {
  let windowStart = 0, maxLen = 0, maxRepeat = 0;
  const freq = {};
  for (let windowEnd = 0; windowEnd < str.length; windowEnd++) {
    const right = str[windowEnd];
    freq[right] = (freq[right] || 0) + 1;
    maxRepeat = Math.max(maxRepeat, freq[right]);
    // window size - most-frequent-letter count = letters we must replace
    if (windowEnd - windowStart + 1 - maxRepeat > k) {
      freq[str[windowStart++]]--;
    }
    maxLen = Math.max(maxLen, windowEnd - windowStart + 1);
  }
  return maxLen;
}

// Longest subarray of 1s after replacing at most k zeros (0/1 version).
function longestOnesAfterReplacement(arr, k) {
  let windowStart = 0, maxLen = 0, maxOnes = 0;
  for (let windowEnd = 0; windowEnd < arr.length; windowEnd++) {
    if (arr[windowEnd] === 1) maxOnes++;
    if (windowEnd - windowStart + 1 - maxOnes > k) {
      if (arr[windowStart++] === 1) maxOnes--;
    }
    maxLen = Math.max(maxLen, windowEnd - windowStart + 1);
  }
  return maxLen;
}

// Does str contain any permutation of pattern?
function findPermutation(str, pattern) {
  const need = {};
  for (const c of pattern) need[c] = (need[c] || 0) + 1;
  let windowStart = 0, matched = 0;
  for (let windowEnd = 0; windowEnd < str.length; windowEnd++) {
    const right = str[windowEnd];
    if (right in need && --need[right] === 0) matched++;
    if (matched === Object.keys(need).length) return true;
    if (windowEnd >= pattern.length - 1) {
      const left = str[windowStart++];
      if (left in need && need[left]++ === 0) matched--;
    }
  }
  return false;
}

// Start indices of all anagrams of pattern in str.
function findAnagrams(str, pattern) {
  const need = {};
  for (const c of pattern) need[c] = (need[c] || 0) + 1;
  const result = [];
  let windowStart = 0, matched = 0;
  for (let windowEnd = 0; windowEnd < str.length; windowEnd++) {
    const right = str[windowEnd];
    if (right in need && --need[right] === 0) matched++;
    if (matched === Object.keys(need).length) result.push(windowStart);
    if (windowEnd >= pattern.length - 1) {
      const left = str[windowStart++];
      if (left in need && need[left]++ === 0) matched--;
    }
  }
  return result;
}

// Smallest window in str containing all characters of pattern ('' if none).
function minWindowSubstring(str, pattern) {
  const need = {};
  for (const c of pattern) need[c] = (need[c] || 0) + 1;
  let windowStart = 0, matched = 0, minLen = Infinity, subStart = 0;
  for (let windowEnd = 0; windowEnd < str.length; windowEnd++) {
    const right = str[windowEnd];
    if (right in need && --need[right] >= 0) matched++;
    while (matched === pattern.length) {
      if (windowEnd - windowStart + 1 < minLen) {
        minLen = windowEnd - windowStart + 1;
        subStart = windowStart;
      }
      const left = str[windowStart++];
      if (left in need && need[left]++ === 0) matched--;
    }
  }
  return minLen === Infinity ? '' : str.substring(subStart, subStart + minLen);
}

if (require.main === module) {
  check('maxSubarraySumOfSizeK', maxSubarraySumOfSizeK([2, 1, 5, 1, 3, 2], 3), 9);
  check('smallestSubarrayWithSum', smallestSubarrayWithSum([2, 1, 5, 2, 3, 2], 7), 2);
  check('smallestSubarrayWithSum none', smallestSubarrayWithSum([2, 1], 7), 0);
  check('longestSubstringKDistinct', longestSubstringKDistinct('araaci', 2), 4);
  check('fruitsIntoBaskets', fruitsIntoBaskets(['A', 'B', 'C', 'B', 'B', 'C']), 5);
  check('longestNoRepeatSubstring', longestNoRepeatSubstring('aabccbb'), 3);
  check('longestSubstringAfterReplacement', longestSubstringAfterReplacement('aabccbb', 2), 5);
  check('longestOnesAfterReplacement', longestOnesAfterReplacement([0, 1, 1, 0, 0, 0, 1, 1, 0, 1, 1], 2), 6);
  check('findPermutation', findPermutation('oidbcaf', 'abc'), true);
  check('findPermutation false', findPermutation('odicf', 'dc'), false);
  check('findAnagrams', findAnagrams('ppqp', 'pq'), [1, 2]);
  check('minWindowSubstring', minWindowSubstring('aabdec', 'abc'), 'abdec');
  summary();
}

module.exports = {
  maxSubarraySumOfSizeK, smallestSubarrayWithSum, longestSubstringKDistinct,
  fruitsIntoBaskets, longestNoRepeatSubstring, longestSubstringAfterReplacement,
  longestOnesAfterReplacement, findPermutation, findAnagrams, minWindowSubstring,
};
