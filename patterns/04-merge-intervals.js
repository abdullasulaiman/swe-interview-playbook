// ============================================================================
// PATTERN 04 — MERGE INTERVALS
// Recognize: intervals, overlap, merge, meetings/rooms/appointments, schedules.
//            Sort by start, then sweep once. A min-heap on end times answers
//            "how many overlap at once".  Time O(N log N).
// Intervals are represented as [start, end] (with a load as [start, end, load]).
// ============================================================================
const { MinHeap, check, summary } = require('../lib/structures');

// Merge all overlapping intervals.
function mergeIntervals(intervals) {
  if (intervals.length < 2) return intervals;
  intervals.sort((a, b) => a[0] - b[0]);
  const merged = [];
  let [start, end] = intervals[0];
  for (let i = 1; i < intervals.length; i++) {
    const [s, e] = intervals[i];
    if (s <= end) end = Math.max(end, e); // overlap -> extend
    else { merged.push([start, end]); [start, end] = [s, e]; }
  }
  merged.push([start, end]);
  return merged;
}

// Insert a new interval into a sorted, non-overlapping list and merge.
function insertInterval(intervals, newInterval) {
  const merged = [];
  let i = 0, [ns, ne] = newInterval;
  while (i < intervals.length && intervals[i][1] < ns) merged.push(intervals[i++]);
  while (i < intervals.length && intervals[i][0] <= ne) {
    ns = Math.min(ns, intervals[i][0]);
    ne = Math.max(ne, intervals[i][1]);
    i++;
  }
  merged.push([ns, ne]);
  while (i < intervals.length) merged.push(intervals[i++]);
  return merged;
}

// Intersection of two sorted, disjoint interval lists.
function intervalsIntersection(a, b) {
  const result = [];
  let i = 0, j = 0;
  while (i < a.length && j < b.length) {
    const start = Math.max(a[i][0], b[j][0]);
    const end = Math.min(a[i][1], b[j][1]);
    if (start <= end) result.push([start, end]);
    if (a[i][1] < b[j][1]) i++; else j++;
  }
  return result;
}

// Can a person attend every appointment (no overlap)?
function canAttendAll(appointments) {
  appointments.sort((a, b) => a[0] - b[0]);
  for (let i = 1; i < appointments.length; i++) {
    if (appointments[i][0] < appointments[i - 1][1]) return false;
  }
  return true;
}

// Minimum number of meeting rooms required.
function minMeetingRooms(meetings) {
  if (meetings.length === 0) return 0;
  meetings.sort((a, b) => a[0] - b[0]);
  const endTimes = MinHeap(); // heap of end times of active meetings
  let maxRooms = 0;
  for (const [start, end] of meetings) {
    while (!endTimes.isEmpty() && endTimes.peek() <= start) endTimes.pop();
    endTimes.push(end);
    maxRooms = Math.max(maxRooms, endTimes.size());
  }
  return maxRooms;
}

// Maximum CPU load when jobs run concurrently. Jobs: [start, end, load].
function maxCPULoad(jobs) {
  jobs.sort((a, b) => a[0] - b[0]);
  const heap = MinHeap((x, y) => x[1] - y[1]); // by end time
  let current = 0, max = 0;
  for (const job of jobs) {
    while (!heap.isEmpty() && heap.peek()[1] <= job[0]) current -= heap.pop()[2];
    heap.push(job);
    current += job[2];
    max = Math.max(max, current);
  }
  return max;
}

// Free time common to all employees. schedules: array of employees, each a
// sorted list of [start, end] intervals.
function employeeFreeTime(schedules) {
  const all = [];
  for (const emp of schedules) for (const iv of emp) all.push(iv);
  all.sort((a, b) => a[0] - b[0]);
  const free = [];
  let end = all[0][1];
  for (let i = 1; i < all.length; i++) {
    if (all[i][0] > end) { free.push([end, all[i][0]]); end = all[i][1]; }
    else end = Math.max(end, all[i][1]);
  }
  return free;
}

if (require.main === module) {
  check('mergeIntervals', mergeIntervals([[1, 4], [2, 5], [7, 9]]), [[1, 5], [7, 9]]);
  check('mergeIntervals all', mergeIntervals([[1, 4], [2, 6], [3, 5]]), [[1, 6]]);
  check('insertInterval', insertInterval([[1, 3], [5, 7], [8, 12]], [4, 6]),
    [[1, 3], [4, 7], [8, 12]]);
  check('insertInterval merge', insertInterval([[1, 3], [5, 7], [8, 12]], [4, 10]),
    [[1, 3], [4, 12]]);
  check('intervalsIntersection', intervalsIntersection([[1, 3], [5, 6], [7, 9]], [[2, 3], [5, 7]]),
    [[2, 3], [5, 6], [7, 7]]);
  check('canAttendAll false', canAttendAll([[1, 4], [2, 5], [7, 9]]), false);
  check('canAttendAll true', canAttendAll([[6, 7], [2, 4], [8, 12]]), true);
  check('minMeetingRooms', minMeetingRooms([[4, 5], [2, 3], [2, 4], [3, 5]]), 2);
  check('minMeetingRooms 1', minMeetingRooms([[6, 7], [2, 4], [8, 12]]), 1);
  check('maxCPULoad', maxCPULoad([[1, 4, 3], [2, 5, 4], [7, 9, 6]]), 7);
  check('maxCPULoad all', maxCPULoad([[1, 4, 2], [2, 4, 1], [3, 6, 5]]), 8);
  check('employeeFreeTime', employeeFreeTime([[[1, 3], [9, 12]], [[2, 4]], [[6, 8]]]),
    [[4, 6], [8, 9]]);
  summary();
}

module.exports = {
  mergeIntervals, insertInterval, intervalsIntersection, canAttendAll,
  minMeetingRooms, maxCPULoad, employeeFreeTime,
};
