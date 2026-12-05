"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "getLastScrollableColumn", {
    enumerable: true,
    get: function() {
        return getLastScrollableColumn;
    }
});
function getLastScrollableColumn(hot) {
    const totalColumns = hot.countCols();
    const fixedColumnsEnd = hot.view.countFixedColumnsEnd();
    const column = hot.columnIndexMapper.getNearestNotHiddenIndex(totalColumns - fixedColumnsEnd - 1, -1);
    // Without end columns the answer is the grid's last not hidden column, whatever the start columns cover.
    if (fixedColumnsEnd === 0) {
        return column;
    }
    // The start and end columns cover the grid: what is left is a start column, not a column that scrolls.
    return column !== null && column >= hot.view.countFixedColumnsStart() ? column : null;
}
