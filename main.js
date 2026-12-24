"use strict";

const { Plugin, PluginSettingTab, Setting, Notice, requestUrl } = require("obsidian");

const DEFAULT_SETTINGS = { source: "fr", target: "en", autoPopup: true };
const LANGUAGES = { fr: "French", en: "English", es: "Spanish", de: "German", it: "Italian", ur: "Urdu" };
const MAX_BYTES = 500; // limit of the MyMemory API
const DELAY_MS = 600;

class FrenchPeekPlugin extends Plugin {
  async onload() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
    this.cache = new Map();
    this.popup = null;
    this.shownText = "";
    this.timer = null;
    this.request = 0;

    this.registerDomEvent(document, "selectionchange", () => {
      window.clearTimeout(this.timer);
      if (!this.settings.autoPopup) return;
      this.timer = window.setTimeout(() => this.translateSelection(false), DELAY_MS);
    });
    this.registerDomEvent(document, "keydown", (event) => {
      if (event.key === "Escape") this.closePopup();
    });
    this.registerDomEvent(document, "pointerdown", (event) => {
      if (this.popup && !this.popup.contains(event.target)) this.closePopup();
    });
    this.registerEvent(this.app.workspace.on("active-leaf-change", () => this.closePopup()));

    this.addCommand({
      id: "translate-selection",
      name: "Translate selection",
      callback: () => this.translateSelection(true),
    });
    this.addSettingTab(new FrenchPeekSettingTab(this.app, this));
  }

  onunload() {
    window.clearTimeout(this.timer);
    this.closePopup();
  }

  // Return the selected text and its position, only for text inside a note.
  readSelection() {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || selection.rangeCount === 0) return null;
    const node = selection.anchorNode;
    const element = node && (node.nodeType === 1 ? node : node.parentElement);
    if (!element || !element.closest(".markdown-source-view, .markdown-reading-view")) return null;
    const text = selection.toString().replace(/\s+/g, " ").trim();
    if (!/\p{L}/u.test(text)) return null;
    return { text, rect: selection.getRangeAt(0).getBoundingClientRect() };
  }

  async translateSelection(fromCommand) {
    const found = this.readSelection();
    if (!found) {
      if (fromCommand) new Notice("Select some text in a note first.");
      return;
    }
    if (new TextEncoder().encode(found.text).length > MAX_BYTES) {
      new Notice("Select a shorter piece of text.");
      return;
    }
    if (!fromCommand && this.popup && found.text === this.shownText) return;

    this.showPopup(found, "Translating...");
    const request = ++this.request;
    let result;
    try {
      result = await this.translate(found.text);
    } catch (error) {
      console.error("French Peek:", error);
      result = "Could not translate. Check your connection or try again later.";
    }
    if (request === this.request && this.popup) {
      this.popup.querySelector(".french-peek-result").textContent = result;
    }
  }

  async translate(text) {
    const pair = this.settings.source + "|" + this.settings.target;
    const key = pair + "|" + text;
    if (this.cache.has(key)) return this.cache.get(key);

    const url = "https://api.mymemory.translated.net/get?q=" +
      encodeURIComponent(text) + "&langpair=" + encodeURIComponent(pair);
    const data = (await requestUrl({ url })).json;
    const translated = data && data.responseData && data.responseData.translatedText;
    if (Number(data.responseStatus) !== 200 || !translated) {
      throw new Error(data.responseDetails || "No translation");
    }
    // The service can return HTML entities such as &#39;
    const clean = new DOMParser().parseFromString(translated, "text/html").documentElement.textContent;
    this.cache.set(key, clean);
    return clean;
  }

  showPopup(found, message) {
    this.closePopup();
    const popup = document.body.createDiv({ cls: "french-peek-popup" });
    popup.createDiv({ cls: "french-peek-word", text: found.text });
    popup.createDiv({ cls: "french-peek-result", text: message });
    const left = Math.max(8, Math.min(found.rect.left, window.innerWidth - 300));
    const below = found.rect.bottom + 8;
    const top = below > window.innerHeight - 120 ? Math.max(8, found.rect.top - 120) : below;
    popup.setCssStyles({ left: left + "px", top: top + "px" });
    this.popup = popup;
    this.shownText = found.text;
  }

  closePopup() {
    if (this.popup) this.popup.remove();
    this.popup = null;
    this.shownText = "";
  }
}

class FrenchPeekSettingTab extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display() {
    const { containerEl } = this;
    containerEl.empty();
    const save = () => this.plugin.saveData(this.plugin.settings);

    for (const [field, label] of [["source", "Translate from"], ["target", "Translate to"]]) {
      new Setting(containerEl).setName(label).addDropdown((dropdown) =>
        dropdown.addOptions(LANGUAGES).setValue(this.plugin.settings[field]).onChange(async (value) => {
          this.plugin.settings[field] = value;
          await save();
        }));
    }
    new Setting(containerEl)
      .setName("Show popup on selection")
      .setDesc("If this is off, use the command to translate. Selected text goes to the MyMemory service.")
      .addToggle((toggle) =>
        toggle.setValue(this.plugin.settings.autoPopup).onChange(async (value) => {
          this.plugin.settings.autoPopup = value;
          await save();
        }));
  }
}

module.exports = FrenchPeekPlugin;
