'use strict';
/**
 * VS Code 扩展入口（运行在本地扩展宿主，extensionKind: ui）。
 *
 * 语言包部分（localizations）由 VS Code 自己加载，这里只负责智能体面板翻译的补丁：
 *   - 启动后检查 IDE 安装目录，补丁缺失（首次安装 / IDE 自动更新后被覆盖）或版本过旧时自动打补丁
 *   - 补丁需要完全重启 IDE 才生效（主进程脚本），界面语言不是英文时提示用户
 *   - 提供"修复"和"移除"两个命令；扩展卸载时 vscode:uninstall 钩子会自动还原
 *   - 从 VSIX 安装时，每 12 小时检查一次 GitHub 新版本并自动更新（见 updater.js）
 *   - 只提示一次：请用户去 GitHub 点 Star（见 star.js）
 */
const fs = require('fs');
const path = require('path');
const vscode = require('vscode');
const { patch, unpatch, status } = require('../patcher/patch.js');
const { commandLine } = require('../cli.js');
const { checkForUpdate } = require('./updater.js');
const { scheduleStarPrompt } = require('./star.js');

const ROOTS_FILE = '.patched-app-roots.json';

function isAntigravity() {
  return /antigravity/i.test(vscode.env.appName || '');
}

function rememberRoot(ctx, appRoot) {
  const f = path.join(ctx.extensionPath, ROOTS_FILE);
  let roots = [];
  try {
    roots = JSON.parse(fs.readFileSync(f, 'utf8'));
  } catch (_) {
    roots = [];
  }
  if (!roots.includes(appRoot)) {
    roots.push(appRoot);
    try {
      fs.writeFileSync(f, JSON.stringify(roots));
    } catch (_) {
      /* ignore */
    }
  }
}

function runtimeDir(ctx) {
  return path.join(ctx.extensionPath, 'runtime');
}

const t = (...args) => vscode.l10n.t(...args);

// 本次启动已经提示过重启（打了补丁或装了新版本）：其他非必要的提示留到下次启动
let restartPending = false;

async function promptRestart(message) {
  const quit = t('Quit Antigravity IDE');
  const pick = await vscode.window.showInformationMessage(message, quit, t('Later'));
  if (pick === quit) await vscode.commands.executeCommand('workbench.action.quit');
}

async function reportError(ctx, err, action) {
  const denied = err && (err.code === 'EACCES' || err.code === 'EPERM' || err.code === 'EROFS');
  if (!denied) {
    vscode.window.showErrorMessage(t('Antigravity IDE Language Pack could not update the IDE: {0}', String((err && err.message) || err)));
    return;
  }
  const cmd = commandLine(process.platform, process.execPath, path.join(ctx.extensionPath, 'src', 'cli.js'), action, vscode.env.appRoot);
  const copy = t('Copy Command');
  const pick = await vscode.window.showWarningMessage(
    t('Antigravity IDE Language Pack has no permission to modify the IDE installation folder. Run the copied command in a terminal as administrator, then restart the IDE.'),
    copy,
  );
  if (pick === copy) await vscode.env.clipboard.writeText(cmd);
}

async function ensurePatched(ctx, { interactive }) {
  const appRoot = vscode.env.appRoot;
  try {
    const r = patch(appRoot, runtimeDir(ctx));
    rememberRoot(ctx, appRoot);
    if (r.changed) {
      restartPending = true;
      // 界面是英文时不提示：刚安装语言包，VS Code 自己会弹"切换语言并重启"，重启后一并生效
      if (interactive || vscode.env.language !== 'en') {
        await promptRestart(t('Agent panel translation has been installed. Fully quit and reopen Antigravity IDE to apply it.'));
      }
    } else if (interactive) {
      vscode.window.showInformationMessage(t('Agent panel translation is installed and up to date.'));
    }
  } catch (err) {
    await reportError(ctx, err, 'patch');
  }
}

// 同时安装了多个语言的扩展包时命令 id 相同：第一个注册成功的生效，其余忽略
function register(ctx, id, fn) {
  try {
    ctx.subscriptions.push(vscode.commands.registerCommand(id, fn));
  } catch (_) {
    /* 已由另一个语言包注册 */
  }
}

function activate(ctx) {
  register(ctx, 'agyIdeI18n.repair', async () => {
    if (!isAntigravity()) return vscode.window.showWarningMessage(t('This command only works in Antigravity IDE.'));
    await ctx.globalState.update('disabled', undefined); // 清除"已手动移除"标记
    return ensurePatched(ctx, { interactive: true });
  });
  register(ctx, 'agyIdeI18n.remove', async () => {
    if (!isAntigravity()) return vscode.window.showWarningMessage(t('This command only works in Antigravity IDE.'));
    try {
      unpatch(vscode.env.appRoot);
      await ctx.globalState.update('disabled', true);
      await promptRestart(t('Agent panel translation has been removed. Fully quit and reopen Antigravity IDE to apply it. Run "Repair Agent Panel Translation" to turn it back on.'));
    } catch (err) {
      await reportError(ctx, err, 'unpatch');
    }
    return undefined;
  });
  const update = (manual) =>
    checkForUpdate({
      vscode,
      ctx,
      manual,
      patchRuntime: (dir) => {
        if (isAntigravity() && !ctx.globalState.get('disabled')) patch(vscode.env.appRoot, dir);
      },
    })
      .then((r) => {
        if (r && r.status === 'updated') restartPending = true;
        return r;
      })
      .catch(() => undefined);
  register(ctx, 'agyIdeI18n.checkForUpdates', () => update(true));
  register(ctx, 'agyIdeI18n.status', () => {
    let s;
    try {
      s = status(vscode.env.appRoot);
    } catch (err) {
      s = { error: String(err && err.message) };
    }
    vscode.window.showInformationMessage(`Antigravity IDE Language Pack: ${JSON.stringify(s)}`);
  });
  // 语言包本身的更新与智能体面板翻译是否开启无关。启动完成一会儿后再联网，不拖慢启动
  const timer = setTimeout(() => update(false), 60 * 1000);
  if (timer.unref) timer.unref();
  ctx.subscriptions.push({ dispose: () => clearTimeout(timer) });
  ctx.subscriptions.push(scheduleStarPrompt({ vscode, ctx, isBusy: () => restartPending }));
  if (process.env.AGY_I18N === 'off' || !isAntigravity()) return;
  if (ctx.globalState.get('disabled')) {
    // 用户手动移除过，"修复"命令会重新启用
    return;
  }
  ensurePatched(ctx, { interactive: false });
}

function deactivate() {}

module.exports = { activate, deactivate };
