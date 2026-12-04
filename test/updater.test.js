'use strict';
const test = require('node:test');
const assert = require('node:assert');
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { checkForUpdate, selectAsset, INTERVAL_MS } = require('../src/extension/updater.js');

const NAME = 'antigravity-ide-language-pack-zh-cn';
const ID = `AntigravityLanguagePack.${NAME}`;
const VSIX = Buffer.from('fake vsix');
const SHA = crypto.createHash('sha256').update(VSIX).digest('hex');

function release(tag, { digest = `sha256:${SHA}`, prerelease = false } = {}) {
  const v = tag.replace(/^v/, '');
  return {
    tag_name: tag,
    prerelease,
    assets: ['zh-cn', 'ja'].map((l) => ({
      name: `antigravity-ide-language-pack-${l}-${v}.vsix`,
      digest,
      browser_download_url: `https://github.com/x/releases/download/${tag}/antigravity-ide-language-pack-${l}-${v}.vsix`,
    })),
  };
}

/** 假的扩展目录 + IDE 扩展清单 + vscode API */
function setup({ source = 'vsix', version = '1.0.0', last, autoUpdate = true, pick } = {}) {
  const extDir = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-ext-'));
  const extPath = path.join(extDir, `antigravitylanguagepack.${NAME}-${version}`);
  fs.mkdirSync(extPath);
  const list = [{ identifier: { id: ID.toLowerCase() }, version, relativeLocation: path.basename(extPath), metadata: { source } }];
  fs.writeFileSync(path.join(extDir, 'extensions.json'), JSON.stringify(list));
  const state = new Map(last ? [['lastUpdateCheck', last]] : []);
  const log = { info: [], warn: [], executed: [] };
  const vscode = {
    l10n: { t: (s, ...a) => s.replace(/\{(\d+)\}/g, (_, i) => String(a[i])) },
    Uri: { file: (p) => ({ fsPath: p }) },
    workspace: { getConfiguration: () => ({ get: (k) => (k === 'autoUpdate' ? autoUpdate : undefined) }) },
    window: {
      showInformationMessage: async (m, ...items) => (log.info.push(m), pick === undefined ? undefined : items[pick]),
      showWarningMessage: async (m) => log.warn.push(m),
    },
    commands: {
      executeCommand: async (id, arg) => {
        log.executed.push([id, arg]);
        if (id === 'workbench.extensions.installExtension') {
          // 模拟 IDE 安装：文件必须存在；装好后出现在扩展清单里
          assert.ok(fs.existsSync(arg.fsPath));
          const v = /-(\d+\.\d+\.\d+)\.vsix$/.exec(arg.fsPath)[1];
          const dir = path.join(extDir, `antigravitylanguagepack.${NAME}-${v}`);
          fs.mkdirSync(path.join(dir, 'runtime'), { recursive: true });
          const l = JSON.parse(fs.readFileSync(path.join(extDir, 'extensions.json'), 'utf8'));
          l.push({ identifier: { id: ID.toLowerCase() }, version: v, relativeLocation: path.basename(dir), metadata: { source: 'vsix' } });
          fs.writeFileSync(path.join(extDir, 'extensions.json'), JSON.stringify(l));
        }
      },
    },
  };
  const ctx = {
    extensionPath: extPath,
    extension: { packageJSON: { name: NAME, publisher: 'AntigravityLanguagePack', version } },
    globalStorageUri: { fsPath: path.join(extDir, 'storage') },
    globalState: { get: (k) => state.get(k), update: async (k, v) => state.set(k, v) },
  };
  return { vscode, ctx, log, state, extDir };
}

function fakeGet(rel, { vsix = VSIX } = {}) {
  const calls = [];
  const get = async (url) => {
    calls.push(url);
    if (url.includes('api.github.com')) return Buffer.from(JSON.stringify(rel));
    return vsix;
  };
  return { get, calls };
}

test('selectAsset：只挑本语言、更新的正式版，并且必须带 SHA-256', () => {
  const r = selectAsset(release('v1.2.0'), NAME, '1.0.0');
  assert.strictEqual(r.update, true);
  assert.strictEqual(r.asset, `${NAME}-1.2.0.vsix`);
  assert.strictEqual(r.sha256, SHA);
  assert.strictEqual(selectAsset(release('v1.0.0'), NAME, '1.0.0').update, false);
  assert.strictEqual(selectAsset(release('v0.9.0'), NAME, '1.0.0').update, false);
  assert.strictEqual(selectAsset(release('v1.2.0', { prerelease: true }), NAME, '1.0.0').update, false);
  assert.strictEqual(selectAsset(release('v1.2.0', { digest: '' }), NAME, '1.0.0').reason, 'NO_DIGEST');
  assert.strictEqual(selectAsset(release('v1.2.0'), 'antigravity-ide-language-pack-ko', '1.0.0').reason, 'NO_ASSET');
});

