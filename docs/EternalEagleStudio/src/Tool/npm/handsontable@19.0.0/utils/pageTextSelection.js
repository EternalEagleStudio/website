"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
function _export(target, all) {
    for(var name in all)Object.defineProperty(target, name, {
        enumerable: true,
        get: Object.getOwnPropertyDescriptor(all, name).get
    });
}
_export(exports, {
    get isPageTextSelectionKept () {
        return isPageTextSelectionKept;
    },
    get keepPageTextSelection () {
        return keepPageTextSelection;
    }
});
/**
 * Presses whose listener asked `TableView` to keep the page's text selection.
 *
 * `TableView` clears the page's text selection on a press that does not allow text selection. A
 * listener that claims the press and keeps a text field's caret alive (the FormulaBuilder reference
 * pick) marks it here instead of reusing `isImmediatePropagationStopped()`: other plugins set that flag
 * on their own presses, and those still clear the selection. The set holds events weakly, so a mark
 * goes away with its event.
 */ const keptSelectionEvents = new WeakSet();
function keepPageTextSelection(event) {
    keptSelectionEvents.add(event);
}
function isPageTextSelectionKept(event) {
    return keptSelectionEvents.has(event);
}
