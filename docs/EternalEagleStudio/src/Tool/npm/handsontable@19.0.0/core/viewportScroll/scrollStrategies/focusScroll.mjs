import { scrollViewportThenWindow } from '../utils.mjs';
/**
 * Scroll strategy for changed the focus position of the selection.
 *
 * @param {Core} hot Handsontable instance.
 * @returns {function(): function(CellCoords): void}
 */ export function focusScrollStrategy(hot) {
    return (cellCoords)=>{
        scrollViewportThenWindow(hot, cellCoords.toObject(), ()=>{
            const activeRange = hot.getSelectedRangeActive();
            if (!activeRange) {
                return null;
            }
            const { row, col } = activeRange.highlight;
            return row !== null && col !== null ? hot.getCell(row, col, true) : null;
        });
    };
}
