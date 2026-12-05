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
    name: 'moveCellSelectionToMostBottomInlineEnd',
    callback (hot) {
        const { selection, rowIndexMapper } = hot;
        const fixedRows = hot.view.countFixedRowsBottom();
        const row = rowIndexMapper.getNearestNotHiddenIndex(hot.countRows() - fixedRows - 1, -1);
        const column = (0, _getLastScrollableColumn.getLastScrollableColumn)(hot);
        // The start and end columns cover the grid, so there is no column to move the selection to.
        if (column === null && (hot.getSettings().fixedColumnsEnd ?? 0) > 0) {
            return;
        }
        selection.markSource('keyboard');
        selection.setRangeStart(hot._createCellCoords(row ?? -1, column ?? -1));
        selection.markEndSource();
    }
};
