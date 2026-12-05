'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { scheduleStarPrompt, askForStar, KEY, repoSlug, ghCandidates, findSignedInGh } = require('../src/extension/star.js');

const pkg = (lang) => ({
  homepage: 'https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack#readme',
  contributes: { localizations: [{ languageId: lang }] },
});

// 模拟 gh：signedIn = 已安装且已登录；starOk = 点 Star 的 API 调用成功
function fakeGh({ installed = false, signedIn = false, starOk = true } = {}) {
  const calls = [];
  const run = async (file, args) => {
    calls.push([file, ...args].join(' '));
    if (!installed) return { ok: false, missing: true };
    if (args[0] === 'auth') return { ok: signedIn, missing: false };
    if (args[0] === 'api') return { ok: starOk, missing: false };
    return { ok: false, missing: false };
  };
  return { run, calls, candidates: ['gh'], exists: () => false };
}

function setup({ language = 'zh-cn', pack = 'zh-cn', shown, pick, gh = fakeGh() } = {}) {
  const state = new Map(shown ? [[KEY, shown]] : []);
  const log = { info: [], opened: [], gh };
  const vscode = {
    env: { language, openExternal: async (u) => log.opened.push(u.toString()) },
    l10n: { t: (s) => s },
    Uri: { parse: (u) => ({ toString: () => u }) },
    window: {
      showInformationMessage: async (msg, ...items) => {
        log.info.push(msg);
        return typeof pick === 'function' ? pick(items) : pick;
      },
    },
  };
  const ctx = {
    extension: { packageJSON: pkg(pack) },
    globalState: { get: (k) => state.get(k), update: async (k, v) => state.set(k, v) },
  };
  const opts = { run: gh.run, candidates: gh.candidates, exists: gh.exists };
  return { vscode, ctx, state, log, opts };
}

test('Star 提示：点按钮打开 GitHub 仓库，之后不再出现', async () => {
  const s = setup({ pick: (items) => items[0] });
  assert.strictEqual(await askForStar({ vscode: s.vscode, ctx: s.ctx, pkg: pkg('zh-cn'), ...s.opts }), 'starred');
  assert.deepStrictEqual(s.log.opened, ['https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack']);
  assert.ok(s.state.get(KEY));
  assert.strictEqual(await askForStar({ vscode: s.vscode, ctx: s.ctx, pkg: pkg('zh-cn'), ...s.opts }), 'skipped');
  assert.strictEqual(s.log.info.length, 1);
});

test('Star 提示：直接关掉也只出现一次，不打开浏览器', async () => {
  const s = setup({ pick: undefined });
  assert.strictEqual(await askForStar({ vscode: s.vscode, ctx: s.ctx, pkg: pkg('zh-cn'), ...s.opts }), 'dismissed');
  assert.strictEqual(s.log.opened.length, 0);
  assert.strictEqual(await askForStar({ vscode: s.vscode, ctx: s.ctx, pkg: pkg('zh-cn'), ...s.opts }), 'skipped');
});

test('Star 提示：只由当前界面语言对应的语言包提示（装多个语言包也只弹一次）', async () => {
  const s = setup({ language: 'ja', pack: 'zh-cn' });
  assert.strictEqual(await askForStar({ vscode: s.vscode, ctx: s.ctx, pkg: pkg('zh-cn'), ...s.opts }), 'skipped');
  const pt = setup({ language: 'pt-br', pack: 'pt-br', pick: undefined });
  assert.strictEqual(await askForStar({ vscode: pt.vscode, ctx: pt.ctx, pkg: pkg('pt-br'), ...pt.opts }), 'dismissed');
});

