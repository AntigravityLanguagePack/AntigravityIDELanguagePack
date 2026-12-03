'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const { ensureBuilt } = require('./helpers.js');
const { resolveCode } = require('../src/runtime/boot.cjs');

const LANGS = require('../l10n/languages.json').languages.map((l) => ({ code: l.code, vscode: l.vscode }));

test('resolveCode maps VS Code locales to dictionary codes', () => {
  assert.strictEqual(resolveCode('zh-cn', LANGS), 'zh-CN');
  assert.strictEqual(resolveCode('zh-tw', LANGS), 'zh-TW');
  assert.strictEqual(resolveCode('pt-br', LANGS), 'pt-BR');
  assert.strictEqual(resolveCode('ja', LANGS), 'ja');
  assert.strictEqual(resolveCode('de-ch', LANGS), 'de');
  assert.strictEqual(resolveCode('en', LANGS), null);
  assert.strictEqual(resolveCode('en-us', LANGS), null);
  assert.strictEqual(resolveCode('it', LANGS), null);
  assert.strictEqual(resolveCode(undefined, LANGS), null);
});

function loadBootFrom(runtimeDir) {
  const file = path.join(runtimeDir, 'boot.cjs');
  delete require.cache[require.resolve(file)];
  return require(file);
}

test('boot registers the preload and serves the dictionary of the active VS Code language', async () => {
  const { unpacked } = await ensureBuilt();
  const runtime = path.join(unpacked, 'runtime');
  const { start } = loadBootFrom(runtime);
  const calls = { preload: [], ipc: {} };
  const electron = {
    app: { isReady: () => true, once() {} },
    ipcMain: { on: (ch, fn) => (calls.ipc[ch] = fn) },
    session: { defaultSession: { registerPreloadScript: (o) => calls.preload.push(o) } },
  };
  start(electron);
  assert.deepStrictEqual(calls.preload, [{ type: 'frame', id: 'agy-i18n', filePath: path.join(runtime, 'preload.js') }]);
  const ask = () => {
    const ev = {};
    calls.ipc['agy-i18n:dict'](ev);
    return ev.returnValue;
  };
  const saved = process.env.VSCODE_NLS_CONFIG;
  try {
    process.env.VSCODE_NLS_CONFIG = JSON.stringify({ userLocale: 'zh-cn', osLocale: 'en', resolvedLanguage: 'zh-cn' });
    const dict = JSON.parse(ask());
    assert.strictEqual(dict.meta.code, 'zh-CN');
    assert.strictEqual(dict.strings['Customizations & Skills'], '自定义与技能');
    // 用户选了中文但语言包没生效（resolvedLanguage 回退为 en）：不翻译
    process.env.VSCODE_NLS_CONFIG = JSON.stringify({ userLocale: 'zh-cn', resolvedLanguage: 'en' });
    assert.strictEqual(ask(), '');
    delete process.env.VSCODE_NLS_CONFIG;
    assert.strictEqual(ask(), '');
  } finally {
    if (saved === undefined) delete process.env.VSCODE_NLS_CONFIG;
    else process.env.VSCODE_NLS_CONFIG = saved;
  }
});

test('boot falls back to setPreloads on older Electron', async () => {
  const { unpacked } = await ensureBuilt();
  const runtime = path.join(unpacked, 'runtime');
  const { start } = loadBootFrom(runtime);
  let preloads = ['/other.js'];
  start({
    app: { isReady: () => false, once: (ev, fn) => ev === 'ready' && fn() },
    ipcMain: { on() {} },
    session: { defaultSession: { getPreloads: () => preloads, setPreloads: (p) => (preloads = p) } },
  });
  assert.deepStrictEqual(preloads, ['/other.js', path.join(runtime, 'preload.js')]);
});

const WORKBENCH = `<!doctype html><html lang="zh-Hans"><head></head><body>
<div class="monaco-workbench">
  <div class="part sidebar"><div class="monaco-list"><span class="label-name" id="file">Planning</span></div></div>
  <div class="part editor"><div class="monaco-editor"><div class="view-lines"><span id="code">Planning</span></div></div>
    <div class="jetski-custom-editor-pane"><div><span id="artifact">Review Changes</span></div></div>
  </div>
  <div class="part auxiliarybar"><div id="antigravity.agentViewContainerId">
    <div class="flex flex-col gap-2"><button id="btn" title="Customizations &amp; Skills">Customizations &amp; Skills</button>
      <div class="prose"><p id="msg">Planning</p></div>
      <textarea id="input" placeholder="Ask anything"></textarea>
    </div>
  </div></div>
</div>
<div class="flex items-center rounded-md"><span id="portal">Planning</span></div>
<div class="context-view"><span id="vscodeMenu">Planning</span></div>
</body></html>`;

