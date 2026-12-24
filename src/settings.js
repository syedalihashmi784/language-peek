"use strict";

const { PluginSettingTab, Setting } = require("obsidian");
const { LANGUAGES } = require("./constants");

/** The French Peek page in the Obsidian settings. */
class SettingsTab extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display() {
    this.containerEl.empty();
    this.addLanguage("source", "Translate from");
    this.addLanguage("target", "Translate to");

    new Setting(this.containerEl)
      .setName("Show popup on selection")
      .setDesc("If this is off, use the command to translate. Selected text goes to the MyMemory service.")
      .addToggle((toggle) =>
        toggle.setValue(this.plugin.settings.autoPopup).onChange((value) => this.save("autoPopup", value)));
  }

  addLanguage(field, label) {
    new Setting(this.containerEl).setName(label).addDropdown((dropdown) =>
      dropdown
        .addOptions(LANGUAGES)
        .setValue(this.plugin.settings[field])
        .onChange((value) => this.save(field, value)));
  }

  async save(field, value) {
    this.plugin.settings[field] = value;
    await this.plugin.saveData(this.plugin.settings);
  }
}

module.exports = { SettingsTab };
