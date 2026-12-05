"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "coveredCellFormatting", {
    enumerable: true,
    get: function() {
        return coveredCellFormatting;
    }
});
/**
 * Two borders merged side by side, `over` winning a side both set. `null` when neither sets one.
 */ function mergeBorders(under, over) {
    if (!under) {
        return over;
    }
    return over ? {
        ...under,
        ...over
    } : under;
}
/**
 * Whether a cell carries no formatting of its own.
 */ function isUnformatted(cell) {
    return !cell || cell.numFmt === null && cell.style === null && cell.locked === null;
}
function coveredCellFormatting(master, covered) {
    if (isUnformatted(covered)) {
        return {
            numFmt: master?.numFmt ?? null,
            style: master?.style ?? null,
            locked: master?.locked ?? null
        };
    }
    const own = covered;
    const border = mergeBorders(own.style?.border ?? null, master?.style?.border ?? null);
    const fill = master?.style?.fill ?? own.style?.fill ?? null;
    const alignment = own.style?.alignment ?? null;
    const font = own.style?.font ?? null;
    const style = border || fill || alignment || font ? {
        alignment,
        font,
        fill,
        border
    } : null;
    return {
        numFmt: own.numFmt,
        style,
        locked: own.locked
    };
}
