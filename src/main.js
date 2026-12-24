"use strict";

// Entry point. It connects Obsidian events to the parts of the plugin.

const { Plugin, Notice } = require("obsidian");
const { DEFAULT_SETTINGS, MAX_BYTES, SELECTION_DELAY_MS } = require("./constants");
const { readSelection } = require("./selection");
const { Translator } = require("./translator");
const { Popup } = require("./popup");
const { SettingsTab } = require("./settings");

class LanguagePeekPlugin extends Plugin {
  /** Obsidian calls this when you turn on the plugin. */
  async onload() {
    this.settings = { ...DEFAULT_SETTINGS, ...(await this.loadData()) };
    this.translator = new Translator();
    this.popup = new Popup();
    this.timer = null;
    this.latestRequest = 0;

    this.registerTriggers();
    this.registerClosers();
    this.addCommand({
      id: "translate-selection",
      name: "Translate selection",
      callback: () => this.translateSelection({ fromCommand: true }),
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

    // A slow answer for an old selection must not replace the answer for a new one.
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
}

module.exports = LanguagePeekPlugin;
