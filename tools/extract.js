#!/usr/bin/env node
'use strict';
/**
 * 从 Antigravity IDE 安装目录提取需要本项目翻译的英文文案，写入 l10n/source.json。
 * 只读，不修改 IDE。每次 IDE 大版本更新后运行一次，再补齐 l10n/<语言>.json 里缺的条目。
 *
 *   node tools/extract.js --app "<IDE>/resources/app"   (macOS: "Antigravity IDE.app/Contents/Resources/app")
 *
 * 三类来源：
 *   nls        VS Code 工作台里用 localize() 写的文案，微软官方语言包（l10n/languages.json 中的版本）没有覆盖的 key
 *              （主要是 Antigravity 自己加的模块，以及 IDE 所基于的 VS Code 版本特有的 key）
 *   agent      智能体面板（React，硬编码英文）里的界面文案，桌面版词典里还没有的
 *   extensions Google 内置扩展 package.json 里的命令名、设置说明等（原文件没有 %占位符%，由补丁改写）
 */
const fs = require('fs');
const path = require('path');
const { loadMerged, CONFIG } = require('./vscode-loc.js');
const { collectManifestStrings, GOOGLE_EXTENSIONS } = require('../src/patcher/manifest.js');

const ROOT = path.join(__dirname, '..');

function arg(name, def) {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : def;
}

const KEYED =
  /(?:children|label|title|placeholder|tooltip|buttonText|confirmText|cancelText|emptyText|emptyMessage|helperText|heading|subtitle|"aria-label"|ariaLabel|description|header)\s*:\s*"((?:[^"\\\n]|\\.){2,300})"/g;
const NOISE =
  /^(Failed|Error|Cannot|Could not|Unable|Invalid|Unexpected|Unknown|Missing|No such|Expected|Must|Should|Method|Async|Root node|Use |Waiting)\b|:\s*$|\bundefined\b|\bnull\b|\(\)|\bschema\b|\bprovider\b|\bservice\b|\bThis tool\b|\bthe model\b|\bLLM\b/i;

function unescape(s) {
  try {
    return JSON.parse(`"${s}"`);
  } catch (_) {
    return s;
  }
}

/** 粗筛：像界面文案，而不是 CSS class、标识符、路径、URL、代码（与桌面版 extract-strings.js 一致） */
function looksLikeUi(s) {
  const t = s.trim();
  if (t.length < 2 || t.length > 300) return false;
  if (!/[A-Za-z]{2}/.test(t)) return false;
  if (/^[a-z0-9_.\-/:@#]+$/.test(t)) return false;
  if (/[{}<>=;\\$`|]|=>|\bfunction\b|\breturn\b/.test(t)) return false;
  if (/^https?:|www\.|\.(js|ts|css|json|png|svg|html)\b/i.test(t)) return false;
  if (/^[\w-]+(\s+[\w:\-/[\].%]+)+$/.test(t) && /(^|\s)(flex|grid|text-|bg-|px-|py-|p-|m-|w-|h-|rounded|border|items-|justify-|gap-|hover:|dark:)/.test(t)) return false;
  if (/^[A-Z0-9_]+$/.test(t)) return false;
  if (/^[a-z]+[A-Z]\w*$/.test(t)) return false;
  if (!/^[A-Z0-9"'“(@+]/.test(t) && !/\s/.test(t)) return false;
  if (NOISE.test(t)) return false;
  return true;
}

function readJson(p) {
  return JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));
}

function extract(appDir) {
  const out = path.join(appDir, 'out');
  const product = readJson(path.join(appDir, 'product.json'));
  const pkg = readJson(path.join(appDir, 'package.json'));

  // ---------- nls ----------
  const keys = readJson(path.join(out, 'nls.keys.json'));
  const messages = readJson(path.join(out, 'nls.messages.json'));
  const pairs = [];
  for (const [mod, ks] of keys) for (const k of ks) pairs.push([mod, k]);
  if (pairs.length !== messages.length) throw new Error(`nls.keys (${pairs.length}) / nls.messages (${messages.length}) mismatch`);
  const missing = new Map();
  for (const lang of CONFIG.languages) {
    const { main } = loadMerged(lang.msPack);
    pairs.forEach(([mod, k], i) => {
      if (!(main[mod] && k in main[mod])) missing.set(`${mod}\u0000${k}`, [mod, k, messages[i]]);
    });
  }
  const nls = Array.from(missing.values()).sort((a, b) => (a[0] + a[1] < b[0] + b[1] ? -1 : 1));

  // ---------- agent ----------
  const desktop = readJson(path.join(ROOT, 'vendor', 'desktop-locales', 'zh-CN.json')).strings;
  const desktopLower = new Set(Object.keys(desktop).map((s) => s.toLowerCase()));
  const nlsSet = new Set(messages);
  const agent = new Set();
  for (const rel of ['jetskiAgent/main.js', 'vs/workbench/workbench.desktop.main.js']) {
    const f = path.join(out, rel);
    if (!fs.existsSync(f)) continue;
    const src = fs.readFileSync(f, 'utf8');
    for (const m of src.matchAll(KEYED)) {
      const s = unescape(m[1]).trim();
      if (looksLikeUi(s) && !nlsSet.has(s) && !desktopLower.has(s.toLowerCase())) agent.add(s);
    }
  }

  // ---------- extensions ----------
  const extensions = {};
  for (const dir of GOOGLE_EXTENSIONS) {
    const p = path.join(appDir, 'extensions', dir, 'package.json');
    if (!fs.existsSync(p)) continue;
    const manifest = readJson(p);
    const strings = collectManifestStrings(manifest);
    extensions[`${manifest.publisher}.${manifest.name}`] = { dir, strings };
  }

  return {
    ide: { name: product.nameShort, version: product.ideVersion || product.version, vscode: pkg.version, commit: product.commit },
    nls,
    agent: Array.from(agent).sort(),
    extensions,
  };
}

/** 所有需要翻译的英文原文（去重） */
function allEnglish(source) {
  const set = new Set();
  for (const [, , en] of source.nls) set.add(en);
  for (const s of source.agent) set.add(s);
  for (const e of Object.values(source.extensions)) for (const s of Object.values(e.strings)) set.add(s);
  return Array.from(set).sort();
}

module.exports = { extract, allEnglish, looksLikeUi };

if (require.main === module) {
  const app = arg('--app');
  if (!app) {
    console.error('usage: node tools/extract.js --app "<Antigravity IDE>/resources/app" [--out l10n/source.json]');
    process.exit(2);
  }
  const outFile = arg('--out', path.join(ROOT, 'l10n', 'source.json'));
  const source = extract(path.resolve(app));
  fs.writeFileSync(outFile, `${JSON.stringify(source, null, 1)}\n`);
  const all = allEnglish(source);
  console.log(`IDE ${source.ide.name} ${source.ide.version} (VS Code ${source.ide.vscode})`);
  console.log(`nls keys not in Microsoft packs: ${source.nls.length}`);
  console.log(`agent panel strings not in desktop dictionary: ${source.agent.length}`);
  console.log(`extension manifest strings: ${Object.values(source.extensions).reduce((n, e) => n + Object.keys(e.strings).length, 0)}`);
  console.log(`unique English strings to translate: ${all.length}`);
  // 各语言还缺多少
  for (const l of CONFIG.languages) {
    const f = path.join(ROOT, 'l10n', `${l.code}.json`);
    const have = fs.existsSync(f) ? readJson(f).strings || {} : {};
    const miss = all.filter((s) => !(s in have));
    console.log(`  ${l.code.padEnd(6)} missing ${miss.length}`);
  }
}
