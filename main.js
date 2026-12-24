"use strict";
var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};

// src/constants.js
var require_constants = __commonJS({
  "src/constants.js"(exports2, module2) {
    "use strict";
    var DEFAULT_SETTINGS2 = { source: "fr", target: "en", autoPopup: true };
    var LANGUAGE_CODES = "af am ar az be bg bn bs ca cs cy da de el en eo es et eu fa fi fr ga gd gl gu ha haw he hi hr ht hu hy id ig is it ja jv ka kk km kn ko ku ky la lb lo lt lv mg mi mk ml mn mr ms mt my ne nl no ny or pa pl ps pt ro ru rw sd si sk sl sm sn so sq sr st su sv sw ta te tg th tk tl tr tt ug uk ur uz vi xh yi yo zh-CN zh-TW zu".split(" ");
    var languageNames = new Intl.DisplayNames(["en"], { type: "language" });
    var LANGUAGES = Object.fromEntries(
      LANGUAGE_CODES.map((code) => [code, languageNames.of(code)]).sort((a, b) => a[1].localeCompare(b[1]))
    );
    var MAX_BYTES2 = 500;
    var SELECTION_DELAY_MS2 = 600;
    module2.exports = { DEFAULT_SETTINGS: DEFAULT_SETTINGS2, LANGUAGES, MAX_BYTES: MAX_BYTES2, SELECTION_DELAY_MS: SELECTION_DELAY_MS2 };
  }
});

// src/selection.js
var require_selection = __commonJS({
  "src/selection.js"(exports2, module2) {
    "use strict";
    var NOTE_VIEWS = ".markdown-source-view, .markdown-reading-view";
    function readSelection2() {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed || selection.rangeCount === 0) return null;
      const node = selection.anchorNode;
      const element = node && (node.nodeType === 1 ? node : node.parentElement);
      if (!element || !element.closest(NOTE_VIEWS)) return null;
      const text = selection.toString().replace(/\s+/g, " ").trim();
      if (!/\p{L}/u.test(text)) return null;
      return { text, rect: selection.getRangeAt(0).getBoundingClientRect() };
    }
    module2.exports = { readSelection: readSelection2 };
  }
});

// src/translator.js
var require_translator = __commonJS({
  "src/translator.js"(exports2, module2) {
    "use strict";
    var { requestUrl } = require("obsidian");
    var API_URL = "https://api.mymemory.translated.net/get";
    var Translator2 = class {
      constructor() {
        this.cache = /* @__PURE__ */ new Map();
      }
      /**
       * @param {string} text Text to translate.
       * @param {string} source Language code of the text, for example "fr".
       * @param {string} target Language code of the result, for example "en".
       * @returns {Promise<string>}
       * @throws If the request fails or the service gives no translation.
       */
      async translate(text, source, target) {
        const pair = `${source}|${target}`;
        const key = `${pair}|${text}`;
        if (this.cache.has(key)) return this.cache.get(key);
        const url = `${API_URL}?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(pair)}`;
        const data = (await requestUrl({ url })).json;
        const translated = data?.responseData?.translatedText;
        if (Number(data?.responseStatus) !== 200 || !translated) {
          throw new Error(data?.responseDetails || "No translation");
        }
        const result = decodeEntities(translated);
        this.cache.set(key, result);
        return result;
      }
    };
    function decodeEntities(text) {
      return new DOMParser().parseFromString(text, "text/html").documentElement.textContent;
    }
    module2.exports = { Translator: Translator2 };
  }
});

// src/popup.js
var require_popup = __commonJS({
  "src/popup.js"(exports2, module2) {
    "use strict";
    var EDGE = 8;
    var MAX_WIDTH = 300;
    var ROOM_BELOW = 120;
    var Popup2 = class {
      constructor() {
        this.element = null;
        this.text = "";
      }
      /** True while the popup is on screen. */
      get isOpen() {
        return this.element !== null;
      }
      /** True if the node is inside the popup, so that a click there does not close it. */
      contains(node) {
        return this.isOpen && this.element.contains(node);
      }
      /**
       * @param {{text: string, rect: DOMRect}} selection
       * @param {string} message Text for the result line.
       */
      open({ text, rect }, message) {
        this.close();
        const element = document.body.createDiv({ cls: "language-peek-popup" });
        element.createDiv({ cls: "language-peek-word", text });
        element.createDiv({ cls: "language-peek-result", text: message });
        element.setCssStyles(positionFor(rect));
        this.element = element;
        this.text = text;
      }
      /** Replaces "Translating..." with the answer. Does nothing if the popup is closed. */
      setResult(message) {
        if (this.isOpen) this.element.querySelector(".language-peek-result").textContent = message;
      }
      /** Removes the popup. It is safe to call when no popup is open. */
      close() {
        this.element?.remove();
        this.element = null;
        this.text = "";
      }
    };
    function positionFor(rect) {
      const left = Math.max(EDGE, Math.min(rect.left, window.innerWidth - MAX_WIDTH));
      const below = rect.bottom + EDGE;
      const top = below > window.innerHeight - ROOM_BELOW ? Math.max(EDGE, rect.top - ROOM_BELOW) : below;
      return { left: `${left}px`, top: `${top}px` };
    }
    module2.exports = { Popup: Popup2 };
  }
});

