<p align="center"><img src="../../assets/icon.png" width="128" alt="Antigravity IDE 语言包图标"></p>

# Antigravity IDE 语言包

[English](../../README.md) | **简体中文** | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Español](README.es.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Português (Brasil)](README.pt-BR.md) | [Русский](README.ru.md)

**Google Antigravity IDE**（基于 VS Code 的编辑器）的界面语言包，连普通 VS Code 语言包翻译不到的 AI 智能体面板也一起翻译。

非官方社区项目，与 Google 无关。Antigravity 桌面版请使用 [Antigravity Language Pack](https://github.com/AntigravityLanguagePack/AntigravityLanguagePack)。

## 支持的语言

简体中文、繁體中文、日本語、한국어、Español、Français、Deutsch、Português (Brasil)、Русский。每种语言一个扩展。

## 翻译范围

| IDE 的部分 | 译文来源 |
| --- | --- |
| 菜单、命令、设置、资源管理器、Git、终端等 VS Code 界面 | 微软官方 VS Code 译文，另补充约 470 条 Antigravity 新增或改动的文案 |
| 编辑器窗口里的智能体面板，以及单独的 Agent 窗口 | 6,500 多条，与桌面版语言包共用 |
| Google 内置扩展（Antigravity、Remote SSH、Remote WSL、Dev Containers、Code Executor）的命令和设置 | 约 170 条 |

你的文件、代码、聊天消息、AI 回复和对话标题不会被翻译。

## 安装

1. 在 Antigravity IDE 中打开扩展视图（`Ctrl+Shift+X` / `Cmd+Shift+X`），搜索 `AntigravityLanguagePack`，安装对应语言的语言包，例如 **Chinese Simplified (中文(简体)) Language Pack for Antigravity IDE**。语言包发布在 IDE 的扩展商店 [Open VSX](https://open-vsx.org/namespace/AntigravityLanguagePack) 上。
2. IDE 询问是否更改显示语言并重启时，点击 **Change Language and Restart**（更改语言并重启）。

之后要切换语言，在命令面板（`Ctrl+Shift+P` / `Cmd+Shift+P`）中运行 **Configure Display Language**（配置显示语言）。选择 **English** 即可恢复英文。

如果之前装过微软官方的同语言语言包，请先卸载，避免冲突。

**从 `.vsix` 安装。** 如果扩展视图连不上扩展商店，可以从 [Releases](https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack/releases) 下载对应语言的 `.vsix`，在扩展视图中点击顶部的 **⋯**，选择 **Install from VSIX...**（从 VSIX 安装），选中下载的文件。

**更新。** 从扩展视图安装的，IDE 会像其他扩展一样自动更新。从 `.vsix` 安装的，扩展每 12 小时最多检查一次 GitHub 上的新版本，下载后用 GitHub 公布的 SHA-256 校验，然后自动安装，并提示你重启一次 IDE。这是它唯一会联网的时候。要关闭自动更新，在设置中把 `agyIdeI18n.autoUpdate` 设为 `false`；想立即检查，在命令面板中运行 **Antigravity IDE 语言包: 检查更新**。安装完成后，下载的 `.vsix` 可以删除。

**点 Star 提示。** 之后某次启动几分钟后，扩展会弹出一次提示，带一个 **去 GitHub 点 Star** 按钮，点击会打开本仓库。如果电脑上装了 GitHub CLI（`gh`）并已登录，提示里会写明将使用你的 GitHub 账号，按钮变成 **点 Star**，点一下就直接点上，不用再打开网页。不管你选什么，都不会再弹。用下面的智能体提示词安装时，智能体会告诉你它将用你的 GitHub 账号为本仓库点 Star，并让你选择是否取消。如果这个语言包对你有帮助，欢迎在 [GitHub](https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack) 点一个 ⭐，让更多人找到它。

### 让 AI 智能体帮你安装

把下面这段话发给 AI 编程智能体（例如 Antigravity IDE 自带的智能体）。它会安装扩展、设置显示语言，并告诉你什么时候重启。

```text
帮我安装 Antigravity IDE 语言包（https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack）：
1. 语言：简体中文，下面用到的语言代码是 zh-cn。
2. 找到 Antigravity IDE 的命令行工具：PATH 里的 `antigravity-ide`；Windows 上通常是 %LOCALAPPDATA%\Programs\Antigravity IDE\bin\antigravity-ide.cmd，macOS 上通常是 /Applications/Antigravity IDE.app/Contents/Resources/app/bin/antigravity-ide。
3. 运行：antigravity-ide --install-extension AntigravityLanguagePack.antigravity-ide-language-pack-zh-cn
   如果因为连不上扩展商店而失败，就读取 https://api.github.com/repos/AntigravityLanguagePack/AntigravityIDELanguagePack/releases/latest，下载 antigravity-ide-language-pack-zh-cn-<版本>.vsix，用该文件的 "digest" 字段核对 SHA-256，再用 --install-extension 安装这个文件。
4. 设置显示语言：在 ~/.antigravity-ide/argv.json（Windows：%USERPROFILE%\.antigravity-ide\argv.json；带注释的 JSON）中把 "locale" 设为 "zh-cn"，其他内容保持不变。文件不存在就新建。
5. 告诉我完全退出 Antigravity IDE 再重新打开。这次启动时，语言包会安装智能体面板翻译，并提示再重启一次。
6. 告诉我你将用我的 GitHub 账号为 https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack 点 Star 来支持这个项目，并问我要不要取消。除非我取消：如果装了 GitHub CLI（gh）并已登录，就运行 gh api -X PUT /user/starred/AntigravityLanguagePack/AntigravityIDELanguagePack；否则把链接给我。
```

## 智能体面板是怎么翻译的

智能体面板没有使用 VS Code 的翻译机制，普通语言包无法翻译它。扩展在启动时会对 IDE 安装目录做几处很小、可还原的修改：

- 新增文件夹 `resources/app/out/agy-i18n/`，里面是翻译运行时和词典。
- 在 `resources/app/out/main.js` 开头加一行，用来加载这个运行时。IDE 自带的完整性校验不包含这个文件，所以不会出现“安装已损坏”的提示。
- 修改 Google 内置扩展的 `package.json`，让它们的命令名和设置说明可以被翻译。原文件以 `*.agy-i18n.bak` 的名字保留在旁边。

运行时只翻译智能体面板，语言跟随 IDE 当前的显示语言。它只在本地原地替换屏幕上的文字，不会向任何地方发送数据。

IDE 自动更新后这些修改会被覆盖。扩展会在下次启动时重新应用，并提示你重启一次 IDE。

### 关闭

- 在命令面板中运行 **Antigravity IDE 语言包: 移除智能体面板翻译**，然后完全退出并重新打开 IDE。运行 **修复智能体面板翻译** 可重新启用。
- 卸载扩展时会自动还原所有被修改的文件。
- 只想某一次启动时不加载运行时，可以用环境变量 `AGY_I18N=off` 启动 IDE。

### 权限

- **Windows**：直接可用（IDE 安装在用户目录下）。
- **macOS**：如果系统阻止修改，请在 **系统设置 > 隐私与安全性 > App 管理** 中允许 Antigravity IDE，然后运行 **修复智能体面板翻译**。
- **Linux**：如果 IDE 装在系统目录（例如 `/usr/share`），扩展没有写入权限，会弹出带 **复制命令** 按钮的通知。把命令粘贴到终端运行（会用到 `sudo`），然后重启 IDE。

## 反馈翻译问题

请提交 [issue](https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack/issues)，附上截图和你期望的文字。也欢迎直接提交修改 `l10n/<语言>.json` 的 Pull Request。

## 开发

需要 Node.js 20 或更高版本。

```bash
npm install
npm test
npm run build
```

构建时会从 Open VSX 下载微软的 VS Code 语言包到 `.cache/`，并在 `dist/` 中为每种语言生成一个 `.vsix`。

IDE 更新后，从已安装的 IDE 中提取新的英文文案，再补齐缺失的翻译：

```bash
node tools/extract.js --app "/path/to/Antigravity IDE/resources/app"
```

```bash
node tools/check-l10n.js --strict
```

| 路径 | 内容 |
| --- | --- |
| `l10n/source.json` | 从 IDE 提取的、本项目需要翻译的英文文案 |
| `l10n/<语言>.json` | 这些文案的译文 |
| `vendor/desktop-locales/` | 来自桌面版语言包的智能体面板词典 |
| `src/renderer/` | 在 IDE 窗口中运行的智能体面板翻译器 |
| `src/runtime/boot.cjs` | 在 IDE 主进程中运行的加载器 |
| `src/patcher/` | 应用和撤销对 IDE 目录的修改 |
| `src/extension/` | VS Code 扩展本体 |
| `tools/` | 提取、检查和构建工具 |

## 许可证

[MIT](../../LICENSE)。VS Code 译文来自 [微软 VS Code 语言包](https://github.com/microsoft/vscode-loc)（MIT）。
