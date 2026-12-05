/*!
 * Copyright (c) HANDSONCODE sp. z o. o.
 *
 * HANDSONTABLE is a software distributed by HANDSONCODE sp. z o. o., a Polish corporation based in
 * Gdynia, Poland, at Aleja Zwyciestwa 96-98, registered by the District Court in Gdansk under number
 * 538651, EU tax ID number: PL5862294002, share capital: PLN 67,200.00.
 *
 * This software is protected by applicable copyright laws, including international treaties, and dual-
 * licensed - depending on whether your use for commercial purposes, meaning intended for or
 * resulting in commercial advantage or monetary compensation, or not.
 *
 * If your use is strictly personal or solely for evaluation purposes, meaning for the purposes of testing
 * the suitability, performance, and usefulness of this software outside the production environment,
 * you agree to be bound by the terms included in the "handsontable-non-commercial-license.pdf" file.
 *
 * Your use of this software for commercial purposes is subject to the terms included in an applicable
 * license agreement.
 *
 * In any case, you must not make any such use of this software as to develop software which may be
 * considered competitive with this software.
 *
 * UNLESS EXPRESSLY AGREED OTHERWISE, HANDSONCODE PROVIDES THIS SOFTWARE ON AN "AS IS"
 * BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, AND IN NO EVENT AND UNDER NO
 * LEGAL THEORY, SHALL HANDSONCODE BE LIABLE TO YOU FOR DAMAGES, INCLUDING ANY DIRECT,
 * INDIRECT, SPECIAL, INCIDENTAL, OR CONSEQUENTIAL DAMAGES OF ANY CHARACTER ARISING FROM
 * USE OR INABILITY TO USE THIS SOFTWARE.
 *
 * Version: 19.0.0
 * Release date: 26/11/2026 (built at 26/11/2026 12:22:31)
 */
