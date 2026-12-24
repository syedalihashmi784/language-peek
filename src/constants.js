"use strict";

// Values that more than one file, or a future change, may need.

const DEFAULT_SETTINGS = { source: "fr", target: "en", autoPopup: true };

/** Language codes that MyMemory accepts. Chinese needs a region. */
const LANGUAGE_CODES = (
  "af am ar az be bg bn bs ca cs cy da de el en eo es et eu fa fi fr ga gd gl gu ha haw he hi hr ht hu hy " +
  "id ig is it ja jv ka kk km kn ko ku ky la lb lo lt lv mg mi mk ml mn mr ms mt my ne nl no ny or pa pl ps " +
  "pt ro ru rw sd si sk sl sm sn so sq sr st su sv sw ta te tg th tk tl tr tt ug uk ur uz vi xh yi yo " +
  "zh-CN zh-TW zu"
).split(" ");

const languageNames = new Intl.DisplayNames(["en"], { type: "language" });

/** Options for the settings dropdowns, { code: English name }, in alphabetical order. */
const LANGUAGES = Object.fromEntries(
  LANGUAGE_CODES.map((code) => [code, languageNames.of(code)]).sort((a, b) => a[1].localeCompare(b[1])),
);

/** MyMemory rejects a request that is longer than this. */
const MAX_BYTES = 500;

/** Wait this long after the last selection change, so that a drag makes only one request. */
const SELECTION_DELAY_MS = 600;

module.exports = { DEFAULT_SETTINGS, LANGUAGES, MAX_BYTES, SELECTION_DELAY_MS };
