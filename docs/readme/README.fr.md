<p align="center"><img src="../../assets/icon.png" width="128" alt="Logo du Module linguistique pour Antigravity IDE"></p>

# Module linguistique pour Antigravity IDE

[English](../../README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Español](README.es.md) | **Français** | [Deutsch](README.de.md) | [Português (Brasil)](README.pt-BR.md) | [Русский](README.ru.md)

Modules linguistiques d'affichage pour **Google Antigravity IDE** (l'éditeur basé sur VS Code), y compris le panneau de l'agent IA, que les modules linguistiques VS Code ordinaires ne peuvent pas traduire.

Projet communautaire non officiel, sans lien avec Google. Pour l'application de bureau Antigravity, voir [Antigravity Language Pack](https://github.com/AntigravityLanguagePack/AntigravityLanguagePack).

## Langues

简体中文, 繁體中文, 日本語, 한국어, Español, Français, Deutsch, Português (Brasil), Русский. Une extension par langue.

## Ce qui est traduit

| Partie de l'IDE | Origine des traductions |
| --- | --- |
| Menus, commandes, paramètres, explorateur, Git, terminal et le reste de l'interface de VS Code | Les traductions officielles de VS Code par Microsoft, plus environ 470 textes ajoutés ou modifiés par Antigravity |
| Panneau de l'agent dans la fenêtre de l'éditeur et fenêtre Agent séparée | Plus de 6 500 textes, partagés avec le module linguistique de l'application de bureau |
| Commandes et paramètres des extensions intégrées de Google (Antigravity, Remote SSH, Remote WSL, Dev Containers, Code Executor) | Environ 170 textes |

Vos fichiers, votre code, les messages du chat, les réponses de l'IA et les titres des conversations ne sont jamais traduits.

## Installation