async function runPreload(html, url, dictLang) {
  const { unpacked } = await ensureBuilt();
  const code = fs.readFileSync(path.join(unpacked, 'runtime', 'preload.js'), 'utf8');
  const dict = dictLang ? fs.readFileSync(path.join(unpacked, 'runtime', 'dict', `${dictLang}.json`), 'utf8') : '';
  const dom = new JSDOM(html, { url, runScripts: 'outside-only' });
  const sent = [];
  dom.window.require = (m) => {
    if (m !== 'electron') throw new Error(`unexpected require(${m})`);
    return { ipcRenderer: { sendSync: (ch) => (sent.push(ch), dict) } };
  };
  dom.window.eval(code);
  await new Promise((r) => setTimeout(r, 20));
  return { dom, doc: dom.window.document, sent };
}

test('editor window: only the agent panel is translated, VS Code parts and user content are left alone', async () => {
  const { doc, sent, dom } = await runPreload(WORKBENCH, 'vscode-file://vscode-app/opt/ide/resources/app/out/vs/code/electron-browser/workbench/workbench.html', 'zh-CN');
  assert.deepStrictEqual(sent, ['agy-i18n:dict']);
  const zh = JSON.parse(fs.readFileSync(path.join((await ensureBuilt()).unpacked, 'runtime', 'dict', 'zh-CN.json'), 'utf8')).strings;
  const $ = (id) => doc.getElementById(id);
  assert.strictEqual($('btn').textContent, '自定义与技能');
  assert.strictEqual($('btn').getAttribute('title'), '自定义与技能');
  assert.strictEqual($('artifact').textContent, zh['Review Changes']);
  assert.strictEqual($('portal').textContent, zh.Planning, 'tailwind popups mounted on body are translated');
  assert.strictEqual($('input').getAttribute('placeholder'), zh['Ask anything'] || 'Ask anything');
  assert.strictEqual($('file').textContent, 'Planning', 'explorer file names untouched');
  assert.strictEqual($('code').textContent, 'Planning', 'editor text untouched');
  assert.strictEqual($('msg').textContent, 'Planning', 'chat markdown untouched');
  assert.strictEqual($('vscodeMenu').textContent, 'Planning', 'VS Code menus are left to the language pack');
  assert.strictEqual(doc.documentElement.getAttribute('lang'), 'zh-Hans', '<html lang> not modified');
  assert.strictEqual(doc.querySelectorAll('style').length, 0, 'no styles injected');

  // 面板后续渲染的内容也会翻译
  const div = doc.createElement('div');
  div.className = 'flex';
  div.textContent = 'Customizations & Skills';
  doc.getElementById('antigravity.agentViewContainerId').appendChild(div);
  await new Promise((r) => setTimeout(r, 20));
  assert.strictEqual(div.textContent, '自定义与技能');
  dom.window.close();
});

test('agent window: whole page is translated', async () => {
  const html = '<!doctype html><html lang="ja"><body><div><button id="b">Customizations &amp; Skills</button><span id="s">Planning</span></div></body></html>';
  const { doc, dom } = await runPreload(html, 'vscode-file://vscode-app/opt/ide/resources/app/out/vs/code/electron-browser/workbench/workbench-jetski-agent.html', 'ja');
  const ja = JSON.parse(fs.readFileSync(path.join((await ensureBuilt()).unpacked, 'runtime', 'dict', 'ja.json'), 'utf8')).strings;
  assert.strictEqual(doc.getElementById('b').textContent, ja['Customizations & Skills']);
  assert.strictEqual(doc.getElementById('s').textContent, ja.Planning);
  dom.window.close();
});

test('preload does nothing on other pages, or when the IDE is in English', async () => {
  const html = '<!doctype html><html><body><div class="flex"><button id="b">Planning</button></div></body></html>';
  let r = await runPreload(html, 'vscode-file://vscode-app/opt/ide/resources/app/out/vs/workbench/contrib/webview/browser/pre/index.html', 'zh-CN');
  assert.deepStrictEqual(r.sent, []);
  assert.strictEqual(r.doc.getElementById('b').textContent, 'Planning');
  r.dom.window.close();
  r = await runPreload(html, 'https://example.com/workbench.html', 'zh-CN');
  assert.deepStrictEqual(r.sent, []);
  r.dom.window.close();
  r = await runPreload(html, 'vscode-file://vscode-app/x/workbench-jetski-agent.html', null);
  assert.deepStrictEqual(r.sent, ['agy-i18n:dict']);
  assert.strictEqual(r.doc.getElementById('b').textContent, 'Planning');
  r.dom.window.close();
});
