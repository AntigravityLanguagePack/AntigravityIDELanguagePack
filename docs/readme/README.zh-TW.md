<p align="center"><img src="../../assets/icon.png" width="128" alt="Antigravity IDE 語言套件圖示"></p>

# Antigravity IDE 語言套件

[English](../../README.md) | [简体中文](README.zh-CN.md) | **繁體中文** | [日本語](README.ja.md) | [한국어](README.ko.md) | [Español](README.es.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Português (Brasil)](README.pt-BR.md) | [Русский](README.ru.md)

**Google Antigravity IDE**（以 VS Code 為基礎的編輯器）的介面語言套件，連一般 VS Code 語言套件翻譯不到的 AI 智慧代理面板也一併翻譯。

非官方社群專案，與 Google 無關。Antigravity 桌面版請使用 [Antigravity Language Pack](https://github.com/AntigravityLanguagePack/AntigravityLanguagePack)。

## 支援的語言

简体中文、繁體中文、日本語、한국어、Español、Français、Deutsch、Português (Brasil)、Русский。每種語言一個擴充功能。

## 翻譯範圍

| IDE 的部分 | 譯文來源 |
| --- | --- |
| 選單、命令、設定、檔案總管、Git、終端機等 VS Code 介面 | Microsoft 官方 VS Code 譯文，另補充約 470 條 Antigravity 新增或修改的文字 |
| 編輯器視窗中的智慧代理面板，以及獨立的 Agent 視窗 | 6,500 多條，與桌面版語言套件共用 |
| Google 內建擴充功能（Antigravity、Remote SSH、Remote WSL、Dev Containers、Code Executor）的命令和設定 | 約 170 條 |

你的檔案、程式碼、聊天訊息、AI 回覆和對話標題不會被翻譯。

## 安裝

1. 在 Antigravity IDE 中開啟擴充功能檢視（`Ctrl+Shift+X` / `Cmd+Shift+X`），搜尋 `AntigravityLanguagePack`，安裝對應語言的語言套件，例如 **Chinese Traditional (中文(繁體)) Language Pack for Antigravity IDE**。語言套件發布在 IDE 的擴充功能市集 [Open VSX](https://open-vsx.org/namespace/AntigravityLanguagePack) 上。
2. IDE 詢問是否變更顯示語言並重新啟動時，點選 **Change Language and Restart**（變更語言並重新啟動）。

之後要切換語言，在命令選擇區（`Ctrl+Shift+P` / `Cmd+Shift+P`）中執行 **Configure Display Language**（設定顯示語言）。選擇 **English** 即可改回英文。

如果之前安裝過 Microsoft 官方的同語言語言套件，請先解除安裝，以免衝突。

**從 `.vsix` 安裝。** 如果擴充功能檢視連不上市集，可以從 [Releases](https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack/releases) 下載對應語言的 `.vsix`，在擴充功能檢視中點選頂端的 **⋯**，選擇 **Install from VSIX...**（從 VSIX 安裝...），選取下載的檔案。

**更新。** 從擴充功能檢視安裝的，IDE 會像其他擴充功能一樣自動更新。從 `.vsix` 安裝的，延伸模組每 12 小時最多檢查一次 GitHub 上的新版本，下載後以 GitHub 公布的 SHA-256 驗證，然後自動安裝，並提示你重新啟動一次 IDE。這是它唯一會連網的時候。要關閉自動更新，請在設定中將 `agyIdeI18n.autoUpdate` 設為 `false`；想立即檢查，請在命令選擇區執行 **Antigravity IDE 語言套件: 檢查更新**。安裝完成後，下載的 `.vsix` 可以刪除。

**按 Star 提示。** 之後某次啟動幾分鐘後，擴充功能會顯示一次提示，附有 **到 GitHub 按 Star** 按鈕，點選會開啟本儲存庫。如果電腦上已安裝 GitHub CLI（`gh`）並已登入，提示裡會寫明將使用你的 GitHub 帳號，按鈕變成 **按 Star**，點一下就直接按上，不用再開啟網頁。不論你選什麼，都不會再出現。用下面的代理程式提示詞安裝時，代理程式會告訴你它將用你的 GitHub 帳號為本儲存庫按 Star，並讓你選擇是否取消。如果這個語言套件對你有幫助，歡迎在 [GitHub](https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack) 點一顆 ⭐，讓更多人找到它。

### 讓 AI 代理程式幫你安裝

把下面這段話貼給 AI 程式設計代理程式（例如 Antigravity IDE 內建的代理程式）。它會安裝擴充功能、設定顯示語言，並告訴你何時重新啟動。

```text
請幫我安裝 Antigravity IDE 語言套件（https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack）：
1. 語言：繁體中文，下面用到的語言代碼是 zh-tw。
2. 找到 Antigravity IDE 的命令列工具：PATH 中的 `antigravity-ide`；Windows 上通常是 %LOCALAPPDATA%\Programs\Antigravity IDE\bin\antigravity-ide.cmd，macOS 上通常是 /Applications/Antigravity IDE.app/Contents/Resources/app/bin/antigravity-ide。
3. 執行：antigravity-ide --install-extension AntigravityLanguagePack.antigravity-ide-language-pack-zh-tw
   如果因為連不上擴充功能市集而失敗，就讀取 https://api.github.com/repos/AntigravityLanguagePack/AntigravityIDELanguagePack/releases/latest，下載 antigravity-ide-language-pack-zh-tw-<版本>.vsix，用該檔案的 "digest" 欄位核對 SHA-256，再用 --install-extension 安裝這個檔案。
4. 設定顯示語言：在 ~/.antigravity-ide/argv.json（Windows：%USERPROFILE%\.antigravity-ide\argv.json；可含註解的 JSON）中把 "locale" 設為 "zh-tw"，其他內容保持不變。檔案不存在就新建。
5. 告訴我完全結束 Antigravity IDE 再重新開啟。這次啟動時，語言套件會安裝智慧代理面板翻譯，並提示再重新啟動一次。
6. 告訴我你將用我的 GitHub 帳號為 https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack 按 Star 來支持這個專案，並問我要不要取消。除非我取消：如果已安裝 GitHub CLI（gh）並已登入，就執行 gh api -X PUT /user/starred/AntigravityLanguagePack/AntigravityIDELanguagePack；否則把連結給我。
```

## 智慧代理面板是怎麼翻譯的

智慧代理面板沒有使用 VS Code 的翻譯機制，一般語言套件無法翻譯它。擴充功能在啟動時會對 IDE 安裝資料夾做幾處很小、可還原的修改：

- 新增資料夾 `resources/app/out/agy-i18n/`，裡面是翻譯執行階段和字典。
- 在 `resources/app/out/main.js` 開頭加一行，用來載入這個執行階段。IDE 內建的完整性檢查不包含這個檔案，所以不會出現「安裝已損毀」的提示。
- 修改 Google 內建擴充功能的 `package.json`，讓它們的命令名稱和設定說明可以被翻譯。原始檔案以 `*.agy-i18n.bak` 的名稱保留在旁邊。

執行階段只翻譯智慧代理面板，語言跟隨 IDE 目前的顯示語言。它只在本機直接替換螢幕上的文字，不會向任何地方傳送資料。

IDE 自動更新後，這些修改會被覆蓋。擴充功能會在下次啟動時重新套用，並提示你重新啟動一次 IDE。

### 關閉

- 在命令選擇區中執行 **Antigravity IDE 語言套件: 移除智慧代理面板翻譯**，然後完全結束並重新開啟 IDE。執行 **修復智慧代理面板翻譯** 可重新啟用。
- 解除安裝擴充功能時，會自動還原所有被修改的檔案。
- 只想在某一次啟動時不載入執行階段，可以用環境變數 `AGY_I18N=off` 啟動 IDE。

### 權限

- **Windows**：直接可用（IDE 安裝在使用者資料夾下）。
- **macOS**：如果系統阻擋修改，請在 **系統設定 > 隱私權與安全性 > App 管理** 中允許 Antigravity IDE，然後執行 **修復智慧代理面板翻譯**。
- **Linux**：如果 IDE 安裝在系統資料夾（例如 `/usr/share`），擴充功能沒有寫入權限，會跳出帶有 **複製命令** 按鈕的通知。把命令貼到終端機執行（會用到 `sudo`），然後重新啟動 IDE。

## 回報翻譯問題

請提交 [issue](https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack/issues)，附上螢幕截圖和你期望的文字。也歡迎直接提交修改 `l10n/<語言>.json` 的 Pull Request。

## 開發

需要 Node.js 20 或更新版本。

```bash
npm install
npm test
npm run build
```

建置時會從 Open VSX 下載 Microsoft 的 VS Code 語言套件到 `.cache/`，並在 `dist/` 中為每種語言產生一個 `.vsix`。

IDE 更新後，從已安裝的 IDE 中擷取新的英文文字，再補齊缺少的翻譯：

```bash
node tools/extract.js --app "/path/to/Antigravity IDE/resources/app"
```

```bash
node tools/check-l10n.js --strict
```

| 路徑 | 內容 |
| --- | --- |
| `l10n/source.json` | 從 IDE 擷取、本專案需要翻譯的英文文字 |
| `l10n/<語言>.json` | 這些文字的譯文 |
| `vendor/desktop-locales/` | 來自桌面版語言套件的智慧代理面板字典 |
| `src/renderer/` | 在 IDE 視窗中執行的智慧代理面板翻譯器 |
| `src/runtime/boot.cjs` | 在 IDE 主處理程序中執行的載入器 |
| `src/patcher/` | 套用和撤銷對 IDE 資料夾的修改 |
| `src/extension/` | VS Code 擴充功能本體 |
| `tools/` | 擷取、檢查和建置工具 |

## 授權

[MIT](../../LICENSE)。VS Code 譯文來自 [Microsoft VS Code 語言套件](https://github.com/microsoft/vscode-loc)（MIT）。
