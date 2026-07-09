// Enhances study-guide.html in place:
//  1. adds an animated "How it works" visualization to each pattern card
//  2. turns every "Drill these" row into an expandable panel showing the exact,
//     tested solution code extracted from patterns/*.js
// Idempotent: re-running detects markers and won't double-apply.
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const HTML = path.join(ROOT, 'study-guide.html');
const PAT = path.join(ROOT, 'patterns');

const FILE = {
  p1: '01-sliding-window', p2: '02-two-pointers', p3: '03-fast-slow-pointers',
  p4: '04-merge-intervals', p5: '05-cyclic-sort', p6: '06-linkedlist-reversal',
  p7: '07-tree-bfs', p8: '08-tree-dfs', p9: '09-two-heaps', p10: '10-subsets',
  p11: '11-modified-binary-search', p12: '12-bitwise-xor', p13: '13-top-k-elements',
  p14: '14-k-way-merge', p15: '15-knapsack-dp', p16: '16-topological-sort',
};
const ANIM = {
  p1: 'window', p2: 'twopointers', p3: 'fastslow', p4: 'intervals', p5: 'cyclic',
  p6: 'reverse', p7: 'bfs', p8: 'dfs', p9: 'heaps', p10: 'subsets', p11: 'binsearch',
  p12: 'xor', p13: 'topk', p14: 'kway', p15: 'knapsack', p16: 'topo',
};
const DRILLS = {
  p1: [['maxSubarraySumOfSizeK'], ['smallestSubarrayWithSum'],
       ['longestSubstringKDistinct', 'fruitsIntoBaskets'], ['longestNoRepeatSubstring'],
       ['longestSubstringAfterReplacement', 'longestOnesAfterReplacement'],
       ['findPermutation', 'findAnagrams', 'minWindowSubstring']],
  p2: [['pairWithTargetSum'], ['removeDuplicates', 'makeSquares'],
       ['tripletSumToZero', 'tripletSumCloseToTarget', 'tripletsWithSmallerSum', 'subarraysWithProductLessThan'],
       ['dutchFlagSort'], ['quadrupleSumToTarget', 'backspaceCompare', 'minWindowSort']],
  p3: [['hasCycle', 'middleOfList'], ['cycleLength', 'findCycleStart'], ['isHappyNumber'],
       ['reverse', 'isPalindromicList', 'reorderList']],
  p4: [['mergeIntervals', 'insertInterval'], ['intervalsIntersection'], ['canAttendAll'],
       ['minMeetingRooms', 'maxCPULoad'], ['employeeFreeTime']],
  p5: [['cyclicSort', 'findMissingNumber'], ['findAllMissingNumbers', 'findAllDuplicates'],
       ['findDuplicate', 'findCorruptPair'], ['firstMissingPositive'], ['firstKMissingPositive']],
  p6: [['reverse'], ['reverseSubList'], ['reverseEveryKElements'], ['reverseAlternatingK', 'rotateList']],
  p7: [['levelOrder', 'reverseLevelOrder'], ['zigzagLevelOrder'], ['levelAverages', 'minDepth'],
       ['connectLevelSiblings', 'rightView']],
  p8: [['hasPathSum'], ['allPathsForSum', 'sumOfPathNumbers'], ['hasPathSequence', 'countPathsForSum'],
       ['treeDiameter'], ['maxPathSum']],
  p9: [['MedianFinder'], ['slidingWindowMedian'], ['maximizeCapital']],
  p10: [['subsets'], ['subsetsWithDuplicates'], ['permutations', 'letterCasePermutations'],
        ['generateParentheses'], ['diffWaysToCompute', 'countUniqueBSTs']],
  p11: [['orderAgnosticSearch'], ['ceilingOfNumber', 'nextLetter'], ['numberRange', 'searchRotated'],
        ['findMaxInBitonic']],
  p12: [['findMissingNumber', 'singleNumber'], ['twoSingleNumbers'], ['bitwiseComplement'],
        ['flipAndInvertMatrix']],
  p13: [['findKthLargest', 'findKthSmallest', 'findKLargest'], ['KthLargestInStream'],
        ['kClosestPointsToOrigin', 'findClosestElements'], ['topKFrequent', 'frequencySort'],
        ['connectRopesMinCost']],
  p14: [['mergeKSortedArrays', 'mergeKSortedLists'], ['kthSmallestInMArrays'],
        ['kthSmallestInSortedMatrix'], ['smallestRange']],
  p15: [['solveKnapsack'], ['canPartition', 'subsetSum'], ['minSubsetSumDifference'],
        ['countSubsetSum', 'targetSum']],
  p16: [['topologicalSort'], ['canFinishTasks', 'findTaskOrder'],
        ['canFinishTasks', 'findTaskOrder'], ['alienDictionaryOrder']],
};

