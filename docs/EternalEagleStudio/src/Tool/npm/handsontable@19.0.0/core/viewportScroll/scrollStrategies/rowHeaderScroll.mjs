import { scrollViewportThenWindow, createScrollTargetCalculator } from '../utils.mjs';
/**
 * Scroll strategy for row header selection.
 *
 * @param {Core} hot Handsontable instance.
 * @returns {function(): function(CellCoords): void}
 */ export function rowHeaderScrollStrategy(hot) {
    return (cellCoords)=>{
        const scrollRowTarget = createScrollTargetCalculator(hot).getComputedRowTarget(cellCoords);
        scrollViewportThenWindow(hot, {
            row: scrollRowTarget
        }, ()=>{
            const hasRowHeaders = !!hot.getSettings().rowHeaders;
            return hot.getCell(scrollRowTarget, hasRowHeaders ? -1 : 0, true);
        });
    };
}
