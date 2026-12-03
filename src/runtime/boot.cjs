'use strict';
/**
 * 主进程引导（被补丁后的 out/main.js 第一行加载，位于 out/agy-i18n/boot.cjs）。
 *
 *  1. app ready 后给默认 session 注册预加载脚本 preload.js（所有窗口生效，脚本自己判断页面）
 *  2. 渲染进程通过 sendSync('agy-i18n:dict') 取当前界面语言的词典
 *
 * 当前语言取自 VS Code 主进程解析好的 VSCODE_NLS_CONFIG.resolvedLanguage，
 * 也就是"实际生效的语言包"——这样智能体面板和 VS Code 本体永远是同一种语言，
 * 切回英文（或卸载语言包）时自动停止翻译。
 *
 * 任何异常都吞掉：这里出错绝不能让 IDE 起不来。环境变量 AGY_I18N=off 可完全关闭。
 */
const fs = require('fs');
const path = require('path');

const DIR = __dirname;

function readJson(p) {
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

/** VS Code locale（zh-cn、pt-br、ja…）-> 词典文件代码（zh-CN、pt-BR、ja…） */
function resolveCode(locale, languages) {
  if (!locale) return null;
  const l = String(locale).toLowerCase();
  if (l === 'en' || l.startsWith('en-')) return null;
  for (const lang of languages) if (lang.vscode === l) return lang.code;
  const base = l.split('-')[0];
  for (const lang of languages) if (lang.vscode === base) return lang.code;
  return null;
}

function currentLocale() {
  try {
    const cfg = JSON.parse(process.env.VSCODE_NLS_CONFIG || '{}');
    return cfg.resolvedLanguage || null;
  } catch (_) {
    return null;
  }
}

function start(electron) {
  const { app, ipcMain } = electron;
  const manifest = readJson(path.join(DIR, 'runtime.json'));
  const cache = new Map();

  ipcMain.on('agy-i18n:dict', (event) => {
    let out = '';
    try {
      const code = resolveCode(currentLocale(), manifest.languages);
      if (code) {
        if (!cache.has(code)) {
          const f = path.join(DIR, 'dict', `${code}.json`);
          cache.set(code, fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '');
        }
        out = cache.get(code);
      }
    } catch (_) {
      out = '';
    }
    event.returnValue = out;
  });

  const register = () => {
    try {
      const ses = electron.session.defaultSession;
      const file = path.join(DIR, 'preload.js');
      if (typeof ses.registerPreloadScript === 'function') {
        ses.registerPreloadScript({ type: 'frame', id: 'agy-i18n', filePath: file });
      } else if (typeof ses.setPreloads === 'function') {
        ses.setPreloads(ses.getPreloads().filter((p) => p !== file).concat(file));
      }
    } catch (_) {
      /* ignore */
    }
  };
  if (app.isReady()) register();
  else app.once('ready', register);
}

if (process.env.AGY_I18N !== 'off' && process.type === 'browser') {
  try {
    start(require('electron'));
  } catch (_) {
    /* ignore */
  }
}

module.exports = { resolveCode, start };
