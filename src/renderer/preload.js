'use strict';
/**
 * 渲染进程入口（由 boot.cjs 通过 session.registerPreloadScript 注入所有窗口，运行在隔离世界、沙箱中）。
 * 构建时与 matcher.js、dom.js 打包成单个文件，因为沙箱预加载脚本只能 require('electron')。
 *
 * 只在两个页面生效：
 *   workbench.html               编辑器窗口：只翻译智能体面板（Preact + Tailwind 渲染的区域），
 *                                VS Code 自身的界面由语言包（localizations）负责
 *   workbench-jetski-agent.html  Agent 窗口：整页翻译
 */
const { Matcher } = require('../shared/matcher.js');
const { createDomTranslator } = require('./dom.js');

const PAGE = /\/(workbench|workbench-jetski-agent)(-dev)?\.html$/;

// 编辑器窗口中明确属于智能体的容器
const AGENT_ROOTS = [
  '[id="antigravity.agentViewContainerId"]',
  '.jetski-custom-editor-pane',
  '.jetski-full-screen-view',
  '.jetski-fast-pick',
  '.antigravity-onboarding-container',
  '.antigravity-start-container',
].join(',');

// Tailwind 工具类：VS Code 核心界面不用这些类名，出现即说明是智能体面板渲染的（弹出菜单、提示等会挂到 body 下）
const TAILWIND =
  /(?:^|\s)(?:flex|inline-flex|grid|flex-col|flex-row|truncate|(?:gap|px|py|pl|pr|pt|pb|mx|my|mt|mb|ml|mr|min-w|max-w|min-h|max-h|rounded|text|bg|items|justify|leading|tracking|font|shrink|grow|space-x|space-y)-[\w[\]./%:#-]+)(?=\s|$)/;

function isAgentRoot(el) {
  if (el.matches(AGENT_ROOTS)) return true;
  if (el.closest('.monaco-editor, .xterm, .monaco-workbench > .part:not(.auxiliarybar):not(.sidebar):not(.panel)')) return false;
  const cls = typeof el.className === 'string' ? el.className : el.getAttribute('class') || '';
  return TAILWIND.test(cls);
}

function main() {
  if (typeof location === 'undefined' || location.protocol !== 'vscode-file:') return;
  const m = PAGE.exec(location.pathname);
  if (!m) return;
  let electron;
  try {
    electron = require('electron');
  } catch (_) {
    return;
  }
  let dict = null;
  try {
    const raw = electron.ipcRenderer.sendSync('agy-i18n:dict');
    dict = raw ? JSON.parse(raw) : null;
  } catch (_) {
    dict = null;
  }
  if (!dict || !dict.strings) return; // 英文或未启用
  const matcher = new Matcher(dict);
  const editorWindow = m[1] === 'workbench';
  const translator = createDomTranslator(window, {
    manageLang: false,
    scopeRoot: editorWindow ? isAgentRoot : null,
  });
  translator.start();
  translator.setMatcher(matcher);
}

try {
  main();
} catch (_) {
  /* 翻译失败绝不能影响 IDE 本身 */
}

module.exports = { isAgentRoot, PAGE };
