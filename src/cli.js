#!/usr/bin/env node
'use strict';
/**
 * 命令行补丁工具（扩展没有写权限时用管理员身份运行；也可单独使用）：
 *
 *   node src/cli.js patch   "<IDE>/resources/app"
 *   node src/cli.js unpatch "<IDE>/resources/app"
 *   node src/cli.js status  "<IDE>/resources/app"
 *
 * 没有单独安装 Node 时，可用 IDE 自带的 Electron 以 Node 模式运行（ELECTRON_RUN_AS_NODE=1）。
 */
const fs = require('fs');
const path = require('path');

/** 生成给用户复制到终端运行的命令（需要管理员权限的安装位置） */
function commandLine(platform, execPath, cliPath, action, appRoot) {
  const q = (s) => `"${String(s).replace(/(["\\$`])/g, '\\$1')}"`;
  if (platform === 'win32') {
    const ps = (s) => `'${String(s).replace(/'/g, "''")}'`;
    return `$env:ELECTRON_RUN_AS_NODE='1'; & ${ps(execPath)} ${ps(cliPath)} ${action} ${ps(appRoot)}`;
  }
  return `sudo ELECTRON_RUN_AS_NODE=1 ${q(execPath)} ${q(cliPath)} ${action} ${q(appRoot)}`;
}

function main(argv) {
  const { patch, unpatch, status } = require('./patcher/patch.js');
  const [action, appRoot] = argv;
  if (!['patch', 'unpatch', 'status'].includes(action) || !appRoot) {
    console.error('usage: cli.js patch|unpatch|status "<Antigravity IDE>/resources/app"');
    return 2;
  }
  // 扩展包里运行时在 ../runtime；在源码仓库里运行时用构建产物 dist/extension/runtime
  let runtime = path.join(__dirname, '..', 'runtime');
  if (!fs.existsSync(runtime)) runtime = path.join(__dirname, '..', 'dist', 'extension', 'runtime');
  let r;
  if (action === 'patch') r = patch(appRoot, runtime);
  else if (action === 'unpatch') r = unpatch(appRoot);
  else r = status(appRoot);
  console.log(JSON.stringify(r, null, 2));
  if (action !== 'status') console.log('Done. Fully quit and reopen Antigravity IDE to apply.');
  return 0;
}

module.exports = { commandLine };

if (require.main === module) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (e) {
    console.error(e && e.message ? e.message : e);
    process.exitCode = 1;
  }
}
