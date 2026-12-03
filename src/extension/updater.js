'use strict';
/**
 * 自动更新（只针对"从 VSIX 安装"的情况）。
 *
 * 从扩展视图（Open VSX）安装的扩展由 IDE 自己更新，这里直接跳过，免得把它变成 VSIX 安装、
 * 失去商店的更新。从 VSIX 安装的扩展 IDE 不会更新，所以每 12 小时最多查一次 GitHub 最新版本：
 * 下载本语言对应的 .vsix → 按 GitHub 公布的 SHA-256 校验 → 用 IDE 自己的"从 VSIX 安装"装上 →
 * 顺带把新版本的智能体面板运行时打进 IDE → 提示重启一次。
 *
 * 网络请求走 Node 的 https 模块：扩展宿主里它会自动使用 IDE 的代理设置。
 */
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const REPO = 'AntigravityLanguagePack/AntigravityIDELanguagePack';
const API = `https://api.github.com/repos/${REPO}/releases/latest`;
const INTERVAL_MS = 12 * 3600 * 1000;

function parseVersion(v) {
  const m = /^v?(\d+)\.(\d+)\.(\d+)$/.exec(String(v || '').trim());
  return m ? m.slice(1).map(Number) : null;
}

function compareVersions(a, b) {
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i] ? 1 : -1;
  return 0;
}

/** 从 GitHub latest release 中找出本扩展的新版本 .vsix；没有可用更新时 update=false */
function selectAsset(release, extName, current) {
  if (!release || typeof release !== 'object') throw new Error('invalid release data');
  if (release.draft || release.prerelease) return { update: false, reason: 'PRERELEASE' };
  const latest = parseVersion(release.tag_name);
  if (!latest) throw new Error(`invalid release tag: ${release.tag_name}`);
  const version = latest.join('.');
  const cur = parseVersion(current);
  if (cur && compareVersions(latest, cur) <= 0) return { update: false, latest: version };
  const name = `${extName}-${version}.vsix`;
  const asset = (Array.isArray(release.assets) ? release.assets : []).find((a) => a && a.name === name);
  if (!asset) return { update: false, latest: version, reason: 'NO_ASSET' };
  const digest = /^sha256:([0-9a-f]{64})$/i.exec(String(asset.digest || ''));
  if (!digest) return { update: false, latest: version, reason: 'NO_DIGEST' };
  const url = String(asset.browser_download_url || '');
  if (!/^https:\/\//.test(url)) return { update: false, latest: version, reason: 'BAD_URL' };
  return { update: true, latest: version, asset: name, url, sha256: digest[1].toLowerCase() };
}

/** GET，跟随重定向，返回 Buffer */
function httpGet(url, { accept, timeoutMs = 60000, redirects = 5 } = {}) {
  return new Promise((resolve, reject) => {
    const lib = url.startsWith('http://') ? require('http') : require('https');
    const headers = { 'User-Agent': 'agy-ide-i18n-updater' };
    if (accept) headers.Accept = accept;
    const req = lib.get(url, { headers, timeout: timeoutMs }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location && redirects > 0) {
        res.resume();
        resolve(httpGet(new URL(res.headers.location, url).toString(), { accept: undefined, timeoutMs, redirects: redirects - 1 }));
        return;
      }
      if (res.statusCode !== 200) {
        res.resume();
        reject(new Error(`HTTP ${res.statusCode} for ${url}`));
        return;
      }
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolve(Buffer.concat(chunks)));
      res.on('error', reject);
    });
    req.on('timeout', () => req.destroy(new Error(`timeout: ${url}`)));
    req.on('error', reject);
  });
}

/** IDE 的扩展清单（extensions.json）里本扩展的记录 */
function installRecord(extensionsDir, id, version) {
  try {
    const list = JSON.parse(fs.readFileSync(path.join(extensionsDir, 'extensions.json'), 'utf8'));
    const mine = list.filter((e) => e && e.identifier && String(e.identifier.id).toLowerCase() === id.toLowerCase());
    return (version ? mine.find((e) => e.version === version) : mine[mine.length - 1]) || null;
  } catch (_) {
    return null;
  }
}

function recordPath(extensionsDir, rec) {
  if (!rec) return null;
  if (rec.relativeLocation) return path.join(extensionsDir, rec.relativeLocation);
  const loc = rec.location;
  if (loc && typeof loc === 'object' && (loc.fsPath || loc.path)) return loc.fsPath || loc.path;
  return null;
}

