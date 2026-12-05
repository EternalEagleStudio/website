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
const _getLastScrollableColumn = require("../getLastScrollableColumn");
const command = {
    name: 'extendCellsSelectionToMostInlineEnd',
    callback (hot) {
        const { selection } = hot;
        const activeRange = hot.getSelectedRangeActive();
        if (!activeRange) {
            return;
        }
        const { highlight, from, to } = activeRange;
        if (!selection.isSelectedByRowHeader() && !selection.isSelectedByCorner() && highlight.isCell()) {
            const column = (0, _getLastScrollableColumn.getLastScrollableColumn)(hot);
            // The start and end columns cover the grid, so there is no column to extend the selection to.
            if (column === null && (hot.getSettings().fixedColumnsEnd ?? 0) > 0) {
                return;
            }
            const newFrom = from.clone();
            newFrom.col = highlight.col;
            selection.markSource('keyboard');
            selection.setRangeStart(newFrom, undefined, false, highlight.clone());
            selection.setRangeEnd(hot._createCellCoords(to.row ?? 0, column ?? 0));
            selection.markEndSource();
        }
    }
};
