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
    get getCheckboxCellMeta () {
        return getCheckboxCellMeta;
    },
    get getCheckboxTemplates () {
        return getCheckboxTemplates;
    },
    get isCheckboxMeta () {
        return isCheckboxMeta;
    },
    get isCheckedValue () {
        return isCheckedValue;
    },
    get matchCheckboxTemplate () {
        return matchCheckboxTemplate;
    },
    get writeCheckboxColumn () {
        return writeCheckboxColumn;
    }
});
const _mixed = require("../helpers/mixed");
const _string = require("../helpers/string");
function isCheckboxMeta(meta) {
    return meta.type === 'checkbox';
}
function getCheckboxTemplates(meta) {
    return {
        checked: meta.checkedTemplate === undefined ? true : meta.checkedTemplate,
        unchecked: meta.uncheckedTemplate === undefined ? false : meta.uncheckedTemplate
    };
}
function matchCheckboxTemplate(value, meta) {
    const templates = getCheckboxTemplates(meta);
    const locale = typeof meta.locale === 'string' ? meta.locale : undefined;
    const text = (0, _string.localeLowerCase)((0, _mixed.stringify)(value), locale);
    const matches = (template)=>text === (0, _string.localeLowerCase)((0, _mixed.stringify)(template), locale);
    // An exact match on either template wins over a case-insensitive one, so two templates that
    // differ only in letter case (`'Y'` and `'y'`) keep both states.
    if (value === templates.checked) {
        return 'checked';
    }
    if (value === templates.unchecked) {
        return 'unchecked';
    }
    if (matches(templates.checked)) {
        return 'checked';
    }
    return matches(templates.unchecked) ? 'unchecked' : null;
}
function isCheckedValue(value, meta) {
    return matchCheckboxTemplate(value, meta) === 'checked';
}
function getCheckboxCellMeta(hot, physicalRow, column) {
    const visualRow = hot.toVisualRow(physicalRow);
    if (visualRow !== null) {
        return hot.getCellMetaTransient(visualRow, column);
    }
    const physicalColumn = hot.toPhysicalColumn(column) ?? column;
    return hot._getMetaManager().getCellMetaTransient(physicalRow, physicalColumn, {
        visualRow: physicalRow,
        visualColumn: column
    });
}
function writeCheckboxColumn(hot, column, physicalRows, checked, source) {
    const prop = hot.colToProp(column) ?? column;
    const visibleChanges = [];
    const hiddenChanges = [];
    physicalRows.forEach((physicalRow)=>{
        const visualRow = hot.toVisualRow(physicalRow);
        const meta = getCheckboxCellMeta(hot, physicalRow, column);
        if (meta.readOnly || !isCheckboxMeta(meta)) {
            return;
        }
        const value = visualRow === null ? hot.getSourceDataAtCell(physicalRow, prop) : hot.getDataAtCell(visualRow, column);
        if (isCheckedValue(value, meta) === checked) {
            return;
        }
        const templates = getCheckboxTemplates(meta);
        const nextValue = checked ? templates.checked : templates.unchecked;
        if (visualRow === null) {
            hiddenChanges.push([
                physicalRow,
                nextValue
            ]);
        } else {
            visibleChanges.push([
                visualRow,
                column,
                nextValue
            ]);
        }
    });
    if (visibleChanges.length > 0) {
        hot.setDataAtCell(visibleChanges, source);
    }
    if (hiddenChanges.length > 0) {
        hot.setSourceDataAtCell(hiddenChanges.map(([physicalRow, value])=>[
                physicalRow,
                prop,
                value
            ]), 0, null, source);
    }
    return visibleChanges.length + hiddenChanges.length;
}
