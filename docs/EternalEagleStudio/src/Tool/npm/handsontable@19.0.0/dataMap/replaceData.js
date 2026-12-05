"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "replaceData", {
    enumerable: true,
    get: function() {
        return replaceData;
    }
});
const _string = require("../helpers/string");
const _function = require("../helpers/function");
const _dataMap = /*#__PURE__*/ _interop_require_default(require("./dataMap"));
const _object = require("../helpers/object");
const _element = require("../helpers/dom/element");
const _a11y = require("../helpers/a11y");
const _sourceDataValidator = require("./sourceDataValidator");
const _errors = require("../helpers/errors");
const _mixed = require("../helpers/mixed");
const _console = require("../helpers/console");
const _data = require("../helpers/data");
function _interop_require_default(obj) {
    return obj && obj.__esModule ? obj : {
        default: obj
    };
}
/**
 * Builds the initial empty dataset rows when `data` is `null`.
 *
 * @param {HotInstance} hotInstance The Handsontable instance.
 * @param {DataMap} newDataMap The newly created DataMap instance.
 * @param {object} tableMeta The current table settings.
 * @returns {unknown[]} The generated data array.
 */ function buildNullData(hotInstance, newDataMap, tableMeta) {
    const dataSchema = newDataMap.getSchema();
    const data = [];
    for(let r = 0, rlen = tableMeta.startRows; r < rlen; r++){
        let row;
        if ((hotInstance.dataType === 'object' || hotInstance.dataType === 'function') && tableMeta.dataSchema) {
            row = (0, _object.deepClone)(dataSchema);
        } else if (hotInstance.dataType === 'array') {
            row = (0, _object.deepClone)(dataSchema[0]);
        } else {
            row = [];
            for(let c = 0, clen = tableMeta.startCols; c < clen; c++){
                row.push(null);
            }
        }
        data.push(row);
    }
    return data;
}
/**
 * Warns, once per instance, when the loaded dataset resolves to rows with no columns and nothing in the
 * configuration declares any.
 *
 * Without `columns` or `dataSchema`, the column count is read from the first data row alone. A first
 * row that is empty or not a row at all (`[null]`, `[{}]`, `[[], [1, 2]]`) therefore leaves a grid
 * that displays rows with no cells, and says nothing about it.
 *
 * The degenerate shape stays supported, so this only warns. Three cases stay silent:
 * - An empty `data: []`. Any rows the grid has then come from `minRows` or `minSpareRows`, not from
 * the user's data, and an empty dataset is how a grid is bootstrapped.
 * - An array-of-arrays grid whose rows are all empty (`[[]]`), while `allowInsertColumn` is on:
 * writing to it creates the columns (`applyChanges()` in `core.ts` is gated on that option).
 * - Any grid that ends up with columns, including through `minCols` or `minSpareCols`.
 *
 * An object-rowed grid cannot gain a column, and a later row with values means data the grid does not
 * display, so both are warned about.
 *
 * @param {HotInstance} hotInstance The Handsontable instance.
 * @param {unknown[]} data The loaded dataset.
 * @param {number} loadedRowsCount The number of rows in `data` as it was passed in, before
 * `minRows` and `minSpareRows` added any.
 */ function warnAboutUndetectableColumns(hotInstance, data, loadedRowsCount) {
    const { columns, dataSchema, maxCols, allowInsertColumn } = hotInstance.getSettings();
    // Mirrors what `Core#getInitialColumnCount()` counts as configured: only an array or a function
    // `columns`, and a `dataSchema` other than `null`. Any other value still leaves the column count
    // to the first data row, so it must not silence the warning.
    const declaresColumns = Array.isArray(columns) || (0, _function.isFunction)(columns);
    const declaresSchema = (0, _mixed.isDefined)(dataSchema) && dataSchema !== null;
    if (loadedRowsCount === 0 || hotInstance.countSourceRows() === 0 || hotInstance.columnIndexMapper.getNumberOfIndexes() > 0 || declaresColumns || declaresSchema || maxCols === 0) {
        return;
    }
    // An index loop, not `data.some()`: `data` may be a duck-typed collection (`push` and `splice`
    // are all `replaceData()` checks for), with no Array methods of its own.
    let hidesValues = false;
    for(let index = 1; index < data.length && !hidesValues; index++){
        hidesValues = (0, _data.countFirstRowKeys)([
            data[index]
        ]) > 0;
    }
    if (hotInstance.dataType === 'array' && !hidesValues && allowInsertColumn) {
        return;
    }
    const hiddenFieldsNote = hidesValues ? ', while later rows have fields that no column displays' : '';
    (0, _console.warnOnce)(hotInstance, 'replaceData.undetectableColumns', 'Handsontable found no columns in the data source, so the grid displays rows with no cells. ' + 'Without the `columns` or `dataSchema` option, the number of columns is read from the first ' + `row of \`data\`, and it has no fields${hiddenFieldsNote}. Define the columns with the ` + '`columns` or `dataSchema` option, or start `data` with a row that contains every field.');
}
/**
 * Loads new data to Handsontable.
 *
 * The source-data validators are skipped while `Core#_applySettingsAndData()` loads the data: a `columns`
 * function reaches the column meta only in its meta phase, after the load, so the call runs them itself then.
 *
 * @private
 * @param {Array} data Array of arrays or array of objects containing data.
 * @param {Function} setDataMapFunction Function that updates the datamap instance.
 * @param {Function} callbackFunction Function that takes care of updating Handsontable to the new dataset. Called
 * right before the `after-` hooks.
 * @param {object} config The configuration object containing all the needed dependency references and information.
 * @param {Handsontable.Core} config.hotInstance The Handsontable instance.
 * @param {DataMap} config.dataMap The current `dataMap` instance.
 * @param {DataSource} config.dataSource The current `dataSource` instance.
 * @param {string} config.internalSource The immediate internal source of the `replaceData` call.
 * @param {string} config.source The source of the call.
 * @param {boolean} config.firstRun `true` if it's a first call in the Handsontable lifecycle, `false` otherwise.
 * @param {Function} config.beforeRender Called before the `afterChange` hook and the render that end a call made after
 * the first run.
 * @fires Hooks#beforeLoadData
 * @fires Hooks#beforeUpdateData
 * @fires Hooks#afterLoadData
 * @fires Hooks#afterUpdateData
 * @fires Hooks#afterChange
 */ function replaceData(data, setDataMapFunction, callbackFunction, config) {
    const { hotInstance, dataMap, dataSource, internalSource, source, metaManager, firstRun, beforeRender } = config;
    const capitalizedInternalSource = (0, _string.toUpperCaseFirst)(internalSource);
    const tableMeta = hotInstance.getSettings();
    if (Array.isArray(tableMeta.dataSchema)) {
        hotInstance.dataType = 'array';
    } else if ((0, _function.isFunction)(tableMeta.dataSchema)) {
        hotInstance.dataType = 'function';
    } else {
        hotInstance.dataType = 'object';
    }
    if (dataMap) {
        dataMap.destroy();
    }
    data = hotInstance.runHooks(`before${capitalizedInternalSource}`, data, firstRun, source);
    const newDataMap = new _dataMap.default(hotInstance, data, metaManager);
    // We need to apply the new dataMap immediately, because of some asynchronous logic in the
    // `autoRowSize`/`autoColumnSize` plugins.
    setDataMapFunction(newDataMap);
    if (typeof data === 'object' && data !== null) {
        if (!(data.push && data.splice)) {
            // when data is not an array, attempt to make a single-row array of it
            // eslint-disable-next-line no-param-reassign
            data = [
                data
            ];
        }
    } else if (data === null) {
        // eslint-disable-next-line no-param-reassign
        data = buildNullData(hotInstance, newDataMap, tableMeta);
    } else {
        (0, _errors.throwWithCause)(`${internalSource} only accepts array of objects or array of arrays (${typeof data} given)`);
    }
    if (Array.isArray(data[0])) {
        hotInstance.dataType = 'array';
    }
    tableMeta.data = data;
    newDataMap.dataSource = data;
    dataSource.data = data;
    dataSource.dataType = hotInstance.dataType;
    dataSource.colToProp = (column)=>newDataMap.colToProp(column);
    dataSource.propToCol = (prop)=>newDataMap.propToCol(prop);
    dataSource.countCachedColumns = newDataMap.countCachedColumns.bind(newDataMap);
    // Read before the callback: `adjustRowsAndCols()` in it pushes `minRows` and `minSpareRows` rows
    // into the same array.
    const loadedRowsCount = data.length;
    // Run the logic for reassuring that the table structure fits the new dataset.
    callbackFunction(newDataMap);
    // After the callback, because `adjustRowsAndCols()` in it applies `minCols` and `minSpareCols`.
    warnAboutUndetectableColumns(hotInstance, data, loadedRowsCount);
    if (!firstRun && !hotInstance._isDataWorkDeferred()) {
        (0, _sourceDataValidator.runSourceDataValidators)(hotInstance, internalSource);
    }
    hotInstance.runHooks(`after${capitalizedInternalSource}`, data, firstRun, source);
    // TODO: rethink the way the `afterChange` hook is being run here in the core `init` method.
    if (!firstRun) {
        beforeRender();
        hotInstance.runHooks('afterChange', null, internalSource);
        // An `afterChange` listener can make a plugin owe a step too (an `updateSettings()` nested in this load),
        // and that step cannot run before the load's pass closes, which is after this render.
        beforeRender();
        hotInstance.render();
    }
    if (hotInstance.getSettings().ariaTags) {
        (0, _element.setAttribute)(hotInstance.rootElement, [
            (0, _a11y.A11Y_ROWCOUNT)(-1)
        ]);
    }
}