(function webpackUniversalModuleDefinition(root, factory) {

      if(typeof exports === 'object' && typeof module === 'object') {
          module.exports = factory();
      }else if(typeof define === 'function' && define.amd) {
          
          define([], factory);

          } else {
          var a = factory();

          for(var i in a) (typeof exports === 'object' ? exports : root)[i] = a[i];

      }

      })(typeof self !== 'undefined' ? self : this, () => {
          return (() => {
"use strict";
var __webpack_modules__ = ({
5(__unused_rspack_module, __webpack_exports__, __webpack_require__) {
__webpack_require__.r(__webpack_exports__);
__webpack_require__.d(__webpack_exports__, {
  arrayAvg: () => (arrayAvg),
  arrayEach: () => (arrayEach),
  arrayFilter: () => (arrayFilter),
  arrayFlatten: () => (arrayFlatten),
  arrayMap: () => (arrayMap),
  arrayMax: () => (arrayMax),
  arrayMin: () => (arrayMin),
  arrayReduce: () => (arrayReduce),
  arraySum: () => (arraySum),
  arrayToString: () => (arrayToString),
  arrayUnique: () => (arrayUnique),
  extendArray: () => (extendArray),
  getDifferenceOfArrays: () => (getDifferenceOfArrays),
  getIntersectionOfArrays: () => (getIntersectionOfArrays),
  getUnionOfArrays: () => (getUnionOfArrays),
  insertValuesInPlace: () => (insertValuesInPlace),
  pivot: () => (pivot),
  removeIndexesInPlace: () => (removeIndexesInPlace),
  stringToArray: () => (stringToArray),
  to2dArray: () => (to2dArray)
});
/**
 * @param {Array} arr An array to process.
 */ function to2dArray(arr) {
    const ilen = arr.length;
    let i = 0;
    while(i < ilen){
        arr[i] = [
            arr[i]
        ];
        i += 1;
    }
}
/**
 * @param {Array} arr An array to extend.
 * @param {Array} extension The data to extend from.
 */ function extendArray(arr, extension) {
    const ilen = extension.length;
    let i = 0;
    while(i < ilen){
        arr.push(extension[i]);
        i += 1;
    }
}
/**
 * Transposes a two-dimensional array, turning its rows into columns.
 *
 * The rows may differ in length. The widest row decides how many columns come out, and a shorter
 * row yields the empty-cell value (`null`) for the positions it does not reach.
 *
 * The output holds `null` wherever the input held `undefined`, including in a full-width row, so
 * that every returned row is dense.
 *
 * @param {Array} arr An array to pivot.
 * @returns {Array}
 */ function pivot(arr) {
    const pivotedArr = [];
    if (!arr || arr.length === 0) {
        return pivotedArr;
    }
    const rowCount = arr.length;
    let colCount = 0;
    // The widest row decides the width. Taking it from the first row alone silently drops every
    // cell past that width, which is data loss for a ragged input.
    for(let i = 0; i < rowCount; i++){
        const row = arr[i];
        if (row && row.length > colCount) {
            colCount = row.length;
        }
    }
    for(let j = 0; j < colCount; j++){
        const pivotedRow = new Array(rowCount);
        for(let i = 0; i < rowCount; i++){
            const row = arr[i];
            const value = row ? row[j] : undefined;
            // A row shorter than the widest one has no value here. Keep the output dense with the
            // empty-cell value rather than leaving a hole for the caller to trip over.
            pivotedRow[i] = value === undefined ? null : value;
        }
        pivotedArr[j] = pivotedRow;
    }
    return pivotedArr;
}
/**
 * A specialized version of `.reduce` for arrays without support for callback
 * shorthands and `this` binding.
 *
 * {@link https://github.com/lodash/lodash/blob/master/lodash.js}.
 *
 * @param {Array} array The array to iterate over.
 * @param {Function} iteratee The function invoked per iteration.
 * @param {A} [accumulator] The initial value.
 * @param {boolean} [initFromArray] Specify using the first element of `array` as the initial value.
 * @returns {A} Returns the accumulated value.
 */ function arrayReduce(array, iteratee, accumulator, initFromArray) {
    let index = -1;
    const iterable = Array.isArray(array) ? array : Array.from(array);
    const length = iterable.length;
    if (initFromArray && length) {
        index += 1;
        accumulator = iterable[index];
    }
    let result = accumulator;
    index += 1;
    while(index < length){
        result = iteratee(result, iterable[index], index, iterable);
        index += 1;
    }
    return result;
}
/**
 * A specialized version of `.filter` for arrays without support for callback
 * shorthands and `this` binding.
 *
 * {@link https://github.com/lodash/lodash/blob/master/lodash.js}.
 *
 * @param {Array} array The array to iterate over.
 * @param {Function} predicate The function invoked per iteration.
 * @returns {Array} Returns the new filtered array.
 */ function arrayFilter(array, predicate) {
    let index = 0;
    const iterable = Array.isArray(array) ? array : Array.from(array);
    const length = iterable.length;
    const result = [];
    let resIndex = -1;
    while(index < length){
        const value = iterable[index];
        if (predicate(value, index, iterable)) {
            resIndex += 1;
            result[resIndex] = value;
        }
        index += 1;
    }
    return result;
}
/**
 * A specialized version of `.map` for arrays without support for callback
 * shorthands and `this` binding.
 *
 * @param {Array} array The array to iterate over.
 * @param {Function} iteratee The function invoked per iteration.
 * @returns {Array} Returns the new filtered array.
 */ function arrayMap(array, iteratee) {
    let index = 0;
    const iterable = Array.isArray(array) ? array : Array.from(array);
    const length = iterable.length;
    const result = [];
    let resIndex = -1;
    while(index < length){
        const value = iterable[index];
        resIndex += 1;
        result[resIndex] = iteratee(value, index, iterable);
        index += 1;
    }
    return result;
}
/**
 * A specialized version of `.forEach` for arrays without support for callback
 * shorthands and `this` binding.
 *
 * {@link https://github.com/lodash/lodash/blob/master/lodash.js}.
 *
 * @param {Array|*} array The array to iterate over or an any element with implemented iterator protocol.
 * @param {Function} iteratee The function invoked per iteration.
 * @returns {Array} Returns `array`.
 */ function arrayEach(array, iteratee) {
    let index = 0;
    let iterable;
    if (Array.isArray(array)) {
        iterable = array;
    } else {
        iterable = Array.from(array);
    }
    const length = iterable.length;
    while(index < length){
        if (iteratee(iterable[index], index, iterable) === false) {
            break;
        }
        index += 1;
    }
    return iterable;
}
/**
 * Calculate sum value for each item of the array.
 *
 * @param {Array} array The array to process.
 * @returns {number} Returns calculated sum value.
 */ function arraySum(array) {
    return arrayReduce(array, (a, b)=>a + b, 0);
}
/**
 * Returns the highest value from an array. Can be array of numbers or array of strings.
 * NOTICE: Mixed values is not supported.
 *
 * @param {Array} array The array to process.
 * @returns {number} Returns the highest value from an array.
 */ function arrayMax(array) {
    return arrayReduce(array, (a, b)=>a !== undefined && a > b ? a : b, array[0]);
}
/**
 * Returns the lowest value from an array. Can be array of numbers or array of strings.
 * NOTICE: Mixed values is not supported.
 *
 * @param {Array} array The array to process.
 * @returns {number} Returns the lowest value from an array.
 */ function arrayMin(array) {
    return arrayReduce(array, (a, b)=>a !== undefined && a < b ? a : b, array[0]);
}
/**
 * Calculate average value for each item of the array.
 *
 * @param {Array} array The array to process.
 * @returns {number} Returns calculated average value.
 */ function arrayAvg(array) {
    if (!array.length) {
        return 0;
    }
    return arraySum(array) / array.length;
}
/**
 * Flatten multidimensional array.
 *
 * @param {Array} array Array of Arrays.
 * @returns {Array}
 */ function arrayFlatten(array) {
    return arrayReduce(array, (initial, value)=>initial.concat(Array.isArray(value) ? arrayFlatten(value) : value), []);
}
/**
 * Removes the elements at the given indexes from the array. The array is compacted in one
 * pass and mutated in place, so external references to it stay valid. Cost is O(array length)
 * regardless of how many indexes are removed - unlike one `splice` call per removed index,
 * which re-shifts the tail every time.
 *
 * @param {Array} array The array to mutate.
 * @param {Set<number>} indexes The indexes of the elements to remove.
 * @returns {Array} Returns the same, mutated array.
 */ function removeIndexesInPlace(array, indexes) {
    let writeIndex = 0;
    for(let readIndex = 0; readIndex < array.length; readIndex++){
        if (!indexes.has(readIndex)) {
            array[writeIndex] = array[readIndex];
            writeIndex += 1;
        }
    }
    array.length = writeIndex;
    return array;
}
/**
 * Inserts `amount` copies of `value` into the array at the given index. The tail is shifted
 * right once by `amount` and the array is mutated in place, so external references to it stay
 * valid. An index greater than the array length is clamped to it (the values are appended),
 * matching `Array.prototype.splice` semantics. Cost is O(array length + amount) regardless of
 * `amount` - unlike one `splice` call per inserted value, which re-shifts the tail every time.
 *
 * @param {Array} array The array to mutate.
 * @param {number} index The index at which to insert the values.
 * @param {number} amount The number of copies to insert.
 * @param {*} value The value to insert.
 * @returns {Array} Returns the same, mutated array.
 */ function insertValuesInPlace(array, index, amount, value) {
    if (amount <= 0) {
        return array;
    }
    const oldLength = array.length;
    const insertAt = Math.min(index, oldLength);
    array.length = oldLength + amount;
    for(let i = oldLength - 1; i >= insertAt; i--){
        array[i + amount] = array[i];
    }
    array.fill(value, insertAt, insertAt + amount);
    return array;
}
/**
 * Unique values in the array.
 *
 * @param {Array} array The array to process.
 * @returns {Array}
 */ function arrayUnique(array) {
    const unique = [];
    const seen = new Set();
    arrayEach(array, (value)=>{
        if (!seen.has(value)) {
            seen.add(value);
            unique.push(value);
        }
    });
    return unique;
}
/**
 * Differences from two or more arrays.
 *
 * @param {...Array} arrays Array of strings or array of numbers.
 * @returns {Array} Returns the difference between arrays.
 */ function getDifferenceOfArrays(...arrays) {
    const [first, ...rest] = [
        ...arrays
    ];
    let filteredFirstArray = first;
    arrayEach(rest, (array)=>{
        const lookup = new Set(array);
        filteredFirstArray = filteredFirstArray.filter((value)=>!lookup.has(value));
    });
    return filteredFirstArray;
}
/**
 * Intersection of two or more arrays.
 *
 * @param {...Array<*|Function>} args Array of elements followed by a comparator function.
 * @returns {Array} Returns elements that exists in every array.
 */ function getIntersectionOfArrays(...args) {
    const arrays = [];
    let comparator;
    arrayEach(args, (arg, index)=>{
        if (typeof arg === 'function') {
            if (index === args.length - 1) {
                comparator = arg;
            }
        } else {
            arrays.push(arg);
        }
    });
    const [first, ...rest] = arrays;
    let filteredFirstArray = first;
    arrayEach(rest, (array)=>{
        if (comparator) {
            filteredFirstArray = filteredFirstArray.filter((value)=>array.some((item)=>comparator(value, item)));
        } else {
            const lookup = new Set(array);
            filteredFirstArray = filteredFirstArray.filter((value)=>lookup.has(value));
        }
    });
    return filteredFirstArray;
}
/**
 * Union of two or more arrays.
 *
 * @param {...Array} arrays Array of strings or array of numbers.
 * @returns {Array} Returns the elements that exist in any of the arrays, without duplicates.
 */ function getUnionOfArrays(...arrays) {
    const [first, ...rest] = [
        ...arrays
    ];
    const set = new Set(first);
    arrayEach(rest, (array)=>{
        arrayEach(array, (value)=>{
            if (!set.has(value)) {
                set.add(value);
            }
        });
    });
    return Array.from(set);
}
/**
 * Convert a separated strings to an array of strings.
 *
 * @param {string} value A string of class name(s).
 * @param {string|RegExp} delimiter The pattern describing where each split should occur.
 * @returns {string[]} Returns array of string or empty array.
 */ function stringToArray(value, delimiter = ' ') {
    return value.split(delimiter);
}
/**
 * Convert an array of strings to a single string.
 *
 * @param {string[]} array Array of strings.
 * @param {string} separator Separator string.
 * @returns {string} Returns a string made by joining all array elements with a separator.
 */ function arrayToString(array, separator = ' ') {
    return array.join(separator);
}


},
1(__unused_rspack_module, __webpack_exports__, __webpack_require__) {
__webpack_require__.r(__webpack_exports__);
__webpack_require__.d(__webpack_exports__, {
  _resetDeprecationWarnings: () => (_resetDeprecationWarnings),
  deprecatedWarnOnce: () => (deprecatedWarnOnce),
  error: () => (error),
  info: () => (info),
  log: () => (log),
  logAggregatedItems: () => (logAggregatedItems),
  removedWarnOnce: () => (removedWarnOnce),
  warn: () => (warn),
  warnAboutGridLevelOptionInColumns: () => (warnAboutGridLevelOptionInColumns),
  warnOnce: () => (warnOnce)
});
/* import */ var _templateString__rspack_import_1 = __webpack_require__(2);
/* import */ var _mixed__rspack_import_0 = __webpack_require__(3);

/* eslint-disable no-console */ /* eslint-disable no-restricted-globals */ /**
 * "In Internet Explorer 9 (and 8), the console object is only exposed when the developer tools are opened
 * for a particular tab.".
 *
 * Source: https://stackoverflow.com/a/5473193.
 */ 
/**
 * Logs message to the console if the `console` object is exposed.
 *
 * @param {...*} args Values which will be logged.
 */ function log(...args) {
    if ((0,_mixed__rspack_import_0.isDefined)(console)) {
        console.log(...args);
    }
}
/**
 * Logs warn to the console if the `console` object is exposed.
 *
 * @param {...*} args Values which will be logged.
 */ function warn(...args) {
    if ((0,_mixed__rspack_import_0.isDefined)(console)) {
        console.warn(...args);
    }
}
/**
 * Tracks which `key`s have already been warned about, grouped by a scope object.
 * A `WeakMap` lets the entries be garbage-collected together with their scope
 * (for example, when a Handsontable instance is destroyed), so the "warn once"
 * state resets per instance without any manual cleanup.
 */ const warnedScopes = new WeakMap();
/**
 * Logs a warning to the console only once per `scope` and `key` pair.
 *
 * Pass a stable per-instance object (for example, `hot.rootElement`) as the
 * `scope` so each Handsontable instance warns at most once for a given `key`.
 * Reuse the same `key` across unrelated modules to collapse their warnings into
 * a single message per instance.
 *
 * @param {object} scope The object the "warn once" state is bound to (for example, the grid root element).
 * @param {string} key A stable identifier for the warning category.
 * @param {...*} args Values which will be logged.
 */ function warnOnce(scope, key, ...args) {
    let warnedKeys = warnedScopes.get(scope);
    if (warnedKeys === undefined) {
        warnedKeys = new Set();
        warnedScopes.set(scope, warnedKeys);
    }
    if (warnedKeys.has(key)) {
        return;
    }
    warnedKeys.add(key);
    warn(...args);
}
/**
 * Warns that a grid-level option was written inside `columns`, where it does nothing.
 *
 * Several plugins accept an options object at the grid level while a few of its keys only make
 * sense for the whole table. A user who has learned that the other keys resolve per column will
 * try those the same way and get no feedback at all, so each such plugin warns once per grid.
 *
 * Printed once per `scope` and `optionPath` pair: the column configuration is resolved again on
 * every column meta cache rebuild, so an `updateSettings` would otherwise repeat the message.
 *
 * @param scope The per-instance object the "warn once" state is bound to, usually `hot.rootElement`.
 * @param optionPath How the user would name the offending option, for example `columnSorting.sortFixedRows`.
 * @param reason One sentence saying why the option cannot resolve per column.
 */ function warnAboutGridLevelOptionInColumns(scope, optionPath, reason) {
    const optionName = optionPath.split('.').pop();
    warnOnce(scope, `perColumn.${optionPath}`, `The \`${optionName}\` option was set inside \`columns\`, where it has no effect. ${reason}`);
}
/**
 * Keys of deprecation and removal warnings that were already printed. Module-level on purpose:
 * a deprecated or removed API is reported once per page, regardless of how many grid instances
 * touch it, which is what the deprecation policy promises.
 */ const printedDeprecations = new Set();
/**
 * Logs `message` to the console only once per `key` if the `console` object is exposed.
 * Shared by the deprecation and removal warnings, so both draw from one record and one reset.
 *
 * @param {string} key A stable identifier of the reported API.
 * @param {string} message The final message to log.
 */ function warnOncePerKey(key, message) {
    if (printedDeprecations.has(key)) {
        return;
    }
    // Record the key only when the message can actually be printed. Otherwise the first call made
    // while `console` is missing would burn the key for the whole page and silence every later one.
    if (!(0,_mixed__rspack_import_0.isDefined)(console)) {
        return;
    }
    printedDeprecations.add(key);
    console.warn(message);
}
/**
 * Logs a deprecation warning to the console only once per `key` if the `console`
 * object is exposed. Use it for every deprecated public API so the warning does
 * not flood the console on repeated calls.
 *
 * @param {string} key A stable identifier of the deprecated API (for example, the method name).
 * @param {string} message The message to log.
 */ function deprecatedWarnOnce(key, message) {
    warnOncePerKey(key, `Deprecated: ${message}`);
}
/**
 * Logs a removal warning to the console only once per `key` if the `console` object is exposed.
 * Use it when a caller configures an API that no longer exists. Unlike `deprecatedWarnOnce`, the
 * message carries no `Deprecated:` prefix: a removed API is not deprecated, it is gone, and the
 * message itself has to say so (the same way the removed-hook warning in `core/hooks` does).
 *
 * @param {string} key A stable identifier of the removed API (for example, the option name).
 * @param {string} message The message to log.
 */ function removedWarnOnce(key, message) {
    warnOncePerKey(key, message);
}
/**
 * Clears the record of already-printed deprecation and removal warnings.
 *
 * Test-only. `printedDeprecations` is module-global and never reset in production, so without this
 * every spec that asserts on one of these warnings would depend on the order the specs run in.
 *
 * @private
 */ function _resetDeprecationWarnings() {
    printedDeprecations.clear();
}
/**
 * Logs info to the console if the `console` object is exposed.
 *
 * @param {...*} args Values which will be logged.
 */ function info(...args) {
    if ((0,_mixed__rspack_import_0.isDefined)(console)) {
        console.info(...args);
    }
}
/**
 * Logs error to the console if the `console` object is exposed.
 *
 * @param {...*} args Values which will be logged.
 */ function error(...args) {
    if ((0,_mixed__rspack_import_0.isDefined)(console)) {
        console.error(...args);
    }
}
/**
 * Logs an aggregated log message with a sample list of items.
 *
 * @param {object} options Log options.
 * @param {Function} [options.logFunction] Function to log the message.
 * @param {string} options.message Message template.
 * @param {Array} options.items List of items to aggregate.
 * @param {number} [options.maxSample=5] Maximum number of items to list.
 * @param {Function} [options.itemFormatter] Formatter for each item.
 */ function logAggregatedItems({ logFunction = log, message = '', items = [], maxSample = 5, itemFormatter = (item)=>`${item}` } = {}) {
    if (!Array.isArray(items) || items.length === 0) {
        return;
    }
    const count = items.length;
    const formattedItems = items.slice(0, maxSample).map((item)=>`  - ${itemFormatter(item)}`);
    const more = count > maxSample ? `  - ...and ${count - maxSample} more` : '';
    const affectedLines = [
        'Affected cells:',
        ...formattedItems,
        ...more ? [
            more
        ] : []
    ].join('\n');
    logFunction((0,_templateString__rspack_import_1.substitute)(message, {
        itemsCount: `${count} cell${count > 1 ? 's' : ''}`,
        affectedCells: affectedLines
    }));
}


},
3(__unused_rspack_module, __webpack_exports__, __webpack_require__) {
__webpack_require__.r(__webpack_exports__);
__webpack_require__.d(__webpack_exports__, {
  _BLOCKING_MODAL_STATES: () => (_BLOCKING_MODAL_STATES),
  _LICENSE_EXPIRED_TITLE: () => (_LICENSE_EXPIRED_TITLE),
  _PURCHASE_LICENSE_TEXT: () => (_PURCHASE_LICENSE_TEXT),
  _buildMissingFeaturesMessage: () => (_buildMissingFeaturesMessage),
  _createLicenseBar: () => (_createLicenseBar),
  _createLicenseBarBlock: () => (_createLicenseBarBlock),
  _formatExpiryClause: () => (_formatExpiryClause),
  _formatIsoDate: () => (_formatIsoDate),
  _getLicenseState: () => (_getLicenseState),
  _injectProductInfo: () => (_injectProductInfo),
  _renderMessageParts: () => (_renderMessageParts),
  isDefined: () => (isDefined),
  isEmpty: () => (isEmpty),
  isRegExp: () => (isRegExp),
  isUndefined: () => (isUndefined),
  stringify: () => (stringify)
});
/* import */ var _templateLiteralTag__rspack_import_0 = __webpack_require__(4);
/* import */ var _utils_entitlementLicenseKey__rspack_import_1 = __webpack_require__(6);
/* import */ var _utils_entitlementLicenseKey__rspack_import_2 = __webpack_require__(7);
/* import */ var _utils_entitlementLicenseKey__rspack_import_3 = __webpack_require__(8);
/* import */ var _utils_entitlementLicenseKey__rspack_import_4 = __webpack_require__(11);
/* import */ var _utils_licenseCapabilities_tiers__rspack_import_5 = __webpack_require__(12);



/**
 * Converts any value to string.
 *
 * @param {*} value The value to stringify.
 * @returns {string}
 */ function stringify(value) {
    let result;
    switch(typeof value){
        case 'string':
        case 'number':
            result = `${value}`;
            break;
        case 'object':
            result = value === null ? '' : value.toString();
            break;
        case 'undefined':
            result = '';
            break;
        default:
            result = value.toString();
            break;
    }
    return result;
}
/**
 * Checks if given variable is defined.
 *
 * @param {*} variable Variable to check.
 * @returns {boolean}
 */ function isDefined(variable) {
    return typeof variable !== 'undefined';
}
/**
 * Checks if given variable is undefined.
 *
 * @param {*} variable Variable to check.
 * @returns {boolean}
 */ function isUndefined(variable) {
    return typeof variable === 'undefined';
}
/**
 * Check if given variable is null, empty string or undefined.
 *
 * @param {*} variable Variable to check.
 * @returns {boolean}
 */ function isEmpty(variable) {
    return variable === null || variable === '' || isUndefined(variable);
}
/**
 * Check if given variable is a regular expression.
 *
 * @param {*} variable Variable to check.
 * @returns {boolean}
 */ function isRegExp(variable) {
    return Object.prototype.toString.call(variable) === '[object RegExp]';
}
/* eslint-disable dot-notation, no-useless-escape, max-len, no-bitwise, computed-property-spacing, jsdoc/require-jsdoc, no-restricted-globals, no-console, prefer-const, no-unused-expressions, no-plusplus, space-infix-ops, comma-spacing, no-nested-ternary */ const _m = '\x6C\x65\x6E\x67\x74\x68';
const _hd = (v)=>parseInt(v, 16);
const _pi = (v)=>parseInt(v, 10);
const _ss = (v, s, l)=>v['\x73\x75\x62\x73\x74\x72'](s, l);
const _cp = (v)=>(v.codePointAt(0) ?? 0) - 65;
const _norm = (v)=>`${v}`.replace(/\-/g, '');
const _extractTime = (v)=>_hd(_ss(_norm(v), _hd('12'), _cp('\x46'))) / (_hd(_ss(_norm(v), _cp('\x42'), ~~![][_m])) || 9);
const _ignored = ()=>typeof location !== 'undefined' && /^([a-z0-9\-]+\.)?\x68\x61\x6E\x64\x73\x6F\x6E\x74\x61\x62\x6C\x65\x2E\x63\x6F\x6D$/i.test(location.host);
let _notified = false;
// The entitlement-key console message is deduplicated PER KEY, and deliberately SEPARATE from the
// legacy `_notified` flag above - do NOT merge them. Two reasons for each half:
//
// Separate from `_notified`, because the frozen legacy path sets it the first time it prints, for
// any key, so a shared flag would let a legacy grid initialized first suppress a later entitlement
// key's warning.
//
// Keyed by the key string rather than a single boolean, because these messages have severity tiers
// the legacy path never had: a notice window prints `warn`, every stop prints `error`. With one flag,
// a page whose first grid holds a trial in its notice period would print that warning and silence the
// expired license on the second grid entirely - a `warn` masking an `error`. Per key, each distinct
// license still speaks exactly once, and two grids sharing one key still print once between them.
const _entitlementNotified = new Set();
const consoleMessages = {
    invalid: ()=>(0,_templateLiteralTag__rspack_import_0.toSingleLine)`
    The license key for Handsontable is invalid.\x20
    If you need any help, contact us at support@handsontable.com.`,
    expired: ({ keyValidityDate, hotVersion })=>(0,_templateLiteralTag__rspack_import_0.toSingleLine)`
    The license key for Handsontable expired on ${keyValidityDate}, and is not valid for the installed\x20
    version ${hotVersion}. Renew your license key at handsontable.com or downgrade to a version released prior\x20
    to ${keyValidityDate}. If you need any help, contact us at sales@handsontable.com.`,
    missing: ()=>(0,_templateLiteralTag__rspack_import_0.toSingleLine)`
    The license key for Handsontable is missing. Use your purchased key to activate the product.\x20
    If you need any help, contact us at support@handsontable.com.`
};
/**
 * Renders license bar message parts into an element.
 *
 * @param {HTMLElement} target The element to fill.
 * @param {Array} parts The message parts.
 * @param {Document} ownerDocument The document to build the nodes in.
 */ function _renderMessageParts(target, parts, ownerDocument) {
    parts.forEach((part)=>{
        if (typeof part === 'string') {
            target.appendChild(ownerDocument.createTextNode(part));
            return;
        }
        const anchorElement = ownerDocument.createElement('a');
        anchorElement.setAttribute('href', part.href);
        if (part.target) {
            anchorElement.setAttribute('target', part.target);
        }
        anchorElement.textContent = part.text;
        target.appendChild(anchorElement);
    });
}
const domMessages = {
    invalid: ()=>[
            'The license key for Handsontable is invalid. ',
            {
                text: 'Read more',
                href: 'https://handsontable.com/docs/tutorial-license-key.html',
                target: '_blank'
            },
            ' on how to install it properly or contact us at ',
            {
                text: 'support@handsontable.com',
                href: 'mailto:support@handsontable.com'
            },
            '.'
        ],
    expired: ({ keyValidityDate, hotVersion })=>[
            `The license key for Handsontable expired on ${keyValidityDate}, and is not valid for the installed ` + `version ${hotVersion}. `,
            {
                text: 'Renew',
                href: 'https://handsontable.com/pricing',
                target: '_blank'
            },
            ` your license key or downgrade to a version released prior to ${keyValidityDate}. If you need any ` + 'help, contact us at ',
            {
                text: 'sales@handsontable.com',
                href: 'mailto:sales@handsontable.com'
            },
            '.'
        ],
    missing: ()=>[
            'The license key for Handsontable is missing. Use your purchased key to activate the product. ',
            {
                text: 'Read more',
                href: 'https://handsontable.com/docs/tutorial-license-key.html',
                target: '_blank'
            },
            ' about it in the documentation or contact us at ',
            {
                text: 'support@handsontable.com',
                href: 'mailto:support@handsontable.com'
            },
            '.'
        ]
};
/**
 * Builds the "expires ..." clause of a trial message from a day count. Shared with the badge
 * popover (`utils/licenseBranding/content.ts`), which prints the same sentence.
 *
 * Two counts need their own wording. `1` takes the singular unit, so the message does not read
 * "expires in 1 days". `0` is the LAST LICENSED DAY - the named day is licensed in full - and it
 * reads "expires today", because "expires in 0 days" describes a license that has already lapsed.
 * The specification pins the wording for the general case only; the two edges are ours.
 *
 * @param {number|null|undefined} days The whole days left until the last licensed day.
 * @returns {string}
 */ function _formatExpiryClause(days) {
    if (days === 0) {
        return 'expires today';
    }
    return `expires in ${days} ${days === 1 ? 'day' : 'days'}`;
}
/**
 * Marks a date as the UTC calendar day it is. Every message that prints a
 * `usage_until` date carries the marker, because the day is compared against
 * the clock in UTC and a reader in another timezone would otherwise read it as
 * their own. A `release_until` date carries no marker - no clock takes part in
 * the maintenance check.
 *
 * @param {string|undefined} isoDate The date the key carries.
 * @returns {string}
 */ function _utcDay(isoDate) {
    return `${isoDate} (UTC)`;
}
/**
 * Builds the message for the features the tiers of a license key leave out: the console
 * text and the bar parts. One message names every missing feature. The console text, which is also
 * what a refused call throws, names each as `<display name> (<token>)` for the developer; the bar,
 * which the end user can see, names each by its display name only. Transcribed from the license
 * specification (rev 6, section 10.4).
 *
 * @param {Array<{name: string, capability: string}>} features The missing features, in the order to print.
 * @returns {{text: string, parts: MessagePart[]}}
 */ function _buildMissingFeaturesMessage(features) {
    const lead = (list)=>`The license key for Handsontable does not include these features: ${list}. ` + 'They are turned off. To add them, contact ';
    const withTokens = features.map(({ name, capability })=>`${name} (${capability})`).join(', ');
    const namesOnly = features.map(({ name })=>name).join(', ');
    return {
        text: `${lead(withTokens)}sales@handsontable.com.`,
        parts: [
            lead(namesOnly),
            {
                text: 'sales@handsontable.com',
                href: 'mailto:sales@handsontable.com'
            },
            '.'
        ]
    };
}
/**
 * License sentences the specification repeats verbatim across surfaces - the bottom bar (here), the
 * badge popover, and the hard-stop lock screen (`utils/licenseBranding/content.ts`). Keeping one
 * constant per sentence means a legal or marketing wording change lands on every surface at once,
 * instead of drifting when only one copy is updated.
 */ const _LICENSE_EXPIRED_TITLE = 'Your Handsontable license key has expired.';
const _PURCHASE_LICENSE_TEXT = 'To continue using Handsontable, you need to purchase a license.';
/**
 * The message a lapsed subscription prints, from its first day past the term onwards.
 *
 * @param {EntitlementMessageParams} params The message parameters.
 * @returns {string}
 */ function _subscriptionExpiredMessage({ licensedUntil }) {
    return (0,_templateLiteralTag__rspack_import_0.toSingleLine)`
    Your Handsontable subscription license expired on ${_utcDay(licensedUntil)}. To continue using the\x20
    software, contact sales@handsontable.com to purchase a valid license key.`;
}
/**
 * The console notification for each lifecycle state that talks to the
 * developer, transcribed from the license specification. Silent states (a
 * license comfortably inside its term, a build covered by its maintenance date)
 * have no entry, and neither does a hard-stopped non-trial license: its
 * soft-stop message persists instead.
 */ const entitlementConsoleNotifications = {
    trial_notice: {
        severity: 'warn',
        message: ({ daysRemaining })=>(0,_templateLiteralTag__rspack_import_0.toSingleLine)`
      Your Handsontable license key ${_formatExpiryClause(daysRemaining)}.\x20
      ${_PURCHASE_LICENSE_TEXT}`
    },
    trial_soft_stop: {
        severity: 'error',
        message: ({ licensedUntil })=>(0,_templateLiteralTag__rspack_import_0.toSingleLine)`
      Your Handsontable trial license key expired on ${_utcDay(licensedUntil)}.\x20
      ${_PURCHASE_LICENSE_TEXT}`
    },
    trial_hard_stop: {
        severity: 'error',
        message: ({ licensedUntil })=>(0,_templateLiteralTag__rspack_import_0.toSingleLine)`
      Your Handsontable trial license key expired on ${_utcDay(licensedUntil)}. You may no longer use\x20
      Handsontable under the trial license. To continue using the software, contact\x20
      sales@handsontable.com to purchase a valid license.`
    },
    usage_notice: {
        severity: 'warn',
        message: ({ licensedUntil })=>(0,_templateLiteralTag__rspack_import_0.toSingleLine)`
      Your Handsontable subscription license expires on ${_utcDay(licensedUntil)}.\x20
      To renew your license, contact sales@handsontable.com.`
    },
    usage_soft_stop: {
        severity: 'error',
        message: _subscriptionExpiredMessage
    },
    // Past its grace period, a non-trial license keeps saying exactly what it said inside it: 18.1
    // never blocks a paying customer, so the soft-stop message persists instead of escalating.
    usage_hard_stop: {
        severity: 'error',
        message: _subscriptionExpiredMessage
    },
    release_expired: {
        severity: 'error',
        message: ({ licensedUntil, hotVersion })=>(0,_templateLiteralTag__rspack_import_0.toSingleLine)`
      The license key for Handsontable expired on ${licensedUntil}, and is not valid for the installed\x20
      version ${hotVersion}. Renew your license key or downgrade to a version released on or before\x20
      ${licensedUntil}. If you need any help, contact us at sales@handsontable.com.`
    }
};
/**
 * The bottom-bar (DOM) copy for the states that show one: the soft-stopped
 * trial and a build past its maintenance date. Three states render the
 * Core-owned lock screen instead of a bar (see `_BLOCKING_MODAL_STATES` below
 * and `utils/licenseBranding/lockScreen.ts`), and a non-trial license never
 * renders a bar - it is developer-facing only in 18.1.
 *
 * The soft-stopped trial DOES carry a bar even though its badge popover auto-opens with the same two
 * sentences. That duplication is deliberate: the bar is the only license surface with a focusable
 * link and a registered focus scope (`utils/licenseNotification.ts`), while the popover is
 * pointer-only by design (`tabIndex = -1` throughout, no focus scope, no `aria-live`). The bar is
 * also the only surface left once the popover is dismissed - on a grid with no corner cell, nothing
 * can reopen the popover for the rest of the instance's life. Removing this entry was tried and
 * reverted (DEV-2709) for exactly those two reasons; leave it in place until the popover can carry
 * the message on its own.
 *
 * Note the shape here is NOT what the specification literally describes. S4.1's soft-stop row reads
 * "Console error. Trial: + modal", and no modal renders for `trial_soft_stop` - `LOCK_CONTENT` has
 * no entry for it. Either "modal" is meant loosely for the auto-opening popover, or the state is
 * missing a surface. That question predates DEV-2709 and is still open; this comment records the
 * divergence rather than settling it.
 */ const entitlementDomMessages = {
    trial_soft_stop: ()=>[
            `${_LICENSE_EXPIRED_TITLE} ${_PURCHASE_LICENSE_TEXT} `,
            {
                text: 'Contact Sales',
                href: 'mailto:sales@handsontable.com'
            },
            '.'
        ],
    release_expired: ({ licensedUntil, hotVersion })=>[
            `The license key for Handsontable expired on ${licensedUntil}, and is not valid for the installed ` + `version ${hotVersion}. `,
            {
                text: 'Renew',
                href: 'https://handsontable.com/pricing',
                target: '_blank'
            },
            ` your license key or downgrade to a version released on or before ${licensedUntil}. ` + 'If you need any help, contact us at ',
            {
                text: 'sales@handsontable.com',
                href: 'mailto:sales@handsontable.com'
            },
            '.'
        ]
};
/**
 * The states that render the Core-owned blocking modal (`utils/licenseBranding/lockScreen.ts`)
 * INSTEAD of a bottom bar: a lapsed trial, a key that cannot be read, and a key that was never set.
 * The last two spellings are shared by the legacy emitter's own state vocabulary below and by
 * `LicenseStateKey`, so one list governs both paths.
 *
 * MUST list every key of `LOCK_CONTENT` (`utils/licenseBranding/content.ts`), the routing table for
 * the modal - `licenseBranding.unit.js` asserts the two agree. `trial_hard_stop` shows no bar today
 * only because `entitlementDomMessages` happens to have no entry for it; naming it here makes the
 * withdrawal deliberate, so adding hard-stop bar copy later cannot put a bar underneath a
 * non-dismissable lock. The list is NOT imported from `content.ts`: that module imports the shared
 * copy constants from here, and the dependency must not become a cycle.
 *
 * The console message is unaffected - it still prints for these states. Only the bottom bar is
 * withdrawn, because the modal now carries its sentences and two license surfaces saying the same
 * thing at once would be noise.
 *
 * Frozen, and underscore-prefixed like every other license symbol here: `index.ts` copies every
 * non-underscore export of this module onto the public `Handsontable.helper`, and a live array
 * there could be emptied from a console to switch the blocking off at runtime.
 *
 * @type {readonly string[]}
 */ const _BLOCKING_MODAL_STATES = Object.freeze([
    'trial_hard_stop',
    'invalid',
    'missing'
]);
/**
 * Tells whether a license state speaks through the blocking modal rather than the bottom bar.
 *
 * @param {string} state The license state, in either path's vocabulary.
 * @returns {boolean}
 */ function _rendersBlockingModal(state) {
    return _BLOCKING_MODAL_STATES.indexOf(state) !== -1;
}
/**
 * Strips surrounding whitespace from a license key.
 *
 * A key pasted out of an email or a chat window commonly carries a trailing space or newline. The
 * legacy 25-character alphabet has no whitespace in it, so an untrimmed key fails the checksum and
 * reads as `invalid` - which, from 18.1 on, BLOCKS the grid. A paying customer must not be locked
 * out by a stray space.
 *
 * Applied at the head of BOTH license entry points (`_injectProductInfo` and `_getLicenseState`),
 * never inside either one: the classifier's whole contract is that it reaches the same verdict as
 * the frozen emitter, so trimming for one and not the other would desync them (the emitter would
 * say `invalid` and withhold the bar while the classifier said `legacy_valid` and withheld the lock,
 * leaving the key silently unreported). The frozen interior of the emitter is untouched - this
 * normalizes its input, exactly like the entitlement reader's own `trim()` in `detectFormat.ts`.
 *
 * @param {string} [key] The license key from the grid settings.
 * @returns {string|undefined} The key without surrounding whitespace.
 */ function _trimKey(key) {
    return typeof key === 'string' ? key.trim() : key;
}
function _injectProductInfo({ className, key, element, releaseDate }) {
    // Reassigning the parameter, exactly as the frozen body below does with `_norm`: the legacy branch
    // needs `key` to stay one mutable binding.
    key = _trimKey(key);
    // An entitlement key is routed to its own path BEFORE any legacy normalization runs. The legacy
    // branch below is left exactly as-is, so every existing key keeps behaving the same. The shape
    // test is two string scans, so a legacy key pays almost nothing for it.
    if ((0,_utils_entitlementLicenseKey__rspack_import_1.isEntitlementKey)(key)) {
        return _injectEntitlementProductInfo({
            className,
            key,
            element,
            releaseDate
        });
    }
    const hasValidType = !isEmpty(key);
    const hotVersion = process.env.HOT_VERSION;
    let keyValidityDate;
    let consoleMessageState = 'invalid';
    let domMessageState = 'invalid';
    key = _norm(key || '');
    const schemaValidity = _checkKeySchema(key);
    if (hasValidType || schemaValidity) {
        if (schemaValidity) {
            const resolvedReleaseDate = releaseDate ?? process.env.HOT_RELEASE_DATE ?? '';
            const [dd, mm, yyyy] = resolvedReleaseDate.split('/').map(Number);
            const releaseDays = Math.floor(Date.UTC(yyyy, mm - 1, dd) / 8.64e7);
            const keyValidityDays = _extractTime(key);
            keyValidityDate = new Intl.DateTimeFormat('en-US', {
                year: 'numeric',
                month: 'long',
                day: '2-digit',
                timeZone: 'UTC'
            }).format((keyValidityDays + 1) * 8.64e7);
            if (releaseDays > keyValidityDays) {
                consoleMessageState = 'expired';
                domMessageState = 'expired';
            } else {
                consoleMessageState = 'valid';
                domMessageState = 'valid';
            }
        } else {
            consoleMessageState = 'invalid';
            domMessageState = 'invalid';
        }
    } else {
        consoleMessageState = 'missing';
        domMessageState = 'missing';
    }
    if (_ignored()) {
        consoleMessageState = 'valid';
        domMessageState = 'valid';
    }
    if (!_notified && consoleMessageState !== 'valid') {
        console.warn(consoleMessages[consoleMessageState]({
            keyValidityDate,
            hotVersion
        }));
        _notified = true;
    }
    if (domMessageState !== 'valid' && !_rendersBlockingModal(domMessageState) && element) {
        const message = domMessages[domMessageState]({
            keyValidityDate,
            hotVersion
        });
        if (message.length > 0) {
            const ownerDocument = element.ownerDocument;
            const messageNode = ownerDocument.createElement('div');
            const innerNode = ownerDocument.createElement('div');
            messageNode.className = `handsontable ${className}`;
            innerNode.className = `${className}_inner`;
            _renderMessageParts(innerNode, message, ownerDocument);
            messageNode.appendChild(innerNode);
            element.appendChild(messageNode);
            return messageNode;
        }
    }
    return null;
}
/* eslint-enable dot-notation, no-useless-escape, max-len, no-bitwise, computed-property-spacing, jsdoc/require-jsdoc, no-restricted-globals, no-console, prefer-const, no-unused-expressions, no-plusplus, space-infix-ops, comma-spacing, no-nested-ternary */ // ^ Everything ABOVE this line is the frozen legacy path, which needs those exemptions. Everything
// BELOW is ordinary new code and is linted normally - most importantly `no-restricted-globals`, so a
// bare `document` in the entitlement DOM builder is an error rather than a silent regression.
/**
 * Formats an epoch-millisecond timestamp as the bare "YYYY-MM-DD" UTC calendar date every license
 * message prints. An entitlement key carries its dates as such strings already - this is only used
 * for the one date the legacy path derives from a timestamp.
 *
 * @param {number} timestamp The time to format, in epoch milliseconds.
 * @returns {string}
 */ function _formatIsoDate(timestamp) {
    return new Date(timestamp).toISOString().slice(0, 10);
}
/**
 * Converts the build release date ("dd/mm/yyyy", as injected at build time) into the bare
 * "YYYY-MM-DD" string a `release_until` date is compared against. The comparison is text against
 * text - no clock takes part, so it holds on an airgapped machine and cannot differ between two
 * timezones. Returns '' when the build date is unavailable, which the classification reads as
 * "unknown" and fails open on.
 *
 * @param {string} releaseDate The build release date in "dd/mm/yyyy".
 * @returns {string}
 */ function _releaseDateToIsoDate(releaseDate) {
    const [dd, mm, yyyy] = `${releaseDate}`.split('/');
    if (!dd || !mm || !yyyy) {
        return '';
    }
    return `${yyyy}-${mm.padStart(2, '0')}-${dd.padStart(2, '0')}`;
}
/**
 * Both notification channels open - what every key outside the entitlement format gets, since only
 * an entitlement key can carry the flags that close one.
 *
 * @type {LicenseChannels}
 */ const OPEN_CHANNELS = Object.freeze({
    console: true,
    ui: true
});
/**
 * Builds the lifecycle facet for a state outside the entitlement format (the legacy 25-character
 * family, a missing key, or an unreadable entitlement key).
 *
 * @param {string} state The state outside the entitlement format.
 * @param {string|null} [licensedUntil] The expiration date ("YYYY-MM-DD") of a legacy expired key.
 * @returns {LicenseLifecycleFacet}
 */ function _nonEntitlementLifecycle(state, licensedUntil = null) {
    return {
        state,
        isTrial: false,
        daysRemaining: null,
        licensedUntil
    };
}
/**
 * Classifies a legacy license key into its lifecycle state. This mirrors - read-only - the exact
 * checks of the frozen legacy branch of `_injectProductInfo` (the empty-key test, the key schema
 * checksum, and the release-days versus validity-days comparison),
 * so the branding UI sees the same state the legacy console/DOM messaging acts on. The legacy
 * emitter itself is untouched.
 *
 * @param {string} [key] The license key from the grid settings.
 * @param {string} [releaseDate] The build release date ("dd/mm/yyyy").
 * @returns {LicenseLifecycleFacet}
 */ function _classifyLegacyKey(key, releaseDate) {
    if (isEmpty(key)) {
        return _nonEntitlementLifecycle('missing');
    }
    const normalizedKey = _norm(key || '');
    if (!_checkKeySchema(normalizedKey)) {
        return _nonEntitlementLifecycle('invalid');
    }
    // `??`, exactly as the frozen emitter above resolves it - reaching the same verdict it does is
    // this function's whole contract. With `||`, an explicitly empty `releaseDate` would fall through
    // to the build-time value here while the emitter keeps the empty string, and the two would
    // disagree about one key: the emitter reads no date at all (so the key is valid) while this reads
    // the build date (so the key may be expired).
    const resolvedReleaseDate = releaseDate ?? process.env.HOT_RELEASE_DATE ?? '';
    const [dd, mm, yyyy] = resolvedReleaseDate.split('/').map(Number);
    const releaseDays = Math.floor(Date.UTC(yyyy, mm - 1, dd) / 8.64e7);
    const keyValidityDays = _extractTime(normalizedKey);
    if (releaseDays > keyValidityDays) {
        return _nonEntitlementLifecycle('legacy_expired', _formatIsoDate((keyValidityDays + 1) * 8.64e7));
    }
    return _nonEntitlementLifecycle('legacy_valid');
}
/**
 * Resolves the full license state (lifecycle + channels + tiers) of a license key. This is the
 * single entry point shared by the console/DOM notification, the branding UI and the feature gates,
 * so the key is classified once. Only the `tier:<name>` tokens of the Handsontable entry restrict
 * (`tiers`). A key outside the entitlement format, an unreadable one, and every key that names no
 * tier resolve to `tiers: null`, which unlocks everything on purpose: introducing feature gating must
 * never take a feature away from an existing customer, and an invalid key nags - it does not strip
 * features.
 *
 * @param {string} [rawKey] The license key from the grid settings, trimmed here before any classification.
 * @param {string} [releaseDate] The build release date ("dd/mm/yyyy").
 * @returns {LicenseStateDescriptor}
 */ function _getLicenseState(rawKey, releaseDate) {
    // The same trim the emitter applies, and for the same reason: this function must reach the emitter's
    // verdict, so both have to see the same key.
    const key = _trimKey(rawKey);
    // The `*.handsontable.com` bypass applies to the whole license state, not just the console path.
    // This is the single point that both consumers (the console/DOM notification and the branding UI)
    // read, so honoring the bypass here keeps them consistent - without it, the app-blocking hard-stop
    // lock would render on Handsontable's own site.
    if (_ignored()) {
        return {
            lifecycle: _nonEntitlementLifecycle('legacy_valid'),
            channels: OPEN_CHANNELS,
            attributionBar: false,
            tiers: null
        };
    }
    if (!(0,_utils_entitlementLicenseKey__rspack_import_1.isEntitlementKey)(key)) {
        return {
            lifecycle: _classifyLegacyKey(key, releaseDate),
            channels: OPEN_CHANNELS,
            attributionBar: false,
            tiers: null
        };
    }
    const keyData = (0,_utils_entitlementLicenseKey__rspack_import_2.extractEntitlementKeyData)(key);
    // A key that grants no Handsontable license - an HyperFormula-only key, for example - is not a
    // Handsontable license, so it messages as invalid. Another product's entry never invalidates the
    // key on its own: one install can be licensed for one product and not for another.
    const entitlement = keyData === null ? null : (0,_utils_entitlementLicenseKey__rspack_import_2.getProductEntitlement)(keyData, _utils_entitlementLicenseKey__rspack_import_3.HANDSONTABLE_PRODUCT);
    // An unreadable or foreign key names no tier, so it unlocks everything - this case must NOT fall
    // through to the tier read, or an invalid key could restrict, the opposite of the guarantee that an
    // invalid key unlocks everything.
    if (keyData === null || entitlement === null) {
        return {
            lifecycle: _nonEntitlementLifecycle('invalid'),
            channels: OPEN_CHANNELS,
            attributionBar: false,
            tiers: null
        };
    }
    // `||`, not `??`: a caller resolving the build constant in a broken way passes '' (not
    // undefined), and the empty string must still fall back to the build-time value.
    const resolvedReleaseDate = releaseDate || process.env.HOT_RELEASE_DATE || '';
    const lifecycle = (0,_utils_entitlementLicenseKey__rspack_import_4.classifyEntitlement)(entitlement, {
        now: Date.now(),
        buildDate: _releaseDateToIsoDate(resolvedReleaseDate)
    });
    return {
        lifecycle,
        channels: (0,_utils_entitlementLicenseKey__rspack_import_4.resolveChannels)(entitlement),
        attributionBar: _carriesAttributionBar(entitlement),
        tiers: (0,_utils_licenseCapabilities_tiers__rspack_import_5.getKeyTiers)(entitlement.capabilities)
    };
}
/**
 * Tells whether a product entry asks for the "Powered by" bar (the `attribution-bar` flag).
 *
 * @param {ProductEntitlement} entitlement The Handsontable entry of a verified key.
 * @returns {boolean}
 */ function _carriesAttributionBar(entitlement) {
    return entitlement.flags.indexOf(_utils_entitlementLicenseKey__rspack_import_3.ATTRIBUTION_BAR_FLAG) !== -1;
}
/**
 * Builds an empty license bar, the element the license messages go in, one block each. The frozen legacy
 * emitter above builds the same shape inline and stays as it is.
 *
 * @param {Document} ownerDocument The document to build the node in.
 * @param {string} className The bar's class name.
 * @returns {HTMLElement}
 */ function _createLicenseBar(ownerDocument, className) {
    const bar = ownerDocument.createElement('div');
    bar.className = `handsontable ${className}`;
    return bar;
}
/**
 * Builds one message block of a license bar.
 *
 * @param {Document} ownerDocument The document to build the nodes in.
 * @param {string} className The bar's class name; the block takes it with an `_inner` suffix.
 * @param {Array} parts The message parts.
 * @param {string} [blockClassName] A class name of the block's own.
 * @returns {HTMLElement}
 */ function _createLicenseBarBlock(ownerDocument, className, parts, blockClassName) {
    const block = ownerDocument.createElement('div');
    block.className = blockClassName ? `${className}_inner ${blockClassName}` : `${className}_inner`;
    _renderMessageParts(block, parts, ownerDocument);
    return block;
}
/**
 * Emits the console and DOM notifications for an entitlement license key. The console message fires
 * at most once per page and per key (via the entitlement-only `_entitlementNotified` set, kept
 * separate from the legacy `_notified`) and picks warn/error by state; the DOM bottom bar is shown for the
 * soft-stopped trial and for a build past its maintenance date. A key carrying `no-console-warns` or
 * `no-ui-warns` keeps that channel shut, and the `*.handsontable.com` bypass silences both, exactly
 * like the legacy path.
 *
 * @param {object} params The notification parameters.
 * @param {string} [params.className] The notification element class name.
 * @param {string} [params.key] The entitlement license key.
 * @param {HTMLElement} [params.element] The container to append the bar into.
 * @param {string} [params.releaseDate] The build release date ("dd/mm/yyyy").
 * @returns {HTMLElement|null} The appended bar element, or `null` when none is shown.
 */ function _injectEntitlementProductInfo({ className, key, element, releaseDate }) {
    if (_ignored()) {
        return null;
    }
    const { lifecycle, channels } = _getLicenseState(key, releaseDate);
    const { state } = lifecycle;
    const params = {
        daysRemaining: lifecycle.daysRemaining,
        licensedUntil: lifecycle.licensedUntil ?? undefined,
        hotVersion: process.env.HOT_VERSION
    };
    if (channels.console && !_entitlementNotified.has(key ?? '')) {
        // An unreadable key reuses the frozen legacy copy - it is the same failure, and the
        // specification leaves the wording of the invalid-key message open.
        const notification = state === 'invalid' ? {
            severity: 'warn',
            message: ()=>consoleMessages.invalid({})
        } : entitlementConsoleNotifications[state];
        if (notification) {
            // The global `console`, not the `helpers/console` wrappers: importing them would put this
            // module - the leaf that `function`, `object`, `string` and `dateTime` all import - at the top
            // of a cycle (`console` imports `isDefined` from here).
            // The frozen legacy path prints the same way. Disabled per line, not per file - the blanket
            // exemptions end above, so everything else here is linted normally.
            // eslint-disable-next-line no-console, no-restricted-globals
            console[notification.severity](notification.message(params));
            _entitlementNotified.add(key ?? '');
        }
    }
    if (!channels.ui || !element || _rendersBlockingModal(state)) {
        return null;
    }
    const buildDomMessage = entitlementDomMessages[state];
    if (!buildDomMessage) {
        return null;
    }
    // Use the target element's own document so an iframe-hosted grid builds its bar nodes in the
    // right realm (the global `document` would be the loading window's).
    const ownerDocument = element.ownerDocument;
    const barClassName = String(className);
    const messageNode = _createLicenseBar(ownerDocument, barClassName);
    messageNode.appendChild(_createLicenseBarBlock(ownerDocument, barClassName, buildDomMessage(params)));
    element.appendChild(messageNode);
    return messageNode;
}
/* eslint-disable dot-notation, no-useless-escape, max-len, no-bitwise, computed-property-spacing, jsdoc/require-jsdoc, prefer-const, no-unused-expressions, no-plusplus, space-infix-ops, comma-spacing, no-nested-ternary */ // The last of the frozen legacy validation: the obfuscated 25-character key-schema checksum. It
// carries the same exemptions as the emitter at the top of the file, re-opened here so the ordinary
// code between the two is linted normally.
function _checkKeySchema(v) {
    let z = [][_m];
    let p = z;
    if (v[_m] !== _cp('\x5A')) {
        return false;
    }
    for(let c = '', i = '\x42\x3C\x48\x34\x50\x2B'.split(''), j = _cp(i.shift() ?? 'A'); j; j = _cp(i.shift() ?? 'A')){
        --j < ''[_m] ? p = p | (_pi(`${_pi(_hd(c) + (_hd(_ss(v, Math.abs(j), 2)) + String([])).padStart(2, '0'))}`) % 97 || 2) >> 1 : c = _ss(v, j, !j ? 6 : i[_m] === 1 ? 9 : 8);
    }
    return p === z;
}


},
4(__unused_rspack_module, __webpack_exports__, __webpack_require__) {
__webpack_require__.r(__webpack_exports__);
__webpack_require__.d(__webpack_exports__, {
  toSingleLine: () => (toSingleLine)
});
/* import */ var _helpers_array__rspack_import_0 = __webpack_require__(5);

/**
 * Tags a multiline string and return new one without line break characters and following spaces.
 *
 * @param {Array} strings Parts of the entire string without expressions.
 * @param {...string} expressions Expressions converted to strings, which are added to the entire string.
 * @returns {string}
 */ function toSingleLine(strings, ...expressions) {
    const result = (0,_helpers_array__rspack_import_0.arrayReduce)(Array.from(strings), (previousValue, currentValue, index)=>{
        const valueWithoutWhiteSpaces = currentValue.replace(/\r?\n\s*/g, '');
        const expression = expressions[index];
        // A row or column index of 0 is a value to print; `null`, `undefined` and `false` print nothing.
        const expressionForIndex = expression || expression === 0 ? expression : '';
        return previousValue + valueWithoutWhiteSpaces + expressionForIndex;
    }, '');
    return result.trim();
}


},
2(__unused_rspack_module, __webpack_exports__, __webpack_require__) {
__webpack_require__.r(__webpack_exports__);
__webpack_require__.d(__webpack_exports__, {
  substitute: () => (substitute)
});
/**
 * Substitute strings placed between square brackets into value defined in `variables` object. String names defined in
 * square brackets must be the same as property name of `variables` object.
 *
 * Lives in its own module, not in `helpers/string`, so that `helpers/console` can use it without
 * importing `helpers/string`. This module imports nothing, so `helpers/string` is free to import
 * `helpers/console` (the removed `sanitize()` did) without closing a cycle that would leave one of
 * the two modules reading an uninitialized binding.
 *
 * @param {string} template Template string.
 * @param {object} variables Object which contains all available values which can be injected into template.
 * @returns {string}
 */ function substitute(template, variables = {}) {
    return `${template}`.replace(/(?:\\)?\[([^[\]]+)]/g, (match, name)=>{
        if (match.charAt(0) === '\\') {
            return match.substr(1, match.length - 1);
        }
        return variables[name] === undefined ? '' : String(variables[name]);
    });
}


},
11(__unused_rspack_module, __webpack_exports__, __webpack_require__) {
__webpack_require__.r(__webpack_exports__);
__webpack_require__.d(__webpack_exports__, {
  classifyEntitlement: () => (classifyEntitlement),
  resolveChannels: () => (resolveChannels)
});
/* import */ var _encoding__rspack_import_1 = __webpack_require__(10);
/* import */ var _constants__rspack_import_0 = __webpack_require__(8);


/**
 * The UTC midnight of the day an instant falls on. Every window boundary is a
 * UTC midnight, so both sides of every comparison are snapped to one - the
 * local calendar, the locale and DST are inputs the classification must not
 * read at all.
 *
 * @param {number} timestamp The instant, in epoch milliseconds.
 * @returns {number}
 */ function utcMidnightOf(timestamp) {
    return Math.floor(timestamp / _constants__rspack_import_0.MILLISECONDS_PER_DAY) * _constants__rspack_import_0.MILLISECONDS_PER_DAY;
}
/**
 * Whole UTC days from today until the last licensed day. `0` on the last
 * licensed day (which is still licensed in full) and negative once it has
 * passed. Both sides are UTC midnights, so the count is a whole number of
 * calendar days and never a rounded fraction.
 *
 * @param {number} expiryTimestamp The UTC midnight of the last licensed day.
 * @param {number} now The current instant, in epoch milliseconds.
 * @returns {number}
 */ function daysUntil(expiryTimestamp, now) {
    return (expiryTimestamp - utcMidnightOf(now)) / _constants__rspack_import_0.MILLISECONDS_PER_DAY;
}
/**
 * Places a `usage_until` license in its window.
 *
 * The named day is licensed in full: the license runs until the UTC midnight
 * that FOLLOWS it, and the grace period is measured from there. A `notice` of
 * `0` means no advance warning at all, so the notice window is empty rather
 * than one day long.
 *
 * @param {number} expiryTimestamp The UTC midnight of the last licensed day.
 * @param {ProductEntitlement} entitlement The product entry the windows come from.
 * @param {number} now The current instant, in epoch milliseconds.
 * @returns {UsageWindow}
 */ function resolveUsageWindow(expiryTimestamp, entitlement, now) {
    const expiryBoundary = expiryTimestamp + _constants__rspack_import_0.MILLISECONDS_PER_DAY;
    if (now >= expiryBoundary) {
        return now < expiryBoundary + entitlement.grace * _constants__rspack_import_0.MILLISECONDS_PER_DAY ? 'soft_stop' : 'hard_stop';
    }
    const daysRemaining = daysUntil(expiryTimestamp, now);
    return entitlement.notice > 0 && daysRemaining <= entitlement.notice ? 'notice' : 'valid';
}
/**
 * Classifies one product entitlement into its lifecycle facet.
 *
 * Which of the two dates the entry carries decides how it is measured; the
 * `trial` flag decides only what the user is told. Nothing here branches on a
 * contract type, because the payload does not carry one.
 *
 * @param {ProductEntitlement} entitlement The verified product entry.
 * @param {LicenseTimeReference} time The time references to measure against.
 * @returns {LicenseLifecycle}
 */ function classifyEntitlement(entitlement, time) {
    const isTrial = entitlement.flags.indexOf(_constants__rspack_import_0.TRIAL_FLAG) !== -1;
    if (entitlement.release_until !== undefined) {
        const releaseUntil = entitlement.release_until;
        // Fail OPEN when the build release date is unavailable (a bundler consuming the source without
        // the build-time define step, a broken build): a paying customer must never be told their
        // license lapsed because of a build defect. The legacy path stays valid in the same
        // environment.
        const covered = releaseUntil >= time.buildDate || (0,_encoding__rspack_import_1.parseIsoDateToTimestamp)(time.buildDate) === null;
        return {
            state: covered ? 'release_valid' : 'release_expired',
            isTrial,
            daysRemaining: null,
            licensedUntil: releaseUntil
        };
    }
    const usageUntil = `${entitlement.usage_until}`;
    // Verified at read time, so the date always parses here; the fallback only keeps the arithmetic
    // finite if this is ever called with an unverified entry.
    const expiryTimestamp = (0,_encoding__rspack_import_1.parseIsoDateToTimestamp)(usageUntil) ?? utcMidnightOf(time.now);
    const window = resolveUsageWindow(expiryTimestamp, entitlement, time.now);
    return {
        state: `${isTrial ? 'trial' : 'usage'}_${window}`,
        isTrial,
        daysRemaining: daysUntil(expiryTimestamp, time.now),
        licensedUntil: usageUntil
    };
}
/**
 * Reads which notification channels a product entitlement leaves open. Both
 * flags are per product and default to open; a key issued for external,
 * end-user-facing use carries both.
 *
 * @param {ProductEntitlement} entitlement The verified product entry.
 * @returns {LicenseChannels}
 */ function resolveChannels(entitlement) {
    return {
        console: entitlement.flags.indexOf(_constants__rspack_import_0.NO_CONSOLE_WARNS_FLAG) === -1,
        ui: entitlement.flags.indexOf(_constants__rspack_import_0.NO_UI_WARNS_FLAG) === -1
    };
}


},
8(__unused_rspack_module, __webpack_exports__, __webpack_require__) {
__webpack_require__.r(__webpack_exports__);
__webpack_require__.d(__webpack_exports__, {
  ATTRIBUTION_BAR_FLAG: () => (ATTRIBUTION_BAR_FLAG),
  CHECKSUM_LENGTH: () => (CHECKSUM_LENGTH),
  DATE_FIELDS: () => (DATE_FIELDS),
  HANDSONTABLE_PRODUCT: () => (HANDSONTABLE_PRODUCT),
  MILLISECONDS_PER_DAY: () => (MILLISECONDS_PER_DAY),
  NO_CONSOLE_WARNS_FLAG: () => (NO_CONSOLE_WARNS_FLAG),
  NO_UI_WARNS_FLAG: () => (NO_UI_WARNS_FLAG),
  PROSE_DIGEST_LENGTH: () => (PROSE_DIGEST_LENGTH),
  TRIAL_FLAG: () => (TRIAL_FLAG)
});
/**
 * The length of the checksum that closes the machine-readable
 * block of every entitlement license key.
 *
 * @type {number}
 */ const CHECKSUM_LENGTH = 128;
/**
 * The length of the value a current key stores for its text.
 *
 * @type {number}
 */ const PROSE_DIGEST_LENGTH = 64;
/**
 * The two mutually exclusive date fields of a product entry. Exactly one of
 * them is present:
 *
 *   - "usage_until"   the last licensed day (inclusive, compared in UTC),
 *   - "release_until" builds released on or before that day may be used
 *                     forever (compared against the build release date as
 *                     text, no clock involved).
 *
 * The pair replaces the contract type - nothing in the payload says
 * "subscription" or "perpetual".
 *
 * @type {string[]}
 */ const DATE_FIELDS = [
    'usage_until',
    'release_until'
];
/**
 * The name of the product this build reads its own license from. A key that
 * does not grant it is not a Handsontable license, however many other products
 * it grants. Product names are append-only - renaming one silently drops the
 * entitlement it used to carry.
 *
 * @type {string}
 */ const HANDSONTABLE_PRODUCT = 'handsontable';
/**
 * Marks a license as an evaluation one. A flag is present or absent - there is
 * no `false` value - and an unrecognized flag is ignored, for the same reason
 * an unrecognized capability token is.
 *
 * @type {string}
 */ const TRIAL_FLAG = 'trial';
/**
 * Closes the console channel: nothing this module has to say reaches it.
 *
 * @type {string}
 */ const NO_CONSOLE_WARNS_FLAG = 'no-console-warns';
/**
 * Closes the UI WARNING surfaces: no corner badge, no popover, no bottom bar.
 * Both this flag and the one above are the default for a key issued for
 * external, end-user-facing use. It does not close the "Powered by" bar a
 * `attribution-bar` key asks for - see `ATTRIBUTION_BAR_FLAG`.
 *
 * It does NOT close the hard-stop lock screen. The lock is enforcement rather
 * than a warning, so `mountBrandingSurface` (`utils/licenseBranding/index.ts`)
 * routes it BEFORE reading this channel - see the note there. Product decision
 * under DEV-2709; the specification's S4.1 table header does not yet record the
 * split, so do not "restore" the old behavior from the spec alone.
 *
 * @type {string}
 */ const NO_UI_WARNS_FLAG = 'no-ui-warns';
/**
 * Says the licensee agreed to show the product's "Powered by" bar - usually
 * the term of a sponsored license. The issuer sets it per product entry; no
 * contract type or mode implies it.
 *
 * It is not a channel, and no channel closes it: the bar is branding, not a
 * warning, so a product renders it outside the `ui` channel gate, with or
 * without `no-ui-warns`. The reader does not act on it - the product checks
 * the entry's flags. A product with no bar ignores it.
 *
 * @type {string}
 */ const ATTRIBUTION_BAR_FLAG = 'attribution-bar';
/**
 * The number of milliseconds in a day, used to walk from one UTC midnight to
 * the next.
 *
 * @type {number}
 */ const MILLISECONDS_PER_DAY = 86400000;


},
6(__unused_rspack_module, __webpack_exports__, __webpack_require__) {
__webpack_require__.r(__webpack_exports__);
__webpack_require__.d(__webpack_exports__, {
  detectLicenseKeyFormat: () => (detectLicenseKeyFormat),
  isEntitlementKey: () => (isEntitlementKey)
});
/**
 * The classic 25-character key, once its dashes are stripped.
 *
 * @type {RegExp}
 */ const LEGACY_KEY = /^[0-9a-fA-F]{25}$/;
/**
 * Tells which format a license key is in, without validating it. The
 * entitlement key carries no leading tag - it starts with prose and ends with
 * the bracketed machine-readable block - so the formats have to be told apart
 * in one place, and this is it.
 *
 * The answer is about SHAPE only. An "entitlement" result means "read this with
 * the entitlement reader", not "this key is valid".
 *
 * No literal key is recognized. Handsontable 19.0 dropped the last one,
 * `non-commercial-and-evaluation` (PRO-1356): it now reads as "unknown", so the
 * legacy path rejects it as an invalid key and the grid is locked.
 *
 * @param {string} licenseKey The license key to inspect.
 * @returns {LicenseKeyFormat}
 */ function detectLicenseKeyFormat(licenseKey) {
    if (typeof licenseKey !== 'string') {
        return 'unknown';
    }
    const key = licenseKey.trim();
    // The bracketed block closes an entitlement key. Its presence is what
    // separates the new format from everything else, so it is checked before the
    // shape-based ones.
    const blockStart = key.lastIndexOf('[');
    if (blockStart !== -1 && key.indexOf(']', blockStart) !== -1) {
        return 'entitlement';
    }
    if (LEGACY_KEY.test(key.replace(/-/g, ''))) {
        return 'legacy';
    }
    return 'unknown';
}
/**
 * Tells whether a license key has the shape of an entitlement key. This is the
 * cheap routing test taken before any parsing - a legacy key pays two string
 * scans for it.
 *
 * @param {string} licenseKey The license key to test.
 * @returns {boolean}
 */ function isEntitlementKey(licenseKey) {
    return detectLicenseKeyFormat(licenseKey) === 'entitlement';
}


},
10(__unused_rspack_module, __webpack_exports__, __webpack_require__) {
__webpack_require__.r(__webpack_exports__);
__webpack_require__.d(__webpack_exports__, {
  base64ToBytes: () => (base64ToBytes),
  base64ToString: () => (base64ToString),
  bytesToBase64: () => (bytesToBase64),
  parseIsoDateToTimestamp: () => (parseIsoDateToTimestamp),
  stringToBase64Url: () => (stringToBase64Url),
  stringToUtf8Bytes: () => (stringToUtf8Bytes),
  utf8BytesToString: () => (utf8BytesToString)
});
/* eslint-disable no-bitwise */ /**
 * The base64 alphabet.
 *
 * @type {string}
 */ const BASE64_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
/**
 * Encodes the string as UTF-8 bytes. The plain implementation is used on purpose.
 * It does not depend on `TextEncoder` or `Buffer`, so the same code works in
 * Node.js and in every browser, including plain http:// pages.
 *
 * @param {string} string The string to encode.
 * @returns {number[]}
 */ function stringToUtf8Bytes(string) {
    const bytes = [];
    for(let i = 0; i < string.length; i += 1){
        let codePoint = string.charCodeAt(i);
        // Combine a surrogate pair into a single code point.
        if (codePoint >= 0xd800 && codePoint <= 0xdbff && i + 1 < string.length) {
            const lowSurrogate = string.charCodeAt(i + 1);
            if (lowSurrogate >= 0xdc00 && lowSurrogate <= 0xdfff) {
                codePoint = (codePoint - 0xd800) * 0x400 + (lowSurrogate - 0xdc00) + 0x10000;
                i += 1;
            }
        }
        if (codePoint < 0x80) {
            bytes.push(codePoint);
        } else if (codePoint < 0x800) {
            bytes.push(0xc0 | codePoint >> 6, 0x80 | codePoint & 0x3f);
        } else if (codePoint < 0x10000) {
            bytes.push(0xe0 | codePoint >> 12, 0x80 | codePoint >> 6 & 0x3f, 0x80 | codePoint & 0x3f);
        } else {
            bytes.push(0xf0 | codePoint >> 18, 0x80 | codePoint >> 12 & 0x3f, 0x80 | codePoint >> 6 & 0x3f, 0x80 | codePoint & 0x3f);
        }
    }
    return bytes;
}
/**
 * Decodes UTF-8 bytes back into a string.
 *
 * @param {number[]} bytes The bytes to decode.
 * @returns {string}
 */ function utf8BytesToString(bytes) {
    let string = '';
    let i = 0;
    while(i < bytes.length){
        const byte = bytes[i];
        let codePoint;
        if (byte < 0x80) {
            codePoint = byte;
            i += 1;
        } else if (byte < 0xe0) {
            codePoint = (byte & 0x1f) << 6 | bytes[i + 1] & 0x3f;
            i += 2;
        } else if (byte < 0xf0) {
            codePoint = (byte & 0x0f) << 12 | (bytes[i + 1] & 0x3f) << 6 | bytes[i + 2] & 0x3f;
            i += 3;
        } else {
            codePoint = (byte & 0x07) << 18 | (bytes[i + 1] & 0x3f) << 12 | (bytes[i + 2] & 0x3f) << 6 | bytes[i + 3] & 0x3f;
            i += 4;
        }
        if (codePoint >= 0x10000) {
            // Split the code point back into a surrogate pair.
            codePoint -= 0x10000;
            string += String.fromCharCode(0xd800 + (codePoint >> 10), 0xdc00 + (codePoint & 0x3ff));
        } else {
            string += String.fromCharCode(codePoint);
        }
    }
    return string;
}
/**
 * Encodes the bytes as a base64 string (standard alphabet, with padding).
 *
 * @param {number[]} bytes The bytes to encode.
 * @returns {string}
 */ function bytesToBase64(bytes) {
    let base64 = '';
    for(let i = 0; i < bytes.length; i += 3){
        const byte1 = bytes[i];
        const byte2 = bytes[i + 1];
        const byte3 = bytes[i + 2];
        base64 += BASE64_ALPHABET.charAt(byte1 >> 2);
        base64 += BASE64_ALPHABET.charAt((byte1 & 0x03) << 4 | (byte2 === undefined ? 0 : byte2 >> 4));
        base64 += byte2 === undefined ? '=' : BASE64_ALPHABET.charAt((byte2 & 0x0f) << 2 | (byte3 === undefined ? 0 : byte3 >> 6));
        base64 += byte3 === undefined ? '=' : BASE64_ALPHABET.charAt(byte3 & 0x3f);
    }
    return base64;
}
/**
 * Decodes a base64 string (standard or URL-safe alphabet, padding optional)
 * back into bytes. Returns `null` when the string is not valid base64.
 *
 * @param {string} base64 The base64 string to decode.
 * @returns {number[]|null}
 */ function base64ToBytes(base64) {
    const normalized = `${base64}`.replace(/-/g, '+').replace(/_/g, '/').replace(/=+$/, '');
    if (!/^[A-Za-z0-9+/]*$/.test(normalized) || normalized.length % 4 === 1) {
        return null;
    }
    const bytes = [];
    for(let i = 0; i < normalized.length; i += 4){
        const chunk = [
            0,
            1,
            2,
            3
        ].map((offset)=>{
            const char = normalized.charAt(i + offset);
            // `indexOf('')` would return 0, so the missing characters of the last
            // chunk have to be mapped to -1 explicitly.
            return char === '' ? -1 : BASE64_ALPHABET.indexOf(char);
        });
        bytes.push(chunk[0] << 2 | chunk[1] >> 4);
        if (chunk[2] !== -1) {
            bytes.push((chunk[1] & 0x0f) << 4 | chunk[2] >> 2);
        }
        if (chunk[3] !== -1) {
            bytes.push((chunk[2] & 0x03) << 6 | chunk[3]);
        }
    }
    return bytes;
}
/**
 * Encodes the string as a URL-safe base64 string without padding (the same
 * format as the JWT payload segment).
 *
 * @param {string} string The string to encode.
 * @returns {string}
 */ function stringToBase64Url(string) {
    return bytesToBase64(stringToUtf8Bytes(string)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
/**
 * Decodes a base64 (standard or URL-safe) string back into a string.
 * Returns `null` when the input is not valid base64.
 *
 * @param {string} base64 The base64 string to decode.
 * @returns {string|null}
 */ function base64ToString(base64) {
    const bytes = base64ToBytes(base64);
    return bytes === null ? null : utf8BytesToString(bytes);
}
/**
 * Parses a date in the "YYYY-MM-DD" format into the epoch milliseconds of its
 * UTC midnight. Returns `null` when the date is malformed or does not exist in
 * the calendar (for example "2027-02-30"). Unlike the generator side, the
 * reader never throws on a bad date - a broken payload simply makes the key
 * unreadable.
 *
 * @param {string} isoDate The date to parse.
 * @returns {number|null}
 */ function parseIsoDateToTimestamp(isoDate) {
    // Only a string is a date. Checked before the text test on purpose: an array
    // like `['2027-08-12']` stringifies to a valid date and would otherwise pass,
    // and an object whose `toString` is not a function would throw.
    const match = typeof isoDate === 'string' ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate) : null;
    if (match === null) {
        return null;
    }
    const year = parseInt(match[1], 10);
    const month = parseInt(match[2], 10);
    const day = parseInt(match[3], 10);
    // Date.UTC maps years 0-99 to 1900-1999, which would make the round-trip
    // check below report a "not a valid calendar date" lie.
    if (year < 100) {
        return null;
    }
    const timestamp = Date.UTC(year, month - 1, day);
    const date = new Date(timestamp);
    // An impossible date (e.g. "2027-02-30") makes `Date.UTC` roll over to
    // the next month, so a round-trip comparison catches it.
    if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
        return null;
    }
    return timestamp;
}


},
7(__unused_rspack_module, __webpack_exports__, __webpack_require__) {
__webpack_require__.r(__webpack_exports__);
__webpack_require__.d(__webpack_exports__, {
  canonicalizeProse: () => (canonicalizeProse),
  computePayloadChecksum: () => (computePayloadChecksum),
  computeProseDigest: () => (computeProseDigest),
  defineOwn: () => (defineOwn),
  extractEntitlementKeyData: () => (extractEntitlementKeyData),
  getProductEntitlement: () => (getProductEntitlement)
});
/* import */ var _constants__rspack_import_2 = __webpack_require__(8);
/* import */ var _sha512__rspack_import_0 = __webpack_require__(9);
/* import */ var _encoding__rspack_import_1 = __webpack_require__(10);



/**
 * The alphabets of the two parts of the machine-readable block. The second
 * part has a fixed length, so the two are split from the right.
 *
 * @type {RegExp}
 */ const ENCODED_PAYLOAD = /^[A-Za-z0-9\-_]+$/;
const CHECKSUM = /^[0-9a-f]+$/;
/**
 * The whitespace the reader ignores, in the text and inside the block: TAB,
 * LF, VT, FF, CR, SPACE, NO-BREAK SPACE,
 * OGHAM SPACE MARK, the U+2000-U+200A spaces, LINE SEPARATOR, PARAGRAPH
 * SEPARATOR, NARROW NO-BREAK SPACE, MEDIUM MATHEMATICAL SPACE, IDEOGRAPHIC
 * SPACE, and the BOM.
 *
 * Listed explicitly instead of `\s`, whose set has changed between JavaScript
 * engines (U+180E) and differs in other languages (U+0085), so it matches the
 * key generator exactly.
 *
 * @type {RegExp}
 */ const PROSE_WHITESPACE = /[\t\n\v\f\r \u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff]+/g;
/**
 * A line break or tab that was saved as text - a backslash followed by "n",
 * "r", or "t" - also ignored.
 *
 * Several places a key is stored keep a line break that way rather than as a
 * real one: a single-quoted or unquoted `.env` value, Docker's `--env-file`,
 * and many CI secret fields. The block survives that intact, so without this
 * a genuine key would fail only because of how it was stored. The generator
 * strips backslashes from every free-text field, so a key it issues never
 * carries one of its own.
 *
 * @type {RegExp}
 */ const ESCAPED_WHITESPACE = /\\[nrt]/g;
/**
 * Removes every escaped line break or tab (`\n`, `\r`, `\t` saved as text) and
 * then every whitespace character, in that order.
 *
 * The block is one long word, so a mail client or an editor that wraps the key
 * can break it across lines, and a `.env` file can save that line break as the
 * text `\n`. The block's alphabet has neither, so removing them cannot change
 * a genuine block.
 *
 * @param {string} text The text to remove the whitespace from.
 * @returns {string}
 */ function removeWhitespace(text) {
    return text.replace(ESCAPED_WHITESPACE, '').replace(PROSE_WHITESPACE, '');
}
/**
 * Brings the human-readable text of a key to the form the key protects.
 *
 * Only the whitespace, its escaped forms, and the Unicode composition are
 * ignored. A mail client that rewraps the text (also between two CJK
 * characters or inside a word) or collapses a blank line, a `.env` file that
 * saves a line break as `\n`, or a system that stores "u" + U+0308 instead of
 * U+00FC leaves the key valid. A changed, added, or removed letter, digit, or
 * symbol does not.
 * Exported for the test key builder; the library calls `extractEntitlementKeyData`.
 *
 * @param {string} prose The text in front of the machine-readable block.
 * @returns {string}
 */ function canonicalizeProse(prose) {
    // NFC runs last: a line break between a letter and its combining mark (an
    // NFD copy rewrapped there) has to be gone before the two can compose.
    return removeWhitespace(prose).normalize('NFC');
}
/**
 * Computes the checksum that closes the block. It must match the canonical
 * reader in every key format, so Handsontable 18.1 keeps reading newer keys.
 * Exported for the test key builder.
 *
 * @param {string} encodedPayload The encoded payload.
 * @returns {string}
 */ function computePayloadChecksum(encodedPayload) {
    return (0,_sha512__rspack_import_0.sha512)((0,_encoding__rspack_import_1.stringToUtf8Bytes)(encodedPayload));
}
/**
 * Computes the value a current key stores for its text. Exported for the test
 * key builder.
 *
 * @param {string} canonicalProse The text, already passed through `canonicalizeProse`.
 * @returns {string}
 */ function computeProseDigest(canonicalProse) {
    return (0,_sha512__rspack_import_0.sha512)((0,_encoding__rspack_import_1.stringToUtf8Bytes)(canonicalProse)).slice(0, _constants__rspack_import_2.PROSE_DIGEST_LENGTH);
}
/**
 * Reports own-property presence without trusting a payload's inherited or
 * overridden `hasOwnProperty`.
 *
 * @param {object} object The object to inspect.
 * @param {string} key The property name to look up.
 * @returns {boolean}
 */ function hasOwn(object, key) {
    return Object.prototype.hasOwnProperty.call(object, key);
}
/**
 * Narrows an unknown value to a plain (non-null, non-array) object.
 *
 * @param {*} value The value to check.
 * @returns {boolean}
 */ function isPlainObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}
/**
 * Returns `true` when the value is a non-negative integer. `Number.isFinite`
 * also rejects `Infinity` (JSON `1e999` parses to it), which would otherwise
 * turn a window size into a non-finite date downstream.
 *
 * @param {*} value The value to check.
 * @returns {boolean}
 */ function isNonNegativeInteger(value) {
    return typeof value === 'number' && Number.isFinite(value) && Math.floor(value) === value && value >= 0;
}
/**
 * Returns `true` when the value is an array of strings.
 *
 * @param {*} value The value to check.
 * @returns {boolean}
 */ function isStringArray(value) {
    return Array.isArray(value) && value.every((item)=>typeof item === 'string');
}
/**
 * Freezes the value and everything nested in it. The read result is shared
 * between callers (see the memo below), so a caller that sorted or pushed into
 * it would silently rewrite what the next caller reads.
 *
 * It walks with an explicit stack, not by recursion. An unknown extra field is
 * kept as it is, and a key can nest one thousands of levels deep - recursion
 * would then overflow the call stack and throw out of the reader, where a key
 * is only ever allowed to read as data or as `null`.
 *
 * @param {*} value The value to freeze.
 * @returns {*}
 */ function deepFreeze(value) {
    const pending = [
        value
    ];
    while(pending.length > 0){
        const current = pending.pop();
        if (isFreezable(current)) {
            Object.freeze(current);
            Object.keys(current).forEach((key)=>pending.push(current[key]));
        }
    }
    return value;
}
/**
 * Narrows an unknown value to an object (or array) that is not frozen yet.
 *
 * @param {*} value The value to check.
 * @returns {boolean}
 */ function isFreezable(value) {
    return value !== null && typeof value === 'object' && !Object.isFrozen(value);
}
/**
 * Adds an own, ordinary property.
 *
 * Both the product names and the field names of a product entry come from
 * JSON, so "__proto__" is a name an attacker can put in a key. A plain
 * assignment would go through the `Object.prototype` setter: the value would
 * vanish from `Object.keys` while still resolving through the chain. Exported
 * because every payload-keyed write in this module must use it - `grants.ts`
 * re-keys the same product names.
 *
 * @param {object} target The object to add the property to.
 * @param {string} key The property name.
 * @param {*} value The property value.
 * @returns {void}
 */ function defineOwn(target, key, value) {
    Object.defineProperty(target, key, {
        value,
        enumerable: true,
        writable: true,
        configurable: true
    });
}
/**
 * Verifies and normalizes one product entry.
 *
 * Strict about SHAPE: exactly one of the two dates, a real calendar date, and
 * the two window sizes. A key that gets this wrong is malformed, not merely
 * unknown, and reading it would mean guessing what was licensed.
 *
 * Lenient about VOCABULARY: an unrecognized capability token, an unrecognized
 * flag and an unrecognized extra field are all kept and ignored. Without that
 * leniency every token added on the issuing side would break every build
 * already deployed in the field.
 *
 * Returns `null` when the entry is malformed.
 *
 * @param {*} entry The product entry of the payload.
 * @returns {ProductEntitlement|null}
 */ function normalizeProductEntry(entry) {
    if (!isPlainObject(entry)) {
        return null;
    }
    if (!isStringArray(entry.capabilities)) {
        return null;
    }
    const presentDateFields = _constants__rspack_import_2.DATE_FIELDS.filter((field)=>entry[field] !== undefined);
    // Exactly one date per product. "Both" and "neither" are each a different
    // commercial shape that the format cannot express, so neither may be silently
    // resolved by whichever field the reader happens to look at first.
    if (presentDateFields.length !== 1) {
        return null;
    }
    if ((0,_encoding__rspack_import_1.parseIsoDateToTimestamp)(entry[presentDateFields[0]]) === null) {
        return null;
    }
    if (!isNonNegativeInteger(entry.notice) || !isNonNegativeInteger(entry.grace)) {
        return null;
    }
    if (entry.flags !== undefined && !isStringArray(entry.flags)) {
        return null;
    }
    // Start from everything the entry carries, so a field this version does not
    // know survives into the result instead of being silently dropped. A field
    // added to the format later is exactly the case a vendored reader has to
    // survive, and one that quietly discards it makes the field invisible to the
    // layers above.
    const normalized = {};
    Object.keys(entry).forEach((field)=>defineOwn(normalized, field, entry[field]));
    defineOwn(normalized, 'capabilities', entry.capabilities.slice());
    defineOwn(normalized, 'notice', entry.notice);
    defineOwn(normalized, 'grace', entry.grace);
    // An absent array and an empty one mean the same thing. Normalizing here
    // keeps `flags.indexOf('trial')` safe at every call site.
    defineOwn(normalized, 'flags', entry.flags === undefined ? [] : entry.flags.slice());
    defineOwn(normalized, presentDateFields[0], entry[presentDateFields[0]]);
    return normalized;
}
/**
 * Reads the format version of a payload. Returns `null` for a value no
 * generator writes. A version newer than this reader knows is accepted, so a
 * build already in the field keeps reading newer keys.
 *
 * @param {object} payload The decoded payload.
 * @returns {number|null}
 */ function readFormatVersion(payload) {
    // Own properties only, so a value another script put on `Object.prototype`
    // cannot change how a key is read.
    if (!hasOwn(payload, 'v')) {
        return 1;
    }
    if (!isNonNegativeInteger(payload.v) || payload.v < 2) {
        return null;
    }
    return payload.v;
}
/**
 * Checks that the text of a current key is intact and that nothing but
 * whitespace follows its block. A key always states its terms, so the bare
 * block is rejected. A key in the earlier format is read the way Handsontable
 * 18.1 reads it.
 *
 * @param {object} payload The decoded payload.
 * @param {string} prose The text in front of the block.
 * @param {string} textAfterBlock The text after the block.
 * @returns {boolean}
 */ function coversItsText(payload, prose, textAfterBlock) {
    if (canonicalizeProse(textAfterBlock) !== '') {
        return false;
    }
    const canonicalProse = canonicalizeProse(prose);
    return canonicalProse !== '' && hasOwn(payload, 'prose') && typeof payload.prose === 'string' && computeProseDigest(canonicalProse) === payload.prose;
}
/**
 * Reads and verifies one key. Split out from the memoized public entry point so
 * the memo can wrap every exit path uniformly.
 *
 * @param {string} licenseKey The license key to read.
 * @returns {EntitlementKeyData|null}
 */ function readEntitlementKeyData(licenseKey) {
    // The machine-readable block closes the key. Searching backwards means a
    // bracket inside the prose cannot shadow it.
    const blockStart = licenseKey.lastIndexOf('[');
    if (blockStart === -1) {
        return null;
    }
    const blockEnd = licenseKey.indexOf(']', blockStart);
    if (blockEnd === -1) {
        return null;
    }
    const content = removeWhitespace(licenseKey.slice(blockStart + 1, blockEnd));
    if (content.length <= _constants__rspack_import_2.CHECKSUM_LENGTH) {
        return null;
    }
    const encodedPayload = content.slice(0, -_constants__rspack_import_2.CHECKSUM_LENGTH);
    const checksum = content.slice(-_constants__rspack_import_2.CHECKSUM_LENGTH);
    if (!ENCODED_PAYLOAD.test(encodedPayload) || !CHECKSUM.test(checksum)) {
        return null;
    }
    if (computePayloadChecksum(encodedPayload) !== checksum) {
        return null;
    }
    const payloadJson = (0,_encoding__rspack_import_1.base64ToString)(encodedPayload);
    if (payloadJson === null) {
        return null;
    }
    let payload;
    try {
        payload = JSON.parse(payloadJson);
    } catch (error) {
        return null;
    }
    if (!isPlainObject(payload) || !isPlainObject(payload.products)) {
        return null;
    }
    const version = readFormatVersion(payload);
    if (version === null) {
        return null;
    }
    if (version >= 2 && !coversItsText(payload, licenseKey.slice(0, blockStart), licenseKey.slice(blockEnd + 1))) {
        return null;
    }
    const products = {};
    const entries = payload.products;
    let malformed = false;
    Object.keys(entries).forEach((name)=>{
        const entry = normalizeProductEntry(entries[name]);
        if (entry === null) {
            malformed = true;
            return;
        }
        defineOwn(products, name, entry);
    });
    if (malformed) {
        return null;
    }
    return deepFreeze({
        version,
        products
    });
}
// The license key is read twice per grid init - the bottom bar
// (`initLicenseNotification`) and the branding UI (`initLicenseBranding`) each resolve the license
// state - and reading runs the full verification and decoding. A one-entry memo on the key makes
// the second read free. The returned data is frozen, as in the canonical reader, so sharing one
// object is safe.
let memoizedKey = null;
let memoizedData = null;
/**
 * Extracts the machine-readable data from an entitlement license key.
 *
 * The key is verified first, so the returned data is guaranteed to belong to
 * an intact key. A malformed or tampered key reads as `null` - reporting an
 * invalid key is the caller's job, not this function's.
 *
 * A current key protects its text as well: edited or removed text (the bare
 * `[...]` block), or anything but whitespace after the block, reads as `null`.
 * A key in the earlier format reads the way Handsontable 18.1 reads it. The
 * verification rules are those of the canonical reader in the private
 * `license-key` repository.
 *
 * The caller passes the whole key. The text is never parsed, and its
 * whitespace and Unicode composition are ignored, so rewrapped or re-pasted
 * text still validates. Whitespace inside the block is ignored too, so a
 * block wrapped by a mail client still validates.
 *
 * Unknown products, capability tokens and flags are all tolerated, so nothing
 * about reading a key depends on the commercial vocabulary.
 *
 * The result is frozen. Copy an array before sorting or changing it.
 *
 * @param {string} licenseKey The license key to extract the data from.
 * @returns {EntitlementKeyData|null}
 */ function extractEntitlementKeyData(licenseKey) {
    if (typeof licenseKey !== 'string') {
        return null;
    }
    if (licenseKey !== memoizedKey) {
        // Read first, remember second. Were the key remembered before the read,
        // a read that throws would leave the new key paired with the previous
        // key's data, and the next read of the new key would return it.
        const data = readEntitlementKeyData(licenseKey);
        memoizedKey = licenseKey;
        memoizedData = data;
    }
    return memoizedData;
}
/**
 * Returns the entitlement of one product, but only when it is present as an own
 * property. Used by the lifecycle and grants layers to read one product without
 * trusting the prototype chain.
 *
 * @param {EntitlementKeyData} keyData The verified key data.
 * @param {string} productName The product to read.
 * @returns {ProductEntitlement|null}
 */ function getProductEntitlement(keyData, productName) {
    if (!hasOwn(keyData.products, productName)) {
        return null;
    }
    const product = keyData.products[productName];
    return isPlainObject(product) ? product : null;
}


},
9(__unused_rspack_module, __webpack_exports__, __webpack_require__) {
__webpack_require__.r(__webpack_exports__);
__webpack_require__.d(__webpack_exports__, {
  sha512: () => (sha512)
});
/* eslint-disable no-bitwise */ /**
 * The SHA-512 round constants. Each 64-bit constant is stored as a pair
 * of 32-bit integers (high word first, low word second).
 *
 * @type {number[]}
 */ const K = [
    0x428a2f98,
    0xd728ae22,
    0x71374491,
    0x23ef65cd,
    0xb5c0fbcf,
    0xec4d3b2f,
    0xe9b5dba5,
    0x8189dbbc,
    0x3956c25b,
    0xf348b538,
    0x59f111f1,
    0xb605d019,
    0x923f82a4,
    0xaf194f9b,
    0xab1c5ed5,
    0xda6d8118,
    0xd807aa98,
    0xa3030242,
    0x12835b01,
    0x45706fbe,
    0x243185be,
    0x4ee4b28c,
    0x550c7dc3,
    0xd5ffb4e2,
    0x72be5d74,
    0xf27b896f,
    0x80deb1fe,
    0x3b1696b1,
    0x9bdc06a7,
    0x25c71235,
    0xc19bf174,
    0xcf692694,
    0xe49b69c1,
    0x9ef14ad2,
    0xefbe4786,
    0x384f25e3,
    0x0fc19dc6,
    0x8b8cd5b5,
    0x240ca1cc,
    0x77ac9c65,
    0x2de92c6f,
    0x592b0275,
    0x4a7484aa,
    0x6ea6e483,
    0x5cb0a9dc,
    0xbd41fbd4,
    0x76f988da,
    0x831153b5,
    0x983e5152,
    0xee66dfab,
    0xa831c66d,
    0x2db43210,
    0xb00327c8,
    0x98fb213f,
    0xbf597fc7,
    0xbeef0ee4,
    0xc6e00bf3,
    0x3da88fc2,
    0xd5a79147,
    0x930aa725,
    0x06ca6351,
    0xe003826f,
    0x14292967,
    0x0a0e6e70,
    0x27b70a85,
    0x46d22ffc,
    0x2e1b2138,
    0x5c26c926,
    0x4d2c6dfc,
    0x5ac42aed,
    0x53380d13,
    0x9d95b3df,
    0x650a7354,
    0x8baf63de,
    0x766a0abb,
    0x3c77b2a8,
    0x81c2c92e,
    0x47edaee6,
    0x92722c85,
    0x1482353b,
    0xa2bfe8a1,
    0x4cf10364,
    0xa81a664b,
    0xbc423001,
    0xc24b8b70,
    0xd0f89791,
    0xc76c51a3,
    0x0654be30,
    0xd192e819,
    0xd6ef5218,
    0xd6990624,
    0x5565a910,
    0xf40e3585,
    0x5771202a,
    0x106aa070,
    0x32bbd1b8,
    0x19a4c116,
    0xb8d2d0c8,
    0x1e376c08,
    0x5141ab53,
    0x2748774c,
    0xdf8eeb99,
    0x34b0bcb5,
    0xe19b48a8,
    0x391c0cb3,
    0xc5c95a63,
    0x4ed8aa4a,
    0xe3418acb,
    0x5b9cca4f,
    0x7763e373,
    0x682e6ff3,
    0xd6b2b8a3,
    0x748f82ee,
    0x5defb2fc,
    0x78a5636f,
    0x43172f60,
    0x84c87814,
    0xa1f0ab72,
    0x8cc70208,
    0x1a6439ec,
    0x90befffa,
    0x23631e28,
    0xa4506ceb,
    0xde82bde9,
    0xbef9a3f7,
    0xb2c67915,
    0xc67178f2,
    0xe372532b,
    0xca273ece,
    0xea26619c,
    0xd186b8c7,
    0x21c0c207,
    0xeada7dd6,
    0xcde0eb1e,
    0xf57d4f7f,
    0xee6ed178,
    0x06f067aa,
    0x72176fba,
    0x0a637dc5,
    0xa2c898a6,
    0x113f9804,
    0xbef90dae,
    0x1b710b35,
    0x131c471b,
    0x28db77f5,
    0x23047d84,
    0x32caab7b,
    0x40c72493,
    0x3c9ebe0a,
    0x15c9bebc,
    0x431d67c4,
    0x9c100d4c,
    0x4cc5d4be,
    0xcb3e42b6,
    0x597f299c,
    0xfc657e2a,
    0x5fcb6fab,
    0x3ad6faec,
    0x6c44198c,
    0x4a475817
];
/**
 * Converts a 32-bit integer to a zero-padded 8-character hex string.
 *
 * @param {number} value The 32-bit integer value.
 * @returns {string}
 */ function toHex32(value) {
    return `00000000${(value >>> 0).toString(16)}`.slice(-8);
}
/**
 * Calculates the SHA-512 checksum of the passed bytes. The implementation is
 * a plain (pure JS) one on purpose. It does not depend on the Web Crypto API
 * (`crypto.subtle`), which browsers expose only on secure origins (https).
 * Thanks to that, the checksum can be verified on plain http:// pages,
 * for example, intranets of big companies.
 *
 * @param {number[]|Uint8Array} bytes The bytes to calculate the checksum from.
 * @returns {string} The checksum as a 128-character hex string.
 */ function sha512(bytes) {
    const byteLength = bytes.length;
    // The message is padded with the 0x80 byte, zeros, and the 128-bit big-endian
    // bit length so the total length is a multiple of 128 bytes.
    const blockCount = Math.ceil((byteLength + 17) / 128);
    const buffer = new Uint8Array(blockCount * 128);
    buffer.set(bytes);
    buffer[byteLength] = 0x80;
    const bitLength = byteLength * 8;
    const bufferLength = buffer.length;
    // The supported message sizes fit well within 2^53 bits, so only the two
    // lowest 32-bit words of the 128-bit length field are ever non-zero.
    buffer[bufferLength - 7] = Math.floor(bitLength / 0x1000000000000) & 0xff; // bits 48-55
    buffer[bufferLength - 6] = Math.floor(bitLength / 0x10000000000) & 0xff; // bits 40-47
    buffer[bufferLength - 5] = Math.floor(bitLength / 0x100000000) & 0xff; // bits 32-39
    buffer[bufferLength - 4] = bitLength >>> 24 & 0xff; // bits 24-31
    buffer[bufferLength - 3] = bitLength >>> 16 & 0xff; // bits 16-23
    buffer[bufferLength - 2] = bitLength >>> 8 & 0xff; // bits 8-15
    buffer[bufferLength - 1] = bitLength & 0xff; // bits 0-7
    // The initial hash values, stored as [high, low] 32-bit pairs.
    const H = [
        0x6a09e667,
        0xf3bcc908,
        0xbb67ae85,
        0x84caa73b,
        0x3c6ef372,
        0xfe94f82b,
        0xa54ff53a,
        0x5f1d36f1,
        0x510e527f,
        0xade682d1,
        0x9b05688c,
        0x2b3e6c1f,
        0x1f83d9ab,
        0xfb41bd6b,
        0x5be0cd19,
        0x137e2179
    ];
    const wh = new Array(80);
    const wl = new Array(80);
    for(let block = 0; block < blockCount; block += 1){
        const offset = block * 128;
        // Prepare the message schedule.
        for(let i = 0; i < 16; i += 1){
            const o = offset + i * 8;
            wh[i] = (buffer[o] << 24 | buffer[o + 1] << 16 | buffer[o + 2] << 8 | buffer[o + 3]) >>> 0;
            wl[i] = (buffer[o + 4] << 24 | buffer[o + 5] << 16 | buffer[o + 6] << 8 | buffer[o + 7]) >>> 0;
        }
        for(let i = 16; i < 80; i += 1){
            const x2h = wh[i - 2];
            const x2l = wl[i - 2];
            const x15h = wh[i - 15];
            const x15l = wl[i - 15];
            // smallSigma1 = ROTR^19(x) XOR ROTR^61(x) XOR SHR^6(x)
            const s1h = (x2h >>> 19 | x2l << 13) ^ (x2l >>> 29 | x2h << 3) ^ x2h >>> 6;
            const s1l = (x2l >>> 19 | x2h << 13) ^ (x2h >>> 29 | x2l << 3) ^ (x2l >>> 6 | x2h << 26);
            // smallSigma0 = ROTR^1(x) XOR ROTR^8(x) XOR SHR^7(x)
            const s0h = (x15h >>> 1 | x15l << 31) ^ (x15h >>> 8 | x15l << 24) ^ x15h >>> 7;
            const s0l = (x15l >>> 1 | x15h << 31) ^ (x15l >>> 8 | x15h << 24) ^ (x15l >>> 7 | x15h << 25);
            const lowSum = (s1l >>> 0) + (wl[i - 7] >>> 0) + (s0l >>> 0) + (wl[i - 16] >>> 0);
            wl[i] = lowSum >>> 0;
            wh[i] = (s1h >>> 0) + (wh[i - 7] >>> 0) + (s0h >>> 0) + (wh[i - 16] >>> 0) + Math.floor(lowSum / 0x100000000) >>> 0;
        }
        let ah = H[0];
        let al = H[1];
        let bh = H[2];
        let bl = H[3];
        let ch = H[4];
        let cl = H[5];
        let dh = H[6];
        let dl = H[7];
        let eh = H[8];
        let el = H[9];
        let fh = H[10];
        let fl = H[11];
        let gh = H[12];
        let gl = H[13];
        let hh = H[14];
        let hl = H[15];
        for(let i = 0; i < 80; i += 1){
            // bigSigma1 = ROTR^14(e) XOR ROTR^18(e) XOR ROTR^41(e)
            const bs1h = (eh >>> 14 | el << 18) ^ (eh >>> 18 | el << 14) ^ (el >>> 9 | eh << 23);
            const bs1l = (el >>> 14 | eh << 18) ^ (el >>> 18 | eh << 14) ^ (eh >>> 9 | el << 23);
            // bigSigma0 = ROTR^28(a) XOR ROTR^34(a) XOR ROTR^39(a)
            const bs0h = (ah >>> 28 | al << 4) ^ (al >>> 2 | ah << 30) ^ (al >>> 7 | ah << 25);
            const bs0l = (al >>> 28 | ah << 4) ^ (ah >>> 2 | al << 30) ^ (ah >>> 7 | al << 25);
            // ch = (e AND f) XOR (NOT e AND g)
            const chh = eh & fh ^ ~eh & gh;
            const chl = el & fl ^ ~el & gl;
            // maj = (a AND b) XOR (a AND c) XOR (b AND c)
            const majh = ah & bh ^ ah & ch ^ bh & ch;
            const majl = al & bl ^ al & cl ^ bl & cl;
            const t1LowSum = (hl >>> 0) + (bs1l >>> 0) + (chl >>> 0) + (K[i * 2 + 1] >>> 0) + (wl[i] >>> 0);
            const t1l = t1LowSum >>> 0;
            const t1h = (hh >>> 0) + (bs1h >>> 0) + (chh >>> 0) + (K[i * 2] >>> 0) + (wh[i] >>> 0) + Math.floor(t1LowSum / 0x100000000) >>> 0;
            const t2LowSum = (bs0l >>> 0) + (majl >>> 0);
            const t2l = t2LowSum >>> 0;
            const t2h = (bs0h >>> 0) + (majh >>> 0) + Math.floor(t2LowSum / 0x100000000) >>> 0;
            hh = gh;
            hl = gl;
            gh = fh;
            gl = fl;
            fh = eh;
            fl = el;
            const eLowSum = (dl >>> 0) + t1l;
            el = eLowSum >>> 0;
            eh = (dh >>> 0) + t1h + Math.floor(eLowSum / 0x100000000) >>> 0;
            dh = ch;
            dl = cl;
            ch = bh;
            cl = bl;
            bh = ah;
            bl = al;
            const aLowSum = t1l + t2l;
            al = aLowSum >>> 0;
            ah = t1h + t2h + Math.floor(aLowSum / 0x100000000) >>> 0;
        }
        const stateWords = [
            ah,
            al,
            bh,
            bl,
            ch,
            cl,
            dh,
            dl,
            eh,
            el,
            fh,
            fl,
            gh,
            gl,
            hh,
            hl
        ];
        for(let i = 0; i < 16; i += 2){
            const stateLowSum = (H[i + 1] >>> 0) + (stateWords[i + 1] >>> 0);
            H[i + 1] = stateLowSum >>> 0;
            H[i] = (H[i] >>> 0) + (stateWords[i] >>> 0) + Math.floor(stateLowSum / 0x100000000) >>> 0;
        }
    }
    return H.map(toHex32).join('');
}


},
12(__unused_rspack_module, __webpack_exports__, __webpack_require__) {
__webpack_require__.r(__webpack_exports__);
__webpack_require__.d(__webpack_exports__, {
  TIER_PREFIX: () => (TIER_PREFIX),
  getKeyTiers: () => (getKeyTiers)
});
/**
 * The prefix of a tier token in a license key: `tier:<name>` names a license tier, and a key that names
 * one unlocks every feature whose tiers list it.
 */ const TIER_PREFIX = 'tier:';
/**
 * Returns the tiers a key's capability tokens name, in the order they are listed. A token with no name
 * after the prefix names no tier.
 *
 * @param {string[]} capabilities The capability tokens of a key's Handsontable entry.
 * @returns {string[] | null} The tier names, or `null` when the key names no tier.
 */ function getKeyTiers(capabilities) {
    const tiers = [];
    capabilities.forEach((token)=>{
        if (token.startsWith(TIER_PREFIX) && token.length > TIER_PREFIX.length) {
            tiers.push(token.slice(TIER_PREFIX.length));
        }
    });
    return tiers.length > 0 ? tiers : null;
}


},
13(__unused_rspack_module, __webpack_exports__, __webpack_require__) {
__webpack_require__.r(__webpack_exports__);
__webpack_require__.d(__webpack_exports__, {
  iconStyles: () => (iconStyles)
});
/* eslint-disable max-len, quotes */ /*
 * This file is auto-generated. Do not edit directly.
 */ const kebab = (name)=>name.replace(/[A-Z]/g, (m)=>`-${m.toLowerCase()}`);
// The fallback is a fully transparent mask, so a `.ht-icon-<name>` element whose variable is not
// declared paints nothing. The rule is unscoped (menus and the notification host mount outside
// the grid root), so on a page where one grid loads a theme with icons and another a
// `-no-icons` bundle, the second grid's icons match it too; `mask-image: none` would then let
// `background-color: currentColor` paint a solid square.
const glyphRule = (name)=>{
    const variable = `--ht-icon-${kebab(name)}`;
    return `.ht-icon-${kebab(name)} {
  -webkit-mask-image: var(${variable}, linear-gradient(transparent, transparent));
  mask-image: var(${variable}, linear-gradient(transparent, transparent));
  -webkit-mask-size: contain;
  mask-size: contain;
  -webkit-mask-repeat: no-repeat;
  mask-repeat: no-repeat;
  -webkit-mask-position: center;
  mask-position: center;
  background-color: currentColor;
}`;
};
/**
 * Generates the icon stylesheet for a theme: one `--ht-icon-<name>` custom property per icon,
 * declared under `scopeSelector`, followed by one unscoped `.ht-icon-<name>` rule per icon that
 * paints the `<i class="ht-icon ht-icon-<name>">` element from that variable.
 *
 * `scopeSelector` is written verbatim as the selector of the variables block, so pass a full
 * selector (`.ht-theme-main`, `:root, :host`), not a theme class name or prefix. The glyph rules
 * are left unscoped on purpose: menus and the notification host mount outside the grid root.
 *
 * @param {object} icons Glyph URLs (a `data:` URI, a URL, or a path) keyed by camelCase icon name.
 * @param {string} scopeSelector The selector the `--ht-icon-*` variables are declared under.
 * @returns {string} The generated CSS.
 */ const iconStyles = (icons, scopeSelector)=>{
    const names = Object.keys(icons);
    const variables = names.map((name)=>`  --ht-icon-${kebab(name)}: url("${icons[name].replace(/\\/g, "%5C").replace(/"/g, "%22")}");`).join("\n");
    return `${scopeSelector} {\n${variables}\n}\n\n${names.map(glyphRule).join("\n\n")}\n`;
};


},

});
// The module cache
var __webpack_module_cache__ = {};

// The require function
function __webpack_require__(moduleId) {

// Check if module is in cache
var cachedModule = __webpack_module_cache__[moduleId];
if (cachedModule !== undefined) {
return cachedModule.exports;
}
// Create a new module (and put it into the cache)
var module = (__webpack_module_cache__[moduleId] = {
exports: {}
});
// Execute the module function
__webpack_modules__[moduleId](module, module.exports, __webpack_require__);

// Return the exports of the module
return module.exports;

}

// webpack/runtime/define_property_getters
(() => {
__webpack_require__.d = (exports, definition) => {
	for(var key in definition) {
        if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
            Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
        }
    }
};
})();
// webpack/runtime/has_own_property
(() => {
__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop))
})();
// webpack/runtime/make_namespace_object
(() => {
// define __esModule on exports
__webpack_require__.r = (exports) => {
	if(typeof Symbol !== 'undefined' && Symbol.toStringTag) {
		Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
	}
	Object.defineProperty(exports, '__esModule', { value: true });
};
})();
var __webpack_exports__ = {};
// This entry needs to be wrapped in an IIFE because it needs to be isolated against other modules in the chunk.
(() => {
__webpack_require__.r(__webpack_exports__);
__webpack_require__.d(__webpack_exports__, {
  iconsMap: () => (iconsMap)
});
/* import */ var _helpers_console__rspack_import_0 = __webpack_require__(1);
/* import */ var _iconStyles__rspack_import_1 = __webpack_require__(13);
/*
 * This file is auto-generated. Do not edit directly.
 */ 

/**
 * Generates the icon stylesheet for a theme.
 *
 * Kept only so the published `handsontable/themes/static/variables/helpers/iconsMap` import path
 * keeps working: the pseudo-element selectors it used to generate no longer exist, since every
 * icon is an `<i class="ht-icon ht-icon-<name>">` element. It now returns the `iconStyles()`
 * output – the `--ht-icon-*` variables, scoped to the theme when `themePrefix` is passed, plus
 * the `.ht-icon-<name>` glyph rules that paint the icon elements.
 *
 * @deprecated Since 19.0.0. The pseudo-element selectors it generated were replaced by icon
 * elements. It will be removed in 20.0.0. Use `iconStyles(icons, scopeSelector)` from
 * `handsontable/themes/static/variables/helpers/iconStyles` instead.
 * @param {object} icons The icon glyph URLs keyed by icon name.
 * @param {string} [themePrefix] The theme class the variables are scoped to (for example,
 * `ht-theme-main`). Without it, the variables are declared on `:root`.
 * @returns {string} The generated CSS.
 */ const iconsMap = (icons, themePrefix)=>{
    (0,_helpers_console__rspack_import_0.deprecatedWarnOnce)('themes.iconsMap', 'The `iconsMap()` helper (`handsontable/themes/static/variables/helpers/iconsMap`) is deprecated and ' + 'will be removed in Handsontable 20.0.0. It now returns the `iconStyles()` output. Use `iconStyles(icons, ' + 'scopeSelector)` from `handsontable/themes/static/variables/helpers/iconStyles` instead.');
    return (0,_iconStyles__rspack_import_1.iconStyles)(icons, themePrefix ? `[class*=${themePrefix}]` : ':root');
};

})();

return __webpack_exports__;
})()

});