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
import { splitIntoCharacters } from '../../helpers/string.mjs';
import { hasOwnProperty, isPlainObject } from '../../helpers/object.mjs';
/**
 * Columns a sheet starts with when no data is supplied — A through Z, the width a spreadsheet
 * hands you on a fresh sheet.
 *
 * @type {number}
 */ export const NEW_SHEET_COLUMN_COUNT = 26;
/**
 * Rows a sheet starts with when no data is supplied.
 *
 * @type {number}
 */ export const NEW_SHEET_ROW_COUNT = 1000;
/**
 * Rows a sheet starts with when no data is supplied and the sheet shows with NestedRows on. Each row is an
 * empty object (`createEmptyObjectRows()`), not an array: NestedRows takes an array of objects only, and on
 * an array of arrays it turns itself off for the rest of the session. A blank grid of 1000 object rows opens
 * from the add button within the time a plain blank sheet takes (measured in Chrome).
 *
 * @type {number}
 */ export const NEW_NESTED_SHEET_ROW_COUNT = 1000;
/**
 * The longest a sheet name may be, counted in characters rather than in UTF-16 units so an
 * emoji or an accented letter costs the same as a plain one.
 *
 * @type {number}
 */ export const MAX_SHEET_NAME_LENGTH = 50;
/**
 * Cuts a name to the length limit without trimming it, for a value still being typed.
 *
 * @param {string} name The name as typed.
 * @param {number} [limit] The longest the result may be.
 * @returns {string} The name, no longer than the limit.
 */ export function truncateSheetName(name, limit = MAX_SHEET_NAME_LENGTH) {
    const characters = splitIntoCharacters(name);
    return characters.length <= limit ? name : characters.slice(0, limit).join('');
}
/**
 * Matches a character a reader can see: anything but white space and the invisible format characters
 * (zero-width spaces and joiners, bidi marks and isolates, the word joiner).
 *
 * @type {RegExp}
 */ const VISIBLE_CHARACTER = /[^\s\p{Cf}]/u;
/**
 * Matches a run of line breaks and other control characters (`\p{Cc}`, the line and paragraph separators).
 *
 * @type {RegExp}
 */ const CONTROL_CHARACTERS = /[\p{Cc}\u2028\u2029]+/gu;
