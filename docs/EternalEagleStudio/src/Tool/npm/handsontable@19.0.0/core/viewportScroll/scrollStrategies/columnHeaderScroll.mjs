import { scrollViewportThenWindow, createScrollTargetCalculator } from '../utils.mjs';
/**
 * Scroll strategy for column header selection.
 *
 * @param {Core} hot Handsontable instance.
 * @returns {function(): function(CellCoords): void}
 */ export function columnHeaderScrollStrategy(hot) {
    return (cellCoords)=>{
        const scrollColumnTarget = createScrollTargetCalculator(hot).getComputedColumnTarget(cellCoords);
        scrollViewportThenWindow(hot, {
            col: scrollColumnTarget
        }, ()=>{
            const hasColumnHeaders = !!hot.getSettings().colHeaders;
            return hot.getCell(hasColumnHeaders ? -1 : 0, scrollColumnTarget, true);
        });
    };
}
