'use strict';
/**
 * 对 Antigravity IDE 安装目录（<IDE>/resources/app）打补丁 / 还原。纯 Node，无依赖。
 *
 * 补丁内容（全部可逆）：
 *   1. 复制运行时到 out/agy-i18n/（boot.cjs、preload.js、dict/*.json、runtime.json）
 *   2. 在 out/main.js 开头插入一行，用 createRequire 加载 out/agy-i18n/boot.cjs
 *      （out/main.js 不在 product.json 的 checksums 里，修改它不会触发"安装已损坏"提示）
 *   3. 把 Google 内置扩展 package.json 里硬编码的英文改成 %agyI18n.xxx% 占位符并生成 package.nls.json，
 *      语言包里提供对应译文。原文件备份为 *.agy-i18n.bak
 *
 * 还原：删除 main.js 中的标记段、删除 out/agy-i18n、用备份恢复扩展文件。
 */
const fs = require('fs');
const path = require('path');
const { GOOGLE_EXTENSIONS, placeholderize } = require('./manifest.js');

const BEGIN = '/*agy-i18n:begin*/';
const END = '/*agy-i18n:end*/';
const LOADER = `${BEGIN}import{createRequire as __agyI18nRequire}from"node:module";try{__agyI18nRequire(import.meta.url)("./agy-i18n/boot.cjs")}catch(__agyI18nError){}${END}\n`;
const RUNTIME_DIR = 'agy-i18n';
const BAK = '.agy-i18n.bak';
const NO_NLS = '.agy-i18n.nonls'; // 标记：原来没有 package.nls.json

function readJson(p) {
  return JSON.parse(fs.readFileSync(p, 'utf8').replace(/^﻿/, ''));
}

/** 原子写：先写临时文件再改名，避免写到一半时 IDE 读到坏文件 */
function writeAtomic(file, data) {
  const tmp = `${file}.agy-i18n.tmp`;
  fs.writeFileSync(tmp, data);
  fs.renameSync(tmp, file);
}

function stripLoader(src) {
  let out = src;
  for (;;) {
    const i = out.indexOf(BEGIN);
    if (i < 0) return out;
    const j = out.indexOf(END, i);
    if (j < 0) return out;
    let k = j + END.length;
    if (out[k] === '\n') k++;
    out = out.slice(0, i) + out.slice(k);
  }
}

/** 解析 IDE 安装目录：接受 resources/app 本身，或 IDE 根目录 / .app 包 */
function resolveAppRoot(p) {
  const candidates = [p, path.join(p, 'resources', 'app'), path.join(p, 'Contents', 'Resources', 'app')];
  for (const c of candidates) if (fs.existsSync(path.join(c, 'out', 'main.js')) && fs.existsSync(path.join(c, 'product.json'))) return c;
  throw new Error(`not an Antigravity IDE installation: ${p}`);
}

function paths(appRoot) {
  return {
    main: path.join(appRoot, 'out', 'main.js'),
    runtime: path.join(appRoot, 'out', RUNTIME_DIR),
    extensions: path.join(appRoot, 'extensions'),
  };
}

function status(appRoot) {
  const p = paths(appRoot);
  const main = fs.readFileSync(p.main, 'utf8');
  let runtimeVersion = null;
  try {
    runtimeVersion = readJson(path.join(p.runtime, 'runtime.json')).version;
  } catch (_) {
    /* 未安装 */
  }
  const extensions = {};
  for (const dir of GOOGLE_EXTENSIONS) {
    const pkg = path.join(p.extensions, dir, 'package.json');
    if (!fs.existsSync(pkg)) continue;
    const text = fs.readFileSync(pkg, 'utf8');
    extensions[dir] = text.includes('%agyI18n.') && !hasPlainStrings(readJson(pkg));
  }
  return {
    loader: main.includes(BEGIN),
    runtimeVersion,
    extensions,
  };
}

/** 比较 x.y.z 版本号（忽略预发布/构建后缀） */
function compareVersions(a, b) {
  const pa = String(a).split(/[-+]/)[0].split('.').map(Number);
  const pb = String(b).split(/[-+]/)[0].split('.').map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d) return d > 0 ? 1 : -1;
  }
  return 0;
}

function hasPlainStrings(manifest) {
  return placeholderize(manifest, {}).count > 0;
}

function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const ent of fs.readdirSync(from, { withFileTypes: true })) {
    const a = path.join(from, ent.name);
    const b = path.join(to, ent.name);
    if (ent.isDirectory()) copyDir(a, b);
    else fs.copyFileSync(a, b);
  }
}

function installRuntime(appRoot, runtimeSrc) {
  const { runtime } = paths(appRoot);
  const staging = `${runtime}.agy-i18n.tmp`;
  fs.rmSync(staging, { recursive: true, force: true });
  copyDir(runtimeSrc, staging);
  fs.rmSync(runtime, { recursive: true, force: true });
  fs.renameSync(staging, runtime);
}

