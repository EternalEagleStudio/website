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
    get RENDERER_TYPE () {
        return RENDERER_TYPE;
    },
    get numericRenderer () {
        return numericRenderer;
    },
    get valueFormatter () {
        return valueFormatter;
    }
});
const _textRenderer = require("../textRenderer");
const _number = require("../../helpers/number");
const _element = require("../../helpers/dom/element");
const _rendererClassNames = require("../../helpers/rendererClassNames");
const _console = require("../../helpers/console");
const _utils = require("./utils");
const RENDERER_TYPE = 'numeric';
const unsupportedFormatMessageShown = new WeakSet();
function valueFormatter(value, cellProperties) {
    if ((0, _number.isNumeric)(value)) {
        value = (0, _utils.intlFormatter)(value, cellProperties);
    }
    return value;
}
function numericRenderer(hotInstance, TD, row, col, prop, value, cellProperties) {
    const numericFormat = cellProperties.numericFormat;
    const hasUnsupportedFormat = numericFormat?.pattern !== undefined || numericFormat?.culture !== undefined;
    if (hasUnsupportedFormat) {
        const instance = cellProperties.instance;
        if (!unsupportedFormatMessageShown.has(instance)) {
            unsupportedFormatMessageShown.add(instance);
            (0, _console.warn)('The numericFormat.pattern and numericFormat.culture options are not supported. ' + 'Use Intl.NumberFormat options instead (numericFormat: { style, currency, ... }).');
        }
    }
    // `numericRenderer` only ever runs for a cell already configured numeric (`type: 'numeric'` or
    // `renderer: 'numeric'`), so the alignment/class marker applies unconditionally here — it must not
    // be re-derived from the cell's VALUE, or a numeric-typed cell holding `null`/`undefined`/text never
    // gets marked as numeric even though `getCellMeta().type` says it is (DEV-135).
    //
    // `className` is publicly typed `string | string[]`. `normalizeClassNames()` returns a fresh
    // array on both branches, so the pushes below cannot reach a grid-level or column-level array -
    // that is one instance shared by every cell through the cell meta prototype chain.
    const classArr = (0, _element.normalizeClassNames)(cellProperties.className);
    const addedClassNames = [];
    if (classArr.indexOf('htLeft') < 0 && classArr.indexOf('htCenter') < 0 && classArr.indexOf('htRight') < 0 && classArr.indexOf('htJustify') < 0) {
        classArr.push('htRight');
        addedClassNames.push('htRight');
    }
    if (classArr.indexOf('htNumeric') < 0) {
        classArr.push('htNumeric');
        addedClassNames.push('htNumeric');
    }
    // Gate the write on actually having changed something — rewriting the array into a string on
    // every render would replay a user-defined array `className` as a baked-in string the next time
    // `updateSettings` reads it back (see `handsontable/AGENTS.md`, cell `className` rules).
    if (addedClassNames.length > 0) {
        cellProperties.className = classArr.join(' ');
        // Keep a record of what the renderer added, so a replay of the user's `className` after a
        // cache reset drops it and a cell that stops being numeric does not keep it.
        (0, _rendererClassNames.recordRendererClassNames)(cellProperties, addedClassNames);
    }
    TD.dir = 'ltr';
    _textRenderer.textRenderer.apply(this, [
        hotInstance,
        TD,
        row,
        col,
        prop,
        value,
        cellProperties
    ]);
}
numericRenderer.valueFormatter = valueFormatter;
numericRenderer.RENDERER_TYPE = RENDERER_TYPE;
