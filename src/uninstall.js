'use strict';
/**
 * vscode:uninstall 钩子：扩展被彻底卸载（重启 IDE 后）时由 IDE 以 Node 方式运行。
 * 还原所有打过补丁的 IDE 安装目录（路径在打补丁时记录在扩展目录的 .patched-app-roots.json）。
 * 没有权限或目录已不存在时静默跳过——main.js 中的加载语句找不到运行时也只会被 try/catch 忽略。
 */
const fs = require('fs');
const path = require('path');
const { unpatch } = require('./patcher/patch.js');

let roots = [];
try {
  roots = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '.patched-app-roots.json'), 'utf8'));
} catch (_) {
  roots = [];
}
for (const root of roots) {
  try {
    unpatch(root);
  } catch (_) {
    /* ignore */
  }
}