/**
 * Trims a name and cuts it to the length limit. A run of line breaks or other control characters becomes
 * one space: the rename input is a single line and drops them, so a stored `A\nB` read back from the input
 * as `AB`, and confirming the rename unchanged renamed the sheet. A name with no visible character comes
 * back empty, the way a blank one does, so it cannot label a tab that looks blank.
 *
 * @param {string} name The requested name.
 * @param {number} [limit] The longest the result may be.
 * @returns {string} The name as it may be stored, or `''`.
 */ export function clampSheetName(name, limit = MAX_SHEET_NAME_LENGTH) {
    const clamped = truncateSheetName(name.replace(CONTROL_CHARACTERS, ' ').trim(), limit).trim();
    return VISIBLE_CHARACTER.test(clamped) ? clamped : '';
}
/**
 * Compares two names the way HyperFormula compares sheet names: without regard to case, so a tab name
 * and the formula engine agree on which names are taken. The same letters spell the same name whether a
 * composed or a decomposed form arrived. Plain `toLowerCase()`, as the engine uses: a locale-aware lower
 * case would turn `ITEMS` into `ıtems` on a Turkish host.
 *
 * @param {string} a One name.
 * @param {string} b The other.
 * @returns {boolean} `true` when the two read the same.
 */ function isSameName(a, b) {
    return a.normalize('NFC').toLowerCase() === b.normalize('NFC').toLowerCase();
}
/**
 * Builds the blank grid a new sheet starts from. The cells hold `null` rather than `''`, so an
 * untouched cell reads as empty to validators and to the export plugins.
 *
 * @param {number} [rows] Row count.
 * @param {number} [columns] Column count.
 * @returns {Array[]} A fresh data array, safe for the caller to mutate.
 */ export function createEmptySheetData(rows = NEW_SHEET_ROW_COUNT, columns = NEW_SHEET_COLUMN_COUNT) {
    return Array.from({
        length: rows
    }, ()=>Array.from({
            length: columns
        }, ()=>null));
}
/**
 * Builds a row with the keys of `row` and every value `null`, a nested object kept as an object of the same
 * shape, and `__children` left out.
 *
 * @param {object} row The row to take the keys from.
 * @returns {object}
 */ function blankRowLike(row) {
    const blank = {};
    Object.keys(row).forEach((key)=>{
        if (key === '__children') {
            return;
        }
        const value = row[key];
        blank[key] = value !== null && typeof value === 'object' && !Array.isArray(value) ? blankRowLike(value) : null;
    });
    return blank;
}
/**
 * Builds the blank rows a new sheet with NestedRows on starts from: top-level rows with no children, each its
 * own object, so an edit in one row never shows up in another. With a `template` row, each blank row has its
 * keys (see `blankRowLike()`): the grid reads the columns of object rows from the first row's keys when neither
 * `columns` nor `dataSchema` names them, so empty objects showed a sheet with no columns.
 *
 * @param {number} [rows] Row count.
 * @param {object} [template] The row whose keys each blank row gets.
 * @returns {object[]} A fresh data array, safe for the caller to mutate.
 */ export function createEmptyObjectRows(rows = NEW_NESTED_SHEET_ROW_COUNT, template) {
    return Array.from({
        length: rows
    }, ()=>template ? blankRowLike(template) : {});
}
var /**
   * Sheets keyed by their stable internal id.
   */ _sheets = /*#__PURE__*/ new WeakMap(), /**
   * Tab display order (sheet ids).
   */ _order = /*#__PURE__*/ new WeakMap(), /**
   * The active sheet id, or `null` when the model is empty.
   */ _activeSheetId = /*#__PURE__*/ new WeakMap(), _allocateId = /*#__PURE__*/ new WeakMap(), /**
   * The number of sheets added to this model, which numbers the generated `{word}{n}` names.
   */ _addedCount = /*#__PURE__*/ new WeakMap(), _defaultName = /*#__PURE__*/ new WeakMap(), /**
   * Builds a public descriptor for a sheet.
   */ _toDescriptor = /*#__PURE__*/ new WeakSet(), /**
   * Returns the requested name when free, otherwise the next free variant: defaults count up as
   * `Sheet{n}`, explicit collisions count up as `name (n)` after the whole requested name, the way
   * the formula engine's sheet names are numbered (`freeEngineName()`). A counter the requested name
   * already ends with is kept, so "Budget (2024)" becomes "Budget (2024) (2)", not "Budget (2)".
   * A request with no visible character takes the default numbering instead: the blank that
   * `renameSheet` rejects must not be creatable through `addSheet`.
   */ _uniqueName = /*#__PURE__*/ new WeakSet(), /**
   * Returns the first free `name (n)`, counting from 2.
   *
   * @param {string} base The name being numbered.
   * @returns {string}
   */ _freeNumberedName = /*#__PURE__*/ new WeakSet(), /**
   * Builds a numbered variant of a name that still fits the length limit — the counter is what
   * makes the name unique, so the base gives way to it rather than the other way round. The base is
   * cut with `truncateSheetName()`, not `clampSheetName()`: a cut that leaves only invisible characters
   * must keep them, or the name `getDuplicateName()` reports would differ from the one the copy gets.
   *
   * @param {string} base The name being varied.
   * @param {number} counter The variant number.
   * @param {boolean} isDefault Whether this is a generated `Sheet{n}` name rather than a
   *   collision with a requested one.
   * @returns {string} The numbered name.
   */ _numberedName = /*#__PURE__*/ new WeakSet();
