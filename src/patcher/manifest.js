'use strict';
/**
 * Google 内置扩展的 package.json 没有使用 VS Code 的 %占位符% 本地化机制（命令名、设置说明都是硬编码英文），
 * 语言包无法翻译它们。补丁把这些字符串改写成 %agyI18n.<hash>% 并生成 package.nls.json（英文原文），
 * 语言包里再按同样的 key 提供译文（扩展 id 如 google.google-antigravity）。
 *
 * key 由英文原文计算（与 JSON 路径无关），IDE 升级后命令顺序变化也不会对错译文。
 */

const GOOGLE_EXTENSIONS = ['agy', 'antigravity-code-executor', 'antigravity-dev-containers', 'antigravity-remote-openssh', 'antigravity-remote-wsl'];

// contributes 里需要翻译的字段
const TEXT_FIELDS = new Set([
  'title',
  'shortTitle',
  'category',
  'description',
  'markdownDescription',
  'displayName',
  'contextualTitle',
  'label',
  'deprecationMessage',
  'markdownDeprecationMessage',
  'placeholder',
]);
const TEXT_ARRAYS = new Set(['enumDescriptions', 'markdownEnumDescriptions', 'enumItemLabels']);
// 这些贡献点里的字符串不是界面文案（格式模板、路径等），整体跳过
const SKIP_CONTRIBUTIONS = new Set(['resourceLabelFormatters', 'keybindings', 'languages', 'grammars', 'jsonValidation', 'iconThemes', 'productIconThemes']);
// views 下视图的 name 是界面文案
const NAME_PARENTS = /^views\.[^.]+\.\d+$/;

const KEY_PREFIX = 'agyI18n.';

function hashKey(text) {
  // FNV-1a 32 位，足够区分几百条文案
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return KEY_PREFIX + h.toString(16).padStart(8, '0');
}

function isTranslatable(s) {
  return typeof s === 'string' && /[A-Za-z]{2}/.test(s) && !/^%[\w.-]+%$/.test(s) && !/^\$\{[^}]+\}$/.test(s);
}

/** 遍历 contributes，回调 (容器, 属性名/下标, 路径, 字符串) */
function walkStrings(manifest, cb) {
  const contributes = manifest && manifest.contributes;
  if (!contributes || typeof contributes !== 'object') return;
  const visit = (node, pathParts) => {
    if (Array.isArray(node)) {
      node.forEach((v, i) => visit(v, pathParts.concat(String(i))));
      return;
    }
    if (!node || typeof node !== 'object') return;
    for (const [k, v] of Object.entries(node)) {
      const p = pathParts.concat(k);
      if (typeof v === 'string') {
        const parentPath = pathParts.join('.');
        if ((TEXT_FIELDS.has(k) || (k === 'name' && NAME_PARENTS.test(parentPath))) && isTranslatable(v)) cb(node, k, p.join('.'), v);
      } else if (TEXT_ARRAYS.has(k) && Array.isArray(v)) {
        v.forEach((s, i) => {
          if (isTranslatable(s)) cb(v, i, p.concat(String(i)).join('.'), s);
        });
      } else {
        visit(v, p);
      }
    }
  };
  for (const [k, v] of Object.entries(contributes)) {
    if (SKIP_CONTRIBUTIONS.has(k)) continue;
    visit(v, [k]);
  }
}

/** { 路径: 英文 }，供提取工具使用 */
function collectManifestStrings(manifest) {
  const out = {};
  walkStrings(manifest, (_o, _k, p, s) => {
    out[p] = s;
  });
  return out;
}

/**
 * 返回改写后的 manifest（深拷贝）和 package.nls.json 内容。
 * existingNls：扩展原有的 package.nls.json（若有），会被保留合并。
 */
function placeholderize(manifest, existingNls) {
  const copy = JSON.parse(JSON.stringify(manifest));
  const nls = Object.assign({}, existingNls || {});
  let count = 0;
  walkStrings(copy, (owner, key, _p, s) => {
    const k = hashKey(s);
    nls[k] = s;
    owner[key] = `%${k}%`;
    count++;
  });
  return { manifest: copy, nls, count };
}

module.exports = { GOOGLE_EXTENSIONS, collectManifestStrings, placeholderize, hashKey, KEY_PREFIX };