const srcCache = {};
function readFile(name) {
  if (!srcCache[name]) srcCache[name] = fs.readFileSync(path.join(PAT, name + '.js'), 'utf8');
  return srcCache[name];
}
function extractFn(src, name) {
  const res = [
    new RegExp('^(?:async\\s+)?function\\s+' + name + '\\b', 'm'),
    new RegExp('^class\\s+' + name + '\\b', 'm'),
    new RegExp('^const\\s+' + name + '\\b', 'm'),
  ];
  let start = -1;
  for (const re of res) { const m = re.exec(src); if (m) { start = m.index; break; } }
  if (start === -1) return '// (source not found: ' + name + ')';
  let i = src.indexOf('{', start), depth = 0, j = i;
  for (; j < src.length; j++) {
    if (src[j] === '{') depth++;
    else if (src[j] === '}') { depth--; if (depth === 0) { j++; break; } }
  }
  if (src[j] === ';') j++;
  return src.slice(start, j);
}
function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

let html = fs.readFileSync(HTML, 'utf8');
const animAlready = html.indexOf('data-anim=') !== -1;
const lines = html.split('\n');
const out = [];
let card = null, drillIdx = 0;

for (const line of lines) {
  const cardMatch = line.match(/<article class="card[^"]*" id="(p\d+)"/);
  if (cardMatch) { card = cardMatch[1]; drillIdx = 0; }

  if (!animAlready && /^\s*<div class="body">\s*$/.test(line) && card && ANIM[card]) {
    out.push(line);
    out.push('        <div><div class="block-label">How it works</div><div class="anim" data-anim="' + ANIM[card] + '"></div></div>');
    continue;
  }

  const prob = line.match(/^(\s*)<div class="prob (\w+)">(.*)<\/div>\s*$/);
  if (prob && card && DRILLS[card]) {
    const indent = prob[1], diff = prob[2], inner = prob[3];
    const spec = DRILLS[card][drillIdx] || [];
    drillIdx++;
    const file = FILE[card];
    const src = readFile(file);
    const code = esc(spec.map((fn) => extractFn(src, fn)).join('\n\n'));
    const fig = '<figure class="code soln"><figcaption><span>solution &middot; patterns/' + file +
      '.js</span><button class="copybtn">Copy</button></figcaption><pre>' + code + '</pre></figure>';
    out.push(indent + '<details class="prob ' + diff + '"><summary>' + inner +
      '<span class="chev">&#9656;</span></summary>' + fig + '</details>');
    continue;
  }

  out.push(line);
}
html = out.join('\n');

if (html.indexOf('/* ANIM-CSS */') === -1) html = html.replace('</style>', cssBlock() + '\n</style>');
if (html.indexOf('/* ANIM-JS */') === -1) html = html.replace('</body>', jsBlock() + '\n</body>');

fs.writeFileSync(HTML, html);
console.log('done — anim: ' + (animAlready ? 'already present' : 'inserted') + ', drills + CSS + JS applied.');

