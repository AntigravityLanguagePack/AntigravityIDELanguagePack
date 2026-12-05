<p align="center"><img src="../../assets/icon.png" width="128" alt="Antigravity IDE 언어 팩 로고"></p>

# Antigravity IDE 언어 팩

[English](../../README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | **한국어** | [Español](README.es.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Português (Brasil)](README.pt-BR.md) | [Русский](README.ru.md)

**Google Antigravity IDE**(VS Code 기반 편집기)용 표시 언어 팩입니다. 일반 VS Code 언어 팩으로는 번역할 수 없는 AI 에이전트 패널까지 번역합니다.

비공식 커뮤니티 프로젝트이며 Google과 관련이 없습니다. Antigravity 데스크톱 앱용은 [Antigravity Language Pack](https://github.com/AntigravityLanguagePack/AntigravityLanguagePack)을 참고하세요.

## 지원 언어

简体中文, 繁體中文, 日本語, 한국어, Español, Français, Deutsch, Português (Brasil), Русский. 언어마다 확장 하나씩 제공됩니다.

## 번역 범위

| IDE 영역 | 번역 출처 |
| --- | --- |
| 메뉴, 명령, 설정, 탐색기, Git, 터미널 등 VS Code UI | Microsoft 공식 VS Code 번역과, Antigravity가 추가하거나 변경한 문자열 약 470개 |
| 편집기 창의 에이전트 패널과 별도의 Agent 창 | 6,500개 이상, 데스크톱 앱 언어 팩과 공유 |
| Google 기본 제공 확장(Antigravity, Remote SSH, Remote WSL, Dev Containers, Code Executor)의 명령과 설정 | 약 170개 |

사용자의 파일, 코드, 채팅 메시지, AI 응답, 대화 제목은 번역되지 않습니다.

## 설치

1. Antigravity IDE에서 확장 보기(`Ctrl+Shift+X` / `Cmd+Shift+X`)를 열고 `AntigravityLanguagePack`을 검색한 뒤, 원하는 언어의 팩(예: **Korean (한국어) Language Pack for Antigravity IDE**)을 설치합니다. 언어 팩은 IDE의 확장 마켓플레이스인 [Open VSX](https://open-vsx.org/namespace/AntigravityLanguagePack)에 게시되어 있습니다.
2. IDE가 표시 언어를 변경하고 다시 시작할지 물으면 **Change Language and Restart**(언어 변경 및 다시 시작)를 클릭합니다.

나중에 언어를 바꾸려면 명령 팔레트(`Ctrl+Shift+P` / `Cmd+Shift+P`)에서 **Configure Display Language**(표시 언어 구성)를 실행합니다. **English**를 선택하면 영어로 돌아갑니다.

같은 언어의 Microsoft 공식 언어 팩을 이미 설치했다면 충돌을 피하기 위해 제거하세요.

**`.vsix`로 설치하기.** 확장 보기에서 마켓플레이스에 연결할 수 없다면 [Releases](https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack/releases)에서 원하는 언어의 `.vsix`를 다운로드하고, 확장 보기 위쪽의 **⋯**를 클릭한 뒤 **Install from VSIX...**(VSIX에서 설치...)를 선택해 다운로드한 파일을 고릅니다.

**업데이트.** 확장 보기에서 설치했다면 다른 확장과 마찬가지로 IDE가 자동으로 업데이트합니다. `.vsix`로 설치했다면 확장이 최대 12시간에 한 번 GitHub에서 새 버전을 확인하고, 내려받은 파일을 GitHub가 공개하는 SHA-256으로 검증한 뒤 설치하며, IDE를 한 번 다시 시작하라고 안내합니다. 네트워크에 접속하는 것은 이때뿐입니다. 끄려면 설정에서 `agyIdeI18n.autoUpdate`를 `false`로 바꾸세요. 바로 확인하려면 명령 팔레트에서 **Antigravity IDE 언어 팩: 업데이트 확인**을(를) 실행하세요. 설치가 끝나면 내려받은 `.vsix`는 삭제해도 됩니다.

**스타 안내.** 이후 어느 시작에서 몇 분 뒤 한 번, 확장이 **GitHub에서 스타 누르기** 버튼이 있는 메시지를 보여 줍니다. 버튼을 누르면 이 저장소가 열립니다. GitHub CLI(`gh`)가 설치되어 있고 로그인되어 있으면, 메시지에 내 GitHub 계정을 사용한다고 표시되고 **스타 누르기** 버튼을 누르면 바로 스타가 눌립니다. 무엇을 고르든 다시 나타나지 않습니다. 아래 AI 에이전트용 프롬프트로 설치하면, 에이전트가 내 GitHub 계정으로 스타를 누르겠다고 알리고 취소할지 묻습니다. 이 언어 팩이 도움이 되었다면 [GitHub](https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack)에서 ⭐를 눌러 주세요. 다른 사람들이 찾는 데 도움이 됩니다.

### AI 에이전트로 설치하기

아래 내용을 AI 코딩 에이전트(예: Antigravity IDE 에이전트)에 붙여 넣으세요. 에이전트가 확장을 설치하고 표시 언어를 설정한 뒤 언제 다시 시작할지 알려 줍니다.

```text
Antigravity IDE 언어 팩(https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack)을 설치해 줘:
1. 언어: 한국어. 아래에서 쓰는 언어 코드는 ko야.
2. Antigravity IDE 명령줄 도구를 찾아: PATH에 있는 `antigravity-ide`. 보통 Windows에서는 %LOCALAPPDATA%\Programs\Antigravity IDE\bin\antigravity-ide.cmd, macOS에서는 /Applications/Antigravity IDE.app/Contents/Resources/app/bin/antigravity-ide에 있어.
3. 실행: antigravity-ide --install-extension AntigravityLanguagePack.antigravity-ide-language-pack-ko
   확장 마켓플레이스에 연결할 수 없어서 실패하면 https://api.github.com/repos/AntigravityLanguagePack/AntigravityIDELanguagePack/releases/latest를 읽고 antigravity-ide-language-pack-ko-<버전>.vsix를 내려받은 뒤, 그 파일의 "digest" 필드로 SHA-256을 확인하고 --install-extension으로 설치해.
4. 표시 언어 설정: ~/.antigravity-ide/argv.json(Windows: %USERPROFILE%\.antigravity-ide\argv.json, 주석이 있는 JSON)에서 "locale"을 "ko"로 바꾸고 나머지는 그대로 둬. 파일이 없으면 새로 만들어.
5. Antigravity IDE를 완전히 종료했다가 다시 열라고 나에게 알려 줘. 그때 언어 팩이 에이전트 패널 번역을 설정하고 한 번 더 다시 시작하라고 안내해.
6. 프로젝트를 응원하기 위해 내 GitHub 계정으로 https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack에 스타를 누르겠다고 알리고, 취소할지 물어봐. 내가 취소하지 않으면: GitHub CLI(gh)가 설치되어 있고 로그인되어 있으면 gh api -X PUT /user/starred/AntigravityLanguagePack/AntigravityIDELanguagePack를 실행하고, 그렇지 않으면 링크를 알려 줘.
```

## 에이전트 패널 번역 방식

에이전트 패널은 VS Code의 번역 시스템을 사용하지 않기 때문에 일반 언어 팩으로는 번역할 수 없습니다. 확장은 시작할 때 IDE 설치 폴더에 작고 되돌릴 수 있는 변경을 몇 가지 적용합니다.

- 번역 런타임과 사전이 들어 있는 `resources/app/out/agy-i18n/` 폴더를 추가합니다.
- `resources/app/out/main.js` 맨 위에 이 런타임을 불러오는 한 줄을 추가합니다. IDE 자체 무결성 검사는 이 파일을 확인하지 않으므로 "설치가 손상됨" 경고가 표시되지 않습니다.
- Google 기본 제공 확장의 `package.json`을 수정해 명령 이름과 설정을 번역할 수 있게 합니다. 원본 파일은 같은 위치에 `*.agy-i18n.bak`로 보관됩니다.

런타임은 에이전트 패널만, IDE의 현재 표시 언어로 번역합니다. 화면의 텍스트를 그 자리에서 바꿀 뿐이며 어디로도 데이터를 보내지 않습니다.

IDE가 자동으로 업데이트되면 이 변경 사항은 덮어써집니다. 확장은 다음 시작 때 변경을 다시 적용하고 IDE를 한 번 다시 시작하라고 안내합니다.

### 끄기

- 명령 팔레트에서 **Antigravity IDE 언어 팩: 에이전트 패널 번역 제거**를 실행한 다음 IDE를 완전히 종료했다가 다시 엽니다. 다시 켜려면 **에이전트 패널 번역 복구**를 실행합니다.
- 확장을 제거하면 변경된 모든 파일이 자동으로 복원됩니다.
- 한 번만 런타임 없이 실행하려면 환경 변수 `AGY_I18N=off`를 설정하고 IDE를 시작합니다.

### 권한

- **Windows**: 별도 설정 없이 작동합니다(IDE가 사용자 폴더에 설치됨).
- **macOS**: macOS가 변경을 차단하면 **시스템 설정 > 개인정보 보호 및 보안 > 앱 관리**에서 Antigravity IDE를 허용한 다음 **에이전트 패널 번역 복구**를 실행합니다.
- **Linux**: IDE가 시스템 전체에 설치된 경우(예: `/usr/share`) 확장이 해당 위치에 쓸 수 없습니다. 이때 **명령 복사** 버튼이 있는 알림이 표시됩니다. 그 명령을 터미널에 붙여 넣어 실행한 다음(`sudo` 사용) IDE를 다시 시작하세요.

## 번역 문제 신고

스크린샷과 기대한 문구를 첨부해 [issue](https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack/issues)를 등록해 주세요. `l10n/<언어>.json`의 번역을 수정하는 Pull Request도 환영합니다.

## 개발

Node.js 20 이상이 필요합니다.

```bash
npm install
npm test
npm run build
```

빌드 시 Open VSX에서 Microsoft의 VS Code 언어 팩을 `.cache/`로 다운로드하고, 언어별로 `.vsix` 하나씩을 `dist/`에 생성합니다.

IDE가 업데이트되면 설치된 IDE에서 새 영어 문자열을 추출한 뒤 빠진 번역을 추가합니다.

```bash
node tools/extract.js --app "/path/to/Antigravity IDE/resources/app"
```

```bash
node tools/check-l10n.js --strict
```

| 경로 | 내용 |
| --- | --- |
| `l10n/source.json` | IDE에서 추출한, 이 프로젝트가 번역하는 영어 문자열 |
| `l10n/<언어>.json` | 해당 문자열의 번역 |
| `vendor/desktop-locales/` | 데스크톱 앱 언어 팩의 에이전트 패널 사전 |
| `src/renderer/` | IDE 창에서 실행되는 에이전트 패널 번역기 |
| `src/runtime/boot.cjs` | IDE 메인 프로세스에서 실행되는 로더 |
| `src/patcher/` | IDE 폴더 변경 사항의 적용 및 제거 |
| `src/extension/` | VS Code 확장 본체 |
| `tools/` | 추출, 검사, 빌드 도구 |

## 라이선스

[MIT](../../LICENSE). VS Code 번역은 [Microsoft의 VS Code 언어 팩](https://github.com/microsoft/vscode-loc)(MIT)에서 가져왔습니다.
