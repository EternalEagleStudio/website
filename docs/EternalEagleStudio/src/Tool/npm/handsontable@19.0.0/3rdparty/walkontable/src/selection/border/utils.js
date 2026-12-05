"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
function _export(target, all) {
    for(var name in all)Object.defineProperty(target, name, {
        enumerable: true,
        get: Object.getOwnPropertyDescriptor(all, name).get
    });
}
_export(exports, {
    get getBorderSettingsProperty () {
        return getBorderSettingsProperty;
    },
    get getCornerStyle () {
        return getCornerStyle;
    },
    get getEdgesInsideBlock () {
        return getEdgesInsideBlock;
    },
    get isHeaderPlaceholder () {
        return isHeaderPlaceholder;
    },
    get lookupSelectionHeader () {
        return lookupSelectionHeader;
    },
    get measureHeaderSelectionBox () {
        return measureHeaderSelectionBox;
    },
    get resolveBlockExtent () {
        return resolveBlockExtent;
    },
    get resolveHeaderLevel () {
        return resolveHeaderLevel;
    },
    get standsBelowColumnHeader () {
        return standsBelowColumnHeader;
    }
});
const getCornerStyle = (wot)=>{
    const stylesHandler = wot.wtSettings.getSetting('stylesHandler');
    const cornerSizeFromVar = stylesHandler.getCSSVariableValue('cell-autofill-size');
    const cornerBorderWidthFromVar = stylesHandler.getCSSVariableValue('cell-autofill-border-width');
    const cornerColorFromVar = stylesHandler.getCSSVariableValue('cell-autofill-border-color');
    return Object.freeze({
        width: cornerSizeFromVar,
        height: cornerSizeFromVar,
        borderWidth: cornerBorderWidthFromVar,
        borderStyle: 'solid',
        borderColor: cornerColorFromVar
    });
};
function getBorderSettingsProperty(sideSettings, property, fallbackBorder) {
    return sideSettings?.[property] ?? fallbackBorder?.[property];
}
const resolveHeaderLevel = (headerCount, headerIndex)=>{
    if (headerIndex < 0) {
        return headerCount + headerIndex;
    }
    return headerCount - 1;
};
const isHeaderPlaceholder = (header, sizeFn)=>{
    return !!header && sizeFn(header) === 0;
};
const lookupSelectionHeader = (getHeader, index, preferredLevel, closestLevel, sizeFn)=>{
    const preferred = getHeader(index, preferredLevel);
    if (preferred && !isHeaderPlaceholder(preferred, sizeFn)) {
        return preferred;
    }
    if (preferredLevel === closestLevel) {
        return undefined;
    }
    const closest = getHeader(index, closestLevel);
    if (closest && !isHeaderPlaceholder(closest, sizeFn)) {
        return closest;
    }
    return undefined;
};
const measureHeaderSelectionBox = (axis, startEdge, endEdge, startSize, endSize, containerEdge, isRtl, containerWidth)=>{
    if (axis === 'columns' && isRtl) {
        const startInlineEnd = startEdge + startSize;
        return [
            containerEdge + containerWidth - startInlineEnd - 1,
            startInlineEnd - endEdge
        ];
    }
    return [
        startEdge - containerEdge - 1,
        endEdge + endSize - startEdge
    ];
};
const standsBelowColumnHeader = (cellElement)=>{
    const row = cellElement.parentElement;
    if (!row || row.previousElementSibling) {
        return false;
    }
    const sectionSibling = row.parentElement?.previousElementSibling;
    return sectionSibling?.nodeName === 'THEAD' && sectionSibling.hasChildNodes();
};
const getEdgesInsideBlock = (blockExtent, band)=>{
    const [fromRow, fromColumn, toRow, toColumn] = blockExtent;
    return {
        top: fromRow < band.firstRow,
        bottom: toRow > band.lastRow,
        start: fromColumn < band.firstColumn,
        end: toColumn > band.lastColumn
    };
};
const resolveBlockExtent = (hookResult)=>{
    if (!Array.isArray(hookResult) || !Number.isInteger(hookResult[2]) || !Number.isInteger(hookResult[3])) {
        return null;
    }
    return hookResult;
};
