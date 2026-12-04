#!/usr/bin/env node
'use strict';
/**
 * 构建 VSIX：dist/antigravity-ide-language-pack-<version>.vsix
 *
 *   node tools/build.js            （首次会从 Open VSX 下载微软官方语言包到 .cache/）
 *
 * 产物内容：
 *   extension/package.json                     localizations（9 种语言）+ 扩展入口
 *   extension/translations/<code>/main.i18n.json        微软译文（多版本合并）+ 本项目补充的 Antigravity 文案
 *   extension/translations/<code>/extensions/*.i18n.json 内置扩展译文（含 Google 扩展）
 *   extension/runtime/                        智能体面板运行时（复制进 IDE 安装目录）
 *   extension/src/                            扩展代码、补丁器、CLI、卸载钩子
 */
const fs = require('fs');
const path = require('path');
const { ensureAll, loadMerged, CONFIG } = require('./vscode-loc.js');
const { writeZip } = require('./zip.js');
const { hashKey } = require('../src/patcher/manifest.js');

const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const pkg = require('../package.json');

const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8').replace(/^﻿/, ''));
const json = (o, indent) => `${JSON.stringify(o, null, indent)}\n`;

const EXT_NAME = 'antigravity-ide-language-pack';
const PUBLISHER = 'AntigravityLanguagePack';

/* ------------------------------------------------------------------ */
/* 极简 CommonJS 打包器：沙箱预加载脚本只能 require('electron')，需把相对依赖打进一个文件 */
function bundle(entry) {
  const modules = new Map(); // abs -> { id, code, deps: {spec: id} }
  const visit = (abs) => {
    if (modules.has(abs)) return modules.get(abs).id;
    const id = path.relative(ROOT, abs).split(path.sep).join('/');
    const rec = { id, code: fs.readFileSync(abs, 'utf8'), deps: {} };
    modules.set(abs, rec);
    for (const m of rec.code.matchAll(/require\(\s*'(\.{1,2}\/[^']+)'\s*\)/g)) {
      let target = path.resolve(path.dirname(abs), m[1]);
      if (!target.endsWith('.js')) target += '.js';
      rec.deps[m[1]] = visit(target);
    }
    return id;
  };
  const entryId = visit(path.resolve(entry));
  let out = '(function () {\n"use strict";\nvar __defs = {}, __cache = {};\nvar __nodeRequire = typeof require === "function" ? require : null;\n';
  out += 'function __load(id) {\n  if (__cache[id]) return __cache[id].exports;\n  var module = (__cache[id] = { exports: {} });\n  var d = __defs[id];\n  d.fn.call(module.exports, module, module.exports, function (spec) { return Object.prototype.hasOwnProperty.call(d.deps, spec) ? __load(d.deps[spec]) : __nodeRequire(spec); });\n  return module.exports;\n}\n';
  for (const rec of modules.values()) {
    out += `__defs[${JSON.stringify(rec.id)}] = { deps: ${JSON.stringify(rec.deps)}, fn: function (module, exports, require) {\n${rec.code}\n} };\n`;
  }
  out += `__load(${JSON.stringify(entryId)});\n})();\n`;
  return out;
}

/* ------------------------------------------------------------------ */
function loadL10n(code) {
  const f = path.join(ROOT, 'l10n', `${code}.json`);
  return fs.existsSync(f) ? readJson(f).strings || {} : {};
}