1. Dans Antigravity IDE, ouvrez la vue Extensions (`Ctrl+Shift+X` / `Cmd+Shift+X`), recherchez `AntigravityLanguagePack` et installez le module de votre langue, par exemple **French (Français) Language Pack for Antigravity IDE**. Les modules sont publiés sur [Open VSX](https://open-vsx.org/namespace/AntigravityLanguagePack), la place de marché d'extensions de l'IDE.
2. Quand l'IDE propose de changer la langue d'affichage et de redémarrer, cliquez sur **Change Language and Restart** (Changer de langue et redémarrer).

Pour changer de langue plus tard, exécutez **Configure Display Language** (Configurer la langue d'affichage) depuis la palette de commandes (`Ctrl+Shift+P` / `Cmd+Shift+P`). Choisissez **English** pour revenir à l'anglais.

Si vous avez déjà installé le module linguistique de Microsoft pour la même langue, désinstallez-le pour éviter les conflits.

**Installer depuis un `.vsix`.** Si la vue Extensions n'arrive pas à joindre la place de marché, téléchargez le `.vsix` de votre langue depuis [Releases](https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack/releases), ouvrez la vue Extensions, cliquez sur **⋯** en haut, choisissez **Install from VSIX...** (Installer depuis VSIX...) et sélectionnez le fichier.

**Mises à jour.** Installé depuis la vue Extensions, le module est mis à jour par l'IDE comme toute autre extension. Installé depuis un `.vsix`, l'extension recherche une nouvelle version sur GitHub au plus toutes les 12 heures, vérifie le téléchargement avec la somme SHA-256 publiée par GitHub, l'installe et vous demande de redémarrer l'IDE une fois. C'est le seul moment où elle se connecte à Internet. Pour désactiver cette fonction, réglez `agyIdeI18n.autoUpdate` sur `false` dans les paramètres. Pour vérifier tout de suite, exécutez **Module linguistique pour Antigravity IDE: Rechercher des mises à jour** depuis la palette de commandes. Une fois l'installation terminée, vous pouvez supprimer le `.vsix` téléchargé.

**Proposition d'étoile.** Une fois, quelques minutes après un démarrage ultérieur, l'extension affiche un message avec un bouton **Mettre une étoile sur GitHub** qui ouvre ce dépôt. Si la CLI GitHub (`gh`) est installée et connectée, le message indique qu'il utilisera votre compte GitHub, et son bouton **Mettre une étoile** ajoute l'étoile directement. Il ne réapparaît jamais, quel que soit votre choix. Si vous installez avec l'instruction pour agent IA ci-dessous, l'agent vous indique qu'il va ajouter une étoile au dépôt avec votre compte GitHub et vous laisse annuler. Si ce module linguistique vous est utile, une ⭐ sur [GitHub](https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack) aide d'autres personnes à le trouver.

### Installer avec un agent IA

Collez ce texte dans un agent de programmation IA (par exemple l'agent d'Antigravity IDE). Il installe l'extension, règle la langue d'affichage et vous dit quand redémarrer.

```text
Installe-moi le module linguistique pour Antigravity IDE (https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack) :
1. Langue : français ; le code de langue utilisé ci-dessous est fr.
2. Trouve l'outil en ligne de commande d'Antigravity IDE : `antigravity-ide` dans le PATH ou, en général, %LOCALAPPDATA%\Programs\Antigravity IDE\bin\antigravity-ide.cmd sous Windows et /Applications/Antigravity IDE.app/Contents/Resources/app/bin/antigravity-ide sous macOS.
3. Exécute : antigravity-ide --install-extension AntigravityLanguagePack.antigravity-ide-language-pack-fr
   Si cela échoue parce que la place de marché d'extensions est inaccessible, lis https://api.github.com/repos/AntigravityLanguagePack/AntigravityIDELanguagePack/releases/latest, télécharge antigravity-ide-language-pack-fr-<version>.vsix, vérifie son SHA-256 avec le champ "digest" de ce fichier et installe-le avec --install-extension.
4. Règle la langue d'affichage : dans ~/.antigravity-ide/argv.json (Windows : %USERPROFILE%\.antigravity-ide\argv.json ; JSON avec commentaires), mets "locale" à "fr" sans rien changer d'autre. Crée le fichier s'il n'existe pas.
5. Dis-moi de quitter complètement Antigravity IDE puis de le rouvrir. À ce démarrage, le module installe la traduction du panneau de l'agent et demande un redémarrage de plus.
6. Dis-moi que tu vas ajouter une étoile à https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack sur GitHub avec mon compte GitHub pour soutenir le projet, et demande-moi si je veux annuler. Sauf si j'annule : si la CLI GitHub (gh) est installée et connectée, exécute gh api -X PUT /user/starred/AntigravityLanguagePack/AntigravityIDELanguagePack ; sinon, donne-moi le lien.
```

## Comment le panneau de l'agent est traduit

Le panneau de l'agent n'utilise pas le système de traduction de VS Code : un module linguistique ordinaire ne peut donc pas l'atteindre. Au démarrage, l'extension apporte quelques petites modifications réversibles dans le dossier d'installation de l'IDE :

- Elle ajoute un dossier `resources/app/out/agy-i18n/` contenant le moteur de traduction et les dictionnaires.
- Elle ajoute une ligne au début de `resources/app/out/main.js` pour charger ce moteur. La vérification d'intégrité de l'IDE ne porte pas sur ce fichier : vous ne verrez donc pas d'avertissement « installation corrompue ».
- Elle modifie le `package.json` des extensions intégrées de Google pour que leurs noms de commandes et leurs paramètres puissent être traduits. Les fichiers d'origine sont conservés à côté sous le nom `*.agy-i18n.bak`.

Le moteur ne traduit que le panneau de l'agent, dans la langue actuellement utilisée par l'IDE. Il remplace le texte directement à l'écran et n'envoie jamais rien nulle part.

Quand l'IDE se met à jour, ces modifications sont écrasées. L'extension les applique de nouveau au démarrage suivant et vous demande de redémarrer l'IDE une fois.

### Désactiver la traduction

- Exécutez **Module linguistique pour Antigravity IDE: Supprimer la traduction du panneau de l'agent** depuis la palette de commandes, puis quittez et rouvrez l'IDE. Exécutez **Réparer la traduction du panneau de l'agent** pour la réactiver.
- La désinstallation de l'extension restaure automatiquement tous les fichiers modifiés.
- Pour ne pas charger le moteur lors d'un seul lancement, démarrez l'IDE avec la variable d'environnement `AGY_I18N=off`.

### Autorisations

- **Windows** : fonctionne sans configuration (l'IDE est installé dans votre dossier utilisateur).
- **macOS** : si macOS bloque la modification, autorisez Antigravity IDE dans **Réglages Système > Confidentialité et sécurité > Gestion des apps**, puis exécutez **Réparer la traduction du panneau de l'agent**.
- **Linux** : si l'IDE est installé pour tout le système (par exemple dans `/usr/share`), l'extension ne peut pas y écrire. Elle affiche une notification avec un bouton **Copier la commande**. Collez cette commande dans un terminal (elle utilise `sudo`), puis redémarrez l'IDE.

## Signaler un problème de traduction

Ouvrez une [issue](https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack/issues) avec une capture d'écran et le texte attendu. Les Pull Requests qui corrigent des traductions dans `l10n/<langue>.json` sont les bienvenues.

## Développement

Nécessite Node.js 20 ou une version plus récente.

```bash
npm install
npm test
npm run build
```

La compilation télécharge les modules linguistiques VS Code de Microsoft depuis Open VSX dans `.cache/` et génère un `.vsix` par langue dans `dist/`.

Après une mise à jour de l'IDE, extrayez les nouveaux textes anglais d'une copie installée, puis ajoutez les traductions manquantes :

```bash
node tools/extract.js --app "/path/to/Antigravity IDE/resources/app"
```

```bash
node tools/check-l10n.js --strict
```

| Chemin | Contenu |
| --- | --- |
| `l10n/source.json` | Textes anglais traduits par ce projet, extraits de l'IDE |
| `l10n/<langue>.json` | Traductions de ces textes |
| `vendor/desktop-locales/` | Dictionnaires du panneau de l'agent issus du module linguistique de l'application de bureau |
| `src/renderer/` | Traducteur du panneau de l'agent exécuté dans les fenêtres de l'IDE |
| `src/runtime/boot.cjs` | Chargeur exécuté dans le processus principal de l'IDE |
| `src/patcher/` | Applique et annule les modifications dans le dossier de l'IDE |
| `src/extension/` | L'extension VS Code |
| `tools/` | Extraction, vérifications et compilation |

## Licence

[MIT](../../LICENSE). Les traductions de VS Code proviennent des [modules linguistiques VS Code de Microsoft](https://github.com/microsoft/vscode-loc) (MIT).
