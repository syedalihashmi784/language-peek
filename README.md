# Language Peek

Language Peek is an Obsidian plugin. Select a word or sentence in a note, and a small popup shows the translation.

## Features
- Automatic popup when you select text, on desktop and mobile.
- Command **Translate selection**, if you do not want the automatic popup.
- French to English by default. The settings have 105 languages, and you can translate from and into each of them. The quality of the translation is different for each language.
- No account and no API key.

## Settings

Select the language to translate from and the language to translate to. You can also turn off the automatic popup.

<img src="docs/settings.png" alt="Language Peek settings with menus for the source and target languages" width="450">

The menus have 105 languages. This is a part of the list:

<img src="docs/languages.png" alt="Open language menu with French selected" width="160">

## How it works

<img src="docs/popup.png" alt="A French sentence is selected in a note, and a popup shows the English translation" width="500">

1. Open a note.
2. Select a word or a sentence. On a computer, drag the mouse across it. On a phone, press and hold a word, then move the handles.
3. Wait a moment. A popup shows the selected text and, below it, the translation.
4. To close the popup, press **Escape** or click outside it.

If the automatic popup is off, select the text, open the command palette and run **Translate selection**.

```mermaid
sequenceDiagram
    actor You
    participant Editor as Obsidian note
    participant Plugin as Language Peek
    participant Cache
    participant API as MyMemory API
    You->>Editor: Select text
    Editor->>Plugin: selectionchange event
    Plugin->>Plugin: Wait 600 ms, then check the text
    Plugin->>Cache: Look up the text
    alt The text is in the cache
        Cache-->>Plugin: Translation
    else The text is new
        Plugin->>API: GET /get?q=text&langpair=fr|en
        API-->>Plugin: JSON response
        Plugin->>Cache: Save the translation
    end
    Plugin-->>You: Show the popup
```

## Architecture

```mermaid
flowchart LR
    subgraph Obsidian
        E[main.js events] --> R[selection.js]
        R --> E
        E --> T[translator.js]
        E --> P[popup.js]
        E --> S
        S[settings.js] --> D[(data.json)]
        D --> E
        T <--> C[(Cache in memory)]
    end
    T <-->|HTTPS| M[MyMemory API]
```

| File | Job |
|---|---|
| `src/main.js` | Starts the plugin and connects events to the other files. |
| `src/selection.js` | Accepts only text that you select inside a note. |
| `src/translator.js` | Uses the cache first, then calls MyMemory with `requestUrl`. |
| `src/popup.js` | Draws, places and removes the popup. |
| `src/settings.js` | Shows and saves the settings. |
| `src/constants.js` | Default settings, languages and limits. |

## Folder structure

```
language-peek/
├── .github/workflows/ Automatic build and release
├── docs/              Screenshots for this file
├── src/               Source code. Edit these files.
│   ├── main.js
│   ├── selection.js
│   ├── translator.js
│   ├── popup.js
│   ├── settings.js
│   └── constants.js
├── main.js            Build output that Obsidian runs. Do not edit it.
├── manifest.json      Plugin name, version and minimum Obsidian version
├── styles.css         Popup style, with the colors of your theme
├── versions.json      Obsidian version for each plugin version
├── package.json       Build scripts
├── package-lock.json  Exact versions of the build tools
├── .gitignore         Files that Git does not track
├── README.md          This file
└── LICENSE            MIT license
```

## Development
1. Install Node.js.
2. Run `npm install`.
3. Change the files in `src/`.
4. Run `npm run build` to make `main.js`.
5. Copy `main.js`, `manifest.json` and `styles.css` to your vault, then restart Obsidian.

## Manual installation
1. Download `main.js`, `manifest.json` and `styles.css` from this repository.
2. In Obsidian, open **Settings > Community plugins**. If community plugins are off, turn them on.
3. Select the folder icon next to **Installed plugins**. The `plugins` folder opens.
4. Make a folder with the name `language-peek`.
5. Put the three files in that folder.
6. Quit Obsidian, then open it again.
7. In **Settings > Community plugins**, enable **Language Peek**.
8. Open a note and select a French word, or a word in the language that you set. The popup shows the translation.

## Network use and privacy
The plugin sends the selected text to the MyMemory translation service (`api.mymemory.translated.net`). The plugin does not send an email address or a key. Thus the free limit is 5,000 characters a day, and the service counts it for each IP address. For details, see the [MyMemory usage limits](https://mymemory.translated.net/doc/usagelimits.php). It accepts a maximum of 500 bytes for each request. Do not select private text. To stop the automatic requests, turn off **Show popup on selection**.

## Plans
The plugin uses the free MyMemory service for now. We plan to add more translation services in the future.

## License
MIT