test('从 VSIX 安装：下载、校验、用 IDE 安装，打入新运行时，提示重启，并删除下载的文件', async () => {
  const s = setup({ pick: 0 });
  const { get } = fakeGet(release('v1.2.0'));
  const patched = [];
  const r = await checkForUpdate({ vscode: s.vscode, ctx: s.ctx, get, patchRuntime: (d) => patched.push(d) });
  assert.strictEqual(r.status, 'updated');
  assert.strictEqual(r.version, '1.2.0');
  const install = s.log.executed.find(([id]) => id === 'workbench.extensions.installExtension');
  assert.ok(install && install[1].fsPath.endsWith(`${NAME}-1.2.0.vsix`));
  assert.ok(!fs.existsSync(install[1].fsPath), '下载的 vsix 已删除');
  assert.deepStrictEqual(patched, [path.join(s.extDir, `antigravitylanguagepack.${NAME}-1.2.0`, 'runtime')]);
  assert.match(s.log.info[0], /updated to v1\.2\.0/);
  assert.ok(s.log.executed.some(([id]) => id === 'workbench.action.quit'));
});

test('校验值不符：不安装', async () => {
  const s = setup();
  const { get } = fakeGet(release('v1.2.0'), { vsix: Buffer.from('tampered') });
  const r = await checkForUpdate({ vscode: s.vscode, ctx: s.ctx, get });
  assert.strictEqual(r.status, 'error');
  assert.match(String(r.error.message), /SHA-256 mismatch/);
  assert.ok(!s.log.executed.some(([id]) => id === 'workbench.extensions.installExtension'));
  assert.ok(!fs.existsSync(path.join(s.extDir, 'storage', 'updates')));
});

test('从扩展视图（Open VSX）安装：交给 IDE 自己更新，不联网', async () => {
  const s = setup({ source: 'gallery' });
  const { get, calls } = fakeGet(release('v1.2.0'));
  const r = await checkForUpdate({ vscode: s.vscode, ctx: s.ctx, get, manual: true });
  assert.strictEqual(r.status, 'gallery');
  assert.strictEqual(calls.length, 0);
});

test('12 小时内不重复检查；关闭 autoUpdate 时不联网；手动检查不受限制', async () => {
  const now = Date.now();
  let s = setup({ last: now - INTERVAL_MS + 60000 });
  let f = fakeGet(release('v1.0.0'));
  assert.strictEqual((await checkForUpdate({ vscode: s.vscode, ctx: s.ctx, get: f.get, now })).status, 'throttled');
  assert.strictEqual(f.calls.length, 0);

  s = setup({ autoUpdate: false });
  f = fakeGet(release('v1.2.0'));
  assert.strictEqual((await checkForUpdate({ vscode: s.vscode, ctx: s.ctx, get: f.get })).status, 'disabled');
  assert.strictEqual(f.calls.length, 0);

  s = setup({ last: now, autoUpdate: false });
  f = fakeGet(release('v1.0.0'));
  const r = await checkForUpdate({ vscode: s.vscode, ctx: s.ctx, get: f.get, manual: true, now });
  assert.strictEqual(r.status, 'current');
  assert.match(s.log.info[0], /up to date \(v1\.0\.0\)/);
});

test('自动检查失败时不打扰用户；手动检查时给出原因', async () => {
  const s = setup();
  const get = async () => {
    throw new Error('offline');
  };
  assert.strictEqual((await checkForUpdate({ vscode: s.vscode, ctx: s.ctx, get })).status, 'error');
  assert.strictEqual(s.log.warn.length, 0);
  await checkForUpdate({ vscode: s.vscode, ctx: s.ctx, get, manual: true });
  assert.match(s.log.warn[0], /offline/);
});

test('扩展里用到的界面文字在每种语言里都有译文', () => {
  const messages = require('../src/extension/messages.json');
  const used = new Set();
  for (const f of ['extension.js', 'updater.js', 'star.js']) {
    const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'extension', f), 'utf8');
    for (const m of src.matchAll(/\bt\(\s*'((?:[^'\\]|\\.)*)'/g)) used.add(m[1].replace(/\\'/g, "'").replace(/\\"/g, '"'));
  }
  assert.ok(used.size >= 10, `found ${used.size}`);
  for (const [locale, m] of Object.entries(messages)) {
    if (locale === '//' || locale === 'en') continue;
    for (const s of used) assert.ok(m.messages && m.messages[s], `${locale} 缺少译文：${s}`);
  }
});
