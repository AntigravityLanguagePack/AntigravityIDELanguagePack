#!/usr/bin/env node
'use strict';
/**
 * 检查 l10n/<语言>.json：
 *   - 覆盖 l10n/source.json 里的全部英文原文（缺失 = 警告，--strict 时为错误）
 *   - 占位符一致：{0} {name} ${var} %s %d `代码` [链接](url) <标签> \n 的数量和内容与原文相同
 *   - 没有多余的、原文里不存在的 key（可能是拼错的 key）
 *
 *   node tools/check-l10n.js [语言代码...] [--strict]
 */
const fs = require('fs');
const path = require('path');
const { CONFIG } = require('./vscode-loc.js');
const { allEnglish } = require('./extract.js');

const ROOT = path.join(__dirname, '..');

const TOKEN_PATTERNS = [
  /\{[\w.]*\}/g, // {0} {name}
  /\$\{[^}]+\}/g, // ${path}
  /%[sdif]/g, // printf
  /`[^`]+`/g, // 代码
  /\]\([^)]+\)/g, // markdown 链接目标
  /<\/?[a-zA-Z][^>]*>/g, // html 标签
  /\$\([\w-]+\)/g, // codicon $(icon)
];

function tokens(s) {
  const out = [];
  for (const re of TOKEN_PATTERNS) for (const m of s.matchAll(re)) out.push(m[0]);
  const nl = (s.match(/\n/g) || []).length;
  if (nl) out.push(`\\n×${nl}`);
  return out.sort();
}

function checkLanguage(code, english, strict) {
  const file = path.join(ROOT, 'l10n', `${code}.json`);
  const errors = [];
  const warnings = [];
  if (!fs.existsSync(file)) return { errors: [`${file} not found`], warnings, missing: english.length };
  let data;
  try {
    data = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    return { errors: [`${file}: invalid JSON: ${e.message}`], warnings, missing: english.length };
  }
  const strings = (data && data.strings) || {};
  const known = new Set(english);
  let missing = 0;
  for (const en of english) {
    if (!(en in strings)) {
      missing++;
      continue;
    }
    const tr = strings[en];
    if (typeof tr !== 'string' || !tr.trim()) {
      errors.push(`empty translation: ${JSON.stringify(en)}`);
      continue;
    }
    const optional = (CONFIG.optionalPlaceholders && CONFIG.optionalPlaceholders[en]) || [];
    const trTokens = tokens(tr);
    const a = tokens(en)
      .filter((t) => !optional.includes(t) || trTokens.includes(t))
      .join(' | ');
    const b = trTokens.join(' | ');
    if (a !== b) errors.push(`placeholder mismatch: ${JSON.stringify(en)}\n      en: ${a || '(none)'}\n      tr: ${b || '(none)'}\n      => ${JSON.stringify(tr)}`);
  }
  for (const k of Object.keys(strings)) if (!known.has(k)) warnings.push(`unknown key (not in source.json): ${JSON.stringify(k)}`);
  if (missing) (strict ? errors : warnings).push(`${missing} strings not translated yet`);
  return { errors, warnings, missing };
}

if (require.main === module) {
  const strict = process.argv.includes('--strict');
  const codes = process.argv.slice(2).filter((a) => !a.startsWith('--'));
  const source = JSON.parse(fs.readFileSync(path.join(ROOT, 'l10n', 'source.json'), 'utf8'));
  const english = allEnglish(source);
  let bad = 0;
  for (const l of CONFIG.languages) {
    if (codes.length && !codes.includes(l.code)) continue;
    const r = checkLanguage(l.code, english, strict);
    console.log(`${l.code}: ${english.length - r.missing}/${english.length} translated, ${r.errors.length} errors, ${r.warnings.length} warnings`);
    for (const e of r.errors.slice(0, 50)) console.log(`  ERROR ${e}`);
    for (const w of r.warnings.slice(0, 10)) console.log(`  warn  ${w}`);
    if (r.errors.length) bad++;
  }
  process.exit(bad ? 1 : 0);
}

module.exports = { checkLanguage, tokens };
