'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const Module = require('module');
const { ensureBuilt, fakeApp } = require('./helpers.js');
const { status } = require('../src/patcher/patch.js');
const { commandLine } = require('../src/cli.js');

function mockVscode({ appRoot, appName = 'Antigravity IDE', language = 'zh-cn' }) {
  const log = { info: [], warn: [], error: [], commands: {}, executed: [], clipboard: null };
  const vscode = {
    env: { appRoot, appName, language, clipboard: { writeText: async (s) => (log.clipboard = s) } },
    l10n: { t: (s, ...a) => s.replace(/\{(\d+)\}/g, (_, i) => String(a[i])) },
    window: {
      showInformationMessage: async (m, ...items) => (log.info.push(m), log.pick === undefined ? undefined : items[log.pick]),
      showWarningMessage: async (m, ...items) => (log.warn.push(m), log.pick === undefined ? undefined : items[log.pick]),
      showErrorMessage: async (m) => log.error.push(m),
    },
    commands: {
      registerCommand: (id, fn) => ((log.commands[id] = fn), { dispose() {} }),
      executeCommand: async (id) => log.executed.push(id),
    },
  };
  return { vscode, log };
}

async function loadExtension(vscode, extensionPath) {
  const origLoad = Module._load;
  Module._load = function (req, ...rest) {
    if (req === 'vscode') return vscode;
    return origLoad.call(this, req, ...rest);
  };
  try {
    const file = path.join(extensionPath, 'src', 'extension', 'extension.js');
    for (const k of Object.keys(require.cache)) if (k.startsWith(extensionPath)) delete require.cache[k];
    return require(file);
  } finally {
    Module._load = origLoad;
  }
}

function context(extensionPath) {
  const state = new Map();
  return { extensionPath, subscriptions: [], globalState: { get: (k) => state.get(k), update: async (k, v) => state.set(k, v) } };
}

const tick = () => new Promise((r) => setTimeout(r, 30));

test('activation patches the IDE, remembers the app root and asks for a restart', async () => {
  const { unpacked } = await ensureBuilt();
  const { dir, app } = fakeApp();
  const { vscode, log } = mockVscode({ appRoot: app });
  const ext = await loadExtension(vscode, unpacked);
  const ctx = context(unpacked);
  ext.activate(ctx);
  await tick();
  assert.ok(status(app).loader);
  assert.strictEqual(log.info.length, 1);
  assert.deepStrictEqual(JSON.parse(fs.readFileSync(path.join(unpacked, '.patched-app-roots.json'), 'utf8')), [app]);
  assert.ok(['agyIdeI18n.repair', 'agyIdeI18n.remove', 'agyIdeI18n.status'].every((c) => c in log.commands));

  // 第二次启动：已是最新，不打扰用户
  ext.activate(context(unpacked));
  await tick();
  assert.strictEqual(log.info.length, 1);

  // 卸载钩子还原
  require('child_process').execFileSync(process.execPath, [path.join(unpacked, 'src', 'uninstall.js')]);
  assert.ok(!status(app).loader);
  fs.rmSync(path.join(unpacked, '.patched-app-roots.json'));
  fs.rmSync(dir, { recursive: true, force: true });
});

test('English UI right after install: patch silently (VS Code itself offers the restart)', async () => {
  const { unpacked } = await ensureBuilt();
  const { dir, app } = fakeApp();
  const { vscode, log } = mockVscode({ appRoot: app, language: 'en' });
  (await loadExtension(vscode, unpacked)).activate(context(unpacked));
  await tick();
  assert.ok(status(app).loader);
  assert.strictEqual(log.info.length, 0);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.rmSync(path.join(unpacked, '.patched-app-roots.json'), { force: true });
});

test('remove command unpatches and stays removed until repair', async () => {
  const { unpacked } = await ensureBuilt();
  const { dir, app } = fakeApp();
  const { vscode, log } = mockVscode({ appRoot: app, language: 'en' });
  const ext = await loadExtension(vscode, unpacked);
  const ctx = context(unpacked);
  ext.activate(ctx);
  await tick();
  log.pick = 0; // 点"退出 IDE"
  await log.commands['agyIdeI18n.remove']();
  assert.ok(!status(app).loader);
  assert.deepStrictEqual(log.executed, ['workbench.action.quit']);
  ext.activate(ctx); // 下次启动不会自动装回
  await tick();
  assert.ok(!status(app).loader);
  log.pick = undefined;
  await log.commands['agyIdeI18n.repair']();
  assert.ok(status(app).loader);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.rmSync(path.join(unpacked, '.patched-app-roots.json'), { force: true });
});

test('does nothing in other VS Code based editors', async () => {
  const { unpacked } = await ensureBuilt();
  const { dir, app } = fakeApp();
  const { vscode } = mockVscode({ appRoot: app, appName: 'Visual Studio Code' });
  (await loadExtension(vscode, unpacked)).activate(context(unpacked));
  await tick();
  assert.ok(!status(app).loader);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('permission errors offer an administrator command', async () => {
  if (process.getuid && process.getuid() === 0) {
    // root 无视文件权限，用只读挂载模拟不了，改为直接测试命令行生成
    const sh = commandLine('linux', '/usr/share/antigravity-ide/antigravity-ide', '/home/u/.antigravity-ide/extensions/x/src/cli.js', 'patch', '/usr/share/antigravity-ide/resources/app');
    assert.strictEqual(sh, 'sudo ELECTRON_RUN_AS_NODE=1 "/usr/share/antigravity-ide/antigravity-ide" "/home/u/.antigravity-ide/extensions/x/src/cli.js" patch "/usr/share/antigravity-ide/resources/app"');
    const ps = commandLine('win32', "C:\\Program Files\\Antigravity IDE\\Antigravity IDE.exe", "C:\\Users\\o'neil\\cli.js", 'patch', 'C:\\Program Files\\Antigravity IDE\\resources\\app');
    assert.strictEqual(ps, "$env:ELECTRON_RUN_AS_NODE='1'; & 'C:\\Program Files\\Antigravity IDE\\Antigravity IDE.exe' 'C:\\Users\\o''neil\\cli.js' patch 'C:\\Program Files\\Antigravity IDE\\resources\\app'");
    return;
  }
  const { unpacked } = await ensureBuilt();
  const { dir, app } = fakeApp();
  fs.chmodSync(path.join(app, 'out'), 0o555);
  const { vscode, log } = mockVscode({ appRoot: app });
  log.pick = 0;
  (await loadExtension(vscode, unpacked)).activate(context(unpacked));
  await tick();
  assert.strictEqual(log.warn.length, 1);
  assert.match(log.clipboard, /ELECTRON_RUN_AS_NODE=1 .* patch /);
  fs.chmodSync(path.join(app, 'out'), 0o755);
  fs.rmSync(dir, { recursive: true, force: true });
});
