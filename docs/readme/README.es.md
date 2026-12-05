<p align="center"><img src="../../assets/icon.png" width="128" alt="Logotipo del Paquete de idioma para Antigravity IDE"></p>

# Paquete de idioma para Antigravity IDE

[English](../../README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | **Español** | [Français](README.fr.md) | [Deutsch](README.de.md) | [Português (Brasil)](README.pt-BR.md) | [Русский](README.ru.md)

Paquetes de idioma de visualización para **Google Antigravity IDE** (el editor basado en VS Code), incluido el panel del agente de IA, que los paquetes de idioma normales de VS Code no pueden traducir.

Proyecto comunitario no oficial. Sin relación con Google. Para la aplicación de escritorio de Antigravity, consulta [Antigravity Language Pack](https://github.com/AntigravityLanguagePack/AntigravityLanguagePack).

## Idiomas

简体中文, 繁體中文, 日本語, 한국어, Español, Français, Deutsch, Português (Brasil), Русский. Una extensión por idioma.

## Qué se traduce

| Parte del IDE | Origen de las traducciones |
| --- | --- |
| Menús, comandos, configuración, explorador, Git, terminal y el resto de la interfaz de VS Code | Las traducciones oficiales de VS Code de Microsoft, más unos 470 textos que Antigravity añadió o modificó |
| Panel del agente en la ventana del editor y la ventana Agent independiente | Más de 6500 textos, compartidos con el paquete de idioma de la aplicación de escritorio |
| Comandos y configuración de las extensiones integradas de Google (Antigravity, Remote SSH, Remote WSL, Dev Containers, Code Executor) | Unos 170 textos |

Tus archivos, tu código, los mensajes del chat, las respuestas de la IA y los títulos de las conversaciones nunca se traducen.

## Instalación

1. En Antigravity IDE, abre la vista Extensiones (`Ctrl+Shift+X` / `Cmd+Shift+X`), busca `AntigravityLanguagePack` e instala el paquete de tu idioma, por ejemplo **Spanish (Español) Language Pack for Antigravity IDE**. Los paquetes están publicados en [Open VSX](https://open-vsx.org/namespace/AntigravityLanguagePack), el marketplace de extensiones del IDE.
2. Cuando el IDE pregunte si quieres cambiar el idioma de visualización y reiniciar, haz clic en **Change Language and Restart** (Cambiar idioma y reiniciar).

Para cambiar de idioma más adelante, ejecuta **Configure Display Language** (Configurar idioma de visualización) desde la paleta de comandos (`Ctrl+Shift+P` / `Cmd+Shift+P`). Elige **English** para volver al inglés.

Si ya instalaste el paquete de idioma de Microsoft para el mismo idioma, desinstálalo para evitar conflictos.

**Instalar desde un `.vsix`.** Si la vista Extensiones no puede conectarse al marketplace, descarga el `.vsix` de tu idioma desde [Releases](https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack/releases), abre la vista Extensiones, haz clic en **⋯** en la parte superior, elige **Install from VSIX...** (Instalar desde VSIX...) y selecciona el archivo.

**Actualizaciones.** Si la instalaste desde la vista Extensiones, el IDE la actualiza como cualquier otra extensión. Si la instalaste desde un `.vsix`, la extensión busca una nueva versión en GitHub como máximo cada 12 horas, verifica la descarga con la suma SHA-256 que publica GitHub, la instala y te pide reiniciar el IDE una vez. Es el único momento en que se conecta a internet. Para desactivarlo, pon `agyIdeI18n.autoUpdate` en `false` en la configuración. Para comprobarlo ya, ejecuta **Paquete de idioma para Antigravity IDE: Buscar actualizaciones** desde la paleta de comandos. Una vez instalada, puedes borrar el `.vsix` descargado.

**Aviso de estrella.** Una vez, unos minutos después de un inicio posterior, la extensión muestra un mensaje con un botón **Dar una estrella en GitHub** que abre este repositorio. Si la CLI de GitHub (`gh`) está instalada y con sesión iniciada, el mensaje indica que usará tu cuenta de GitHub y su botón **Dar una estrella** da la estrella directamente. No vuelve a aparecer, elijas lo que elijas. Si instalas con la instrucción para agentes de IA de abajo, el agente te dice que dará una estrella al repositorio con tu cuenta de GitHub y te deja cancelarlo. Si el paquete de idioma te resulta útil, una ⭐ en [GitHub](https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack) ayuda a que otras personas lo encuentren.

### Instalar con un agente de IA

Pega esto en un agente de programación con IA (por ejemplo, el agente de Antigravity IDE). Instala la extensión, configura el idioma de visualización y te dice cuándo reiniciar.

```text
Instálame el paquete de idioma para Antigravity IDE (https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack):
1. Idioma: español; el código de idioma que se usa abajo es es.
2. Busca la herramienta de línea de comandos de Antigravity IDE: `antigravity-ide` en el PATH o, normalmente, %LOCALAPPDATA%\Programs\Antigravity IDE\bin\antigravity-ide.cmd en Windows y /Applications/Antigravity IDE.app/Contents/Resources/app/bin/antigravity-ide en macOS.
3. Ejecuta: antigravity-ide --install-extension AntigravityLanguagePack.antigravity-ide-language-pack-es
   Si falla porque no se puede acceder al marketplace de extensiones, lee https://api.github.com/repos/AntigravityLanguagePack/AntigravityIDELanguagePack/releases/latest, descarga antigravity-ide-language-pack-es-<versión>.vsix, comprueba su SHA-256 con el campo "digest" de ese archivo e instálalo con --install-extension.
4. Configura el idioma de visualización: en ~/.antigravity-ide/argv.json (Windows: %USERPROFILE%\.antigravity-ide\argv.json; JSON con comentarios) pon "locale" en "es" y deja todo lo demás igual. Crea el archivo si no existe.
5. Dime que cierre Antigravity IDE por completo y lo vuelva a abrir. En ese inicio, el paquete de idioma configura la traducción del panel del agente y pide reiniciar una vez más.
6. Dime que vas a dar una estrella a https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack en GitHub con mi cuenta de GitHub para apoyar el proyecto y pregúntame si quiero cancelarlo. Salvo que lo cancele: si la CLI de GitHub (gh) está instalada y con sesión iniciada, ejecuta gh api -X PUT /user/starred/AntigravityLanguagePack/AntigravityIDELanguagePack; si no, dame el enlace.
```

## Cómo se traduce el panel del agente

El panel del agente no usa el sistema de traducción de VS Code, así que un paquete de idioma normal no puede llegar a él. Al iniciarse, la extensión hace unos pocos cambios pequeños y reversibles dentro de la carpeta de instalación del IDE:

- Añade una carpeta `resources/app/out/agy-i18n/` con el motor de traducción y los diccionarios.
- Añade una línea al principio de `resources/app/out/main.js` que carga ese motor. La comprobación de integridad del propio IDE no incluye este archivo, así que no verás el aviso de "instalación dañada".
- Modifica el `package.json` de las extensiones integradas de Google para que sus nombres de comandos y su configuración se puedan traducir. Los archivos originales se guardan junto a ellos como `*.agy-i18n.bak`.

El motor traduce solo el panel del agente, en el idioma que el IDE esté usando en ese momento. Reemplaza el texto directamente en la pantalla y nunca envía nada a ningún sitio.

Cuando el IDE se actualiza, estos cambios se sobrescriben. La extensión los vuelve a aplicar en el siguiente inicio y te pide que reinicies el IDE una vez.

### Desactivarlo

- Ejecuta **Paquete de idioma para Antigravity IDE: Quitar la traducción del panel del agente** desde la paleta de comandos y, después, cierra y vuelve a abrir el IDE. Ejecuta **Reparar la traducción del panel del agente** para volver a activarla.
- Al desinstalar la extensión, todos los archivos modificados se restauran automáticamente.
- Para omitir el motor de traducción en un solo inicio, abre el IDE con la variable de entorno `AGY_I18N=off`.

### Permisos

- **Windows**: funciona sin configurar nada (el IDE se instala en tu carpeta de usuario).
- **macOS**: si macOS bloquea el cambio, permite Antigravity IDE en **Ajustes del Sistema > Privacidad y seguridad > Gestión de apps** y luego ejecuta **Reparar la traducción del panel del agente**.
- **Linux**: si el IDE está instalado para todo el sistema (por ejemplo en `/usr/share`), la extensión no puede escribir ahí. Muestra una notificación con un botón **Copiar comando**. Pega ese comando en una terminal (usa `sudo`) y reinicia el IDE.

## Informar de un problema de traducción

Abre un [issue](https://github.com/AntigravityLanguagePack/AntigravityIDELanguagePack/issues) con una captura de pantalla y el texto que esperabas. Las Pull Requests que corrijan traducciones en `l10n/<idioma>.json` son bienvenidas.

## Desarrollo

Requiere Node.js 20 o posterior.

```bash
npm install
npm test
npm run build
```

La compilación descarga los paquetes de idioma de VS Code de Microsoft desde Open VSX en `.cache/` y genera un `.vsix` por idioma en `dist/`.

Después de una actualización del IDE, extrae los nuevos textos en inglés de una copia instalada y añade las traducciones que falten:

```bash
node tools/extract.js --app "/path/to/Antigravity IDE/resources/app"
```

```bash
node tools/check-l10n.js --strict
```

| Ruta | Contenido |
| --- | --- |
| `l10n/source.json` | Textos en inglés que traduce este proyecto, extraídos del IDE |
| `l10n/<idioma>.json` | Traducciones de esos textos |
| `vendor/desktop-locales/` | Diccionarios del panel del agente del paquete de idioma de la aplicación de escritorio |
| `src/renderer/` | Traductor del panel del agente que se ejecuta en las ventanas del IDE |
| `src/runtime/boot.cjs` | Cargador que se ejecuta en el proceso principal del IDE |
| `src/patcher/` | Aplica y deshace los cambios en la carpeta del IDE |
| `src/extension/` | La extensión de VS Code |
| `tools/` | Extracción, comprobaciones y compilación |

## Licencia

[MIT](../../LICENSE). Las traducciones de VS Code proceden de los [paquetes de idioma de VS Code de Microsoft](https://github.com/microsoft/vscode-loc) (MIT).