// ---------------------------------------------------------------- CSS block
function cssBlock() { return `/* ANIM-CSS */
details.prob { display: block; padding: 0; border-bottom: 1px solid var(--border); }
details.prob:last-child { border-bottom: 0; }
details.prob > summary { display: grid; grid-template-columns: 70px 1fr auto; gap: 14px; align-items: baseline; padding: 10px 4px; cursor: pointer; list-style: none; }
details.prob > summary::-webkit-details-marker { display: none; }
details.prob > summary::marker { content: ''; }
details.prob > summary:hover .name { color: var(--accent-ink); }
details.prob .chev { align-self: center; color: var(--faint); font-family: var(--mono); font-size: 11px; transition: transform .18s; }
details.prob[open] .chev { transform: rotate(90deg); color: var(--accent); }
figure.code.soln { margin: 0 4px 14px; }
figure.code.soln pre { max-height: 440px; overflow: auto; }
.anim { border: 1px solid var(--border); border-radius: 11px; background: linear-gradient(180deg, var(--surface-2), var(--surface)); padding: 16px 14px 12px; }
.anim .stage { display: flex; gap: 6px; align-items: center; justify-content: center; flex-wrap: wrap; min-height: 40px; }
.anim .stage + .stage { margin-top: 6px; }
.anim .cap { text-align: center; font-family: var(--mono); font-size: 11.5px; color: var(--muted); margin-top: 12px; min-height: 15px; }
.anim .cell { width: 34px; height: 34px; border-radius: 8px; background: var(--surface); border: 1.5px solid var(--border); display: grid; place-items: center; font-family: var(--mono); font-size: 13px; font-weight: 600; color: var(--ink); position: relative; transition: transform .3s, background .3s, border-color .3s, opacity .3s, color .3s, box-shadow .3s; }
.anim .cell.win { background: var(--accent-soft); border-color: var(--accent-line); color: var(--accent-ink); }
.anim .cell.a { border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-soft); transform: translateY(-4px); color: var(--accent-ink); }
.anim .cell.b { border-color: var(--med); box-shadow: 0 0 0 3px var(--med-soft); transform: translateY(-4px); color: var(--med); }
.anim .cell.hit { background: var(--easy-soft); border-color: var(--easy); color: var(--easy); }
.anim .cell.dim { opacity: .32; }
.anim .arrow { font-family: var(--mono); color: var(--faint); font-size: 15px; transition: color .3s, transform .3s; }
.anim .arrow.flip { color: var(--accent); font-weight: 700; }
.anim .track { position: relative; height: 58px; margin: 4px 0; }
.anim .track .bar { position: absolute; height: 15px; border-radius: 5px; background: var(--accent-soft); border: 1px solid var(--accent-line); color: var(--accent-ink); font-family: var(--mono); font-size: 10px; display: grid; place-items: center; transition: all .5s ease; }
.anim .heaps { display: flex; align-items: center; justify-content: center; gap: 8px; flex-wrap: wrap; }
.anim .half { display: flex; gap: 4px; align-items: center; padding: 7px 9px; border-radius: 8px; background: var(--surface); border: 1px dashed var(--border-strong); min-height: 34px; }
.anim .half.lo { flex-direction: row-reverse; }
.anim .lbl { font-family: var(--mono); font-size: 9px; text-transform: uppercase; letter-spacing: .07em; color: var(--faint); }
.anim .pcell { font-family: var(--mono); font-size: 12px; font-weight: 600; padding: 4px 8px; border-radius: 6px; background: var(--surface-2); border: 1px solid var(--border); }
.anim .median { font-family: var(--mono); font-size: 12px; color: var(--accent-ink); font-weight: 700; padding: 0 4px; }
.anim .subsets { display: flex; flex-wrap: wrap; gap: 5px; justify-content: center; min-height: 40px; }
.anim .subset { font-family: var(--mono); font-size: 11.5px; padding: 4px 8px; border-radius: 6px; background: var(--accent-soft); border: 1px solid var(--accent-line); color: var(--accent-ink); animation: animpop .3s ease; }
@keyframes animpop { from { transform: scale(.6); opacity: 0; } to { transform: scale(1); opacity: 1; } }
.anim .lists { display: flex; flex-direction: column; gap: 5px; }
.anim .stage.out { margin-top: 10px; padding-top: 10px; border-top: 1px dashed var(--border-strong); }
.anim .grid { display: grid; gap: 4px; justify-content: center; margin: 0 auto; max-width: 340px; }
.anim .gcell { height: 27px; border-radius: 6px; background: var(--surface); border: 1px solid var(--border); display: grid; place-items: center; font-family: var(--mono); font-size: 12px; transition: all .2s; }
.anim .gcell.hide { opacity: 0; transform: scale(.5); }
.anim .gcell.a { background: var(--accent-soft); border-color: var(--accent); color: var(--accent-ink); }
.anim .gcell.hit { background: var(--easy-soft); border-color: var(--easy); color: var(--easy); font-weight: 700; }
.anim .cell.node { width: 38px; height: 38px; border-radius: 50%; }
.anim .deg { position: absolute; top: -7px; right: -7px; width: 16px; height: 16px; border-radius: 50%; background: var(--hard); color: #fff; font-size: 9px; display: grid; place-items: center; font-family: var(--mono); border: 1.5px solid var(--surface); }
.anim .cell.node.a .deg, .anim .cell.node.dim .deg { background: var(--easy); }`;
}

