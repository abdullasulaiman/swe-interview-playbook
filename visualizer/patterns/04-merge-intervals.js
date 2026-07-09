// ============================================================================
// PATTERN 04 — MERGE INTERVALS (visualizer module)
// Mirrors patterns/04-merge-intervals.js -> mergeIntervals
// ============================================================================
Patterns.register({
  id: 'merge-intervals',
  number: '04',
  title: 'Merge Intervals',
  recognize: 'intervals, overlap, meetings/rooms/appointments, schedules',
  problem: 'Merge Intervals — given a collection of intervals, merge all overlapping ones so the result is a sorted, non-overlapping list. The same sort-by-start-then-sweep idea also powers inserting a new interval, intersecting two interval lists, counting the minimum meeting rooms needed, and finding maximum CPU load (see the source pattern file for those variants).',
  complexity: 'Time O(N log N) · Space O(N)',
  code: [
    "function mergeIntervals(intervals) {",
    "  if (intervals.length < 2) return intervals;",
    "  intervals.sort((a, b) => a[0] - b[0]);",
    "  const merged = [];",
    "  let [start, end] = intervals[0];",
    "  for (let i = 1; i < intervals.length; i++) {",
    "    const [s, e] = intervals[i];",
    "    if (s <= end) end = Math.max(end, e); // overlap -> extend",
    "    else { merged.push([start, end]); [start, end] = [s, e]; }",
    "  }",
    "  merged.push([start, end]);",
    "  return merged;",
    "}",
  ],

  build() {
    const rawIntervals = [[1, 4], [2, 5], [7, 9]];
    const keys = rawIntervals.map((_, i) => 'iv' + i);
    const domain = [0.5, 9.5];
    const steps = [];

    const fmt = (arr) => '[' + arr.map((iv) => `[${iv[0]},${iv[1]}]`).join(', ') + ']';

    // Step 0: setup — show every original interval, already sorted by start.
    steps.push({
      line: 2,
      label: 'Setup · sort by start',
      narration: `intervals = ${fmt(rawIntervals)} — sort by start time (already sorted here).`,
      view: {
        type: 'intervals',
        items: rawIntervals.map((iv, i) => ({ key: keys[i], start: iv[0], end: iv[1], cls: '' })),
        domain,
        caption: 'sorted by start',
      },
    });

    // Real algorithm, instrumented: each original interval keeps a stable
    // key ('iv0','iv1',...) through the sweep so the view can morph/merge
    // the same DOM element instead of swapping in a new one.
    const intervals = rawIntervals.map((iv, i) => ({ s: iv[0], e: iv[1], key: keys[i] }));
    intervals.sort((a, b) => a.s - b.s);

    const merged = []; // finished [start, end] runs, each tagged with the key of the bar that represents it
    let [start, end] = [intervals[0].s, intervals[0].e];
    let curKey = intervals[0].key;

    const untouchedDim = (fromIdx) =>
      intervals.slice(fromIdx).map((iv) => ({ key: iv.key, start: iv.s, end: iv.e, cls: 'dim' }));
    const mergedItems = () =>
      merged.map((m) => ({ key: m.key, start: m.start, end: m.end, cls: 'merged' }));
    const mergedPairs = () => merged.map((m) => [m.start, m.end]);

    for (let i = 1; i < intervals.length; i++) {
      const { s, e, key: iKey } = intervals[i];

      if (s <= end) {
        // Overlap: first show the comparison (both bars highlighted)...
        steps.push({
          line: 7,
          label: `Compare interval ${i}`,
          narration: `Compare running interval [${start},${end}] with the next interval [${s},${e}]: is ${s} <= ${end}? Yes — they overlap.`,
          view: {
            type: 'intervals',
            items: [
              ...mergedItems(),
              { key: curKey, start, end, cls: 'active' },
              { key: iKey, start: s, end: e, cls: 'active' },
              ...untouchedDim(i + 1),
            ],
            domain,
            caption: `merged so far = ${fmt(mergedPairs())}`,
          },
        });

        // ...then extend: the running bar (same key) grows, the absorbed
        // bar's key disappears from `items` so it visually merges away.
        const newEnd = Math.max(end, e);
        steps.push({
          line: 7,
          label: 'Extend (overlap)',
          narration: `end = max(${end}, ${e}) = ${newEnd}. The running interval grows to [${start},${newEnd}]; [${s},${e}] is absorbed into it.`,
          view: {
            type: 'intervals',
            items: [
              ...mergedItems(),
              { key: curKey, start, end: newEnd, cls: 'active' },
              ...untouchedDim(i + 1),
            ],
            domain,
            caption: `merged so far = ${fmt(mergedPairs())}`,
          },
        });
        end = newEnd;
      } else {
        // No overlap: close the running interval off into `merged` and
        // start a fresh running interval at [s, e] — one combined step.
        merged.push({ start, end, key: curKey });
        steps.push({
          line: 8,
          label: `Compare interval ${i} (no overlap)`,
          narration: `Is ${s} <= ${end}? No — [${start},${end}] doesn't overlap [${s},${e}]. Push [${start},${end}] to merged and start a new running interval at [${s},${e}].`,
          view: {
            type: 'intervals',
            items: [
              ...mergedItems(),
              { key: iKey, start: s, end: e, cls: 'active' },
              ...untouchedDim(i + 1),
            ],
            domain,
            caption: `merged so far = ${fmt(mergedPairs())}`,
          },
        });
        start = s; end = e; curKey = iKey;
      }
    }

    merged.push({ start, end, key: curKey });

    steps.push({
      line: 10,
      label: 'Done',
      narration: `Loop finished — push the final running interval [${start},${end}]. merged = ${fmt(mergedPairs())}.`,
      view: {
        type: 'intervals',
        items: mergedItems(),
        domain,
        caption: `merged = ${fmt(mergedPairs())}`,
        note: `merged = ${fmt(mergedPairs())}`,
      },
    });

    return steps;
  },
});
