"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "command", {
    enumerable: true,
    get: function() {
        return command;
    }
});
const _event = require("../../../../helpers/dom/event");
const _guards = require("../../../guards");
const command = {
    name: 'editorOpen',
    callback (hot, event, keys) {
        const { selection } = hot;
        const editorManager = hot._getEditorManager();
        const selectedRanges = hot.getSelectedRange();
        const selectedRange = hot.getSelectedRangeActive();
        const highlight = selectedRange?.highlight;
        // supports for navigating with enter key when multiple cells are selected
        if ((selectedRanges?.some((range)=>selection.isMultiple(range)) || (selectedRanges?.length ?? 0) > 1) && !selectedRange?.isHeader() && (0, _guards.hasRenderedCells)(hot)) {
            const settings = hot.getSettings();
            const enterMoves = typeof settings.enterMoves === 'function' ? settings.enterMoves(event) : settings.enterMoves;
            if (keys.includes('shift')) {
                selection.transformFocus(-(enterMoves?.row ?? 0), -(enterMoves?.col ?? 0));
            } else {
                selection.transformFocus(enterMoves?.row ?? 0, enterMoves?.col ?? 0);
            }
            return;
        }
        if (highlight?.isHeader()) {
            return;
        }
        // supports editor opening with enter key
        if (hot.getSettings().enterBeginsEditing) {
            // `openEditor` prepares once. A read-only cell does not open, and Enter still moves.
            editorManager.openEditor(null, event, true);
            if (!editorManager.isEditorOpened() && editorManager.cellProperties?.readOnly) {
                editorManager.moveSelectionAfterEnter(event);
            }
        } else {
            editorManager.moveSelectionAfterEnter(event);
        }
        (0, _event.stopImmediatePropagation)(event); // required by HandsontableEditor
    }
};
