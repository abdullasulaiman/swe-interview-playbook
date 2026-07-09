// ============================================================================
// PATTERN 01 — SLIDING WINDOW (visualizer module)
// Mirrors patterns/01-sliding-window.js -> longestSubstringKDistinct
// ============================================================================
Patterns.register({
  id: 'sliding-window',
  number: '01',
  title: 'Sliding Window',
  recognize: 'contiguous subarray/substring, "size k", longest/shortest, "at most K distinct"',
  problem: 'Longest Substring with K Distinct Characters — find the length of the longest substring of `str` that contains at most `k` distinct characters.',
  complexity: 'Time O(N) · Space O(K)',
  code: [
    "function longestSubstringKDistinct(str, k) {",
    "  let windowStart = 0, maxLen = 0;",
    "  const freq = {};",
    "  for (let windowEnd = 0; windowEnd < str.length; windowEnd++) {",
    "    const right = str[windowEnd];",
    "    freq[right] = (freq[right] || 0) + 1;",
    "    while (Object.keys(freq).length > k) {",
    "      const left = str[windowStart++];",
    "      if (--freq[left] === 0) delete freq[left];",
    "    }",
    "    maxLen = Math.max(maxLen, windowEnd - windowStart + 1);",
    "  }",
    "  return maxLen;",
    "}",
  ],

  build() {
    const str = 'araaci';
    const k = 2;
    const chars = str.split('');
    const steps = [];

    const fmtFreq = (freq) => '{ ' + Object.entries(freq).map(([c, n]) => `${c}:${n}`).join(', ') + ' }';

    const slotsFor = (windowStart, windowEnd, extraCls = {}) => chars.map((c, i) => {
      let cls = '';
      if (i >= windowStart && i <= windowEnd) cls = 'in-window';
      if (extraCls[i]) cls = (cls + ' ' + extraCls[i]).trim();
      return { key: i, label: c, cls };
    });

    const pointersFor = (windowStart, windowEnd) => [
      { key: 'start', label: 'start', slot: windowStart, cls: '' },
      { key: 'end', label: 'end', slot: windowEnd, cls: '' },
    ];

    let windowStart = 0, maxLen = 0;
    const freq = {};

    steps.push({
      line: 1,
      label: 'Setup',
      narration: `We scan "${str}" once, growing the window with windowEnd and shrinking it from windowStart whenever it holds more than k=${k} distinct characters.`,
      view: { type: 'track', slots: slotsFor(-1, -1), pointers: [], caption: `str = "${str}", k = ${k}`, note: 'freq = {}' },
    });

    for (let windowEnd = 0; windowEnd < chars.length; windowEnd++) {
      const right = chars[windowEnd];
      freq[right] = (freq[right] || 0) + 1;

      steps.push({
        line: 5,
        label: `Expand · windowEnd = ${windowEnd}`,
        narration: `Add '${right}' (index ${windowEnd}) to the window. freq['${right}'] is now ${freq[right]}.`,
        view: {
          type: 'track',
          slots: slotsFor(windowStart, windowEnd, { [windowEnd]: 'active' }),
          pointers: pointersFor(windowStart, windowEnd),
          caption: `str = "${str}", k = ${k}`,
          note: `freq = ${fmtFreq(freq)}  ·  distinct = ${Object.keys(freq).length}`,
        },
      });

      while (Object.keys(freq).length > k) {
        const left = chars[windowStart];
        steps.push({
          line: 6,
          label: `Too many distinct chars · windowEnd = ${windowEnd}`,
          narration: `The window now holds ${Object.keys(freq).length} distinct characters — more than k=${k}. Shrink from the left.`,
          view: {
            type: 'track',
            slots: slotsFor(windowStart, windowEnd, { [windowStart]: 'bad' }),
            pointers: pointersFor(windowStart, windowEnd),
            caption: `str = "${str}", k = ${k}`,
            note: `freq = ${fmtFreq(freq)}  ·  distinct = ${Object.keys(freq).length} > ${k}`,
          },
        });

        windowStart++;
        if (--freq[left] === 0) delete freq[left];

        steps.push({
          line: 8,
          label: `Shrink · windowEnd = ${windowEnd}`,
          narration: `Removed '${left}'. windowStart moves to ${windowStart}. freq['${left}'] is ${freq[left] || 0}${freq[left] ? '' : ' → deleted'}.`,
          view: {
            type: 'track',
            slots: slotsFor(windowStart, windowEnd),
            pointers: pointersFor(windowStart, windowEnd),
            caption: `str = "${str}", k = ${k}`,
            note: `freq = ${fmtFreq(freq)}  ·  distinct = ${Object.keys(freq).length}`,
          },
        });
      }

      const size = windowEnd - windowStart + 1;
      const grew = size > maxLen;
      maxLen = Math.max(maxLen, size);

      steps.push({
        line: 10,
        label: `Update best · windowEnd = ${windowEnd}`,
        narration: grew
          ? `Window size is ${size} (indices ${windowStart}..${windowEnd}) — a new best! maxLen = ${maxLen}.`
          : `Window size is ${size} — not better than the current best of ${maxLen}.`,
        view: {
          type: 'track',
          slots: slotsFor(windowStart, windowEnd, grew ? Object.fromEntries(
            Array.from({ length: size }, (_, i) => [windowStart + i, 'match'])
          ) : {}),
          pointers: pointersFor(windowStart, windowEnd),
          caption: `str = "${str}", k = ${k}`,
          note: `maxLen = ${maxLen}`,
        },
      });
    }

    steps.push({
      line: 12,
      label: 'Done',
      narration: `Every position has been scanned. The longest substring with at most ${k} distinct characters has length ${maxLen}.`,
      view: {
        type: 'track',
        slots: chars.map((c, i) => ({ key: i, label: c, cls: 'done' })),
        pointers: [],
        caption: `str = "${str}", k = ${k}`,
        note: `return ${maxLen}`,
      },
    });

    return steps;
  },
});
