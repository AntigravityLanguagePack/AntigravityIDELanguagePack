<p align="center"><img src="../../assets/icon.png" width="128" alt="Antigravity IDE 言語パックのロゴ"></p>

# Antigravity IDE 言語パック

[English](../../README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | **日本語** | [한국어](README.ko.md) | [Español](README.es.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Português (Brasil)](README.pt-BR.md) | [Русский](README.ru.md)

**Google Antigravity IDE**（VS Code ベースのエディター）用の表示言語パックです。通常の VS Code 言語パックでは翻訳できない AI エージェント パネルも翻訳します。

非公式のコミュニティ プロジェクトで、Google とは関係ありません。Antigravity デスクトップ アプリ用は [Antigravity Language Pack](https://github.com/AntigravityLanguagePack/AntigravityLanguagePack) をご覧ください。

## 対応言語

简体中文、繁體中文、日本語、한국어、Español、Français、Deutsch、Português (Brasil)、Русский。言語ごとに 1 つの拡張機能です。

## 翻訳される範囲

| IDE の部分 | 翻訳の出典 |
| --- | --- |
| メニュー、コマンド、設定、エクスプローラー、Git、ターミナルなどの VS Code UI | Microsoft 公式の VS Code 翻訳と、Antigravity が追加・変更した約 470 件の文字列 |
| エディター ウィンドウ内のエージェント パネルと、独立した Agent ウィンドウ | 6,500 件以上。デスクトップ アプリ用言語パックと共通 |
| Google の組み込み拡張機能（Antigravity、Remote SSH、Remote WSL、Dev Containers、Code Executor）のコマンドと設定 | 約 170 件 |

ファイル、コード、チャットのメッセージ、AI の返信、会話のタイトルは翻訳されません。

## インストール

1. Antigravity IDE で拡張機能ビュー（`Ctrl+Shift+X` / `Cmd+Shift+X`）を開き、`AntigravityLanguagePack` を検索して、使用する言語のパック（例: **Japanese (日本語) Language Pack for Antigravity IDE**）をインストールします。言語パックは IDE の拡張機能マーケットプレイス [Open VSX](https://open-vsx.org/namespace/AntigravityLanguagePack) で公開されています。
2. 表示言語を変更して再起動するか確認されたら、**Change Language and Restart**（言語を変更して再起動）をクリックします。

後で言語を切り替えるには、コマンド パレット（`Ctrl+Shift+P` / `Cmd+Shift+P`）から **Configure Display Language**（表示言語を構成する）を実行します。**English** を選ぶと英語に戻ります。

同じ言語の Microsoft 公式言語パックをインストール済みの場合は、競合を避けるためにアンインストールしてください。

**`.vsix` からのインストール。** 拡張機能ビューからマーケットプレイスに接続できない場合は、[Releases](https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack/releases) から使用する言語の `.vsix` をダウンロードし、拡張機能ビュー上部の **⋯** をクリックして **Install from VSIX...**（VSIX からのインストール...）を選び、ダウンロードしたファイルを選択します。

**更新。** 拡張機能ビューからインストールした場合は、ほかの拡張機能と同じく IDE が自動で更新します。`.vsix` からインストールした場合は、拡張機能が最大 12 時間に 1 回 GitHub で新しいバージョンを確認し、ダウンロードしたファイルを GitHub が公開している SHA-256 で検証してからインストールし、IDE の再起動を 1 回求めます。ネットワークに接続するのはこのときだけです。無効にするには、設定で `agyIdeI18n.autoUpdate` を `false` にします。すぐに確認するには、コマンド パレットから **Antigravity IDE 言語パック: 更新の確認** を実行します。インストール後は、ダウンロードした `.vsix` を削除してかまいません。

**スターの案内。** 後日の起動から数分後に一度だけ、拡張機能が **GitHub でスターを付ける** ボタン付きのメッセージを表示します。ボタンを押すとこのリポジトリが開きます。GitHub CLI（`gh`）がインストール済みでログインしている場合は、あなたの GitHub アカウントを使うことがメッセージに明記され、**スターを付ける** ボタンを押すとその場でスターが付きます。何を選んでも二度と表示されません。下の AI エージェント用プロンプトでインストールした場合は、エージェントがあなたの GitHub アカウントでスターを付けることを伝え、キャンセルするか確認します。この言語パックが役に立ったら、[GitHub](https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack) で ⭐ を付けていただけると、ほかの人にも見つけてもらいやすくなります。

### AI エージェントにインストールしてもらう

次の文章を AI コーディング エージェント（Antigravity IDE のエージェントなど）に貼り付けます。エージェントが拡張機能をインストールして表示言語を設定し、再起動のタイミングを知らせます。

```text
Antigravity IDE 言語パック（https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack）をインストールしてください:
1. 言語: 日本語。以下で使う言語コードは ja です。
2. Antigravity IDE のコマンドライン ツールを見つけてください: PATH 上の `antigravity-ide`。通常、Windows では %LOCALAPPDATA%\Programs\Antigravity IDE\bin\antigravity-ide.cmd、macOS では /Applications/Antigravity IDE.app/Contents/Resources/app/bin/antigravity-ide です。
3. 実行: antigravity-ide --install-extension AntigravityLanguagePack.antigravity-ide-language-pack-ja
   拡張機能マーケットプレイスに接続できず失敗した場合は、https://api.github.com/repos/AntigravityLanguagePack/AntigravityIDELanguagePack/releases/latest を読み、antigravity-ide-language-pack-ja-<バージョン>.vsix をダウンロードし、そのファイルの "digest" フィールドで SHA-256 を確認してから --install-extension でインストールしてください。
4. 表示言語を設定してください: ~/.antigravity-ide/argv.json（Windows: %USERPROFILE%\.antigravity-ide\argv.json。コメント付き JSON）で "locale" を "ja" にし、ほかの内容はそのままにしてください。ファイルがなければ作成してください。
5. Antigravity IDE を完全に終了して起動し直すよう私に伝えてください。その起動時に言語パックがエージェント パネルの翻訳を設定し、もう一度再起動するよう求めます。
6. プロジェクトを応援するために、私の GitHub アカウントで https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack にスターを付けることを伝え、キャンセルするか確認してください。キャンセルしなければ、GitHub CLI（gh）がインストール済みでサインインしている場合は gh api -X PUT /user/starred/AntigravityLanguagePack/AntigravityIDELanguagePack を実行し、そうでなければリンクを教えてください。
```

## エージェント パネルの翻訳のしくみ

エージェント パネルは VS Code の翻訳のしくみを使っていないため、通常の言語パックでは翻訳できません。拡張機能は起動時に、IDE のインストール フォルダーに対して小さな元に戻せる変更をいくつか加えます。

- 翻訳ランタイムと辞書を含むフォルダー `resources/app/out/agy-i18n/` を追加します。
- `resources/app/out/main.js` の先頭に、このランタイムを読み込む 1 行を追加します。IDE 自体の整合性チェックはこのファイルを対象にしていないため、「インストールが壊れている」という警告は表示されません。
- Google の組み込み拡張機能の `package.json` を変更し、コマンド名と設定を翻訳できるようにします。元のファイルは `*.agy-i18n.bak` という名前で同じ場所に保存されます。

ランタイムが翻訳するのはエージェント パネルだけで、言語は IDE の現在の表示言語に従います。画面上の文字をその場で書き換えるだけで、どこにもデータを送信しません。

IDE が自動更新されると、これらの変更は上書きされます。拡張機能は次回起動時に変更を再適用し、IDE を一度再起動するよう案内します。

### 無効にする

- コマンド パレットから **Antigravity IDE 言語パック: エージェント パネルの翻訳を削除** を実行し、IDE を完全に終了してから再び開きます。再び有効にするには **エージェント パネルの翻訳を修復** を実行します。
- 拡張機能をアンインストールすると、変更されたファイルはすべて自動的に元に戻ります。
- 1 回の起動だけランタイムを読み込まないようにするには、環境変数 `AGY_I18N=off` を設定して IDE を起動します。

### 権限

- **Windows**: そのまま使えます（IDE はユーザー フォルダーにインストールされます）。
- **macOS**: macOS が変更をブロックした場合は、**システム設定 > プライバシーとセキュリティ > App 管理** で Antigravity IDE を許可してから、**エージェント パネルの翻訳を修復** を実行します。
- **Linux**: IDE がシステム全体にインストールされている場合（例: `/usr/share`）、拡張機能はそこに書き込めません。その場合は **コマンドをコピー** ボタン付きの通知が表示されます。そのコマンドをターミナルに貼り付けて実行し（`sudo` を使います）、IDE を再起動してください。

## 翻訳の問題を報告する

スクリーンショットと期待する文字列を添えて [issue](https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack/issues) を作成してください。`l10n/<言語>.json` の翻訳を修正する Pull Request も歓迎します。

## 開発

Node.js 20 以降が必要です。

```bash
npm install
npm test
npm run build
```

ビルド時に Microsoft の VS Code 言語パックを Open VSX から `.cache/` にダウンロードし、言語ごとに 1 つの `.vsix` を `dist/` に出力します。

IDE の更新後は、インストール済みの IDE から新しい英語の文字列を抽出し、不足している翻訳を追加します。

```bash
node tools/extract.js --app "/path/to/Antigravity IDE/resources/app"
```

```bash
node tools/check-l10n.js --strict
```

| パス | 内容 |
| --- | --- |
| `l10n/source.json` | IDE から抽出した、このプロジェクトで翻訳する英語の文字列 |
| `l10n/<言語>.json` | それらの文字列の翻訳 |
| `vendor/desktop-locales/` | デスクトップ アプリ用言語パックのエージェント パネル用辞書 |
| `src/renderer/` | IDE のウィンドウ内で動作するエージェント パネルの翻訳機能 |
| `src/runtime/boot.cjs` | IDE のメイン プロセスで動作するローダー |
| `src/patcher/` | IDE フォルダーへの変更の適用と削除 |
| `src/extension/` | VS Code 拡張機能本体 |
| `tools/` | 抽出、チェック、ビルド用のツール |

## ライセンス

[MIT](../../LICENSE)。VS Code の翻訳は [Microsoft の VS Code 言語パック](https://github.com/microsoft/vscode-loc)（MIT）によるものです。