function buildLanguage(lang, source, files) {
  const tr = loadL10n(lang.code);
  const { main, extensions } = loadMerged(lang.msPack);

  // VS Code 本体：微软译文 + 本项目补充（Antigravity 新增模块、IDE 基于的 VS Code 版本特有的 key）
  let added = 0;
  for (const [mod, key, en] of source.nls) {
    const t = tr[en];
    if (typeof t !== 'string' || !t) continue;
    if (!main[mod]) main[mod] = {};
    if (!(key in main[mod])) added++;
    main[mod][key] = t;
  }
  const base = `translations/${lang.code}`;
  files.push([`${base}/main.i18n.json`, json({ version: '1.0.0', contents: main })]);
  const translations = [{ id: 'vscode', path: `./${base}/main.i18n.json` }];

  for (const id of Object.keys(extensions).sort()) {
    const p = `${base}/extensions/${id}.i18n.json`;
    files.push([p, json({ version: '1.0.0', contents: extensions[id] })]);
    translations.push({ id, path: `./${p}` });
  }

  // Google 内置扩展：补丁把 package.json 改成 %agyI18n.<hash>% 占位符
  for (const [id, ext] of Object.entries(source.extensions)) {
    const contents = {};
    for (const en of Object.values(ext.strings)) {
      const t = tr[en];
      if (typeof t === 'string' && t) contents[hashKey(en)] = t;
    }
    if (!Object.keys(contents).length) continue;
    const p = `${base}/extensions/${id}.i18n.json`;
    files.push([p, json({ version: '1.0.0', contents: { package: contents } })]);
    translations.push({ id, path: `./${p}` });
  }

  // 智能体面板运行时词典：桌面版词典 + 本项目文案
  const desktopFile = path.join(ROOT, 'vendor', 'desktop-locales', `${lang.code}.json`);
  const desktop = fs.existsSync(desktopFile) ? readJson(desktopFile) : { meta: {}, strings: {}, templates: [] };
  const strings = Object.assign({}, desktop.strings, tr);
  files.push([
    `runtime/dict/${lang.code}.json`,
    JSON.stringify({ meta: Object.assign({}, desktop.meta, { code: lang.code }), strings, templates: desktop.templates || [] }),
  ]);

  return {
    localization: { languageId: lang.vscode, languageName: lang.name, localizedName: lang.localizedName, translations },
    stats: { nlsAdded: added, agentStrings: Object.keys(strings).length },
  };
}

function extensionManifest(localizations, lang) {
  return {
    name: `${EXT_NAME}-${lang.vscode}`,
    displayName: `${lang.name} (${lang.localizedName}) Language Pack for Antigravity IDE`,
    description: `${lang.name} language pack for Antigravity IDE, including the AI agent panel.`,
    version: pkg.version,
    publisher: PUBLISHER,
    license: 'MIT',
    icon: 'assets/icon.png',
    repository: pkg.repository,
    bugs: pkg.bugs,
    homepage: pkg.homepage,
    engines: { vscode: '^1.104.0' },
    categories: ['Language Packs'],
    keywords: ['antigravity', 'antigravity ide', 'language pack', 'localization', 'i18n', lang.code, lang.vscode, lang.name, lang.localizedName],
    extensionKind: ['ui'],
    capabilities: { untrustedWorkspaces: { supported: true }, virtualWorkspaces: true },
    activationEvents: ['onStartupFinished'],
    main: './src/extension/extension.js',
    l10n: './l10n',
    contributes: {
      localizations,
      commands: [
        { command: 'agyIdeI18n.repair', title: '%command.repair%', category: '%category%' },
        { command: 'agyIdeI18n.remove', title: '%command.remove%', category: '%category%' },
        { command: 'agyIdeI18n.status', title: '%command.status%', category: '%category%' },
        { command: 'agyIdeI18n.checkForUpdates', title: '%command.checkForUpdates%', category: '%category%' },
      ],
      configuration: {
        title: '%category%',
        properties: {
          'agyIdeI18n.autoUpdate': { type: 'boolean', default: true, markdownDescription: '%config.autoUpdate%' },
        },
      },
    },
    scripts: { 'vscode:uninstall': 'node ./src/uninstall.js' },
  };
}