// src/settings.js
var require_settings = __commonJS({
  "src/settings.js"(exports2, module2) {
    "use strict";
    var { PluginSettingTab, Setting } = require("obsidian");
    var { LANGUAGES } = require_constants();
    var SettingsTab2 = class extends PluginSettingTab {
      constructor(app, plugin) {
        super(app, plugin);
        this.plugin = plugin;
      }
      /** Obsidian calls this each time you open the page, so it starts from empty. */
      display() {
        this.containerEl.empty();
        this.addLanguage("source", "Translate from");
        this.addLanguage("target", "Translate to");
        new Setting(this.containerEl).setName("Show popup on selection").setDesc("If this is off, use the command to translate. Selected text goes to the MyMemory service.").addToggle((toggle) => toggle.setValue(this.plugin.settings.autoPopup).onChange((value) => this.save("autoPopup", value)));
      }
      /**
       * Adds one language dropdown.
       * @param {"source"|"target"} field Setting that the dropdown changes.
       * @param {string} label Name shown next to the dropdown.
       */
      addLanguage(field, label) {
        new Setting(this.containerEl).setName(label).addDropdown((dropdown) => dropdown.addOptions(LANGUAGES).setValue(this.plugin.settings[field]).onChange((value) => this.save(field, value)));
      }
      /** Changes one setting and writes all settings to data.json. */
      async save(field, value) {
        this.plugin.settings[field] = value;
        await this.plugin.saveData(this.plugin.settings);
      }
    };
    module2.exports = { SettingsTab: SettingsTab2 };
  }
});

// src/main.js
var { Plugin, Notice } = require("obsidian");
var { DEFAULT_SETTINGS, MAX_BYTES, SELECTION_DELAY_MS } = require_constants();
var { readSelection } = require_selection();
var { Translator } = require_translator();
var { Popup } = require_popup();
var { SettingsTab } = require_settings();
var LanguagePeekPlugin = class extends Plugin {
  /** Obsidian calls this when you turn on the plugin. */
  async onload() {
    this.settings = { ...DEFAULT_SETTINGS, ...await this.loadData() };
    this.translator = new Translator();
    this.popup = new Popup();
    this.timer = null;
    this.latestRequest = 0;
    this.registerTriggers();
    this.registerClosers();
    this.addCommand({
      id: "translate-selection",
      name: "Translate selection",
      callback: () => this.translateSelection({ fromCommand: true })
    });
    this.addSettingTab(new SettingsTab(this.app, this));
  }
  /** Obsidian removes the events. The timer and the popup need their own cleanup. */
  onunload() {
    window.clearTimeout(this.timer);
    this.popup.close();
  }
  /** selectionchange works with a mouse and with touch, so one event covers desktop and mobile. */
  registerTriggers() {
    this.registerDomEvent(document, "selectionchange", () => {
      window.clearTimeout(this.timer);
      if (!this.settings.autoPopup) return;
      this.timer = window.setTimeout(() => this.translateSelection(), SELECTION_DELAY_MS);
    });
  }
  /** Close the popup on Escape, on a click outside it, or when you open another note. */
  registerClosers() {
    this.registerDomEvent(document, "keydown", (event) => {
      if (event.key === "Escape") this.popup.close();
    });
    this.registerDomEvent(document, "pointerdown", (event) => {
      if (!this.popup.contains(event.target)) this.popup.close();
    });
    this.registerEvent(this.app.workspace.on("active-leaf-change", () => this.popup.close()));
  }
  /** @param {{fromCommand?: boolean}} options The command explains why nothing happens. */
  async translateSelection({ fromCommand = false } = {}) {
    const selection = readSelection();
    if (!selection) {
      if (fromCommand) new Notice("Select some text in a note first.");
      return;
    }
    if (new TextEncoder().encode(selection.text).length > MAX_BYTES) {
      new Notice("Select a shorter piece of text.");
      return;
    }
    if (!fromCommand && this.popup.isOpen && selection.text === this.popup.text) return;
    this.popup.open(selection, "Translating...");
    const request = ++this.latestRequest;
    let message;
    try {
      message = await this.translator.translate(selection.text, this.settings.source, this.settings.target);
    } catch (error) {
      console.error("Language Peek:", error);
      message = "Could not translate. Check your connection or try again later.";
    }
    if (request === this.latestRequest) this.popup.setResult(message);
  }
};
module.exports = LanguagePeekPlugin;
