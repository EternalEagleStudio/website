"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "SheetBuilder", {
    enumerable: true,
    get: function() {
        return SheetBuilder;
    }
});
const _model = require("./model");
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
function _class_private_method_get(receiver, privateSet, fn) {
    if (!privateSet.has(receiver)) {
        throw new TypeError("attempted to get private field on non-instance");
    }
    return fn;
}
function _class_private_method_init(obj, privateSet) {
    _check_private_redeclaration(obj, privateSet);
    privateSet.add(obj);
}
var /**
   * The sheet being built.
   */ _sheet = /*#__PURE__*/ new WeakMap(), /**
   * Pads a sparse array with `null` up to a 1-based index.
   */ _fill = /*#__PURE__*/ new WeakSet();
class SheetBuilder {
    /**
   * Returns the cell at 1-based coordinates, creating it and any missing rows on the way.
   */ cell(rowNumber, colNumber) {
        const { rows } = _class_private_field_get(this, _sheet);
        while(rows.length < rowNumber){
            rows.push([]);
        }
        const row = rows[rowNumber - 1];
        while(row.length < colNumber){
            row.push(null);
        }
        if (row[colNumber - 1] === null) {
            row[colNumber - 1] = (0, _model.createCellSnapshot)();
        }
        return row[colNumber - 1];
    }
    /**
   * Sets a row height in points.
   */ setRowHeight(rowNumber, points) {
        _class_private_method_get(this, _fill, fill).call(this, _class_private_field_get(this, _sheet).rowHeights, rowNumber);
        _class_private_field_get(this, _sheet).rowHeights[rowNumber - 1] = points;
    }
    /**
   * Marks a row hidden.
   */ hideRow(rowNumber) {
        _class_private_field_get(this, _sheet).hiddenRows.push(rowNumber - 1);
    }
    /**
   * Sets a column width in Excel character units.
   */ setColWidth(colNumber, width) {
        _class_private_method_get(this, _fill, fill).call(this, _class_private_field_get(this, _sheet).colWidths, colNumber);
        _class_private_field_get(this, _sheet).colWidths[colNumber - 1] = width;
    }
    /**
   * Marks a column hidden.
   */ hideCol(colNumber) {
        _class_private_field_get(this, _sheet).hiddenCols.push(colNumber - 1);
    }
    /**
   * Records a merged area from 1-based inclusive corners.
   */ merge(startRow, startCol, endRow, endCol) {
        _class_private_field_get(this, _sheet).merges.push({
            row: startRow - 1,
            col: startCol - 1,
            rowspan: endRow - startRow + 1,
            colspan: endCol - startCol + 1
        });
    }
    /**
   * Freezes `cols` columns and `rows` rows. Both zero means no freeze.
   */ freeze(cols, rows) {
        _class_private_field_get(this, _sheet).freeze = cols > 0 || rows > 0 ? {
            rows,
            cols
        } : null;
    }
    /**
   * Sets the sheet's layout direction.
   */ setRtl(rtl) {
        _class_private_field_get(this, _sheet).rtl = rtl;
    }
    /**
   * Sets the sheet visibility.
   */ setState(state) {
        _class_private_field_get(this, _sheet).state = state;
    }
    /**
   * Enables sheet protection. An empty password means none.
   */ protect(password, options = {}) {
        _class_private_field_get(this, _sheet).protection = {
            enabled: true,
            password: password === '' ? null : password,
            options
        };
    }
    /**
   * Adds a conditional formatting block over a range reference.
   */ addConditionalFormatting(ref, rules) {
        _class_private_field_get(this, _sheet).conditionalFormatting.push({
            ref,
            rules
        });
    }
    /**
   * Returns the sheet built so far. Further builder calls keep mutating the same object.
   */ toSnapshot() {
        return _class_private_field_get(this, _sheet);
    }
    /**
   * Creates a builder for a new, visible sheet.
   */ constructor(name){
        _class_private_method_init(this, _fill);
        _class_private_field_init(this, _sheet, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _sheet, (0, _model.createSheetSnapshot)(name));
    }
}
function fill(target, upTo) {
    while(target.length < upTo){
        target.push(null);
    }
}
