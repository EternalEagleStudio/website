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
    get createArrayAssertion () {
        return createArrayAssertion;
    },
    get getPinnedPhysicalRows () {
        return getPinnedPhysicalRows;
    },
    get intersectValues () {
        return intersectValues;
    },
    get isBlankFilterListValue () {
        return isBlankFilterListValue;
    },
    get sortComparison () {
        return sortComparison;
    },
    get toEmptyString () {
        return toEmptyString;
    },
    get toVisualValue () {
        return toVisualValue;
    },
    get unifyColumnValues () {
        return unifyColumnValues;
    },
    get warnAboutInvalidColumnAvailableConditions () {
        return warnAboutInvalidColumnAvailableConditions;
    },
    get warnAboutPerColumnFilterSettings () {
        return warnAboutPerColumnFilterSettings;
    },
    get warnAboutUnavailableCondition () {
        return warnAboutUnavailableCondition;
    },
    get warnAboutUnknownCondition () {
        return warnAboutUnknownCondition;
    },
    get warnAboutUnknownConditionsDataType () {
        return warnAboutUnknownConditionsDataType;
    }
});
const _feature = require("../../helpers/feature");
const _console = require("../../helpers/console");
const _templateLiteralTag = require("../../helpers/templateLiteralTag");
const sortCompare = (0, _feature.getComparisonFunction)();
function getPinnedPhysicalRows(visibleRows, fixedRowsTop, fixedRowsBottom) {
    const pinnedRows = new Set();
    const rowCount = visibleRows.length;
    const topEnd = Math.min(fixedRowsTop, rowCount);
    // Never `slice(-bottom)`: `slice(-0)` returns the WHOLE array, so a grid with only `fixedRowsTop`
    // set would pin every row and no filter would ever hide anything. An index is also what keeps
    // this from spreading a large array into `push`, which overflows the stack past ~10k elements.
    const bottomStart = Math.max(rowCount - fixedRowsBottom, 0);
    for(let rowIndex = 0; rowIndex < topEnd; rowIndex++){
        pinnedRows.add(visibleRows[rowIndex]);
    }
    // A Set, and a second loop rather than one merged range, because on a dataset shorter than
    // `fixedRowsTop + fixedRowsBottom` the two ends overlap.
    for(let rowIndex = bottomStart; rowIndex < rowCount; rowIndex++){
        pinnedRows.add(visibleRows[rowIndex]);
    }
    return pinnedRows;
}
function warnAboutPerColumnFilterSettings(scope, pluginKey) {
    (0, _console.warnOnce)(scope, `perColumn.${pluginKey}`, (0, _templateLiteralTag.toSingleLine)`The \`${pluginKey}\` option set inside\x20
    \`columns\` holds settings that have no effect there. Only \`false\` and the\x20
    \`availableConditions\` setting are read there. The other plugin settings are resolved once for\x20
    the whole grid, so move them to the grid-level \`${pluginKey}\` option.`);
}
function warnAboutInvalidColumnAvailableConditions(scope, pluginKey) {
    (0, _console.warnOnce)(scope, `${pluginKey}.availableConditions.invalidColumnValue`, (0, _templateLiteralTag.toSingleLine)`The\x20
    \`${pluginKey}.availableConditions\` option set inside \`columns\` is not valid and it will be\x20
    ignored. Use an array of condition names, \`{ exclude: [...] }\`, or an object keyed by data type.`);
}
function warnAboutUnavailableCondition(scope, conditionName, columnType, listType) {
    const typeDescription = columnType === listType ? `"${columnType}" columns` : `"${columnType}" columns, which use the "${listType}" list`;
    (0, _console.warnOnce)(scope, `filters.availableConditions.${columnType}.${conditionName}`, (0, _templateLiteralTag.toSingleLine)`The\x20
    "${conditionName}" condition is not available for ${typeDescription}, so the\x20
    \`filters.availableConditions\` option leaves it out of the "Filter by condition" list.`);
}
function warnAboutUnknownCondition(scope, conditionName) {
    (0, _console.warnOnce)(scope, `filters.availableConditions.unknown.${conditionName}`, (0, _templateLiteralTag.toSingleLine)`The\x20
    \`filters.availableConditions\` option names the "${conditionName}" condition, which does not\x20
    exist, so it has no effect. Check the name against the ones \`addCondition()\` takes.`);
}
function warnAboutUnknownConditionsDataType(scope, dataType, dataTypes) {
    const keys = dataTypes.map((type)=>`"${type}"`).join(', ');
    (0, _console.warnOnce)(scope, `filters.availableConditions.dataType.${dataType}`, (0, _templateLiteralTag.toSingleLine)`The\x20
    \`filters.availableConditions\` option has a "${dataType}" key, which no condition list exists for,\x20
    so that entry is ignored. The keys are ${keys}. Any other column type uses the "text" list.`);
}
function sortComparison(a, b) {
    if (typeof a === 'number' && typeof b === 'number') {
        return a - b;
    }
    return sortCompare(a, b);
}
function toVisualValue(value, defaultEmptyValue) {
    let visualValue = value;
    if (visualValue === '') {
        visualValue = `(${defaultEmptyValue})`;
    }
    return visualValue;
}
function isBlankFilterListValue(value) {
    return value === '';
}
function createArrayAssertion(initialData) {
    const dataset = new Set(initialData);
    return function(value) {
        return dataset.has(value);
    };
}
function toEmptyString(value) {
    return value === null || value === undefined ? '' : value;
}
function unifyColumnValues(values, comparator) {
    const defaultComparator = (a, b)=>{
        if (typeof a === 'number' && typeof b === 'number') {
            return a - b;
        }
        if (a === b) {
            return 0;
        }
        return a > b ? 1 : -1;
    };
    return Array.from(new Set(values)).map((value)=>toEmptyString(value)).sort(comparator ?? defaultComparator);
}
function intersectValues(base, selected, defaultEmptyValue, callback) {
    const result = [];
    const same = base === selected;
    let selectedItemsAssertion;
    if (!same) {
        selectedItemsAssertion = createArrayAssertion(selected);
    }
    base.forEach((value)=>{
        let checked = false;
        if (same || selectedItemsAssertion(value)) {
            checked = true;
        }
        const item = {
            checked,
            value,
            visualValue: toVisualValue(value, defaultEmptyValue)
        };
        if (callback) {
            callback(item);
        }
        result.push(item);
    });
    return result;
}