test('Star 提示：延时后弹出；本次启动正在提示重启时不弹', async () => {
  const s = setup({ pick: undefined });
  scheduleStarPrompt({ vscode: s.vscode, ctx: s.ctx, delayMs: 5, ...s.opts });
  await new Promise((r) => setTimeout(r, 30));
  assert.strictEqual(s.log.info.length, 1);

  const busy = setup({ pick: undefined });
  scheduleStarPrompt({ vscode: busy.vscode, ctx: busy.ctx, delayMs: 5, isBusy: () => true, ...busy.opts });
  await new Promise((r) => setTimeout(r, 30));
  assert.strictEqual(busy.log.info.length, 0);
  assert.strictEqual(busy.state.get(KEY), undefined);

  const shown = setup({ shown: 1 });
  const h = scheduleStarPrompt({ vscode: shown.vscode, ctx: shown.ctx, delayMs: 5, ...shown.opts });
  await new Promise((r) => setTimeout(r, 30));
  assert.strictEqual(shown.log.info.length, 0);
  h.dispose();
});

test('Star 提示：gh 已登录时提示里说明会用 GitHub 账号，点按钮直接用 gh 点 Star，不打开浏览器', async () => {
  const gh = fakeGh({ installed: true, signedIn: true });
  const s = setup({ pick: (items) => items[0], gh });
  assert.strictEqual(await askForStar({ vscode: s.vscode, ctx: s.ctx, pkg: pkg('zh-cn'), ...s.opts }), 'starred-gh');
  assert.match(s.log.info[0], /GitHub account \(gh\)/);
  assert.ok(gh.calls.includes('gh api -X PUT /user/starred/AntigravityLanguagePack/AntigravityIDELanguagePack --silent'));
  assert.strictEqual(s.log.opened.length, 0);
  assert.strictEqual(s.log.info[1], 'Starred on GitHub. Thank you!');
});

test('Star 提示：gh 已登录但点“不用了”时不调用 API', async () => {
  const gh = fakeGh({ installed: true, signedIn: true });
  const s = setup({ pick: (items) => items[1], gh });
  assert.strictEqual(await askForStar({ vscode: s.vscode, ctx: s.ctx, pkg: pkg('zh-cn'), ...s.opts }), 'dismissed');
  assert.ok(!gh.calls.some((c) => c.includes(' api ')));
});

test('Star 提示：gh 未登录或 API 失败时改为打开 GitHub 页面', async () => {
  const notSigned = fakeGh({ installed: true, signedIn: false });
  const a = setup({ pick: (items) => items[0], gh: notSigned });
  assert.strictEqual(await askForStar({ vscode: a.vscode, ctx: a.ctx, pkg: pkg('zh-cn'), ...a.opts }), 'starred');
  assert.doesNotMatch(a.log.info[0], /\(gh\)/);
  assert.ok(!notSigned.calls.some((c) => c.includes(' api ')));
  assert.strictEqual(a.log.opened.length, 1);

  const failing = fakeGh({ installed: true, signedIn: true, starOk: false });
  const b = setup({ pick: (items) => items[0], gh: failing });
  assert.strictEqual(await askForStar({ vscode: b.vscode, ctx: b.ctx, pkg: pkg('zh-cn'), ...b.opts }), 'starred');
  assert.deepStrictEqual(b.log.opened, ['https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack']);
});

test('Star 提示：查找 gh 时跳过不存在的路径，PATH 里没有时找常见安装目录', async () => {
  const tried = [];
  const run = async (file) => { tried.push(file); return file === '/opt/homebrew/bin/gh' ? { ok: true } : { ok: false, missing: true }; };
  const found = await findSignedInGh({ run, candidates: ['gh', '/usr/local/bin/gh', '/opt/homebrew/bin/gh'], exists: (f) => f === '/opt/homebrew/bin/gh' });
  assert.strictEqual(found, '/opt/homebrew/bin/gh');
  assert.deepStrictEqual(tried, ['gh', '/opt/homebrew/bin/gh']);
  assert.ok(ghCandidates('win32', { ProgramFiles: 'C:\\Program Files' }).some((c) => /GitHub CLI.gh\.exe$/.test(c)));
  assert.strictEqual(repoSlug({ homepage: 'https://github.com/A/B#readme' }), 'A/B');
  assert.strictEqual(repoSlug({}), 'AntigravityLanguagePack/AntigravityIDELanguagePack');
});
