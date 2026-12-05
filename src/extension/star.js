'use strict';
/**
 * 只提示一次：请用户在 GitHub 点 Star。
 *
 * 从扩展视图（Open VSX）安装的用户看不到 GitHub 页面，所以在 IDE 里问一次：
 *   - 只由"当前界面语言"对应的语言包提示：同时装了多个语言包也只弹一次
 *   - 本次启动刚打了补丁、正在提示重启时不弹，等下一次启动
 *   - 启动后过几分钟再弹，不和启动时的其他提示挤在一起
 *   - 不管用户点哪个按钮或直接关掉，都不会再出现
 *   - 电脑上装了 GitHub CLI（gh）且已登录：提示里写明会用他的 GitHub 账号，点"点 Star"就直接用 gh 点上；
 *     没有 gh 或 gh 失败：打开 GitHub 页面，由用户自己点。只有用户点了按钮才会联网。
 */
const childProcess = require('child_process');
const fs = require('fs');
const path = require('path');

const KEY = 'starPromptShown';
const DELAY_MS = 3 * 60 * 1000;
const DEFAULT_REPO = 'https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack';

function packLocale(pkg) {
  const l = pkg && pkg.contributes && Array.isArray(pkg.contributes.localizations) && pkg.contributes.localizations[0];
  return l && l.languageId ? String(l.languageId).toLowerCase() : null;
}

function repoUrl(pkg) {
  const u = String((pkg && pkg.homepage) || '').replace(/#.*$/, '').replace(/\/+$/, '');
  return /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+$/.test(u) ? u : DEFAULT_REPO;
}

/** "owner/repo" */
function repoSlug(pkg) {
  return repoUrl(pkg).replace(/^https:\/\/github\.com\//, '');
}

/** gh 可能在的位置：先 PATH，再常见安装目录（从程序坞/开始菜单启动的 IDE，PATH 里不一定有它） */
function ghCandidates(platform = process.platform, env = process.env) {
  const list = ['gh'];
  if (platform === 'win32') {
    for (const base of [env.ProgramFiles, env['ProgramFiles(x86)'], env.LOCALAPPDATA && path.join(env.LOCALAPPDATA, 'Programs')]) {
      if (base) list.push(path.join(base, 'GitHub CLI', 'gh.exe'));
    }
  } else {
    list.push('/opt/homebrew/bin/gh', '/usr/local/bin/gh', '/usr/bin/gh', '/home/linuxbrew/.linuxbrew/bin/gh', '/snap/bin/gh');
  }
  return list;
}

/** 运行命令，不经过 shell；返回 { ok, missing } */
function runFile(file, args, timeout = 20000) {
  return new Promise((resolve) => {
    try {
      childProcess.execFile(file, args, { timeout, windowsHide: true }, (err) => {
        resolve({ ok: !err, missing: !!(err && err.code === 'ENOENT') });
      });
    } catch (_) {
      resolve({ ok: false, missing: true });
    }
  });
}

/** 找到已登录 github.com 的 gh；没有就返回 null */
async function findSignedInGh({ run = runFile, candidates = ghCandidates(), exists = fs.existsSync } = {}) {
  for (const gh of candidates) {
    if (gh !== 'gh' && !exists(gh)) continue;
    const r = await run(gh, ['auth', 'status', '--hostname', 'github.com']);
    if (r.ok) return gh;
  }
  return null;
}

/** 现在是否应该提示（不含延时） */
function shouldAsk({ vscode, ctx, pkg }) {
  if (ctx.globalState.get(KEY)) return false;
  const mine = packLocale(pkg);
  return !!mine && String(vscode.env.language || '').toLowerCase() === mine;
}

async function askForStar({ vscode, ctx, pkg, run = runFile, candidates, exists }) {
  if (!shouldAsk({ vscode, ctx, pkg })) return 'skipped';
  await ctx.globalState.update(KEY, Date.now());
  const t = (...a) => vscode.l10n.t(...a);
  let gh = null;
  try {
    gh = await findSignedInGh({ run, candidates, exists });
  } catch (_) {
    gh = null;
  }
  const star = gh ? t('Star') : t('Star on GitHub');
  const msg = gh
    ? t('Thanks for using Antigravity IDE Language Pack! If it helps you, click "Star" to star it on GitHub with your GitHub account (gh). It helps other people find it.')
    : t('Thanks for using Antigravity IDE Language Pack! If it helps you, a star on GitHub helps other people find it.');
  const pick = await vscode.window.showInformationMessage(msg, star, t('No Thanks'));
  if (pick !== star) return 'dismissed';
  if (gh) {
    const r = await run(gh, ['api', '-X', 'PUT', `/user/starred/${repoSlug(pkg)}`, '--silent']);
    if (r.ok) {
      vscode.window.showInformationMessage(t('Starred on GitHub. Thank you!'));
      return 'starred-gh';
    }
  }
  await vscode.env.openExternal(vscode.Uri.parse(repoUrl(pkg)));
  return 'starred';
}

/** 启动几分钟后提示一次；isBusy() 为 true（本次启动正在提示重启）时这次不提示 */
function scheduleStarPrompt({ vscode, ctx, isBusy = () => false, delayMs = DELAY_MS, run, candidates, exists }) {
  const pkg = (ctx.extension && ctx.extension.packageJSON) || {};
  if (!shouldAsk({ vscode, ctx, pkg })) return { dispose() {} };
  const timer = setTimeout(() => {
    if (!isBusy()) askForStar({ vscode, ctx, pkg, run, candidates, exists }).catch(() => undefined);
  }, delayMs);
  if (timer.unref) timer.unref();
  return { dispose: () => clearTimeout(timer) };
}

module.exports = {
  scheduleStarPrompt, askForStar, shouldAsk, packLocale, repoUrl, repoSlug, ghCandidates, findSignedInGh, KEY,
};
