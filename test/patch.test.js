'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { patch, unpatch, status, stripLoader, LOADER } = require('../src/patcher/patch.js');
const { hashKey } = require('../src/patcher/manifest.js');
const { ensureBuilt, fakeApp, snapshot } = require('./helpers.js');

test('patch → idempotent → unpatch restores every file byte for byte', async () => {
  const { unpacked } = await ensureBuilt();
  const runtime = path.join(unpacked, 'runtime');
  const { dir, app } = fakeApp();
  const before = snapshot(dir);

  const r1 = patch(app, runtime);
  assert.strictEqual(r1.changed, true);
  assert.strictEqual(r1.mainPatched, true);
  assert.strictEqual(r1.extensions.agy, 5);
  const main = fs.readFileSync(path.join(app, 'out', 'main.js'), 'utf8');
  assert.ok(main.startsWith(LOADER));
  assert.ok(fs.existsSync(path.join(app, 'out', 'agy-i18n', 'boot.cjs')));
  assert.ok(fs.existsSync(path.join(app, 'out', 'agy-i18n', 'dict', 'zh-CN.json')));

  const pkg = JSON.parse(fs.readFileSync(path.join(app, 'extensions', 'agy', 'package.json'), 'utf8'));
  const nls = JSON.parse(fs.readFileSync(path.join(app, 'extensions', 'agy', 'package.nls.json'), 'utf8'));
  const cmd = pkg.contributes.commands[0];
  assert.strictEqual(cmd.title, `%${hashKey('Accept Changes in All Files')}%`);
  assert.strictEqual(nls[hashKey('Accept Changes in All Files')], 'Accept Changes in All Files');
  assert.strictEqual(cmd.category, `%${hashKey('Antigravity')}%`);
  assert.strictEqual(pkg.contributes.commands[1].title, '%already.localized%', 'existing placeholders untouched');
  assert.strictEqual(nls['already.localized'], 'Keep', 'existing nls entries kept');
  assert.strictEqual(pkg.contributes.keybindings[0].when, 'Some When Clause', 'keybindings not touched');
  assert.strictEqual(pkg.contributes.configuration.properties['antigravity.mode'].enumDescriptions[1], `%${hashKey('Second mode')}%`);

  const st = status(app);
  assert.strictEqual(st.loader, true);
  assert.strictEqual(st.extensions.agy, true);

  const r2 = patch(app, runtime);
  assert.strictEqual(r2.changed, false, 'second patch is a no-op');
  assert.strictEqual(fs.readFileSync(path.join(app, 'out', 'main.js'), 'utf8'), main);

  const r3 = unpatch(app);
  assert.strictEqual(r3.changed, true);
  assert.deepStrictEqual(snapshot(dir), before);
  assert.strictEqual(unpatch(app).changed, false);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('patch accepts the IDE root folder as well as resources/app', async () => {
  const { unpacked } = await ensureBuilt();
  const { dir, app } = fakeApp();
  patch(dir, path.join(unpacked, 'runtime'));
  assert.ok(status(app).loader);
  unpatch(dir);
  assert.ok(!status(app).loader);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('patched ESM main.js loads boot.cjs before its own body and survives a broken runtime', async () => {
  const { unpacked } = await ensureBuilt();
  const { dir, app } = fakeApp();
  patch(app, path.join(unpacked, 'runtime'));
  const boot = path.join(app, 'out', 'agy-i18n', 'boot.cjs');
  fs.writeFileSync(boot, 'globalThis.__agyBooted = true;\n');
  let out = execFileSync(process.execPath, [path.join(app, 'out', 'main.js')], { encoding: 'utf8' });
  assert.strictEqual(out.trim(), 'main body boolean');
  // 运行时损坏或丢失：IDE 照常启动
  fs.writeFileSync(boot, 'throw new Error("boom")');
  out = execFileSync(process.execPath, [path.join(app, 'out', 'main.js')], { encoding: 'utf8' });
  assert.strictEqual(out.trim(), 'main body undefined');
  fs.rmSync(path.join(app, 'out', 'agy-i18n'), { recursive: true, force: true });
  out = execFileSync(process.execPath, [path.join(app, 'out', 'main.js')], { encoding: 'utf8' });
  assert.strictEqual(out.trim(), 'main body undefined');
  fs.rmSync(dir, { recursive: true, force: true });
});

test('the real boot.cjs is a no-op outside the Electron main process', async () => {
  const { unpacked } = await ensureBuilt();
  const { dir, app } = fakeApp();
  patch(app, path.join(unpacked, 'runtime'));
  const out = execFileSync(process.execPath, [path.join(app, 'out', 'main.js')], { encoding: 'utf8' });
  assert.strictEqual(out.trim(), 'main body undefined');
  fs.rmSync(dir, { recursive: true, force: true });
});

test('stripLoader removes repeated loader blocks', () => {
  const src = 'export {};\n';
  assert.strictEqual(stripLoader(LOADER + LOADER + src), src);
  assert.strictEqual(stripLoader(src), src);
});

test('IDE update (main.js replaced, extensions overwritten) is detected and re-patched', async () => {
  const { unpacked } = await ensureBuilt();
  const runtime = path.join(unpacked, 'runtime');
  const { dir, app, mainSrc, manifestText } = fakeApp();
  patch(app, runtime);
  // 模拟 IDE 自动更新覆盖文件
  fs.writeFileSync(path.join(app, 'out', 'main.js'), mainSrc);
  fs.writeFileSync(path.join(app, 'extensions', 'agy', 'package.json'), manifestText);
  fs.rmSync(path.join(app, 'extensions', 'agy', 'package.json.agy-i18n.bak'));
  assert.strictEqual(status(app).loader, false);
  const r = patch(app, runtime);
  assert.strictEqual(r.changed, true);
  assert.strictEqual(status(app).loader, true);
  unpatch(app);
  assert.strictEqual(fs.readFileSync(path.join(app, 'extensions', 'agy', 'package.json'), 'utf8'), manifestText);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('an older pack never downgrades a newer runtime installed by another language pack', async () => {
  const { unpacked } = await ensureBuilt();
  const { compareVersions } = require('../src/patcher/patch.js');
  assert.strictEqual(compareVersions('1.2.0', '1.10.0'), -1);
  assert.strictEqual(compareVersions('2.0.0', '1.99.9'), 1);
  assert.strictEqual(compareVersions('1.0.0', '1.0'), 0);
  const { dir, app } = fakeApp();
  patch(app, path.join(unpacked, 'runtime'));
  const installed = path.join(app, 'out', 'agy-i18n', 'runtime.json');
  const meta = JSON.parse(fs.readFileSync(installed, 'utf8'));
  fs.writeFileSync(installed, JSON.stringify(Object.assign({}, meta, { version: '99.0.0' })));
  const r = patch(app, path.join(unpacked, 'runtime'));
  assert.strictEqual(r.runtimeUpdated, false);
  assert.strictEqual(r.changed, false);
  assert.strictEqual(JSON.parse(fs.readFileSync(installed, 'utf8')).version, '99.0.0');
  fs.rmSync(dir, { recursive: true, force: true });
});
