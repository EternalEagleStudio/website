function _check_private_redeclaration(obj, privateCollection) {
    if (privateCollection.has(obj)) {
        throw new TypeError("Cannot initialize the same private elements twice on an object");
    }
}
function _class_apply_descriptor_get(receiver, descriptor) {
    if (descriptor.get) {
        return descriptor.get.call(receiver);
    }
    return descriptor.value;
}
function _class_apply_descriptor_set(receiver, descriptor, value) {
    if (descriptor.set) {
        descriptor.set.call(receiver, value);
    } else {
        if (!descriptor.writable) {
            throw new TypeError("attempted to set read only private field");
        }
        descriptor.value = value;
    }
}
function _class_extract_field_descriptor(receiver, privateMap, action) {
    if (!privateMap.has(receiver)) {
        throw new TypeError("attempted to " + action + " private field on non-instance");
    }
    return privateMap.get(receiver);
}
function _class_private_field_get(receiver, privateMap) {
    var descriptor = _class_extract_field_descriptor(receiver, privateMap, "get");
    return _class_apply_descriptor_get(receiver, descriptor);
}
function _class_private_field_init(obj, privateMap, value) {
    _check_private_redeclaration(obj, privateMap);
    privateMap.set(obj, value);
}
function _class_private_field_set(receiver, privateMap, value) {
    var descriptor = _class_extract_field_descriptor(receiver, privateMap, "set");
    _class_apply_descriptor_set(receiver, descriptor, value);
    return value;
}
import { summarizeHeaderCheckbox } from '../../utils/rowScope.mjs';
var /**
   * Whether every row is selected, except the toggled ones.
   */ _selectAll = /*#__PURE__*/ new WeakMap(), /**
   * The row ids whose state differs from `#selectAll`.
   */ _toggledRowIds = /*#__PURE__*/ new WeakMap();
/**
 * Keeps a row selection by row id, with an exclusion model, so it survives page changes and
 * reloads, and a "select all" never needs the rows the server did not send.
 *
 * A row is selected when `selectAll` differs from whether its id is toggled.
 */ export class RowIdSelection {
    /**
   * Checks whether the row with the id is selected.
   *
   * @param {*} rowId The row id.
   * @returns {boolean}
   */ isSelected(rowId) {
        return _class_private_field_get(this, _selectAll) !== _class_private_field_get(this, _toggledRowIds).has(rowId);
    }
    /**
   * Selects or deselects the row with the id.
   *
   * @param {*} rowId The row id.
   * @param {boolean} selected The new state.
   */ set(rowId, selected) {
        if (selected === _class_private_field_get(this, _selectAll)) {
            _class_private_field_get(this, _toggledRowIds).delete(rowId);
        } else {
            _class_private_field_get(this, _toggledRowIds).add(rowId);
        }
    }
    /**
   * Forgets the row with the id, for a row that no longer exists (the server removed it). The row
   * neither counts as selected nor as deselected any more, under either model.
   *
   * @param {*} rowId The row id.
   */ forget(rowId) {
        _class_private_field_get(this, _toggledRowIds).delete(rowId);
    }
    /**
   * Selects every row, or clears the selection.
   *
   * @param {boolean} selected `true` to select every row, `false` to clear the selection.
   */ setAll(selected) {
        _class_private_field_set(this, _selectAll, selected);
        _class_private_field_get(this, _toggledRowIds).clear();
    }
    /**
   * Tells whether nothing is selected and nothing is toggled.
   *
   * @returns {boolean}
   */ isEmpty() {
        return !_class_private_field_get(this, _selectAll) && _class_private_field_get(this, _toggledRowIds).size === 0;
    }
    /**
   * Summarizes the selection against the number of rows matching the query. With `selectAll`, the
   * count assumes every toggled id still matches the query; the server is the only one that knows.
   *
   * @param {number} totalRows The number of rows matching the query.
   * @returns {HeaderCheckboxSummary}
   */ summarize(totalRows) {
        const total = Math.max(0, totalRows);
        const selected = _class_private_field_get(this, _selectAll) ? Math.max(0, total - _class_private_field_get(this, _toggledRowIds).size) : Math.min(total, _class_private_field_get(this, _toggledRowIds).size);
        return summarizeHeaderCheckbox(selected, total);
    }
    /**
   * Exports the selection. `toggledRowIds` lists the ids oldest first: a `Set` keeps the order they
   * were toggled in.
   *
   * @returns {ServerRowSelection}
   */ export() {
        return {
            selectAll: _class_private_field_get(this, _selectAll),
            toggledRowIds: Array.from(_class_private_field_get(this, _toggledRowIds))
        };
    }
    /**
   * Replaces the selection.
   *
   * @param {ServerRowSelection} selection The selection to apply.
   */ import(selection) {
        _class_private_field_set(this, _selectAll, selection.selectAll === true);
        _class_private_field_set(this, _toggledRowIds, new Set(Array.isArray(selection.toggledRowIds) ? selection.toggledRowIds : []));
    }
    constructor(){
        _class_private_field_init(this, _selectAll, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _toggledRowIds, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _selectAll, false);
        _class_private_field_set(this, _toggledRowIds, new Set());
    }
}
