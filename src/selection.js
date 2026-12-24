"use strict";

/** The editor view and the reading view of a note. */
const NOTE_VIEWS = ".markdown-source-view, .markdown-reading-view";

/**
 * Reads the current selection.
 *
 * Text outside a note (menus, settings, the file list) is ignored. This prevents
 * a request to the translation service when you only use the interface.
 *
 * @returns {{text: string, rect: DOMRect} | null} The text and its position on screen.
 */
function readSelection() {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed || selection.rangeCount === 0) return null;

  // The selection can start in a text node, which has no closest() method.
  const node = selection.anchorNode;
  const element = node && (node.nodeType === 1 ? node : node.parentElement);
  if (!element || !element.closest(NOTE_VIEWS)) return null;

  const text = selection.toString().replace(/\s+/g, " ").trim();
  // Numbers and punctuation alone have nothing to translate.
  if (!/\p{L}/u.test(text)) return null;

  return { text, rect: selection.getRangeAt(0).getBoundingClientRect() };
}

module.exports = { readSelection };
