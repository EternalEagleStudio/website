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
    name: 'moveCellSelectionToMostInlineEnd',
    callback (hot) {
        const { selection } = hot;
        const column = (0, _getLastScrollableColumn.getLastScrollableColumn)(hot);
        // The start and end columns cover the grid, so there is no column to move the selection to.
        if (column === null && (hot.getSettings().fixedColumnsEnd ?? 0) > 0) {
            return;
        }
        selection.markSource('keyboard');
        selection.setRangeStart(hot._createCellCoords(hot.getSelectedRangeActive()?.highlight.row ?? 0, column ?? 0));
        selection.markEndSource();
    }
};
