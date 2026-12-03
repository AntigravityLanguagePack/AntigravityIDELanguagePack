'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.join(__dirname, '..');

/** 构建一次，所有测试共用 dist/extension */
let built = null;
async function ensureBuilt() {
  if (!built) {
    built = require('../tools/build.js')
      .build({ quiet: true, outDir: fs.mkdtempSync(path.join(os.tmpdir(), 'agy-ide-build-')) })
      .then((r) => Object.assign({}, r, { vsix: r.byCode['zh-CN'].vsix, unpacked: r.byCode['zh-CN'].unpacked }));
  }
  return built;
}

/** 生成一个最小的假 IDE 安装目录 */
function fakeApp() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-ide-'));
  const app = path.join(dir, 'resources', 'app');
  fs.mkdirSync(path.join(app, 'out'), { recursive: true });
  fs.writeFileSync(path.join(app, 'package.json'), JSON.stringify({ name: 'antigravity-ide', version: '1.107.0', type: 'module', main: './out/main.js' }));
  fs.writeFileSync(path.join(app, 'product.json'), JSON.stringify({ nameShort: 'Antigravity IDE', ideVersion: '2.9.0' }));
  const mainSrc = 'import * as fs from "node:fs";\nglobalThis.__mainRan = true;\nconsole.log("main body", typeof globalThis.__agyBooted);\n//# sourceMappingURL=main.js.map\n';
  fs.writeFileSync(path.join(app, 'out', 'main.js'), mainSrc);
  const ext = path.join(app, 'extensions', 'agy');
  fs.mkdirSync(ext, { recursive: true });
  const manifest = {
    name: 'google-antigravity',
    publisher: 'google',
    displayName: '%displayName%',
    contributes: {
      commands: [
        { command: 'antigravity.acceptAll', title: 'Accept Changes in All Files', category: 'Antigravity' },
        { command: 'antigravity.keep', title: '%already.localized%' },
      ],
      configuration: {
        properties: {
          'antigravity.autoOpen': { type: 'boolean', description: 'Automatically open files in the editor when the agent proposes edits.' },
          'antigravity.mode': { type: 'string', enum: ['a', 'b'], enumDescriptions: ['First mode', 'Second mode'] },
        },
      },
      keybindings: [{ command: 'antigravity.acceptAll', key: 'ctrl+enter', when: 'Some When Clause' }],
    },
  };
  const manifestText = `${JSON.stringify(manifest, null, '\t')}\n`;
  fs.writeFileSync(path.join(ext, 'package.json'), manifestText);
  fs.writeFileSync(path.join(ext, 'package.nls.json'), JSON.stringify({ displayName: 'Antigravity', 'already.localized': 'Keep' }));
  return { dir, app, mainSrc, manifestText, ext };
}

function snapshot(dir) {
  const out = {};
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else out[path.relative(dir, p)] = fs.readFileSync(p, 'utf8');
    }
  };
  walk(dir);
  return out;
}

module.exports = { ROOT, ensureBuilt, fakeApp, snapshot };
