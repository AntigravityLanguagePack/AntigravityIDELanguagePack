'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { readZip } = require('../tools/zip.js');
const { hashKey } = require('../src/patcher/manifest.js');
const { ensureBuilt, ROOT } = require('./helpers.js');

const CONFIG = require('../l10n/languages.json');
const source = require('../l10n/source.json');

test('one VSIX per language, each with a valid layout and every referenced file present', async () => {
  const { byCode } = await ensureBuilt();
  for (const lang of CONFIG.languages) checkPackage(lang, readZip(fs.readFileSync(byCode[lang.code].vsix)));
  // 所有包共用同一份运行时，保证同时安装多个时不会互相覆盖出不同内容
  const runtimes = CONFIG.languages.map((l) => readZip(fs.readFileSync(byCode[l.code].vsix), (n) => n.startsWith('extension/runtime/')));
  for (const r of runtimes.slice(1)) {
    assert.deepStrictEqual([...r.keys()].sort(), [...runtimes[0].keys()].sort());
    for (const [k, v] of r) assert.ok(v.equals(runtimes[0].get(k)), k);
  }
});

function checkPackage(lang, files) {
  assert.ok(files.has('extension.vsixmanifest'));
  assert.ok(files.has('[Content_Types].xml'));
  const manifest = JSON.parse(files.get('extension/package.json').toString('utf8'));
  assert.strictEqual(manifest.main, './src/extension/extension.js');
  assert.deepStrictEqual(manifest.extensionKind, ['ui']);
  assert.strictEqual(manifest.name, `antigravity-ide-language-pack-${lang.vscode}`);
  assert.strictEqual(manifest.contributes.localizations.length, 1);
  assert.strictEqual(manifest.contributes.localizations[0].languageId, lang.vscode);
  for (const loc of manifest.contributes.localizations) {
    assert.strictEqual(loc.translations[0].id, 'vscode');
    for (const t of loc.translations) assert.ok(files.has(`extension/${t.path.replace(/^\.\//, '')}`), `${loc.languageId}: ${t.path}`);
    for (const id of Object.keys(source.extensions)) assert.ok(loc.translations.some((t) => t.id === id), `${loc.languageId}: ${id}`);
  }
  for (const rel of [manifest.main, 'src/patcher/patch.js', 'src/patcher/manifest.js', 'src/cli.js', 'src/uninstall.js', 'runtime/boot.cjs', 'runtime/preload.js', 'runtime/runtime.json', manifest.icon]) {
    assert.ok(files.has(`extension/${rel.replace(/^\.\//, '')}`), rel);
  }
  for (const m of manifest.scripts['vscode:uninstall'].match(/\.\/\S+/g)) assert.ok(files.has(`extension/${m.slice(2)}`));
  // %key% 都能在 package.nls.json 找到
  const nls = JSON.parse(files.get('extension/package.nls.json').toString('utf8'));
  for (const k of JSON.stringify(manifest).match(/%[\w.]+%/g)) assert.ok(k.slice(1, -1) in nls, k);
  assert.ok(files.has('extension/l10n/bundle.l10n.zh-cn.json'));
  // 预加载脚本必须是单文件：除 electron 外不能 require 任何东西
  const preload = files.get('extension/runtime/preload.js').toString('utf8');
  new Function(preload); // 语法正确
  assert.ok(preload.includes('__load('));
}

test('language pack fills in the Antigravity strings Microsoft packs lack', async () => {
  const { byCode } = await ensureBuilt();
  for (const lang of CONFIG.languages) {
    const { unpacked } = byCode[lang.code];
    const main = JSON.parse(fs.readFileSync(path.join(unpacked, 'translations', lang.code, 'main.i18n.json'), 'utf8')).contents;
    const tr = JSON.parse(fs.readFileSync(path.join(ROOT, 'l10n', `${lang.code}.json`), 'utf8')).strings;
    for (const [mod, key, en] of source.nls) {
      assert.ok(main[mod] && typeof main[mod][key] === 'string', `${lang.code} ${mod} ${key}`);
      assert.strictEqual(main[mod][key], tr[en]);
    }
    // 微软译文仍在
    assert.ok(Object.keys(main).length > 1000, `${lang.code}: ${Object.keys(main).length} modules`);
    // Google 扩展
    for (const [id, ext] of Object.entries(source.extensions)) {
      const c = JSON.parse(fs.readFileSync(path.join(unpacked, 'translations', lang.code, 'extensions', `${id}.i18n.json`), 'utf8')).contents.package;
      for (const en of Object.values(ext.strings)) assert.strictEqual(c[hashKey(en)], tr[en], `${lang.code} ${id} ${en}`);
    }
  }
});

test('runtime dictionaries include the desktop dictionary and the IDE strings', async () => {
  const { unpacked } = await ensureBuilt();
  for (const lang of CONFIG.languages) {
    const d = JSON.parse(fs.readFileSync(path.join(unpacked, 'runtime', 'dict', `${lang.code}.json`), 'utf8'));
    const desktop = JSON.parse(fs.readFileSync(path.join(ROOT, 'vendor', 'desktop-locales', `${lang.code}.json`), 'utf8'));
    assert.strictEqual(d.meta.code, lang.code);
    for (const en of source.agent) assert.ok(typeof d.strings[en] === 'string', `${lang.code}: ${en}`);
    assert.ok(Object.keys(d.strings).length >= Object.keys(desktop.strings).length);
    assert.strictEqual(d.templates.length, (desktop.templates || []).length);
  }
});

test('hash keys of extension strings are unique', () => {
  const seen = new Map();
  for (const ext of Object.values(source.extensions)) {
    for (const en of Object.values(ext.strings)) {
      const k = hashKey(en);
      if (seen.has(k)) assert.strictEqual(seen.get(k), en, `hash collision: ${k}`);
      seen.set(k, en);
    }
  }
});