function vsixManifest(m) {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  return `<?xml version="1.0" encoding="utf-8"?>
<PackageManifest Version="2.0.0" xmlns="http://schemas.microsoft.com/developer/vsx-schema/2011" xmlns:d="http://schemas.microsoft.com/developer/vsx-schema-design/2011">
  <Metadata>
    <Identity Language="en-US" Id="${esc(m.name)}" Version="${esc(m.version)}" Publisher="${esc(m.publisher)}" />
    <DisplayName>${esc(m.displayName)}</DisplayName>
    <Description xml:space="preserve">${esc(m.description)}</Description>
    <Tags>${esc(m.keywords.join(','))},__ext_language_pack</Tags>
    <Categories>${esc(m.categories.join(','))}</Categories>
    <GalleryFlags>Public</GalleryFlags>
    <Properties>
      <Property Id="Microsoft.VisualStudio.Code.Engine" Value="${esc(m.engines.vscode)}" />
      <Property Id="Microsoft.VisualStudio.Code.ExtensionDependencies" Value="" />
      <Property Id="Microsoft.VisualStudio.Code.ExtensionPack" Value="" />
      <Property Id="Microsoft.VisualStudio.Code.ExtensionKind" Value="ui" />
      <Property Id="Microsoft.VisualStudio.Code.LocalizedLanguages" Value="${esc(m.contributes.localizations.map((l) => l.languageId).join(','))}" />
      <Property Id="Microsoft.VisualStudio.Services.Links.Source" Value="${esc(m.repository.url)}" />
      <Property Id="Microsoft.VisualStudio.Services.Content.Pricing" Value="Free" />
    </Properties>
    <License>extension/LICENSE.txt</License>
    <Icon>extension/assets/icon.png</Icon>
  </Metadata>
  <Installation>
    <InstallationTarget Id="Microsoft.VisualStudio.Code" />
  </Installation>
  <Dependencies />
  <Assets>
    <Asset Type="Microsoft.VisualStudio.Code.Manifest" Path="extension/package.json" Addressable="true" />
    <Asset Type="Microsoft.VisualStudio.Services.Content.Details" Path="extension/README.md" Addressable="true" />
    <Asset Type="Microsoft.VisualStudio.Services.Content.License" Path="extension/LICENSE.txt" Addressable="true" />
    <Asset Type="Microsoft.VisualStudio.Services.Icons.Default" Path="extension/assets/icon.png" Addressable="true" />
  </Assets>
</PackageManifest>
`;
}

const CONTENT_TYPES = `<?xml version="1.0" encoding="utf-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension=".json" ContentType="application/json" /><Default Extension=".js" ContentType="application/javascript" /><Default Extension=".cjs" ContentType="application/javascript" /><Default Extension=".md" ContentType="text/markdown" /><Default Extension=".txt" ContentType="text/plain" /><Default Extension=".png" ContentType="image/png" /><Default Extension=".vsixmanifest" ContentType="text/xml" /></Types>
`;

function writePackage(dist, name, files) {
  const manifest = JSON.parse(files.find(([p]) => p === 'package.json')[1]);
  const entries = [
    ['[Content_Types].xml', CONTENT_TYPES],
    ['extension.vsixmanifest', vsixManifest(manifest)],
    ...files.slice().sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([p, data]) => [`extension/${p}`, data]),
  ];
  const vsix = path.join(dist, `${name}-${pkg.version}.vsix`);
  fs.writeFileSync(vsix, writeZip(entries));
  // 解开的目录，方便测试和调试
  const unpacked = path.join(dist, name);
  fs.rmSync(unpacked, { recursive: true, force: true });
  for (const [p, data] of files) {
    const to = path.join(unpacked, p);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.writeFileSync(to, data);
  }
  return { vsix, unpacked, files: entries.length };
}

