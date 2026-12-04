#!/usr/bin/env node
// THE REDIRECT PAGE LAW (7 Sep 2026, AGENTS.md in the app repo): a regex edit
// once left `window.(` in all 19 pretty redirect pages and every promoter QR
// and bio link sat on "Redirecting..." on the eve of freshers. Any edit to a
// page that redirects runs this first. It finds every tracked .html page whose
// inline script calls location.replace, extracts EVERY inline <script> body on
// it (external src= scripts and JSON-LD are skipped), and runs `node --check`
// on each. Exit 1 if any one fails.
//
//   node .tools/redirect-check.mjs
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = execFileSync('git', ['rev-parse', '--show-toplevel']).toString().trim();
const files = execFileSync('git', ['ls-files', '*.html'], { cwd: root }).toString().split('\n').filter(Boolean);
const dir = mkdtempSync(join(tmpdir(), 'redirect-check-'));
let pages = 0, scripts = 0, failed = 0;
try {
  for (const f of files) {
    const html = readFileSync(join(root, f), 'utf8');
    if (!/location\.replace\s*\(/.test(html)) continue;
    pages++;
    const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
    let m, n = 0, ok = true;
    while ((m = re.exec(html))) {
      const attrs = m[1];
      if (/\bsrc\s*=/.test(attrs)) continue;
      if (/type\s*=\s*["']?(application\/(ld\+)?json|text\/template)/i.test(attrs)) continue;
      const body = m[2];
      if (!body.trim()) continue;
      n++; scripts++;
      const isModule = /type\s*=\s*["']?module/i.test(attrs);
      const tmp = join(dir, `s${scripts}.${isModule ? 'mjs' : 'js'}`);
      writeFileSync(tmp, body);
      const r = spawnSync(process.execPath, ['--check', tmp], { encoding: 'utf8' });
      if (r.status !== 0) {
        ok = false; failed++;
        console.log(`FAIL ${f} (inline script ${n})\n${(r.stderr || '').split('\n').slice(0, 6).join('\n')}`);
      }
    }
    if (ok) console.log(`ok   ${f} (${n} inline script${n === 1 ? '' : 's'})`);
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}
console.log(`\n${failed ? 'FAIL' : 'PASS'}: ${pages} redirect pages, ${scripts} inline scripts, ${failed} failed`);
process.exit(failed ? 1 : 0);
