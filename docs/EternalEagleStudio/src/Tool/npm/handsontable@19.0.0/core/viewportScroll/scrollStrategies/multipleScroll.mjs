import { scrollViewportThenWindow, createScrollTargetCalculator } from '../utils.mjs';
/**
 * Scroll strategy for multiple selections.
 *
 * @param {Core} hot Handsontable instance.
 * @returns {function(): function(CellCoords): void}
 */ export function multipleScrollStrategy(hot) {
    return (cellCoords)=>{
        const scrollTargetCalc = createScrollTargetCalculator(hot);
        const targetScroll = {
            row: scrollTargetCalc.getComputedRowTarget(cellCoords),
            col: scrollTargetCalc.getComputedColumnTarget(cellCoords)
        };
        scrollViewportThenWindow(hot, targetScroll, ()=>{
            const { row, col } = targetScroll;
            return hot.getCell(row, col, true);
        });
    };
}