/**
 * @param {object} o
 * @param {object} o.vscode
 * @param {object} o.ctx            ExtensionContext
 * @param {boolean} [o.manual]      用户手动"检查更新"：忽略间隔，结果都提示
 * @param {Function} [o.get]        测试注入
 * @param {Function} [o.patchRuntime]  (runtimeDir) => 把新版本运行时打进 IDE
 * @returns {Promise<{status:string, version?:string}>}
 */
async function checkForUpdate({ vscode, ctx, manual = false, get = httpGet, patchRuntime = () => {}, now = Date.now() }) {
  const pkg = (ctx.extension && ctx.extension.packageJSON) || JSON.parse(fs.readFileSync(path.join(ctx.extensionPath, 'package.json'), 'utf8'));
  const id = `${pkg.publisher}.${pkg.name}`;
  const extensionsDir = path.dirname(ctx.extensionPath);
  const t = (...a) => vscode.l10n.t(...a);

  const self = installRecord(extensionsDir, id, pkg.version);
  if (self && self.metadata && self.metadata.source === 'gallery') return { status: 'gallery' };
  if (!manual) {
    const cfg = vscode.workspace && vscode.workspace.getConfiguration ? vscode.workspace.getConfiguration('agyIdeI18n') : null;
    if (cfg && cfg.get('autoUpdate') === false) return { status: 'disabled' };
    const last = ctx.globalState.get('lastUpdateCheck') || 0;
    if (now - last < INTERVAL_MS) return { status: 'throttled' };
  }
  await ctx.globalState.update('lastUpdateCheck', now);

  let info;
  try {
    const release = JSON.parse((await get(process.env.AGY_I18N_UPDATE_API || API, { accept: 'application/vnd.github+json' })).toString('utf8'));
    info = selectAsset(release, pkg.name, pkg.version);
  } catch (e) {
    if (manual) vscode.window.showWarningMessage(t('Antigravity IDE Language Pack could not check for updates: {0}', String((e && e.message) || e)));
    return { status: 'error', error: e };
  }
  if (!info.update) {
    if (manual) vscode.window.showInformationMessage(t('Antigravity IDE Language Pack is up to date (v{0}).', pkg.version));
    return { status: 'current', reason: info.reason };
  }

  const dir = path.join((ctx.globalStorageUri && ctx.globalStorageUri.fsPath) || path.join(ctx.extensionPath, '..', '.agy-ide-i18n'), 'updates');
  const file = path.join(dir, info.asset);
  try {
    const data = await get(info.url, { timeoutMs: 600000 });
    const sum = crypto.createHash('sha256').update(data).digest('hex');
    if (sum !== info.sha256) throw new Error(`SHA-256 mismatch for ${info.asset}`);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(file, data);
    await vscode.commands.executeCommand('workbench.extensions.installExtension', vscode.Uri.file(file));
  } catch (e) {
    if (manual) vscode.window.showWarningMessage(t('Antigravity IDE Language Pack could not check for updates: {0}', String((e && e.message) || e)));
    return { status: 'error', error: e };
  } finally {
    try {
      fs.rmSync(dir, { recursive: true, force: true });
    } catch (_) {
      /* ignore */
    }
  }

  // 新版本已经在磁盘上：现在就把它的运行时打进 IDE，重启一次就全部生效
  try {
    const where = recordPath(extensionsDir, installRecord(extensionsDir, id, info.latest));
    if (where && fs.existsSync(path.join(where, 'runtime'))) patchRuntime(path.join(where, 'runtime'));
  } catch (_) {
    /* 下次启动时扩展自己会补上 */
  }
  const quit = t('Quit Antigravity IDE');
  const pick = await vscode.window.showInformationMessage(
    t('Antigravity IDE Language Pack was updated to v{0}. Fully quit and reopen Antigravity IDE to apply it.', info.latest),
    quit,
    t('Later'),
  );
  if (pick === quit) await vscode.commands.executeCommand('workbench.action.quit');
  return { status: 'updated', version: info.latest };
}

module.exports = { checkForUpdate, selectAsset, parseVersion, compareVersions, installRecord, httpGet, INTERVAL_MS };
