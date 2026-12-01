#!/usr/bin/env node
/**
 * Tự kiểm tra bảo mật sau build (requirement/bao-mat/security.md):
 *   A. SEC-XSS : quét mã nguồn tìm API cấm; kiểm tra dist/index.html không có mã inline.
 *   B. SEC-CJ  : chạy server THẬT (vite preview + dev) và xác minh header chống nhúng khung.
 * Thoát với mã 1 nếu có bất kỳ kiểm tra nào không đạt.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

import { createServer, preview } from 'vite';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const results = [];

function check(id, description, ok, detail = '') {
  results.push({ id, description, ok, detail });
}

function walk(dir, files = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, files);
    else files.push(full);
  }
  return files;
}

/* ───────────── A1. Quét mã nguồn ───────────── */
const FORBIDDEN = [
  [/dangerouslySetInnerHTML/, 'dangerouslySetInnerHTML'],
  [/\.(innerHTML|outerHTML)\s*(=|\+=)/, 'gán innerHTML/outerHTML'],
  [/insertAdjacentHTML\s*\(/, 'insertAdjacentHTML'],
  [/document\.write(ln)?\s*\(/, 'document.write'],
  [/\beval\s*\(/, 'eval()'],
  [/new\s+Function\s*\(/, 'new Function()'],
  [/set(Timeout|Interval)\s*\(\s*['"`]/, 'setTimeout/setInterval với chuỗi'],
  [/javascript:/i, 'URL javascript:'],
  [/\bsrcdoc\b/, 'srcdoc'],
];
const STORAGE = /\b(localStorage|sessionStorage)\b/;

// Bỏ qua file test (cố ý chứa payload tấn công để kiểm thử).
const isTestFile = (f) =>
  /\.test\.(ts|tsx)$/.test(f) || f.replaceAll('\\', '/').includes('/src/test/');
const sourceFiles = walk(join(root, 'src')).filter(
  (f) => /\.(ts|tsx|js|jsx)$/.test(f) && !isTestFile(f),
);
const violations = [];
for (const file of sourceFiles) {
  const rel = relative(root, file).replaceAll('\\', '/');
  const text = readFileSync(file, 'utf8');
  for (const [re, label] of FORBIDDEN) if (re.test(text)) violations.push(`${rel}: ${label}`);
  if (STORAGE.test(text) && !rel.endsWith('lib/safeStorage.ts')) {
    violations.push(`${rel}: dùng web storage ngoài lib/safeStorage.ts`);
  }
}
check(
  'SEC-XSS-001',
  `Quét ${sourceFiles.length} file nguồn: không có API render HTML thô / chạy mã động`,
  violations.length === 0,
  violations.join('\n      '),
);

/* ───────────── A2. dist/index.html ───────────── */
const indexPath = join(dist, 'index.html');
if (!existsSync(indexPath)) {
  check('BUILD', 'Có dist/index.html (hãy chạy vite build trước)', false);
} else {
  const html = readFileSync(indexPath, 'utf8');
  const inlineScript = /<script\b(?![^>]*\bsrc=)[^>]*>/i.test(html);
  const inlineStyle = /<style\b/i.test(html);
  const handlers = /\son[a-z]+\s*=/i.test(html);
  const jsUrl = /javascript:/i.test(html);
  const styleAttr = /\sstyle\s*=/i.test(html);
  check(
    'SEC-XSS-003',
    'index.html không có script/style inline, handler on*=, style=, URL javascript: (tương thích CSP chặt)',
    !inlineScript && !inlineStyle && !handlers && !jsUrl && !styleAttr,
    JSON.stringify({ inlineScript, inlineStyle, handlers, jsUrl, styleAttr }),
  );

  const guardLink = html.indexOf('frame-guard.css');
  const guardScript = html.indexOf('frame-guard.js');
  const appScript = html.search(/<script[^>]+type="module"/i);
  check(
    'SEC-CJ-003',
    'index.html nạp frame-guard (css + js) trước script ứng dụng',
    guardLink > -1 && guardScript > guardLink && appScript > guardScript,
  );
  const guardJs = join(dist, 'frame-guard.js');
  check(
    'SEC-CJ-003b',
    'frame-guard.js kiểm tra window.top !== window.self và được xuất ra dist',
    existsSync(guardJs) && /window\.top\s*===\s*window\.self/.test(readFileSync(guardJs, 'utf8')) && existsSync(join(dist, 'frame-guard.css')),
  );

  const headersFile = join(dist, '_headers');
  const hf = existsSync(headersFile) ? readFileSync(headersFile, 'utf8') : '';
  check(
    'SEC-CJ-004b',
    'dist/_headers (hosting tĩnh) có X-Frame-Options DENY và frame-ancestors none',
    /X-Frame-Options:\s*DENY/i.test(hf) && /frame-ancestors 'none'/.test(hf),
  );

  const assets = existsSync(join(dist, 'assets')) ? readdirSync(join(dist, 'assets')) : [];
  const dataUriFonts = assets.length === 0;
  check('SEC-XSS-007', 'Font/asset được xuất thành file (không nhúng data: URI)', !dataUriFonts && assets.some((a) => a.endsWith('.woff2')));
}

/* ───────────── B. Header trên server thật ───────────── */
function assertHeaders(res, label, { strictCsp }) {
  const problems = [];
  const xfo = res.headers.get('x-frame-options');
  const csp = res.headers.get('content-security-policy') ?? '';
  if (xfo !== 'DENY') problems.push(`X-Frame-Options=${xfo}`);
  if (!/frame-ancestors\s+'none'/.test(csp)) problems.push('thiếu frame-ancestors none');
  if (res.headers.get('x-content-type-options') !== 'nosniff') problems.push('thiếu nosniff');
  if (strictCsp) {
    if (!/script-src\s+'self'(;|$)/.test(csp)) problems.push("script-src không phải 'self'");
    if (/unsafe-inline|unsafe-eval/.test(csp)) problems.push('CSP chứa unsafe-*');
    if (!/object-src\s+'none'/.test(csp)) problems.push("thiếu object-src 'none'");
  }
  return problems.length ? `${label}: ${problems.join(', ')}` : null;
}

async function probe(baseUrl, paths, opts) {
  const problems = [];
  for (const path of paths) {
    const res = await fetch(new URL(path, baseUrl));
    const issue = assertHeaders(res, `${path} (${res.status})`, opts);
    if (issue) problems.push(issue);
    await res.arrayBuffer();
  }
  return problems;
}

async function withServer(start, run) {
  const server = await start();
  try {
    const port = server.httpServer?.address()?.port;
    return await run(`http://127.0.0.1:${port}`);
  } finally {
    await server.close();
  }
}

if (existsSync(indexPath)) {
  const assetJs = readdirSync(join(dist, 'assets')).find((f) => f.endsWith('.js'));
  const previewPaths = ['/', '/movies/1', '/admin', '/frame-guard.js', `/assets/${assetJs}`, '/khong-ton-tai.png'];
  try {
    const problems = await withServer(
      () => preview({ root, configFile: join(root, 'vite.config.ts'), logLevel: 'silent', preview: { port: 0, host: '127.0.0.1', open: false, strictPort: false } }),
      (url) => probe(url, previewPaths, { strictCsp: true }),
    );
    check('SEC-CJ-001/002', `vite preview thật (${previewPaths.length} đường dẫn): X-Frame-Options DENY + frame-ancestors 'none' + CSP chặt`, problems.length === 0, problems.join('\n      '));
  } catch (error) {
    check('SEC-CJ-001/002', 'Khởi động vite preview', false, String(error));
  }

  try {
    const problems = await withServer(
      async () => {
        const server = await createServer({ root, configFile: join(root, 'vite.config.ts'), logLevel: 'silent', server: { port: 0, host: '127.0.0.1', open: false, strictPort: false, hmr: false, watch: null } });
        await server.listen();
        return server;
      },
      (url) => probe(url, ['/', '/src/main.tsx'], { strictCsp: false }),
    );
    check('SEC-CJ-004', 'Dev server thật: X-Frame-Options DENY + frame-ancestors none', problems.length === 0, problems.join('\n      '));
  } catch (error) {
    check('SEC-CJ-004', 'Khởi động dev server', false, String(error));
  }
}

/* ───────────── Báo cáo ───────────── */
console.log('\n=== Kiểm tra bảo mật tự động (XSS + clickjacking) ===');
for (const r of results) {
  console.log(`${r.ok ? '  ĐẠT ' : '  LỖI '} [${r.id}] ${r.description}`);
  if (!r.ok && r.detail) console.log(`      ${r.detail}`);
}
const failed = results.filter((r) => !r.ok);
console.log(failed.length === 0 ? `\nTất cả ${results.length} kiểm tra đạt.\n` : `\n${failed.length}/${results.length} kiểm tra KHÔNG đạt. Build bị coi là thất bại.\n`);
process.exit(failed.length === 0 ? 0 : 1);
