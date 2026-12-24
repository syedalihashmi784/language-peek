# French Peek

French Peek is an Obsidian plugin. Select a French word or sentence in a note, and a small popup shows the translation.

## Features
- Automatic popup when you select text, on desktop and mobile.
- Command **Translate selection**, if you do not want the automatic popup.
- French to English by default. You can also select Spanish, German, Italian or Urdu.
- No account and no API key.

## How it works

```mermaid
sequenceDiagram
    actor You
    participant Editor as Obsidian note
    participant Plugin as French Peek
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
        E[Selection and command events] --> R[readSelection]
        R --> T[translate]
        T --> P[Popup]
        S[Settings tab] --> D[(data.json)]
        D --> T
        T <--> C[(Cache in memory)]
    end
    T <-->|HTTPS| M[MyMemory API]
```

| Part | Job |
|---|---|
| `readSelection` | Accepts only text that you select inside a note. |
| `translate` | Uses the cache first, then calls MyMemory with `requestUrl`. |
| `showPopup` / `closePopup` | Draws and removes the popup. |
| `FrenchPeekSettingTab` | Saves the languages and the automatic popup option. |

## Folder structure

```
french-peek/
├── .gitignore     Files that Git does not track
├── main.js        Plugin code (plain JavaScript, no build step)
├── manifest.json  Plugin name, version and minimum Obsidian version
├── styles.css     Popup style, with the colors of your theme
├── versions.json  Obsidian version for each plugin version
├── README.md      This file
└── LICENSE        MIT license
```

## Manual installation
1. Download `main.js`, `manifest.json` and `styles.css` from this repository.
2. In Obsidian, open **Settings > Community plugins**. If community plugins are off, turn them on.
3. Select the folder icon next to **Installed plugins**. The `plugins` folder opens.
4. Make a folder with the name `french-peek`.
5. Put the three files in that folder.
6. Quit Obsidian, then open it again.
7. In **Settings > Community plugins**, enable **French Peek**.
8. Open a note and select a French word. The popup shows the translation.

## Network use and privacy
The plugin sends the selected text to the MyMemory translation service (`api.mymemory.translated.net`). The service has a daily usage limit. It accepts a maximum of 500 bytes for each request. Do not select private text. To stop the automatic requests, turn off **Show popup on selection**.

## License
MIT
