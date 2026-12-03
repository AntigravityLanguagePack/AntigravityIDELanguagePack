'use strict';
/**
 * 下载并缓存微软官方 VS Code 语言包（MIT，来源 Open VSX: MS-CEINTL.vscode-language-pack-*），
 * 合并多个版本的翻译，按 key 提供给 build / extract 使用。
 *
 * 缓存目录：.cache/vscode-loc/<version>/<msPack>/  （解开的 extension/translations/**）
 */
const fs = require('fs');
const path = require('path');
const https = require('https');
const { readZip } = require('./zip.js');

const ROOT = path.join(__dirname, '..');
const CACHE = path.join(ROOT, '.cache', 'vscode-loc');
const CONFIG = require('../l10n/languages.json');

function get(url, redirects = 5) {
  return new Promise((resolve, reject) => {
    https
      .get(url, { headers: { 'User-Agent': 'agy-ide-i18n-build' } }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location && redirects > 0) {
          res.resume();
          resolve(get(new URL(res.headers.location, url).toString(), redirects - 1));
          return;
        }
        if (res.statusCode !== 200) {
          res.resume();
          reject(new Error(`GET ${url} -> HTTP ${res.statusCode}`));
          return;
        }
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => resolve(Buffer.concat(chunks)));
        res.on('error', reject);
      })
      .on('error', reject);
  });
}

function packDir(version, msPack) {
  return path.join(CACHE, version, msPack);
}

async function ensurePack(version, msPack) {
  const dir = packDir(version, msPack);
  const marker = path.join(dir, '.complete');
  if (fs.existsSync(marker)) return dir;
  const name = `vscode-language-pack-${msPack}`;
  const url = `https://open-vsx.org/api/MS-CEINTL/${name}/${version}/file/MS-CEINTL.${name}-${version}.vsix`;
  process.stdout.write(`  downloading ${name}@${version}\n`);
  const buf = await get(url);
  const files = readZip(buf, (n) => n.startsWith('extension/translations/') || n === 'extension/package.json' || n === 'extension/LICENSE.md');
  fs.rmSync(dir, { recursive: true, force: true });
  for (const [n, data] of files) {
    const to = path.join(dir, n.replace(/^extension\//, ''));
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.writeFileSync(to, data);
  }
  fs.writeFileSync(marker, new Date().toISOString());
  return dir;
}

async function ensureAll() {
  for (const v of CONFIG.vscodeLocVersions) for (const l of CONFIG.languages) await ensurePack(v, l.msPack);
}

const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8').replace(/^﻿/, ''));

/**
 * 合并后的翻译：{ main: {module: {key: msg}}, extensions: {extName: {file: {key: msg}}} }
 * 版本按配置顺序合并，后面的覆盖前面的（新版本更接近 IDE 时选更新的措辞）。
 */
function loadMerged(msPack) {
  const main = Object.create(null);
  const extensions = Object.create(null);
  for (const v of CONFIG.vscodeLocVersions) {
    const dir = path.join(packDir(v, msPack), 'translations');
    if (!fs.existsSync(dir)) throw new Error(`missing ${dir}; run: node tools/vscode-loc.js`);
    const m = readJson(path.join(dir, 'main.i18n.json')).contents;
    for (const [mod, keys] of Object.entries(m)) Object.assign((main[mod] = main[mod] || Object.create(null)), keys);
    const extDir = path.join(dir, 'extensions');
    if (fs.existsSync(extDir)) {
      for (const f of fs.readdirSync(extDir)) {
        if (!f.endsWith('.i18n.json')) continue;
        const ext = f.slice(0, -'.i18n.json'.length);
        const c = readJson(path.join(extDir, f)).contents;
        const dst = (extensions[ext] = extensions[ext] || Object.create(null));
        for (const [file, keys] of Object.entries(c)) Object.assign((dst[file] = dst[file] || Object.create(null)), keys);
      }
    }
  }
  return { main, extensions };
}

module.exports = { ensureAll, ensurePack, loadMerged, CONFIG };

if (require.main === module) {
  ensureAll().then(
    () => console.log('vscode-loc cache ready:', CACHE),
    (e) => {
      console.error(e.message);
      process.exit(1);
    },
  );
}
