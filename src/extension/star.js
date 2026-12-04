'use strict';
/**
 * 只提示一次：请用户去 GitHub 点 Star。
 *
 * 从扩展视图（Open VSX）安装的用户看不到 GitHub 页面，所以在 IDE 里问一次：
 *   - 只由"当前界面语言"对应的语言包提示：同时装了多个语言包也只弹一次
 *   - 本次启动刚打了补丁、正在提示重启时不弹，等下一次启动
 *   - 启动后过几分钟再弹，不和启动时的其他提示挤在一起
 *   - 不管用户点哪个按钮或直接关掉，都不会再出现；只有点"去 GitHub 点 Star"才打开浏览器，不联网
 */

const KEY = 'starPromptShown';
const DELAY_MS = 3 * 60 * 1000;

function packLocale(pkg) {
  const l = pkg && pkg.contributes && Array.isArray(pkg.contributes.localizations) && pkg.contributes.localizations[0];
  return l && l.languageId ? String(l.languageId).toLowerCase() : null;
}

function repoUrl(pkg) {
  const u = String((pkg && pkg.homepage) || '').replace(/#.*$/, '');
  return /^https:\/\/github\.com\//.test(u) ? u : 'https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack';
}

/** 现在是否应该提示（不含延时） */
function shouldAsk({ vscode, ctx, pkg }) {
  if (ctx.globalState.get(KEY)) return false;
  const mine = packLocale(pkg);
  return !!mine && String(vscode.env.language || '').toLowerCase() === mine;
}

async function askForStar({ vscode, ctx, pkg }) {
  if (!shouldAsk({ vscode, ctx, pkg })) return 'skipped';
  await ctx.globalState.update(KEY, Date.now());
  const t = (...a) => vscode.l10n.t(...a);
  const star = t('Star on GitHub');
  const pick = await vscode.window.showInformationMessage(
    t('Thanks for using Antigravity IDE Language Pack! If it helps you, a star on GitHub helps other people find it.'),
    star,
    t('No Thanks'),
  );
  if (pick === star) await vscode.env.openExternal(vscode.Uri.parse(repoUrl(pkg)));
  return pick === star ? 'starred' : 'dismissed';
}

/** 启动几分钟后提示一次；isBusy() 为 true（本次启动正在提示重启）时这次不提示 */
function scheduleStarPrompt({ vscode, ctx, isBusy = () => false, delayMs = DELAY_MS }) {
  const pkg = (ctx.extension && ctx.extension.packageJSON) || {};
  if (!shouldAsk({ vscode, ctx, pkg })) return { dispose() {} };
  const timer = setTimeout(() => {
    if (!isBusy()) askForStar({ vscode, ctx, pkg }).catch(() => undefined);
  }, delayMs);
  if (timer.unref) timer.unref();
  return { dispose: () => clearTimeout(timer) };
}

module.exports = { scheduleStarPrompt, askForStar, shouldAsk, packLocale, repoUrl, KEY };