/** 扩展详情页里相对链接打不开：改成指向 GitHub 的绝对地址 */
function readmeFor(lang) {
  const repo = pkg.homepage.replace(/#.*$/, '');
  const raw = repo.replace('https://github.com/', 'https://raw.githubusercontent.com/');
  const f = path.join(ROOT, 'docs', 'readme', `README.${lang.code}.md`);
  const inDocs = fs.existsSync(f);
  const base = inDocs ? 'docs/readme/' : '';
  const text = fs.readFileSync(inDocs ? f : path.join(ROOT, 'README.md'), 'utf8');
  const abs = (rel, img) => {
    if (/^(https?:|#|mailto:)/.test(rel)) return rel;
    const p = path.posix.normalize(base + rel);
    return img ? `${raw}/main/${p}` : `${repo}/blob/main/${p}`;
  };
  return text
    .replace(/(<img[^>]*\ssrc=")([^"]+)"/g, (_, pre, src) => `${pre}${abs(src, true)}"`)
    .replace(/(!?)\[([^\]]*)\]\(([^)\s]+)\)/g, (_, bang, label, href) => `${bang}[${label}](${abs(href, !!bang)})`);
}

/**
 * 每种语言一个扩展包（和微软官方语言包一样）：安装后 VS Code 会提示"切换到该语言并重启"。
 * 所有包共用同一份智能体面板运行时（含全部语言词典），同时安装多个也不会冲突。
 */
async function build({ quiet, outDir, only } = {}) {
  const dist = outDir || DIST;
  await ensureAll();
  const log = quiet ? () => {} : (...a) => console.log(...a);
  const source = readJson(path.join(ROOT, 'l10n', 'source.json'));
  const languages = CONFIG.languages.filter((l) => !only || only.includes(l.code));

  // ---- 所有包共用的文件 ----
  const shared = [];
  const perLanguage = new Map();
  for (const lang of CONFIG.languages) {
    const files = [];
    const r = buildLanguage(lang, source, files);
    // 运行时词典进共享部分（所有包都带全部语言），语言包译文只进对应语言的包
    const own = [];
    for (const f of files) (f[0].startsWith('runtime/') ? shared : own).push(f);
    own.localization = r.localization;
    perLanguage.set(lang.code, own);
    log(`  ${lang.code.padEnd(6)} nls +${r.stats.nlsAdded}, agent dictionary ${r.stats.agentStrings}`);
  }
  shared.push(['runtime/boot.cjs', fs.readFileSync(path.join(ROOT, 'src', 'runtime', 'boot.cjs'))]);
  shared.push(['runtime/preload.js', bundle(path.join(ROOT, 'src', 'renderer', 'preload.js'))]);
  shared.push([
    'runtime/runtime.json',
    json({ version: pkg.version, ide: source.ide.version, languages: CONFIG.languages.map((l) => ({ code: l.code, vscode: l.vscode })) }, 1),
  ]);
  for (const rel of ['src/extension/extension.js', 'src/extension/updater.js', 'src/extension/star.js', 'src/patcher/patch.js', 'src/patcher/manifest.js', 'src/cli.js', 'src/uninstall.js']) {
    shared.push([rel, fs.readFileSync(path.join(ROOT, rel))]);
  }
  const messages = readJson(path.join(ROOT, 'src', 'extension', 'messages.json'));
  for (const [locale, m] of Object.entries(messages)) {
    if (locale === '//') continue;
    const { displayName, description, ...nls } = m.nls; // 显示名/描述写死在 package.json，按语言区分
    shared.push([locale === 'en' ? 'package.nls.json' : `package.nls.${locale}.json`, json(nls, 2)]);
    if (m.messages) shared.push([`l10n/bundle.l10n.${locale}.json`, json(m.messages, 2)]);
  }
  shared.push(['LICENSE.txt', fs.readFileSync(path.join(ROOT, 'LICENSE'))]);
  shared.push(['assets/icon.png', fs.readFileSync(path.join(ROOT, 'assets', 'icon.png'))]);

  // ---- 每种语言一个包 ----
  fs.mkdirSync(dist, { recursive: true });
  const packages = [];
  for (const lang of languages) {
    const own = perLanguage.get(lang.code);
    const manifest = extensionManifest([own.localization], lang);
    const files = [...shared, ...own, ['package.json', json(manifest, 2)], ['README.md', readmeFor(lang)]];
    const r = writePackage(dist, manifest.name, files);
    packages.push({ code: lang.code, name: manifest.name, ...r });
    log(`${path.relative(ROOT, r.vsix) || r.vsix}  ${(fs.statSync(r.vsix).size / 1048576).toFixed(1)} MB, ${r.files} files`);
  }
  return { packages, byCode: Object.fromEntries(packages.map((p) => [p.code, p])) };
}

module.exports = { build, bundle };

if (require.main === module) {
  const only = process.argv.slice(2).filter((a) => !a.startsWith('-'));
  build({ only: only.length ? only : null }).catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
