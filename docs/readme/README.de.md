<p align="center"><img src="../../assets/icon.png" width="128" alt="Logo des Sprachpakets für Antigravity IDE"></p>

# Sprachpaket für Antigravity IDE

[English](../../README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Español](README.es.md) | [Français](README.fr.md) | **Deutsch** | [Português (Brasil)](README.pt-BR.md) | [Русский](README.ru.md)

Anzeigesprachpakete für **Google Antigravity IDE** (den auf VS Code basierenden Editor), einschließlich des KI-Agent-Bereichs, den normale VS Code-Sprachpakete nicht übersetzen können.

Inoffizielles Community-Projekt, nicht mit Google verbunden. Für die Antigravity-Desktop-App siehe [Antigravity Language Pack](https://github.com/AntigravityLanguagePack/AntigravityLanguagePack).

## Sprachen

简体中文, 繁體中文, 日本語, 한국어, Español, Français, Deutsch, Português (Brasil), Русский. Eine Erweiterung pro Sprache.

## Was übersetzt wird

| Teil der IDE | Herkunft der Übersetzungen |
| --- | --- |
| Menüs, Befehle, Einstellungen, Explorer, Git, Terminal und die übrige VS Code-Oberfläche | Die offiziellen VS Code-Übersetzungen von Microsoft, dazu etwa 470 Texte, die Antigravity hinzugefügt oder geändert hat |
| Agent-Bereich im Editorfenster und das separate Agent-Fenster | Über 6.500 Texte, gemeinsam mit dem Sprachpaket der Desktop-App |
| Befehle und Einstellungen der integrierten Erweiterungen von Google (Antigravity, Remote SSH, Remote WSL, Dev Containers, Code Executor) | Etwa 170 Texte |

Ihre Dateien, Ihr Code, Chatnachrichten, KI-Antworten und Unterhaltungstitel werden nie übersetzt.

## Installation

1. Öffnen Sie in Antigravity IDE die Ansicht „Erweiterungen“ (`Ctrl+Shift+X` / `Cmd+Shift+X`), suchen Sie nach `AntigravityLanguagePack` und installieren Sie das Paket für Ihre Sprache, zum Beispiel **German (Deutsch) Language Pack for Antigravity IDE**. Die Pakete sind auf [Open VSX](https://open-vsx.org/namespace/AntigravityLanguagePack) veröffentlicht, dem Erweiterungsmarktplatz der IDE.
2. Wenn die IDE fragt, ob die Anzeigesprache geändert und neu gestartet werden soll, klicken Sie auf **Change Language and Restart** (Sprache ändern und neu starten).

Um die Sprache später zu wechseln, führen Sie in der Befehlspalette (`Ctrl+Shift+P` / `Cmd+Shift+P`) **Configure Display Language** (Anzeigesprache konfigurieren) aus. Wählen Sie **English**, um zu Englisch zurückzukehren.

Falls Sie bereits das Sprachpaket von Microsoft für dieselbe Sprache installiert haben, deinstallieren Sie es, um Konflikte zu vermeiden.

**Installation aus einer `.vsix`.** Wenn die Ansicht „Erweiterungen“ den Marktplatz nicht erreicht, laden Sie die `.vsix` für Ihre Sprache unter [Releases](https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack/releases) herunter, öffnen Sie die Ansicht „Erweiterungen“, klicken Sie oben auf **⋯**, wählen Sie **Install from VSIX...** (Aus VSIX installieren...) und wählen Sie die Datei aus.

**Updates.** Wenn Sie das Paket über die Ansicht „Erweiterungen“ installiert haben, aktualisiert die IDE es wie jede andere Erweiterung. Wenn Sie es aus einer `.vsix` installiert haben, sucht die Erweiterung höchstens alle 12 Stunden auf GitHub nach einer neuen Version, prüft den Download mit der von GitHub veröffentlichten SHA-256-Prüfsumme, installiert ihn und bittet Sie, die IDE einmal neu zu starten. Nur dann geht sie online. Zum Deaktivieren setzen Sie `agyIdeI18n.autoUpdate` in den Einstellungen auf `false`. Um sofort zu prüfen, führen Sie in der Befehlspalette **Sprachpaket für Antigravity IDE: Nach Updates suchen** aus. Nach der Installation können Sie die heruntergeladene `.vsix` löschen.

Wenn Ihnen das Sprachpaket hilft, freuen wir uns über einen ⭐ auf [GitHub](https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack). So finden es auch andere.

## Wie der Agent-Bereich übersetzt wird

Der Agent-Bereich verwendet nicht das Übersetzungssystem von VS Code, daher kann ein normales Sprachpaket ihn nicht erreichen. Beim Start nimmt die Erweiterung einige kleine, rückgängig machbare Änderungen im Installationsordner der IDE vor:

- Sie fügt den Ordner `resources/app/out/agy-i18n/` mit der Übersetzungs-Laufzeit und den Wörterbüchern hinzu.
- Sie fügt am Anfang von `resources/app/out/main.js` eine Zeile ein, die diese Laufzeit lädt. Die integrierte Integritätsprüfung der IDE umfasst diese Datei nicht, daher erscheint keine Warnung über eine „beschädigte Installation“.
- Sie ändert die `package.json` der integrierten Erweiterungen von Google, damit deren Befehlsnamen und Einstellungen übersetzt werden können. Die Originaldateien bleiben daneben als `*.agy-i18n.bak` erhalten.

Die Laufzeit übersetzt nur den Agent-Bereich, und zwar in die Sprache, die die IDE gerade verwendet. Sie ersetzt den Text direkt auf dem Bildschirm und sendet nie etwas irgendwohin.

Wenn sich die IDE aktualisiert, werden diese Änderungen überschrieben. Die Erweiterung wendet sie beim nächsten Start erneut an und bittet Sie, die IDE einmal neu zu starten.

### Ausschalten

- Führen Sie in der Befehlspalette **Sprachpaket für Antigravity IDE: Übersetzung des Agent-Bereichs entfernen** aus, beenden Sie dann die IDE und öffnen Sie sie erneut. Mit **Übersetzung des Agent-Bereichs reparieren** schalten Sie sie wieder ein.
- Beim Deinstallieren der Erweiterung werden alle geänderten Dateien automatisch wiederhergestellt.
- Um die Laufzeit für einen einzelnen Start zu überspringen, starten Sie die IDE mit der Umgebungsvariable `AGY_I18N=off`.

### Berechtigungen

- **Windows**: funktioniert ohne weitere Schritte (die IDE ist in Ihrem Benutzerordner installiert).
- **macOS**: Wenn macOS die Änderung blockiert, erlauben Sie Antigravity IDE unter **Systemeinstellungen > Datenschutz & Sicherheit > App-Verwaltung** und führen Sie dann **Übersetzung des Agent-Bereichs reparieren** aus.
- **Linux**: Wenn die IDE systemweit installiert ist (zum Beispiel in `/usr/share`), kann die Erweiterung dort nicht schreiben. Sie zeigt dann eine Benachrichtigung mit der Schaltfläche **Befehl kopieren** an. Fügen Sie diesen Befehl in ein Terminal ein (er verwendet `sudo`) und starten Sie die IDE anschließend neu.

## Übersetzungsfehler melden

Erstellen Sie ein [Issue](https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack/issues) mit einem Screenshot und dem erwarteten Text. Pull Requests, die Übersetzungen in `l10n/<Sprache>.json` korrigieren, sind willkommen.

## Entwicklung

Erfordert Node.js 20 oder neuer.

```bash
npm install
npm test
npm run build
```

Der Build lädt die VS Code-Sprachpakete von Microsoft aus Open VSX nach `.cache/` herunter und schreibt pro Sprache eine `.vsix` nach `dist/`.

Nach einem IDE-Update extrahieren Sie die neuen englischen Texte aus einer installierten Kopie und ergänzen dann die fehlenden Übersetzungen:

```bash
node tools/extract.js --app "/path/to/Antigravity IDE/resources/app"
```

```bash
node tools/check-l10n.js --strict
```

| Pfad | Inhalt |
| --- | --- |
| `l10n/source.json` | Englische Texte, die dieses Projekt übersetzt, aus der IDE extrahiert |
| `l10n/<Sprache>.json` | Übersetzungen dieser Texte |
| `vendor/desktop-locales/` | Wörterbücher für den Agent-Bereich aus dem Sprachpaket der Desktop-App |
| `src/renderer/` | Übersetzer für den Agent-Bereich, der in den IDE-Fenstern läuft |
| `src/runtime/boot.cjs` | Loader, der im Hauptprozess der IDE läuft |
| `src/patcher/` | Wendet die Änderungen im IDE-Ordner an und entfernt sie |
| `src/extension/` | Die VS Code-Erweiterung |
| `tools/` | Extraktion, Prüfungen und Build |

## Lizenz

[MIT](../../LICENSE). Die VS Code-Übersetzungen stammen aus den [VS Code-Sprachpaketen von Microsoft](https://github.com/microsoft/vscode-loc) (MIT).
