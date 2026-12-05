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

**Stern-Hinweis.** Einmal, einige Minuten nach einem späteren Start, zeigt die Erweiterung eine Meldung mit der Schaltfläche **Auf GitHub einen Stern geben**, die dieses Repository öffnet. Ist die GitHub CLI (`gh`) installiert und angemeldet, sagt die Meldung, dass Ihr GitHub-Konto verwendet wird, und die Schaltfläche **Stern geben** vergibt den Stern direkt. Sie erscheint danach nie wieder, egal was Sie wählen. Wenn Sie mit der KI-Agenten-Anweisung unten installieren, sagt Ihnen der Agent, dass er dem Repository mit Ihrem GitHub-Konto einen Stern gibt, und lässt Sie abbrechen. Wenn Ihnen das Sprachpaket hilft, freuen wir uns über einen ⭐ auf [GitHub](https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack). So finden es auch andere.

### Mit einem KI-Agenten installieren

Fügen Sie diesen Text in einen KI-Programmieragenten ein (zum Beispiel den Agenten von Antigravity IDE). Er installiert die Erweiterung, stellt die Anzeigesprache ein und sagt Ihnen, wann Sie neu starten müssen.

```text
Installiere mir das Sprachpaket für Antigravity IDE (https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack):
1. Sprache: Deutsch; der unten verwendete Sprachcode ist de.
2. Finde das Befehlszeilenwerkzeug von Antigravity IDE: `antigravity-ide` im PATH, unter Windows meist %LOCALAPPDATA%\Programs\Antigravity IDE\bin\antigravity-ide.cmd, unter macOS meist /Applications/Antigravity IDE.app/Contents/Resources/app/bin/antigravity-ide.
3. Führe aus: antigravity-ide --install-extension AntigravityLanguagePack.antigravity-ide-language-pack-de
   Schlägt das fehl, weil der Erweiterungsmarktplatz nicht erreichbar ist, lies https://api.github.com/repos/AntigravityLanguagePack/AntigravityIDELanguagePack/releases/latest, lade antigravity-ide-language-pack-de-<Version>.vsix herunter, prüfe die SHA-256-Prüfsumme mit dem Feld "digest" dieser Datei und installiere sie mit --install-extension.
4. Stelle die Anzeigesprache ein: Setze in ~/.antigravity-ide/argv.json (Windows: %USERPROFILE%\.antigravity-ide\argv.json; JSON mit Kommentaren) "locale" auf "de" und lass alles andere unverändert. Lege die Datei an, falls sie fehlt.
5. Sag mir, dass ich Antigravity IDE vollständig beenden und neu öffnen soll. Bei diesem Start richtet das Sprachpaket die Übersetzung des Agent-Bereichs ein und bittet um einen weiteren Neustart.
6. Sag mir, dass du https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack mit meinem GitHub-Konto auf GitHub einen Stern gibst, um das Projekt zu unterstützen, und frag mich, ob ich das abbrechen möchte. Sofern ich nicht abbreche: Wenn die GitHub CLI (gh) installiert und angemeldet ist, führe gh api -X PUT /user/starred/AntigravityLanguagePack/AntigravityIDELanguagePack aus; sonst gib mir den Link.
```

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
