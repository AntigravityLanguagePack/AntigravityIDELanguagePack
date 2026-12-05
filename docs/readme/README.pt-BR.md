<p align="center"><img src="../../assets/icon.png" width="128" alt="Logotipo do Pacote de idiomas para Antigravity IDE"></p>

# Pacote de idiomas para Antigravity IDE

[English](../../README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Español](README.es.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | **Português (Brasil)** | [Русский](README.ru.md)

Pacotes de idioma de exibição para o **Google Antigravity IDE** (o editor baseado no VS Code), incluindo o painel do agente de IA, que os pacotes de idioma comuns do VS Code não conseguem traduzir.

Projeto comunitário não oficial. Sem vínculo com o Google. Para o aplicativo de desktop do Antigravity, veja [Antigravity Language Pack](https://github.com/AntigravityLanguagePack/AntigravityLanguagePack).

## Idiomas

简体中文, 繁體中文, 日本語, 한국어, Español, Français, Deutsch, Português (Brasil), Русский. Uma extensão por idioma.

## O que é traduzido

| Parte do IDE | Origem das traduções |
| --- | --- |
| Menus, comandos, configurações, explorador, Git, terminal e o restante da interface do VS Code | As traduções oficiais do VS Code feitas pela Microsoft, mais cerca de 470 textos que o Antigravity adicionou ou alterou |
| Painel do agente na janela do editor e a janela Agent separada | Mais de 6.500 textos, compartilhados com o pacote de idiomas do aplicativo de desktop |
| Comandos e configurações das extensões integradas do Google (Antigravity, Remote SSH, Remote WSL, Dev Containers, Code Executor) | Cerca de 170 textos |

Seus arquivos, seu código, as mensagens do chat, as respostas da IA e os títulos das conversas nunca são traduzidos.

## Instalação

1. No Antigravity IDE, abra a visualização Extensões (`Ctrl+Shift+X` / `Cmd+Shift+X`), pesquise `AntigravityLanguagePack` e instale o pacote do seu idioma, por exemplo **Portuguese (Brazil) (Português (Brasil)) Language Pack for Antigravity IDE**. Os pacotes são publicados no [Open VSX](https://open-vsx.org/namespace/AntigravityLanguagePack), o marketplace de extensões do IDE.
2. Quando o IDE perguntar se deseja alterar o idioma de exibição e reiniciar, clique em **Change Language and Restart** (Alterar o idioma e reiniciar).

Para trocar de idioma depois, execute **Configure Display Language** (Configurar Idioma de Exibição) na paleta de comandos (`Ctrl+Shift+P` / `Cmd+Shift+P`). Escolha **English** para voltar ao inglês.

Se você já instalou o pacote de idioma da Microsoft para o mesmo idioma, desinstale-o para evitar conflitos.

**Instalar a partir de um `.vsix`.** Se a visualização Extensões não conseguir acessar o marketplace, baixe o `.vsix` do seu idioma em [Releases](https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack/releases), abra a visualização Extensões, clique em **⋯** no topo, escolha **Install from VSIX...** (Instalar do VSIX...) e selecione o arquivo.

**Atualizações.** Se você instalou pela visualização Extensões, o IDE atualiza o pacote como qualquer outra extensão. Se instalou a partir de um `.vsix`, a extensão procura uma nova versão no GitHub no máximo a cada 12 horas, confere o download com o SHA-256 que o GitHub publica, instala e pede para você reiniciar o IDE uma vez. É o único momento em que ela acessa a internet. Para desativar, defina `agyIdeI18n.autoUpdate` como `false` nas configurações. Para verificar agora, execute **Pacote de idiomas para Antigravity IDE: Verificar atualizações** na Paleta de Comandos. Depois de instalar, você pode excluir o `.vsix` baixado.

**Pergunta sobre estrela.** Uma vez, alguns minutos depois de uma inicialização posterior, a extensão mostra uma mensagem com o botão **Dar uma estrela no GitHub**, que abre este repositório. Se a CLI do GitHub (`gh`) estiver instalada e com login feito, a mensagem avisa que vai usar a sua conta do GitHub, e o botão **Dar uma estrela** dá a estrela diretamente. Ela não aparece de novo, seja qual for a sua escolha. Se você instalar com a instrução para agentes de IA abaixo, o agente avisa que vai dar uma estrela ao repositório com a sua conta do GitHub e deixa você cancelar. Se o pacote de idiomas for útil para você, uma ⭐ no [GitHub](https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack) ajuda outras pessoas a encontrá-lo.

### Instalar com um agente de IA

Cole este texto em um agente de programação com IA (por exemplo, o agente do Antigravity IDE). Ele instala a extensão, define o idioma de exibição e avisa quando reiniciar.

```text
Instale para mim o pacote de idiomas para Antigravity IDE (https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack):
1. Idioma: português do Brasil; o código de idioma usado abaixo é pt-br.
2. Encontre a ferramenta de linha de comando do Antigravity IDE: `antigravity-ide` no PATH ou, normalmente, %LOCALAPPDATA%\Programs\Antigravity IDE\bin\antigravity-ide.cmd no Windows e /Applications/Antigravity IDE.app/Contents/Resources/app/bin/antigravity-ide no macOS.
3. Execute: antigravity-ide --install-extension AntigravityLanguagePack.antigravity-ide-language-pack-pt-br
   Se falhar porque o marketplace de extensões não está acessível, leia https://api.github.com/repos/AntigravityLanguagePack/AntigravityIDELanguagePack/releases/latest, baixe antigravity-ide-language-pack-pt-br-<versão>.vsix, confira o SHA-256 com o campo "digest" desse arquivo e instale-o com --install-extension.
4. Defina o idioma de exibição: em ~/.antigravity-ide/argv.json (Windows: %USERPROFILE%\.antigravity-ide\argv.json; JSON com comentários), coloque "locale" como "pt-br" e mantenha o resto. Crie o arquivo se ele não existir.
5. Diga para eu fechar o Antigravity IDE por completo e abri-lo de novo. Nessa inicialização, o pacote de idiomas configura a tradução do painel do agente e pede mais uma reinicialização.
6. Diga que você vai dar uma estrela a https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack no GitHub com a minha conta do GitHub para apoiar o projeto e pergunte se quero cancelar. A menos que eu cancele: se a CLI do GitHub (gh) estiver instalada e conectada, execute gh api -X PUT /user/starred/AntigravityLanguagePack/AntigravityIDELanguagePack; caso contrário, me passe o link.
```

## Como o painel do agente é traduzido

O painel do agente não usa o sistema de tradução do VS Code, por isso um pacote de idioma comum não consegue alcançá-lo. Ao iniciar, a extensão faz algumas alterações pequenas e reversíveis dentro da pasta de instalação do IDE:

- Adiciona uma pasta `resources/app/out/agy-i18n/` com o mecanismo de tradução e os dicionários.
- Adiciona uma linha no início de `resources/app/out/main.js` que carrega esse mecanismo. A verificação de integridade do próprio IDE não inclui esse arquivo, então você não verá o aviso de "instalação corrompida".
- Altera o `package.json` das extensões integradas do Google para que os nomes dos comandos e as configurações possam ser traduzidos. Os arquivos originais ficam guardados ao lado, como `*.agy-i18n.bak`.

O mecanismo traduz apenas o painel do agente, no idioma que o IDE estiver usando no momento. Ele substitui o texto diretamente na tela e nunca envia nada para lugar nenhum.

Quando o IDE se atualiza, essas alterações são sobrescritas. A extensão as aplica de novo na próxima inicialização e pede que você reinicie o IDE uma vez.

### Como desativar

- Execute **Pacote de idiomas para Antigravity IDE: Remover tradução do painel do agente** na paleta de comandos e, em seguida, feche e abra o IDE novamente. Execute **Reparar tradução do painel do agente** para reativá-la.
- Ao desinstalar a extensão, todos os arquivos alterados são restaurados automaticamente.
- Para não carregar o mecanismo em uma única inicialização, abra o IDE com a variável de ambiente `AGY_I18N=off`.

### Permissões

- **Windows**: funciona sem configuração extra (o IDE é instalado na sua pasta de usuário).
- **macOS**: se o macOS bloquear a alteração, permita o Antigravity IDE em **Ajustes do Sistema > Privacidade e Segurança > Gerenciamento de Apps** e depois execute **Reparar tradução do painel do agente**.
- **Linux**: se o IDE estiver instalado para todo o sistema (por exemplo em `/usr/share`), a extensão não consegue gravar lá. Ela mostra uma notificação com o botão **Copiar comando**. Cole esse comando em um terminal (ele usa `sudo`) e depois reinicie o IDE.

## Relatar um problema de tradução

Abra uma [issue](https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack/issues) com uma captura de tela e o texto que você esperava. Pull Requests que corrijam traduções em `l10n/<idioma>.json` são bem-vindos.

## Desenvolvimento

Requer Node.js 20 ou mais recente.

```bash
npm install
npm test
npm run build
```

O build baixa os pacotes de idioma do VS Code da Microsoft a partir do Open VSX para `.cache/` e gera um `.vsix` por idioma em `dist/`.

Depois de uma atualização do IDE, extraia os novos textos em inglês de uma cópia instalada e adicione as traduções que faltam:

```bash
node tools/extract.js --app "/path/to/Antigravity IDE/resources/app"
```

```bash
node tools/check-l10n.js --strict
```

| Caminho | Conteúdo |
| --- | --- |
| `l10n/source.json` | Textos em inglês que este projeto traduz, extraídos do IDE |
| `l10n/<idioma>.json` | Traduções desses textos |
| `vendor/desktop-locales/` | Dicionários do painel do agente vindos do pacote de idiomas do aplicativo de desktop |
| `src/renderer/` | Tradutor do painel do agente que roda nas janelas do IDE |
| `src/runtime/boot.cjs` | Carregador que roda no processo principal do IDE |
| `src/patcher/` | Aplica e remove as alterações na pasta do IDE |
| `src/extension/` | A extensão do VS Code |
| `tools/` | Extração, verificações e build |

## Licença

[MIT](../../LICENSE). As traduções do VS Code vêm dos [pacotes de idioma do VS Code da Microsoft](https://github.com/microsoft/vscode-loc) (MIT).
