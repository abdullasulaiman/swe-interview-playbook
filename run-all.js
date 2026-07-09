// Runs the self-tests in every pattern file. Usage:  node run-all.js
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const dir = path.join(__dirname, 'patterns');
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.js')).sort();

let failed = 0;
for (const file of files) {
  console.log(`\n\x1b[1m=== ${file} ===\x1b[0m`);
  try {
    const out = execFileSync('node', [path.join(dir, file)], { encoding: 'utf8' });
    process.stdout.write(out);
    if (/FAIL/.test(out) || /[1-9]\d* failed/.test(out)) failed++;
  } catch (e) {
    console.error(e.stdout || e.message);
    failed++;
  }
}
console.log(failed === 0 ? '\n\x1b[32mAll pattern files passed.\x1b[0m'
                         : `\n\x1b[31m${failed} file(s) had failures.\x1b[0m`);
process.exit(failed === 0 ? 0 : 1);
