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
    get freeNumberedSheetName () {
        return freeNumberedSheetName;
    },
    get isSameSheetName () {
        return isSameSheetName;
    },
    get planEngineWorkbook () {
        return planEngineWorkbook;
    }
});
const _utils = require("../formulas/utils");
function isSameSheetName(first, second) {
    return first.toLowerCase() === second.toLowerCase();
}
function freeNumberedSheetName(requested, isTaken) {
    let candidate = requested;
    let counter = 2;
    while(isTaken(candidate)){
        candidate = `${requested} (${counter})`;
        counter += 1;
    }
    return candidate;
}
/**
 * Returns the tab settings that bind a tab to the engine sheet `sheetName`, on top of the grid-level
 * `formulas` object.
 *
 * @param {object} formulas The grid-level `formulas` setting.
 * @param {string} sheetName The engine sheet name.
 * @returns {object}
 */ function boundSettings(formulas, sheetName) {
    return {
        formulas: {
            ...formulas,
            sheetName
        }
    };
}
/**
 * Returns the content of an engine sheet as tab data: every row as long as the widest one, and
 * `undefined` for an empty sheet, so the tab gets the blank data a new sheet gets.
 *
 * @param {object} engine The engine.
 * @param {string} name The engine sheet name.
 * @returns {Array|undefined}
 */ function readSheetData(engine, name) {
    const sheetId = engine.getSheetId(name);
    const rows = typeof sheetId === 'number' ? engine.getSheetSerialized(sheetId) : [];
    return rows.length > 0 ? (0, _utils.padRowsToWidestRow)(rows.map((row)=>row.slice())) : undefined;
}
/**
 * Returns the sheet name the grid-level `formulas` object names, or `null` without one.
 *
 * @param {object} formulas The grid-level `formulas` setting.
 * @returns {string|null}
 */ function requestedSheetName(formulas) {
    return typeof formulas.sheetName === 'string' && formulas.sheetName !== '' ? formulas.sheetName : null;
}
/**
 * Binds the grid's `data` to a tab and opens it: the listed engine sheet at `namedIndex` (its content is
 * replaced on load, and it keeps its place), or else a new tab added last, where the engine adds its sheet.
 *
 * @param {object} input The plan inputs.
 * @param {Array} entries The engine sheet tabs.
 * @param {number} namedIndex The position of the `sheetName` sheet in `entries`, or -1.
 * @returns {object}
 */ function planDataTab(input, entries, namedIndex) {
    const { engine, formulas, data, defaultName } = input;
    if (namedIndex !== -1) {
        const { name } = entries[namedIndex];
        entries[namedIndex] = {
            name,
            data: data,
            settings: boundSettings(formulas, name)
        };
        return {
            entries,
            openingIndex: namedIndex,
            missingSheetName: null,
            boundElsewhereSheetName: null
        };
    }
    const engineNames = engine.getSheetNames();
    const name = requestedSheetName(formulas) ?? freeNumberedSheetName(defaultName, (candidate)=>engineNames.some((taken)=>isSameSheetName(taken, candidate)));
    entries.push({
        name,
        data: data,
        settings: boundSettings(formulas, name)
    });
    return {
        entries,
        openingIndex: entries.length - 1,
        missingSheetName: null,
        boundElsewhereSheetName: null
    };
}
function planEngineWorkbook(input) {
    const { engine, formulas, data, activeSheet, excludedNames = [] } = input;
    const names = engine.getSheetNames().filter((name)=>!excludedNames.some((excluded)=>isSameSheetName(excluded, name)));
    const entries = names.map((name)=>({
            name,
            data: readSheetData(engine, name),
            settings: boundSettings(formulas, name)
        }));
    const sheetName = requestedSheetName(formulas);
    if (sheetName !== null && excludedNames.some((excluded)=>isSameSheetName(excluded, sheetName))) {
        return {
            entries,
            openingIndex: 0,
            missingSheetName: null,
            boundElsewhereSheetName: sheetName
        };
    }
    const namedIndex = sheetName === null ? -1 : names.findIndex((name)=>isSameSheetName(name, sheetName));
    if (Array.isArray(data)) {
        return planDataTab(input, entries, namedIndex);
    }
    if (sheetName !== null) {
        return {
            entries,
            openingIndex: namedIndex === -1 ? 0 : namedIndex,
            missingSheetName: namedIndex === -1 ? sheetName : null,
            boundElsewhereSheetName: null
        };
    }
    const openingIndex = Number.isInteger(activeSheet) && activeSheet >= 0 && activeSheet < entries.length ? activeSheet : 0;
    return {
        entries,
        openingIndex,
        missingSheetName: null,
        boundElsewhereSheetName: null
    };
}
