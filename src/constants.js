"use strict";

// Values that more than one file, or a future change, may need.

const DEFAULT_SETTINGS = { source: "fr", target: "en", autoPopup: true };

/** Languages in the settings dropdowns. The key is the code that MyMemory expects. */
const LANGUAGES = { fr: "French", en: "English", es: "Spanish", de: "German", it: "Italian", ur: "Urdu" };

/** MyMemory rejects a request that is longer than this. */
const MAX_BYTES = 500;

/** Wait this long after the last selection change, so that a drag makes only one request. */
const SELECTION_DELAY_MS = 600;

module.exports = { DEFAULT_SETTINGS, LANGUAGES, MAX_BYTES, SELECTION_DELAY_MS };
