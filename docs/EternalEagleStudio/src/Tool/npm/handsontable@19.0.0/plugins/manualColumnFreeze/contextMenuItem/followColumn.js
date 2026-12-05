"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "followColumn", {
    enumerable: true,
    get: function() {
        return followColumn;
    }
});
function followColumn(hot, column, action) {
    const physicalColumn = hot.toPhysicalColumn(column);
    const range = hot.getSelectedRangeLast();
    const wasSelectedByHeader = hot.selection.isSelectedByColumnHeader();
    action();
    const newColumn = physicalColumn === null ? null : hot.toVisualColumn(physicalColumn);
    if (!range || newColumn === null || newColumn === column) {
        return;
    }
    // Both selections reset the focus to their first cell, so it is put back on the row it was on: a keyboard user
    // who froze from a header stays on the header (`navigableHeaders`), and one inside a range stays on their row.
    const focusRow = range.highlight.row;
    if (wasSelectedByHeader) {
        hot.selectColumns(newColumn, newColumn, focusRow ?? 0);
    } else {
        hot.selectCells([
            [
                range.from.row,
                newColumn,
                range.to.row,
                newColumn
            ]
        ]);
        const focus = range.highlight.clone();
        focus.col = newColumn;
        hot.selection.setRangeFocus(focus);
    }
}
