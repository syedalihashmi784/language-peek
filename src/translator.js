"use strict";

const { requestUrl } = require("obsidian");

const API_URL = "https://api.mymemory.translated.net/get";

/**
 * Gets translations from MyMemory and remembers them.
 *
 * The cache is in memory only. It saves a part of the daily limit of the service
 * when you select the same word again.
 */
class Translator {
  constructor() {
    this.cache = new Map();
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

    // requestUrl is the Obsidian request function. Unlike fetch, CORS does not block it.
    const url = `${API_URL}?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(pair)}`;
    const data = (await requestUrl({ url })).json;

    // The service reports some errors in the body, not in the HTTP status.
    const translated = data?.responseData?.translatedText;
    if (Number(data?.responseStatus) !== 200 || !translated) {
      throw new Error(data?.responseDetails || "No translation");
    }

    const result = decodeEntities(translated);
    this.cache.set(key, result);
    return result;
  }
}

/** The service can return HTML entities such as &#39; for an apostrophe. */
function decodeEntities(text) {
  return new DOMParser().parseFromString(text, "text/html").documentElement.textContent;
}

module.exports = { Translator };