/**
 * Owns the sheet collection state and its mutations. Pure — no Handsontable access,
 * fully unit-testable in isolation.
 */ export class SheetModel {
    /**
   * Returns descriptors for all sheets in tab order.
   */ getSheets() {
        return _class_private_field_get(this, _order).map((id)=>_class_private_method_get(this, _toDescriptor, toDescriptor).call(this, _class_private_field_get(this, _sheets).get(id)));
    }
    /**
   * Returns the active sheet descriptor, or `null` when the model is empty.
   */ getActiveSheet() {
        const sheet = _class_private_field_get(this, _activeSheetId) === null ? null : _class_private_field_get(this, _sheets).get(_class_private_field_get(this, _activeSheetId));
        return sheet ? _class_private_method_get(this, _toDescriptor, toDescriptor).call(this, sheet) : null;
    }
    /**
   * Returns the full internal sheet record by id, or `null`.
   */ getSheetById(id) {
        return _class_private_field_get(this, _sheets).get(id) ?? null;
    }
    /**
   * Resolves a sheet id from an id or a unique name. Returns `null` when not found, and for a value that
   * is neither a number nor a string. A name is read the way it is stored (`clampSheetName()`), so the name a
   * sheet was given finds it, line breaks and surrounding spaces included.
   */ resolveId(idOrName) {
        if (typeof idOrName === 'number') {
            return _class_private_field_get(this, _sheets).has(idOrName) ? idOrName : null;
        }
        if (typeof idOrName !== 'string') {
            return null;
        }
        const name = clampSheetName(idOrName);
        for (const sheet of _class_private_field_get(this, _sheets).values()){
            if (isSameName(sheet.name, name)) {
                return sheet.id;
            }
        }
        return null;
    }
    /**
   * Tells whether a sheet other than `exceptId` already uses a name.
   *
   * @param {string} name The name, as it would be stored.
   * @param {number} exceptId The sheet the name is meant for.
   * @returns {boolean}
   */ isNameTaken(name, exceptId) {
        const id = this.resolveId(name);
        return id !== null && id !== exceptId;
    }
    /**
   * Marks a sheet as active. Returns `false` for unknown ids.
   */ setActiveSheet(id) {
        if (!_class_private_field_get(this, _sheets).has(id)) {
            return false;
        }
        _class_private_field_set(this, _activeSheetId, id);
        return true;
    }
    /**
   * Appends a sheet. A `null`/omitted, blank, or whitespace-only name gets the next unique
   * `Sheet{num}` default.
   */ addSheet(name, data = createEmptySheetData(), settings) {
        const id = _class_private_field_get(this, _allocateId).call(this);
        _class_private_field_set(this, _addedCount, _class_private_field_get(this, _addedCount) + 1);
        const sheet = {
            id,
            name: _class_private_method_get(this, _uniqueName, uniqueName).call(this, name ?? null),
            data,
            settings
        };
        _class_private_field_get(this, _sheets).set(id, sheet);
        _class_private_field_get(this, _order).push(id);
        if (_class_private_field_get(this, _activeSheetId) === null) {
            _class_private_field_set(this, _activeSheetId, id);
        }
        return sheet;
    }
    /**
   * Renames a sheet. Returns `false` when the id is unknown or the name is taken.
   */ renameSheet(id, name) {
        const sheet = _class_private_field_get(this, _sheets).get(id);
        const trimmed = clampSheetName(name);
        if (!sheet || trimmed === '' || this.isNameTaken(trimmed, id)) {
            return false;
        }
        sheet.name = trimmed;
        return true;
    }
    /**
   * Removes a sheet. The last remaining sheet cannot be removed. When the active
   * sheet is removed, the nearest remaining neighbor becomes active.
   */ removeSheet(id) {
        const index = _class_private_field_get(this, _order).indexOf(id);
        if (index === -1 || _class_private_field_get(this, _order).length === 1) {
            return false;
        }
        _class_private_field_get(this, _order).splice(index, 1);
        _class_private_field_get(this, _sheets).delete(id);
        if (_class_private_field_get(this, _activeSheetId) === id) {
            _class_private_field_set(this, _activeSheetId, _class_private_field_get(this, _order)[Math.min(index, _class_private_field_get(this, _order).length - 1)]);
        }
        return true;
    }
    /**
   * Moves a sheet to the given tab index. Returns `false` for unknown ids, and for an index that is
   * not an integer or is out of range.
   */ moveSheet(id, index) {
        const from = _class_private_field_get(this, _order).indexOf(id);
        if (from === -1 || !Number.isInteger(index) || index < 0 || index >= _class_private_field_get(this, _order).length) {
            return false;
        }
        _class_private_field_get(this, _order).splice(from, 1);
        _class_private_field_get(this, _order).splice(index, 0, id);
        return true;
    }
    /**
   * Duplicates a sheet with a deep-copied data array and a derived unique name.
   */ duplicateSheet(id) {
        const source = _class_private_field_get(this, _sheets).get(id);
        if (!source) {
            return null;
        }
        const settings = source.settings ? copySettingsValue(source.settings) : undefined;
        const duplicate = this.addSheet(_class_private_method_get(this, _freeNumberedName, freeNumberedName).call(this, source.name), copySheetData(source.data), settings);
        // `addSheet` appends, which is right for a brand-new sheet but not for a copy: a duplicate
        // belongs immediately to the right of what it was copied from, so the pair stays together
        // however far down the strip the original sits.
        _class_private_field_get(this, _order).splice(_class_private_field_get(this, _order).indexOf(duplicate.id), 1);
        _class_private_field_get(this, _order).splice(_class_private_field_get(this, _order).indexOf(id) + 1, 0, duplicate.id);
        return duplicate;
    }
    /**
   * Returns the name `duplicateSheet()` would give a copy of a sheet now, or `null` for an unknown id.
   *
   * @param {number} id The sheet to copy.
   * @returns {string|null}
   */ getDuplicateName(id) {
        const source = _class_private_field_get(this, _sheets).get(id);
        return source ? _class_private_method_get(this, _freeNumberedName, freeNumberedName).call(this, source.name) : null;
    }
    /**
   * Returns the name a sheet added now without a name would get (`Sheet{n}`), without adding one.
   *
   * @returns {string}
   */ peekDefaultName() {
        _class_private_field_set(this, _addedCount, _class_private_field_get(this, _addedCount) + 1);
        try {
            return _class_private_method_get(this, _uniqueName, uniqueName).call(this, null);
        } finally{
            _class_private_field_set(this, _addedCount, _class_private_field_get(this, _addedCount) - 1);
        }
    }
    /**
   * Creates an empty model.
   *
   * @param {Function} [defaultName] Supplies the word generated sheet names start from.
   * @param {Function} [allocateId] Hands out the id of each new sheet. The plugin passes one that
   * outlives the model, so a rebuilt workbook never reuses an id a host may still hold. Omitted, the
   * ids count up from 1.
   */ constructor(defaultName = ()=>'Sheet', allocateId){
        _class_private_method_init(this, _toDescriptor);
        _class_private_method_init(this, _uniqueName);
        _class_private_method_init(this, _freeNumberedName);
        _class_private_method_init(this, _numberedName);
        _class_private_field_init(this, _sheets, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _order, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _activeSheetId, {
            writable: true,
            value: void 0
        });
        /**
   * Hands out the id of each new sheet.
   */ _class_private_field_init(this, _allocateId, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _addedCount, {
            writable: true,
            value: void 0
        });
        /**
   * Supplies the word a generated `{word}{n}` name starts from, in the grid's language.
   */ _class_private_field_init(this, _defaultName, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _sheets, new Map());
        _class_private_field_set(this, _order, []);
        _class_private_field_set(this, _activeSheetId, null);
        _class_private_field_set(this, _addedCount, 0);
        let lastId = 0;
        _class_private_field_set(this, _defaultName, defaultName);
        _class_private_field_set(this, _allocateId, allocateId ?? (()=>{
            lastId += 1;
            return lastId;
        }));
    }
}
function toDescriptor(sheet) {
    return {
        id: sheet.id,
        name: sheet.name,
        isActive: sheet.id === _class_private_field_get(this, _activeSheetId)
    };
}
function uniqueName(requested) {
    const trimmed = requested === null ? null : clampSheetName(requested);
    const clamped = trimmed === '' ? null : trimmed;
    if (clamped !== null && this.resolveId(clamped) === null) {
        return clamped;
    }
    if (clamped !== null) {
        return _class_private_method_get(this, _freeNumberedName, freeNumberedName).call(this, clamped);
    }
    let counter = _class_private_field_get(this, _addedCount);
    let candidate = _class_private_method_get(this, _numberedName, numberedName).call(this, _class_private_field_get(this, _defaultName).call(this), counter, true);
    while(this.resolveId(candidate) !== null){
        counter += 1;
        candidate = _class_private_method_get(this, _numberedName, numberedName).call(this, _class_private_field_get(this, _defaultName).call(this), counter, true);
    }
    return candidate;
}
function freeNumberedName(base) {
    let counter = 2;
    let candidate = _class_private_method_get(this, _numberedName, numberedName).call(this, base, counter, false);
    while(this.resolveId(candidate) !== null){
        counter += 1;
        candidate = _class_private_method_get(this, _numberedName, numberedName).call(this, base, counter, false);
    }
    return candidate;
}
function numberedName(base, counter, isDefault) {
    const suffix = isDefault ? `${counter}` : ` (${counter})`;
    const head = truncateSheetName(base.trim(), MAX_SHEET_NAME_LENGTH - suffix.length).trim();
    return `${head}${suffix}`;
}
/**
 * Tells whether a value is an object literal: an object whose prototype is `Object.prototype` or `null`.
 * `isPlainObject` also answers `true` for a class instance such as a HyperFormula engine.
 *
 * @param {*} value The value to check.
 * @returns {boolean}
 */ export function isObjectLiteral(value) {
    if (!isPlainObject(value)) {
        return false;
    }
    const prototype = Object.getPrototypeOf(value);
    return prototype === Object.prototype || prototype === null;
}
/**
 * The keys `copySettingsValue()` leaves out of a copy.
 */ const UNCOPIED_KEYS = new Set([
    '__proto__',
    'constructor',
    'prototype'
]);
/**
 * Copies a sheet's data for a duplicate, so the copy's rows and cells can change without changing the
 * original's. Every row gets a copy of its own: an array row and an object literal row as `copyCellData()`
 * copies them, and a row that is an instance of a class as a new object with the same prototype, so an edit
 * in the copy never reaches the original's row. A hole in the data array or in a row stays a hole, so every
 * value keeps its column.
 *
 * @param {Array} data The sheet's data.
 * @returns {Array} The copy.
 */ export function copySheetData(data) {
    const copies = new WeakMap();
    const copy = new Array(data.length);
    copies.set(data, copy);
    for(let index = 0; index < data.length; index += 1){
        if (index in data) {
            copy[index] = copyRow(data[index], copies);
        }
    }
    return copy;
}
/**
 * Copies one row of a sheet's data (`copySheetData()`).
 *
 * @param {*} row The row.
 * @param {WeakMap} copies The copies made so far in this call.
 * @returns {*} The copy.
 */ function copyRow(row, copies) {
    if (row === null || typeof row !== 'object' || Array.isArray(row) || isObjectLiteral(row) || !isClassRow(row)) {
        return copyCellData(row, copies);
    }
    if (copies.has(row)) {
        return copies.get(row);
    }
    const copy = Object.create(Object.getPrototypeOf(row));
    copies.set(row, copy);
    copyOwnProperties(row, copy, copies);
    copyGetterValues(row, copy, copies);
    return copy;
}
/**
 * Gives the copy of a class-instance row the values its prototype getters return on the original, as
 * properties of its own. The copy shares the original's prototype but not its private fields, so a getter
 * that reads a `#private` field threw on the copy. The value is read once, when the copy is made, so a
 * getter that computes from other fields keeps that value on the copy. Each property is writable and not
 * enumerable, like the getter it replaces, so the row's keys and the columns built from them stay the same.
 *
 * @param {object} source The original row.
 * @param {object} target The copy.
 * @param {WeakMap} copies The copies made so far in this call.
 */ function copyGetterValues(source, target, copies) {
    let prototype = Object.getPrototypeOf(source);
    while(prototype !== null && prototype !== Object.prototype){
        const descriptors = Object.getOwnPropertyDescriptors(prototype);
        Object.keys(descriptors).forEach((key)=>{
            if (descriptors[key].get && !UNCOPIED_KEYS.has(key) && !hasOwnProperty(target, key)) {
                Object.defineProperty(target, key, {
                    value: copyCellData(source[key], copies),
                    writable: true,
                    enumerable: false,
                    configurable: true
                });
            }
        });
        prototype = Object.getPrototypeOf(prototype);
    }
}
/**
 * Tells whether a row is an instance of a class: an object that is not a `Date`, a `RegExp`, a `Map` or a
 * `Set`, which `copyCellData()` copies as values of their own kind.
 *
 * @param {object} row The row.
 * @returns {boolean}
 */ function isClassRow(row) {
    return !(row instanceof Date || row instanceof RegExp || row instanceof Map || row instanceof Set);
}
/**
 * Copies the own enumerable properties of an object into another one, each value through
 * `copyCellData()`. The keys `__proto__`, `constructor` and `prototype` are left out.
 *
 * @param {object} source The object to copy from.
 * @param {object} target The object to copy into.
 * @param {WeakMap} copies The copies made so far in this call.
 */ function copyOwnProperties(source, target, copies) {
    const keys = Object.keys(source);
    for(let index = 0; index < keys.length; index += 1){
        const key = keys[index];
        if (!UNCOPIED_KEYS.has(key)) {
            target[key] = copyCellData(source[key], copies);
        }
    }
}
/**
 * Copies a cell value for a duplicate: arrays and object literals level by level, and a `Date`, a
 * `RegExp`, a `Map` and a `Set` as a new value of the same kind, so the copy's cells can change without
 * changing the original's. A class instance in a cell is kept by reference, with its prototype, the way
 * `copySettingsValue()` keeps one. `deepClone()` walked every object as an object literal, so a `RegExp`,
 * a `Map` or a `Set` in a cell came out as `{}`, and a class instance lost its prototype. A hole in an
 * array stays a hole.
 *
 * Primitives return first and arrays are copied with an indexed loop, because a duplicate copies every
 * cell of the sheet. `copies` maps every array, object literal, `Map` and `Set` already copied to its copy,
 * so a value that refers to itself is copied with the same shape instead of recursing until the stack
 * overflows.
 *
 * @param {*} value The value to copy.
 * @param {WeakMap} [copies] The copies made so far in this call.
 * @returns {*} The copy, or `value` itself when it is kept by reference.
 */ export function copyCellData(value, copies = new WeakMap()) {
    if (value === null || typeof value !== 'object') {
        return value;
    }
    if (value instanceof Date) {
        return new Date(value.getTime());
    }
    if (value instanceof RegExp) {
        return new RegExp(value.source, value.flags);
    }
    if (copies.has(value)) {
        return copies.get(value);
    }
    if (Array.isArray(value)) {
        return copyArray(value, copies);
    }
    if (value instanceof Map || value instanceof Set) {
        return copyCollection(value, copies);
    }
    if (!isObjectLiteral(value)) {
        return value;
    }
    const copy = {};
    copies.set(value, copy);
    copyOwnProperties(value, copy, copies);
    return copy;
}
/**
 * Copies an array for `copyCellData()`, keeping its length and its holes.
 *
 * @param {Array} source The array.
 * @param {WeakMap} copies The copies made so far in this call.
 * @returns {Array} The copy.
 */ function copyArray(source, copies) {
    const copy = new Array(source.length);
    copies.set(source, copy);
    for(let index = 0; index < source.length; index += 1){
        if (index in source) {
            copy[index] = copyCellData(source[index], copies);
        }
    }
    return copy;
}
/**
 * Copies a `Map` or a `Set` for `copyCellData()`: a `Map` keeps its keys by reference and copies its values.
 *
 * @param {Map|Set} source The collection.
 * @param {WeakMap} copies The copies made so far in this call.
 * @returns {Map|Set} The copy.
 */ function copyCollection(source, copies) {
    if (source instanceof Map) {
        const copy = new Map();
        copies.set(source, copy);
        source.forEach((entry, key)=>{
            copy.set(key, copyCellData(entry, copies));
        });
        return copy;
    }
    const copy = new Set();
    copies.set(source, copy);
    source.forEach((entry)=>{
        copy.add(copyCellData(entry, copies));
    });
    return copy;
}
/**
 * Copies a settings value for a snapshot: arrays and object literals are copied level by level, a date is
 * copied by its time value, and everything else is kept by reference. A class instance such as a
 * HyperFormula engine is not copied: its object graph has cycles, and copying it never ended. A kept
 * reference still compares equal to itself. A date is copied because the host can edit it in place
 * (`setFullYear()`) and send it again, and a kept reference would compare the edited date with itself.
 *
 * `copies` maps every array and object literal already copied to its copy, so a value that refers to itself
 * is copied with the same shape instead of recursing until the stack overflows, and a sub-object two keys
 * share is copied once. The keys `__proto__`, `constructor` and `prototype` are left out, as `deepClone()`
 * leaves them out: an own `__proto__` key (a literal parsed from JSON) would set the copy's prototype.
 *
 * @param {*} value The value to copy.
 * @param {WeakMap} [copies] The copies made so far in this call.
 * @returns {*} The copy, or `value` itself when it is kept by reference.
 */ export function copySettingsValue(value, copies = new WeakMap()) {
    if (value instanceof Date) {
        return new Date(value.getTime());
    }
    if (!Array.isArray(value) && !isObjectLiteral(value)) {
        return value;
    }
    const source = value;
    if (copies.has(source)) {
        return copies.get(source);
    }
    if (Array.isArray(source)) {
        const copy = [];
        copies.set(source, copy);
        source.forEach((entry)=>{
            copy.push(copySettingsValue(entry, copies));
        });
        return copy;
    }
    const copy = {};
    copies.set(source, copy);
    Object.entries(source).forEach(([key, entry])=>{
        if (!UNCOPIED_KEYS.has(key)) {
            copy[key] = copySettingsValue(entry, copies);
        }
    });
    return copy;
}
