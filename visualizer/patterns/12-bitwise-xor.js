// ============================================================================
// PATTERN 12 — BITWISE XOR (visualizer module)
// Mirrors patterns/12-bitwise-xor.js -> singleNumber
// ============================================================================
Patterns.register({
  id: 'bitwise-xor',
  number: '12',
  title: 'Bitwise XOR',
  recognize: '"every number appears twice except…", missing number without overflow, complement, bit flips',
  problem: 'Single Number — every number in the array appears exactly twice except one, which appears an odd number of times; find it by XOR-folding the whole array, since a ^ a = 0 cancels every pair and a ^ 0 = a leaves the survivor (the pattern also covers finding a missing number and computing a bitwise complement — see source file).',
  complexity: 'Time O(N) · Space O(1)',
  code: [
    "function singleNumber(arr) {",
    "  let x = 0;",
    "  for (const v of arr) x ^= v;",
    "  return x;",
    "}",
  ],

  build() {
    const arr = [1, 4, 2, 1, 3, 2, 3];
    const toBits = (n) => n.toString(2).padStart(4, '0');
    const steps = [];

    // currentIdx: index of the row being folded in THIS step (-1 = none yet).
    // Rows before currentIdx are already-processed (dim); the row at
    // currentIdx is being processed right now (active); rows after are
    // untouched (plain).
    const rowsSnapshot = (currentIdx) => arr.map((v, i) => {
      const bitsStr = toBits(v);
      const cls = i === currentIdx ? 'active' : (i < currentIdx ? 'dim' : '');
      return {
        key: `row${i}`,
        label: `v=${v}`,
        bits: bitsStr.split('').map((b, bi) => ({ key: `row${i}-b${bi}`, val: Number(b), cls })),
      };
    });

    const resultSnapshot = (x) => {
      const bitsStr = toBits(x);
      return {
        label: 'running XOR',
        bits: bitsStr.split('').map((b, bi) => ({
          key: `result-b${bi}`,
          val: Number(b),
          cls: b === '1' ? 'match' : '',
        })),
      };
    };

    let x = 0;

    steps.push({
      line: 1,
      label: 'Setup',
      narration: `Initialize the running XOR accumulator x = 0 (0000). We'll fold in each of the ${arr.length} numbers one at a time — pairs cancel out (a ^ a = 0), leaving only the number that appears an odd number of times.`,
      view: {
        type: 'bits',
        rows: rowsSnapshot(-1),
        result: resultSnapshot(x),
        caption: `arr = [${arr.join(', ')}]`,
        note: `running x = ${x} (${toBits(x)})`,
      },
    });

    for (let i = 0; i < arr.length; i++) {
      const v = arr[i];
      const before = toBits(x);
      x ^= v;
      const after = toBits(x);

      steps.push({
        line: 2,
        label: `XOR in v=${v} (${toBits(v)})`,
        narration: `Running XOR was ${before}; XOR with ${toBits(v)} (value ${v}) gives ${after}.`,
        view: {
          type: 'bits',
          rows: rowsSnapshot(i),
          result: resultSnapshot(x),
          caption: `arr = [${arr.join(', ')}]`,
          note: `running x = ${x} (${after})`,
        },
      });
    }

    steps.push({
      line: 4,
      label: 'Done',
      narration: `Every number has been folded in via XOR. Every pair cancelled out (1^1=0, 2^2=0, 3^3=0), leaving only the value that appeared an odd number of times: the single number is ${x} (${toBits(x)}).`,
      view: {
        type: 'bits',
        rows: rowsSnapshot(arr.length),
        result: resultSnapshot(x),
        caption: `arr = [${arr.join(', ')}]`,
        note: `return ${x} (${toBits(x)})`,
      },
    });

    return steps;
  },
});