function patchMain(appRoot) {
  const { main } = paths(appRoot);
  const src = fs.readFileSync(main, 'utf8');
  const clean = stripLoader(src);
  const next = LOADER + clean;
  if (next === src) return false;
  writeAtomic(main, next);
  return true;
}

function unpatchMain(appRoot) {
  const { main } = paths(appRoot);
  const src = fs.readFileSync(main, 'utf8');
  const clean = stripLoader(src);
  if (clean === src) return false;
  writeAtomic(main, clean);
  return true;
}

function patchExtension(dir) {
  const pkgFile = path.join(dir, 'package.json');
  const nlsFile = path.join(dir, 'package.nls.json');
  if (!fs.existsSync(pkgFile)) return 0;
  const manifest = readJson(pkgFile);
  const existingNls = fs.existsSync(nlsFile) ? readJson(nlsFile) : {};
  const { manifest: next, nls, count } = placeholderize(manifest, existingNls);
  if (!count) return 0;
  // 首次修改前备份原文件（IDE 更新会覆盖整个目录，届时备份也随之消失，重新备份新版本）
  if (!fs.existsSync(pkgFile + BAK)) fs.copyFileSync(pkgFile, pkgFile + BAK);
  if (fs.existsSync(nlsFile)) {
    if (!fs.existsSync(nlsFile + BAK) && !fs.existsSync(nlsFile + NO_NLS)) fs.copyFileSync(nlsFile, nlsFile + BAK);
  } else if (!fs.existsSync(nlsFile + NO_NLS)) {
    fs.writeFileSync(nlsFile + NO_NLS, '');
  }
  const indent = /^\{\n(\s+)"/.exec(fs.readFileSync(pkgFile, 'utf8'));
  writeAtomic(nlsFile, `${JSON.stringify(nls, null, 2)}\n`);
  writeAtomic(pkgFile, `${JSON.stringify(next, null, indent ? indent[1] : 2)}\n`);
  return count;
}

function unpatchExtension(dir) {
  const pkgFile = path.join(dir, 'package.json');
  const nlsFile = path.join(dir, 'package.nls.json');
  let changed = false;
  if (fs.existsSync(pkgFile + BAK)) {
    fs.renameSync(pkgFile + BAK, pkgFile);
    changed = true;
  }
  if (fs.existsSync(nlsFile + BAK)) {
    fs.renameSync(nlsFile + BAK, nlsFile);
    changed = true;
  } else if (fs.existsSync(nlsFile + NO_NLS)) {
    fs.rmSync(nlsFile, { force: true });
    fs.rmSync(nlsFile + NO_NLS, { force: true });
    changed = true;
  }
  return changed;
}

/** 内置扩展的扫描结果有缓存，更新目录修改时间让 IDE 下次启动重新扫描 */
function touch(p) {
  try {
    const now = new Date();
    fs.utimesSync(p, now, now);
  } catch (_) {
    /* ignore */
  }
}

/**
 * @param {string} appRoot   <IDE>/resources/app
 * @param {string} runtimeSrc 构建好的运行时目录（含 boot.cjs、preload.js、runtime.json、dict/）
 * @returns {{ changed: boolean, mainPatched: boolean, runtimeUpdated: boolean, extensions: object }}
 */
function patch(appRoot, runtimeSrc) {
  const root = resolveAppRoot(appRoot);
  const p = paths(root);
  const want = readJson(path.join(runtimeSrc, 'runtime.json')).version;
  const before = status(root);
  let runtimeUpdated = false;
  // 同时装了多个语言的扩展包时，它们共用同一份运行时：只升级、不降级，避免互相覆盖
  if (!before.runtimeVersion || compareVersions(want, before.runtimeVersion) > 0) {
    installRuntime(root, runtimeSrc);
    runtimeUpdated = true;
  }
  const mainPatched = patchMain(root);
  const extensions = {};
  let extChanged = false;
  for (const dir of GOOGLE_EXTENSIONS) {
    const full = path.join(p.extensions, dir);
    if (!fs.existsSync(full)) continue;
    const n = patchExtension(full);
    extensions[dir] = n;
    if (n) {
      extChanged = true;
      touch(full);
    }
  }
  if (extChanged) touch(p.extensions);
  return { changed: runtimeUpdated || mainPatched || extChanged, mainPatched, runtimeUpdated, extensions };
}

function unpatch(appRoot) {
  const root = resolveAppRoot(appRoot);
  const p = paths(root);
  const mainRestored = unpatchMain(root);
  const hadRuntime = fs.existsSync(p.runtime);
  fs.rmSync(p.runtime, { recursive: true, force: true });
  let extChanged = false;
  for (const dir of GOOGLE_EXTENSIONS) {
    const full = path.join(p.extensions, dir);
    if (fs.existsSync(full) && unpatchExtension(full)) {
      extChanged = true;
      touch(full);
    }
  }
  if (extChanged) touch(p.extensions);
  return { changed: mainRestored || hadRuntime || extChanged };
}

module.exports = { patch, unpatch, status, resolveAppRoot, stripLoader, compareVersions, LOADER, BEGIN, END, RUNTIME_DIR };
