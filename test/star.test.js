'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { scheduleStarPrompt, askForStar, KEY } = require('../src/extension/star.js');

const pkg = (lang) => ({
  homepage: 'https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack#readme',
  contributes: { localizations: [{ languageId: lang }] },
});

function setup({ language = 'zh-cn', pack = 'zh-cn', shown, pick } = {}) {
  const state = new Map(shown ? [[KEY, shown]] : []);
  const log = { info: [], opened: [] };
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
  return { vscode, ctx, state, log };
}

test('Star 提示：点按钮打开 GitHub 仓库，之后不再出现', async () => {
  const s = setup({ pick: (items) => items[0] });
  assert.strictEqual(await askForStar({ vscode: s.vscode, ctx: s.ctx, pkg: pkg('zh-cn') }), 'starred');
  assert.deepStrictEqual(s.log.opened, ['https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack']);
  assert.ok(s.state.get(KEY));
  assert.strictEqual(await askForStar({ vscode: s.vscode, ctx: s.ctx, pkg: pkg('zh-cn') }), 'skipped');
  assert.strictEqual(s.log.info.length, 1);
});

test('Star 提示：直接关掉也只出现一次，不打开浏览器', async () => {
  const s = setup({ pick: undefined });
  assert.strictEqual(await askForStar({ vscode: s.vscode, ctx: s.ctx, pkg: pkg('zh-cn') }), 'dismissed');
  assert.strictEqual(s.log.opened.length, 0);
  assert.strictEqual(await askForStar({ vscode: s.vscode, ctx: s.ctx, pkg: pkg('zh-cn') }), 'skipped');
});

test('Star 提示：只由当前界面语言对应的语言包提示（装多个语言包也只弹一次）', async () => {
  const s = setup({ language: 'ja', pack: 'zh-cn' });
  assert.strictEqual(await askForStar({ vscode: s.vscode, ctx: s.ctx, pkg: pkg('zh-cn') }), 'skipped');
  const pt = setup({ language: 'pt-br', pack: 'pt-br', pick: undefined });
  assert.strictEqual(await askForStar({ vscode: pt.vscode, ctx: pt.ctx, pkg: pkg('pt-br') }), 'dismissed');
});

test('Star 提示：延时后弹出；本次启动正在提示重启时不弹', async () => {
  const s = setup({ pick: undefined });
  scheduleStarPrompt({ vscode: s.vscode, ctx: s.ctx, delayMs: 5 });
  await new Promise((r) => setTimeout(r, 30));
  assert.strictEqual(s.log.info.length, 1);

  const busy = setup({ pick: undefined });
  scheduleStarPrompt({ vscode: busy.vscode, ctx: busy.ctx, delayMs: 5, isBusy: () => true });
  await new Promise((r) => setTimeout(r, 30));
  assert.strictEqual(busy.log.info.length, 0);
  assert.strictEqual(busy.state.get(KEY), undefined);

  const shown = setup({ shown: 1 });
  const h = scheduleStarPrompt({ vscode: shown.vscode, ctx: shown.ctx, delayMs: 5 });
  await new Promise((r) => setTimeout(r, 30));
  assert.strictEqual(shown.log.info.length, 0);
  h.dispose();
});
