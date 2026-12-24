"use strict";

/** Space in pixels between the popup and the selection or the window edge. */
const EDGE = 8;
/** Horizontal space that the popup needs. It is a little more than max-width in styles.css. */
const MAX_WIDTH = 300;
/** Approximate height of the popup. With less room below the selection, it goes above. */
const ROOM_BELOW = 120;

/** The small box that shows the selected text and its translation. */
class Popup {
  constructor() {
    this.element = null;
    /** The text in the popup, so that the same selection is not translated two times. */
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
}

/** Puts the popup below the selection, or above it near the bottom of the window. */
function positionFor(rect) {
  const left = Math.max(EDGE, Math.min(rect.left, window.innerWidth - MAX_WIDTH));
  const below = rect.bottom + EDGE;
  const top = below > window.innerHeight - ROOM_BELOW ? Math.max(EDGE, rect.top - ROOM_BELOW) : below;
  return { left: `${left}px`, top: `${top}px` };
}

module.exports = { Popup };