// ---------------------------------------------------------------- JS block
function jsBlock() { return `<script>
/* ANIM-JS */
(function () {
  var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function cells(host, vals) { var row = el('div', 'stage'); var cs = vals.map(function (v) { var c = el('div', 'cell', String(v)); row.appendChild(c); return c; }); host.appendChild(row); return cs; }
  function loop(host, steps, ms) {
    if (RM) { steps[steps.length - 1](); return; }
    var i = 0, timer = null, running = false;
    function tick() { steps[i](); i = (i + 1) % steps.length; }
    function start() { if (running) return; running = true; i = 0; tick(); timer = setInterval(tick, ms); }
    function stop() { running = false; if (timer) clearInterval(timer); }
    new IntersectionObserver(function (es) { es.forEach(function (e) { e.isIntersecting ? start() : stop(); }); }, { threshold: 0.15 }).observe(host);
  }
  var R = {};

  R.window = function (host) {
    var vals = [1, 3, 2, 6, 1, 4, 1], k = 3, cs = cells(host, vals), cap = el('div', 'cap'); host.appendChild(cap);
    var steps = [];
    for (var s = 0; s <= vals.length - k; s++) (function (start) {
      steps.push(function () {
        cs.forEach(function (c, idx) { c.className = 'cell' + (idx >= start && idx < start + k ? ' win' : ''); });
        var sum = 0; for (var t = start; t < start + k; t++) sum += vals[t];
        cap.textContent = 'window [' + start + '..' + (start + k - 1) + ']   sum = ' + sum;
      });
    })(s);
    loop(host, steps, 900);
  };

  R.twopointers = function (host) {
    var vals = [1, 2, 4, 7, 9, 11], target = 13, cs = cells(host, vals), cap = el('div', 'cap'); host.appendChild(cap);
    var frames = [], l = 0, r = vals.length - 1;
    while (l < r) { var sum = vals[l] + vals[r]; var done = sum === target; frames.push({ l: l, r: r, sum: sum, done: done }); if (done) break; if (sum < target) l++; else r--; }
    var steps = frames.map(function (f) { return function () {
      cs.forEach(function (c, i) { c.className = 'cell' + (i === f.l ? ' a' : '') + (i === f.r ? ' b' : '') + (f.done && (i === f.l || i === f.r) ? ' hit' : ''); });
      cap.textContent = vals[f.l] + ' + ' + vals[f.r] + ' = ' + f.sum + (f.done ? '   found target ' + target : f.sum < target ? '   need bigger, left++' : '   need smaller, right--');
    }; });
    loop(host, steps, 1000);
  };

  R.fastslow = function (host) {
    var vals = [1, 2, 3, 4, 5, 6], cs = cells(host, vals), cap = el('div', 'cap'); host.appendChild(cap);
    function next(i) { return i === 5 ? 2 : i + 1; }  // 6 loops back to node 3
    var frames = [{ s: 0, f: 0 }], s = 0, f = 0;
    for (var st = 0; st < 12; st++) { s = next(s); f = next(next(f)); var met = s === f; frames.push({ s: s, f: f, met: met }); if (met) break; }
    var steps = frames.map(function (fr) { return function () {
      cs.forEach(function (c, i) { c.className = 'cell' + (i === fr.s ? ' a' : '') + (i === fr.f ? ' b' : '') + (fr.met && i === fr.s ? ' hit' : ''); });
      cap.textContent = fr.met ? 'slow met fast -> cycle detected' : 'slow (A) +1,  fast (B) +2   [6 -> 3 loops]';
    }; });
    loop(host, steps, 850);
  };

  R.intervals = function (host) {
    var wrap = el('div', 'track'), cap = el('div', 'cap'); host.appendChild(wrap); host.appendChild(cap);
    var raw = [[1, 4], [2, 5], [7, 9]], merged = [[1, 5], [7, 9]], max = 10;
    function draw(list, label) {
      wrap.innerHTML = '';
      list.forEach(function (iv, idx) { var b = el('div', 'bar', iv[0] + '-' + iv[1]); b.style.left = (iv[0] / max * 100) + '%'; b.style.width = ((iv[1] - iv[0]) / max * 100) + '%'; b.style.top = (idx * 19) + 'px'; wrap.appendChild(b); });
      cap.textContent = label;
    }
    var steps = [
      function () { draw(raw, 'three intervals, sorted by start'); },
      function () { draw(raw, '[1,4] & [2,5] overlap (2 <= 4) -> merge'); },
      function () { draw(merged, 'merged -> [1,5], [7,9]'); }
    ];
    loop(host, steps, 1200);
  };

  R.cyclic = function (host) {
    var start = [3, 1, 5, 4, 2], cs = cells(host, start), cap = el('div', 'cap'); host.appendChild(cap);
    var arr = start.slice(), frames = [{ arr: arr.slice(), i: 0, j: -1 }], i = 0, guard = 0;
    while (i < arr.length && guard++ < 40) {
      var j = arr[i] - 1;
      if (arr[i] !== arr[j]) { var t = arr[i]; arr[i] = arr[j]; arr[j] = t; frames.push({ arr: arr.slice(), i: i, j: j }); }
      else { i++; frames.push({ arr: arr.slice(), i: i, j: -1 }); }
    }
    var steps = frames.map(function (fr) { return function () {
      fr.arr.forEach(function (v, idx) { cs[idx].textContent = v; cs[idx].className = 'cell' + (v === idx + 1 ? ' hit' : '') + (idx === fr.i || idx === fr.j ? ' a' : ''); });
      cap.textContent = 'put each value at index value-1';
    }; });
    loop(host, steps, 680);
  };

  R.reverse = function (host) {
    var vals = [1, 2, 3, 4], stage = el('div', 'stage'), cap = el('div', 'cap');
    var nodes = [], arrows = [];
    vals.forEach(function (v, i) { var n = el('div', 'cell', v); nodes.push(n); stage.appendChild(n); if (i < vals.length - 1) { var ar = el('div', 'arrow', '\\u2192'); arrows.push(ar); stage.appendChild(ar); } });
    host.appendChild(stage); host.appendChild(cap);
    var steps = [function () { arrows.forEach(function (a) { a.textContent = '\\u2192'; a.classList.remove('flip'); }); nodes.forEach(function (n) { n.className = 'cell'; }); cap.textContent = 'original list  1 -> 2 -> 3 -> 4'; }];
    for (var k = arrows.length - 1; k >= 0; k--) (function (kk) {
      steps.push(function () { arrows[kk].textContent = '\\u2190'; arrows[kk].classList.add('flip'); nodes[kk].classList.add('a'); nodes[kk + 1].classList.add('a'); cap.textContent = 'flip link  ' + vals[kk + 1] + ' -> ' + vals[kk]; });
    })(k);
    steps.push(function () { nodes.forEach(function (n) { n.className = 'cell hit'; }); cap.textContent = 'reversed  4 -> 3 -> 2 -> 1'; });
    loop(host, steps, 850);
  };

  R.bfs = function (host) {
    var levels = [[12], [7, 1], [9, 2, 10, 5]], rows = [];
    levels.forEach(function (lv) { var row = el('div', 'stage'); var cs = lv.map(function (v) { var c = el('div', 'cell', v); row.appendChild(c); return c; }); rows.push(cs); host.appendChild(row); });
    var cap = el('div', 'cap'); host.appendChild(cap);
    var steps = levels.map(function (lv, li) { return function () {
      rows.forEach(function (cs, i) { cs.forEach(function (c) { c.className = 'cell' + (i < li ? ' dim' : '') + (i === li ? ' win' : ''); }); });
      cap.textContent = 'visit level ' + li + '   (' + lv.join(', ') + ')';
    }; });
    loop(host, steps, 950);
  };

  R.dfs = function (host) {
    var levels = [[12], [7, 1], [9, 2, 10, 5]], rows = [];
    levels.forEach(function (lv) { var row = el('div', 'stage'); var cs = lv.map(function (v) { var c = el('div', 'cell', v); row.appendChild(c); return c; }); rows.push(cs); host.appendChild(row); });
    var cap = el('div', 'cap'); host.appendChild(cap);
    var paths = [[[0, 0], [1, 0], [2, 0]], [[0, 0], [1, 0], [2, 1]], [[0, 0], [1, 1], [2, 2]], [[0, 0], [1, 1], [2, 3]]];
    var steps = [];
    paths.forEach(function (p) { for (var d = 1; d <= p.length; d++) (function (depth) {
      steps.push(function () {
        rows.forEach(function (cs) { cs.forEach(function (c) { c.className = 'cell dim'; }); });
        var vals = [];
        for (var x = 0; x < depth; x++) { var rc = p[x]; rows[rc[0]][rc[1]].className = 'cell' + (x === depth - 1 && depth === p.length ? ' hit' : ' win'); vals.push(levels[rc[0]][rc[1]]); }
        cap.textContent = 'path: ' + vals.join(' -> ');
      });
    })(d); });
    loop(host, steps, 640);
  };

  R.heaps = function (host) {
    var wrap = el('div', 'heaps'), lo = el('div', 'half lo'), md = el('div', 'median'), hi = el('div', 'half hi'), cap = el('div', 'cap');
    wrap.appendChild(lo); wrap.appendChild(md); wrap.appendChild(hi); host.appendChild(wrap); host.appendChild(cap);
    var nums = [3, 1, 5, 4, 2], maxH = [], minH = [];
    function insert(n) {
      if (maxH.length === 0 || n <= maxH[0]) { maxH.push(n); maxH.sort(function (a, b) { return b - a; }); }
      else { minH.push(n); minH.sort(function (a, b) { return a - b; }); }
      if (maxH.length > minH.length + 1) { minH.push(maxH.shift()); minH.sort(function (a, b) { return a - b; }); }
      else if (minH.length > maxH.length) { maxH.push(minH.shift()); maxH.sort(function (a, b) { return b - a; }); }
    }
    function median() { return maxH.length === minH.length ? (maxH[0] + minH[0]) / 2 : maxH[0]; }
    var frames = []; nums.forEach(function (n) { insert(n); frames.push({ lo: maxH.slice(), hi: minH.slice(), m: median(), n: n }); });
    var steps = frames.map(function (f) { return function () {
      lo.innerHTML = ''; lo.appendChild(el('span', 'lbl', 'max-heap')); f.lo.slice().sort(function (a, b) { return a - b; }).forEach(function (v) { lo.appendChild(el('span', 'pcell', v)); });
      hi.innerHTML = ''; hi.appendChild(el('span', 'lbl', 'min-heap')); f.hi.forEach(function (v) { hi.appendChild(el('span', 'pcell', v)); });
      md.textContent = 'median ' + f.m;
      cap.textContent = 'insert ' + f.n + '  ->  rebalance halves';
    }; });
    loop(host, steps, 1150);
  };

  R.subsets = function (host) {
    var box = el('div', 'subsets'), cap = el('div', 'cap'); host.appendChild(box); host.appendChild(cap);
    var nums = [1, 2, 3], sets = [[]], frames = [{ sets: [[]], n: null }];
    nums.forEach(function (num) { sets = sets.concat(sets.map(function (s) { return s.concat(num); })); frames.push({ sets: sets.map(function (s) { return s.slice(); }), n: num }); });
    var steps = frames.map(function (f) { return function () {
      box.innerHTML = ''; f.sets.forEach(function (s) { box.appendChild(el('span', 'subset', '{' + s.join(',') + '}')); });
      cap.textContent = f.n == null ? 'start with the empty set' : 'add ' + f.n + ' to every existing subset';
    }; });
    loop(host, steps, 1150);
  };

  R.binsearch = function (host) {
    var vals = [1, 3, 5, 7, 9, 11, 13, 15], key = 11, cs = cells(host, vals), cap = el('div', 'cap'); host.appendChild(cap);
    var frames = [], lo = 0, hi = vals.length - 1;
    while (lo <= hi) { var mid = lo + Math.floor((hi - lo) / 2); var found = vals[mid] === key; frames.push({ lo: lo, hi: hi, mid: mid, found: found }); if (found) break; if (vals[mid] < key) lo = mid + 1; else hi = mid - 1; }
    var steps = frames.map(function (f) { return function () {
      cs.forEach(function (c, i) { c.className = 'cell' + (i < f.lo || i > f.hi ? ' dim' : '') + (i === f.mid ? (f.found ? ' hit' : ' a') : ''); });
      cap.textContent = 'lo=' + f.lo + ' hi=' + f.hi + ' mid->' + vals[f.mid] + (f.found ? '   found ' + key : vals[f.mid] < key ? '   < key, go right' : '   > key, go left');
    }; });
    loop(host, steps, 1000);
  };

  R.xor = function (host) {
    var vals = [1, 2, 4, 2, 1], cs = cells(host, vals), cap = el('div', 'cap'); host.appendChild(cap);
    var steps = [
      function () { cs.forEach(function (c) { c.className = 'cell'; }); cap.textContent = 'XOR everything - equal pairs cancel'; },
      function () { cs[0].className = 'cell dim'; cs[4].className = 'cell dim'; cap.textContent = '1 ^ 1 = 0'; },
      function () { cs[1].className = 'cell dim'; cs[3].className = 'cell dim'; cap.textContent = '2 ^ 2 = 0'; },
      function () { cs[2].className = 'cell hit'; cap.textContent = 'survivor = 4'; }
    ];
    loop(host, steps, 950);
  };

  R.topk = function (host) {
    var stream = [3, 1, 5, 12, 2, 11], k = 3, box = el('div', 'stage'), cap = el('div', 'cap'); host.appendChild(box); host.appendChild(cap);
    var heap = [], frames = [];
    stream.forEach(function (n) { heap.push(n); heap.sort(function (a, b) { return a - b; }); var ev = null; if (heap.length > k) ev = heap.shift(); frames.push({ heap: heap.slice(), n: n, ev: ev }); });
    var steps = frames.map(function (f) { return function () {
      box.innerHTML = ''; f.heap.forEach(function (v, i) { var c = el('div', 'cell', v); if (i === 0) c.classList.add('a'); box.appendChild(c); });
      cap.textContent = 'push ' + f.n + (f.ev != null ? '  -> evict smallest ' + f.ev : '   (size <= ' + k + ')');
    }; });
    steps.push(function () { box.querySelectorAll('.cell').forEach(function (c, i) { if (i === 0) c.className = 'cell hit'; }); cap.textContent = 'heap top = Kth largest'; });
    loop(host, steps, 1000);
  };

  R.kway = function (host) {
    var lists = [[2, 6, 8], [3, 7], [1, 4, 9]], wrap = el('div', 'lists');
    var rowsEls = lists.map(function (l) { var row = el('div', 'stage'); var cs = l.map(function (v) { var c = el('div', 'cell', v); row.appendChild(c); return c; }); wrap.appendChild(row); return cs; });
    host.appendChild(wrap); var outRow = el('div', 'stage out'); host.appendChild(outRow); var cap = el('div', 'cap'); host.appendChild(cap);
    var idx = [0, 0, 0], frames = [];
    while (true) { var best = -1, bv = Infinity; for (var i = 0; i < lists.length; i++) { if (idx[i] < lists[i].length && lists[i][idx[i]] < bv) { bv = lists[i][idx[i]]; best = i; } } if (best < 0) break; frames.push({ li: best, ci: idx[best], val: bv }); idx[best]++; }
    var out = [];
    var steps = [function () { rowsEls.forEach(function (cs) { cs.forEach(function (c) { c.className = 'cell'; }); }); outRow.innerHTML = ''; out = []; cap.textContent = 'min-heap over the three list heads'; }];
    frames.forEach(function (f) { steps.push(function () { rowsEls[f.li][f.ci].className = 'cell hit'; out.push(f.val); outRow.innerHTML = ''; out.forEach(function (v) { outRow.appendChild(el('div', 'cell win', v)); }); cap.textContent = 'take smallest head -> ' + f.val; }); });
    loop(host, steps, 720);
  };

  R.knapsack = function (host) {
    var weights = [1, 2, 3], profits = [1, 6, 10], C = 5, n = weights.length;
    var dp = []; for (var a = 0; a <= n; a++) { dp.push([]); for (var b = 0; b <= C; b++) dp[a].push(0); }
    for (var i = 1; i <= n; i++) for (var c = 0; c <= C; c++) { dp[i][c] = dp[i - 1][c]; if (weights[i - 1] <= c) dp[i][c] = Math.max(dp[i][c], profits[i - 1] + dp[i - 1][c - weights[i - 1]]); }
    var grid = el('div', 'grid'); grid.style.gridTemplateColumns = 'repeat(' + (C + 1) + ', 1fr)';
    var g = []; for (var r = 0; r <= n; r++) for (var cc = 0; cc <= C; cc++) { var e = el('div', 'gcell', String(dp[r][cc])); g.push(e); grid.appendChild(e); }
    host.appendChild(grid); var cap = el('div', 'cap'); host.appendChild(cap);
    function at(r, c) { return g[r * (C + 1) + c]; }
    var steps = [function () { g.forEach(function (x) { x.className = 'gcell hide'; }); cap.textContent = 'fill dp[item][capacity], row by row'; }];
    for (var r2 = 0; r2 <= n; r2++) for (var c2 = 0; c2 <= C; c2++) (function (rr, ccc) {
      steps.push(function () { g.forEach(function (x) { x.classList.remove('a'); }); var e = at(rr, ccc); e.classList.remove('hide'); e.classList.add('a'); cap.textContent = 'dp[' + rr + '][' + ccc + '] = ' + dp[rr][ccc]; });
    })(r2, c2);
    steps.push(function () { g.forEach(function (x) { x.classList.remove('a'); }); at(n, C).classList.add('hit'); cap.textContent = 'answer = dp[n][C] = ' + dp[n][C]; });
    loop(host, steps, 230);
  };

  R.topo = function (host) {
    var V = 4, edges = [[3, 2], [3, 0], [2, 0], [2, 1]];
    var graph = [], indeg = []; for (var v = 0; v < V; v++) { graph.push([]); indeg.push(0); }
    edges.forEach(function (e) { graph[e[0]].push(e[1]); indeg[e[1]]++; });
    var stage = el('div', 'stage'), cs = [];
    for (var i = 0; i < V; i++) { var c = el('div', 'cell node', String(i)); c.appendChild(el('span', 'deg', String(indeg[i]))); cs.push(c); stage.appendChild(c); }
    host.appendChild(stage); var cap = el('div', 'cap'); host.appendChild(cap);
    var ind = indeg.slice(), q = [], order = [], frames = [];
    for (var k = 0; k < V; k++) if (ind[k] === 0) q.push(k);
    function snap(cur) { frames.push({ ind: ind.slice(), emitted: order.slice(), cur: cur }); }
    snap(null);
    while (q.length) { var node = q.shift(); order.push(node); snap(node); for (var m = 0; m < graph[node].length; m++) { var nx = graph[node][m]; ind[nx]--; if (ind[nx] === 0) q.push(nx); } snap(null); }
    var steps = frames.map(function (f) { return function () {
      cs.forEach(function (c, i) { c.querySelector('.deg').textContent = f.ind[i]; c.className = 'cell node' + (f.emitted.indexOf(i) !== -1 ? ' dim' : '') + (i === f.cur ? ' hit' : '') + (f.ind[i] === 0 && f.emitted.indexOf(i) === -1 ? ' a' : ''); });
      cap.textContent = f.cur != null ? 'emit node ' + f.cur + ' (in-degree 0)' : (f.emitted.length ? 'order: ' + f.emitted.join(' -> ') : 'start: in-degree badges');
    }; });
    loop(host, steps, 900);
  };

  document.querySelectorAll('.anim').forEach(function (a) { var k = a.dataset.anim; if (R[k]) R[k](a); });
})();
</script>`;
}
