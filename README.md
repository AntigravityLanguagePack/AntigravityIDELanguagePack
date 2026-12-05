<p align="center"><img src="assets/icon.png" width="128" alt="Antigravity IDE Language Pack logo"></p>

# Antigravity IDE Language Pack

**English** | [简体中文](docs/readme/README.zh-CN.md) | [繁體中文](docs/readme/README.zh-TW.md) | [日本語](docs/readme/README.ja.md) | [한국어](docs/readme/README.ko.md) | [Español](docs/readme/README.es.md) | [Français](docs/readme/README.fr.md) | [Deutsch](docs/readme/README.de.md) | [Português (Brasil)](docs/readme/README.pt-BR.md) | [Русский](docs/readme/README.ru.md)

Display language packs for **Google Antigravity IDE** (the VS Code based editor), including the AI agent panel that ordinary VS Code language packs cannot translate.

Unofficial community project. Not affiliated with Google. For the Antigravity desktop app, see [Antigravity Language Pack](https://github.com/AntigravityLanguagePack/AntigravityLanguagePack).

## Languages

Simplified Chinese, Traditional Chinese, Japanese, Korean, Spanish, French, German, Portuguese (Brazil), Russian. One extension per language.

## What gets translated

| Part of the IDE | Source of the translations |
| --- | --- |
| Menus, commands, settings, explorer, Git, terminal and other VS Code UI | Microsoft's official VS Code translations, plus about 470 strings that Antigravity added or changed |
| Agent panel in the editor window and the separate Agent window | 6,500+ strings, shared with the desktop app language pack |
| Commands and settings of Google's built-in extensions (Antigravity, Remote SSH, Remote WSL, Dev Containers, Code Executor) | About 170 strings |

Your files, code, chat messages, AI replies and conversation titles are never translated.

## Install

1. In Antigravity IDE, open the Extensions view (`Ctrl+Shift+X` / `Cmd+Shift+X`), search for `AntigravityLanguagePack`, and install the pack for your language, for example **Chinese Simplified (中文(简体)) Language Pack for Antigravity IDE**. The packs are published on [Open VSX](https://open-vsx.org/namespace/AntigravityLanguagePack), the IDE's extension marketplace.
2. When the IDE asks to change the display language and restart, click **Change Language and Restart**.

To switch languages later, run **Configure Display Language** from the Command Palette (`Ctrl+Shift+P` / `Cmd+Shift+P`). Choose **English** to go back to English.

If you already installed Microsoft's language pack for the same language, uninstall it to avoid conflicts.

**Installing from a `.vsix`.** If the Extensions view cannot reach the marketplace, download the `.vsix` for your language from [Releases](https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack/releases), open the Extensions view, click **⋯** at the top, choose **Install from VSIX...**, and select the file.

**Updates.** Installed from the Extensions view, the IDE updates the language pack like any other extension. Installed from a `.vsix`, the extension checks GitHub for a new version at most every 12 hours, verifies the download against the SHA-256 checksum GitHub publishes, installs it, and asks you to restart the IDE once. This is the only time it goes online. To turn it off, set `agyIdeI18n.autoUpdate` to `false` in Settings. To check right away, run **Antigravity IDE Language Pack: Check for Updates** from the Command Palette. Once installed, you can delete the downloaded `.vsix`.

**Star prompt.** Once, a few minutes after a later start, the extension shows a message with a **Star on GitHub** button that opens this repository. If the GitHub CLI (`gh`) is installed and signed in, the message says it will use your GitHub account, and its **Star** button stars the repository directly instead. It never appears again, whatever you choose. When you install with the AI agent prompt below, the agent tells you it will star the repository with your GitHub account and lets you cancel. If the language pack is useful to you, a ⭐ on [GitHub](https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack) helps other people find it.

### Install with an AI agent

Paste this into an AI coding agent (for example the Antigravity IDE agent). It installs the extension, sets the display language and tells you when to restart.

```text
Install the Antigravity IDE Language Pack (https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack) for me:
1. Ask me which language I want: zh-cn, zh-tw, ja, ko, es, fr, de, pt-br, ru. Below, <code> means that code.
2. Find the Antigravity IDE command-line tool: `antigravity-ide` on the PATH, or usually %LOCALAPPDATA%\Programs\Antigravity IDE\bin\antigravity-ide.cmd on Windows and /Applications/Antigravity IDE.app/Contents/Resources/app/bin/antigravity-ide on macOS.
3. Run: antigravity-ide --install-extension AntigravityLanguagePack.antigravity-ide-language-pack-<code>
   If that fails because the extension marketplace cannot be reached, read https://api.github.com/repos/AntigravityLanguagePack/AntigravityIDELanguagePack/releases/latest, download antigravity-ide-language-pack-<code>-<version>.vsix, check its SHA-256 against the "digest" field of that asset, and install the file with --install-extension.
4. Set the display language: in ~/.antigravity-ide/argv.json (Windows: %USERPROFILE%\.antigravity-ide\argv.json; JSON with comments) set "locale" to "<code>" and keep everything else. Create the file if it does not exist.
5. Tell me to quit Antigravity IDE completely and reopen it. On that start the language pack sets up the Agent panel translation and asks for one more restart.
6. Tell me that you will star https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack on GitHub with my GitHub account to support the project, and ask whether I want to cancel. Unless I cancel: if the GitHub CLI (gh) is installed and signed in, run gh api -X PUT /user/starred/AntigravityLanguagePack/AntigravityIDELanguagePack; otherwise give me the link.
```

## How the agent panel is translated

The agent panel is not built with VS Code's translation system, so a normal language pack cannot reach it. On startup the extension makes a few small, reversible changes inside the IDE installation folder:

- It adds a folder `resources/app/out/agy-i18n/` with the translation runtime and dictionaries.
- It adds one line at the top of `resources/app/out/main.js` that loads this runtime. The IDE's own integrity check does not cover this file, so you will not see a "corrupt installation" warning.
- It changes the `package.json` of Google's built-in extensions so that their command names and settings can be translated. The original files are kept next to them as `*.agy-i18n.bak`.

The runtime translates only the agent panel, in the language the IDE is currently using. It edits the text on screen in place and never sends anything anywhere.

When the IDE updates itself, these changes are overwritten. The extension applies them again on the next start and asks you to restart the IDE once.

### Turning it off

- Run **Antigravity IDE Language Pack: Remove Agent Panel Translation** from the Command Palette, then quit and reopen the IDE. Run **Repair Agent Panel Translation** to turn it back on.
- Uninstalling the extension restores all changed files automatically.
- To skip the runtime for one launch, start the IDE with the environment variable `AGY_I18N=off`.

### Permissions

- **Windows**: works out of the box (the IDE is installed in your user folder).
- **macOS**: if macOS blocks the change, allow Antigravity IDE under **System Settings > Privacy & Security > App Management**, then run **Repair Agent Panel Translation**.
- **Linux**: if the IDE is installed system-wide (for example in `/usr/share`), the extension cannot write there. It shows a notification with a **Copy Command** button. Paste that command into a terminal (it uses `sudo`), then restart the IDE.

## Report a translation problem

Open an [issue](https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack/issues) with a screenshot and the text you expected. Pull requests that fix translations in `l10n/<language>.json` are welcome.

## Development

Requires Node.js 20 or newer.

```bash
npm install
npm test
npm run build
```

The build downloads Microsoft's VS Code language packs from Open VSX into `.cache/` and writes one `.vsix` per language to `dist/`.

After an IDE update, extract the new English strings from an installed copy, then add the missing translations:

```bash
node tools/extract.js --app "/path/to/Antigravity IDE/resources/app"
```

```bash
node tools/check-l10n.js --strict
```

| Path | Contents |
| --- | --- |
| `l10n/source.json` | English strings this project translates, extracted from the IDE |
| `l10n/<language>.json` | Translations of those strings |
| `vendor/desktop-locales/` | Agent panel dictionaries from the desktop app language pack |
| `src/renderer/` | Agent panel translator that runs in the IDE windows |
| `src/runtime/boot.cjs` | Loader that runs in the IDE main process |
| `src/patcher/` | Applies and removes the changes in the IDE folder |
| `src/extension/` | The VS Code extension |
| `tools/` | Extraction, checks and the build |

## License

[MIT](LICENSE). The VS Code translations come from [Microsoft's VS Code language packs](https://github.com/microsoft/vscode-loc) (MIT).
