"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "collectAdjacentHiddenPhysicalIndexes", {
    enumerable: true,
    get: function() {
        return collectAdjacentHiddenPhysicalIndexes;
    }
});
const _array = require("../helpers/array");
function collectAdjacentHiddenPhysicalIndexes(visualIndex, visualCount, notTrimmedIndexes, hiddenPhysicalIndexes, target = []) {
    const leftPhysicalIndexes = [];
    for(let visual = visualIndex - 1; visual >= 0; visual -= 1){
        const physical = notTrimmedIndexes[visual];
        if (typeof physical !== 'number' || !hiddenPhysicalIndexes.has(physical)) {
            break;
        }
        leftPhysicalIndexes.push(physical);
    }
    // Reverse after the left walk so visual order is preserved without an indexed copy loop
    // (typescript:S4138) and without `push(...array)` (stack overflow on a long stretch).
    // Keep `reverse()` in its own statement (typescript:S4043).
    leftPhysicalIndexes.reverse();
    (0, _array.arrayEach)(leftPhysicalIndexes, (physical)=>{
        target.push(physical);
    });
    for(let visual = visualIndex + 1; visual < visualCount; visual += 1){
        const physical = notTrimmedIndexes[visual];
        if (typeof physical !== 'number' || !hiddenPhysicalIndexes.has(physical)) {
            break;
        }
        target.push(physical);
    }
    return target;
}
