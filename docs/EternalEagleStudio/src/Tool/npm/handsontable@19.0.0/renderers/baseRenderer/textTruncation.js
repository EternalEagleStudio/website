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
    get LINE_CLAMP_CSS_VARIABLE () {
        return LINE_CLAMP_CSS_VARIABLE;
    },
    get LINE_CLAMP_WRAPPER_CLASS_NAME () {
        return LINE_CLAMP_WRAPPER_CLASS_NAME;
    },
    get TEXT_ELLIPSIS_CLASS_NAME () {
        return TEXT_ELLIPSIS_CLASS_NAME;
    },
    get TEXT_LINE_CLAMP_CLASS_NAME () {
        return TEXT_LINE_CLAMP_CLASS_NAME;
    },
    get getTextTruncation () {
        return getTextTruncation;
    }
});
const TEXT_ELLIPSIS_CLASS_NAME = 'htTextEllipsis';
const TEXT_LINE_CLAMP_CLASS_NAME = 'htTextLineClamp';
const LINE_CLAMP_WRAPPER_CLASS_NAME = 'htLineClamp';
const LINE_CLAMP_CSS_VARIABLE = '--ht-text-line-clamp';
const NO_TRUNCATION = Object.freeze({
    mode: 'none'
});
const ELLIPSIS_TRUNCATION = Object.freeze({
    mode: 'ellipsis'
});
/**
 * The clamp results, kept by line count. The option is read twice per cell on every draw (and once more
 * per AutoRowSize sample), so a result is built once per distinct number instead of once per read.
 */ const clampCache = new Map();
function getTextTruncation(cellProperties) {
    const option = cellProperties.textEllipsis;
    if (typeof option === 'number') {
        if (!Number.isInteger(option) || option < 1) {
            return NO_TRUNCATION;
        }
        if (option === 1 || cellProperties.wordWrap === false) {
            return ELLIPSIS_TRUNCATION;
        }
        let clamp = clampCache.get(option);
        if (clamp === undefined) {
            clamp = Object.freeze({
                mode: 'clamp',
                lines: option
            });
            clampCache.set(option, clamp);
        }
        return clamp;
    }
    return option ? ELLIPSIS_TRUNCATION : NO_TRUNCATION;
}
