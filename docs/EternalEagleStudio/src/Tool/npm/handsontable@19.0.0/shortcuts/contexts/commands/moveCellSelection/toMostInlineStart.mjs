export const command = {
    name: 'moveCellSelectionToMostInlineStart',
    callback (hot) {
        const { selection, columnIndexMapper } = hot;
        const fixedColumns = hot.view.countFixedColumnsStart();
        const row = hot.getSelectedRangeActive()?.highlight.row ?? 0;
        const column = columnIndexMapper.getNearestNotHiddenIndex(fixedColumns, 1);
        selection.markSource('keyboard');
        selection.setRangeStart(hot._createCellCoords(row, column ?? 0));
        selection.markEndSource();
    }
};
