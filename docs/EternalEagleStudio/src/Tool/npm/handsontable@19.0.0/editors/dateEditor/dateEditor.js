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
    get DateEditor () {
        return DateEditor;
    },
    get EDITOR_TYPE () {
        return EDITOR_TYPE;
    }
});
const _baseEditor = require("../baseEditor");
const _textEditor = require("../textEditor");
const _dateTime = require("../../helpers/dateTime");
const _console = require("../../helpers/console");
const _templateLiteralTag = require("../../helpers/templateLiteralTag");
const _mixed = require("../../helpers/mixed");
const _showNativePicker = require("../utils/showNativePicker");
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
const EDITOR_TYPE = 'date';
var /**
   * Whether the native input fired an `input` event since the editor was prepared.
   */ _inputEventFired = /*#__PURE__*/ new WeakMap(), /**
   * Whether the native input was given a date since the editor was prepared.
   */ _dateSeeded = /*#__PURE__*/ new WeakMap(), /**
   * Checks whether the input is empty because its date is incomplete, not because the user cleared it.
   *
   * Chromium and WebKit flag a partly filled date with `validity.badInput`. Firefox does not. There, an
   * input that was never given the cell's date (the editor was opened by typing, which the date input
   * cannot take) and that never fired an `input` event holds nothing the user entered. That holds after
   * a switch to full edit mode (F2) too, which does not seed the input.
   *
   * A column with `allowEmpty: false` and `allowInvalid: false` refuses the empty value on its own, so the
   * validator answers there.
   *
   * @param {boolean} [ctrlDown] True when Ctrl/Meta+Enter finishes the editing, which fills the whole selection.
   * @returns {boolean}
   */ _isIncomplete = /*#__PURE__*/ new WeakSet();
class DateEditor extends _textEditor.TextEditor {
    /**
   * Returns the unique editor type identifier for the date editor.
   */ static get EDITOR_TYPE() {
        return EDITOR_TYPE;
    }
    /**
   * Turns off the `maxLength` cap of the text editor. This editor has its own input rules.
   *
   * @returns {boolean}
   */ get capsLength() {
        return false;
    }
    /**
   * Initializes the editor and registers an afterSetTheme hook to close on theme changes.
   */ init() {
        super.init();
        this.hot.addHook('afterSetTheme', (themeName, firstRun)=>{
            if (!firstRun) {
                this.close();
            }
        });
    }
    /**
   * Prepares the editor, replacing the display value with the raw ISO source data for the native date input.
   */ prepare(row, col, prop, td, value, cellProperties) {
        super.prepare(row, col, prop, td, value, cellProperties);
        if (cellProperties.datePickerConfig !== undefined) {
            (0, _console.warnOnce)(this.hot.rootElement, 'datePickerConfig', 'The "datePickerConfig" option is not supported. The native date input is used instead of Pikaday.');
        }
        // The value passed to prepare() is the formatted display value (from valueFormatter).
        // Replace originalValue with the raw source data so the native date input receives an ISO string.
        const physicalRow = this.hot.toPhysicalRow(row);
        this.originalValue = this.hot.getSourceDataAtCell(physicalRow, col);
    }
    /**
   * Creates the editor's textarea element as a native date input.
   */ createElements(type) {
        super.createElements('input');
        this.TEXTAREA.setAttribute('type', 'date');
        this.eventManager.addEventListener(this.TEXTAREA, 'input', ()=>{
            _class_private_field_set(this, _inputEventFired, true);
        });
    }
    /**
   * Begins editing, forgetting what the previous editing session did to the input.
   *
   * The state is reset here, not in `prepare()`: Escape closes the editor without moving the selection, so
   * the next keystroke on the same cell opens a new session without preparing the editor again.
   *
   * @param {*} newInitialValue The initial editor value.
   * @param {Event} event The keyboard event object.
   */ beginEditing(newInitialValue, event) {
        // Called again while the editor is open (F2), the base method returns early and the session goes on.
        if (this.state === _baseEditor.EDITOR_STATE.VIRGIN) {
            _class_private_field_set(this, _inputEventFired, false);
            _class_private_field_set(this, _dateSeeded, false);
        }
        super.beginEditing(newInitialValue, event);
    }
    /**
   * Finishes editing, keeping the cell's date when the native input holds an incomplete date.
   *
   * A native date input reports an empty value for an incomplete date, the same as for a cleared one.
   * Committing that empty value would erase the cell, so an incomplete entry restores the cell's date.
   * Every way out of the editor takes this path, so leaving it by a click, Tab, or Ctrl+Enter restores the
   * date too, and a Ctrl+Enter fill then writes nothing.
   *
   * @param {boolean} restoreOriginalValue If true, then closes editor without saving value from the editor into a cell.
   * @param {boolean} ctrlDown If true, then saveValue will save editor's value to each cell in every selected range.
   * @param {Function} callback The callback function, fired after editor closing.
   */ finishEditing(restoreOriginalValue, ctrlDown, callback) {
        const keepCellDate = this.state === _baseEditor.EDITOR_STATE.EDITING && _class_private_method_get(this, _isIncomplete, isIncomplete).call(this, ctrlDown);
        super.finishEditing(restoreOriginalValue || keepCellDate, ctrlDown, callback);
    }
    /**
   * Sets the editor value, falling back to `defaultDate` when the value is empty, and warns if the value is not a valid ISO date string.
   */ setValue(value) {
        if ((0, _mixed.isEmpty)(value)) {
            value = this.cellProperties.defaultDate;
        }
        if (!(0, _dateTime.isValidISODate)(value)) {
            (0, _console.warn)((0, _templateLiteralTag.toSingleLine)`DateEditor: value must be in ISO date format ("YYYY-MM-DD")\x20
        required by the native date input. Received:`, value);
            super.setValue('');
            return;
        }
        super.setValue(value);
        _class_private_field_set(this, _dateSeeded, true);
    }
    /**
   * Focuses the date input element when the editor opens.
   *
   * Firefox does not move the focus on `select()` for a date input, so the focus is set explicitly.
   * `preventScroll` keeps the page from jumping to the input.
   */ focus() {
        this.TEXTAREA.focus({
            preventScroll: true
        });
        this.TEXTAREA.select();
    }
    /**
   * Closes the editor and the native date picker it opened.
   *
   * There is no API to hide the picker, and Firefox keeps it open after the editor closes. Blurring the
   * input dismisses it. The blur comes after the base `close()`, which hands the keyboard back to the grid
   * while the input still has the focus. A blur leaves the focus on the page body, so the focus goes back
   * to the highlighted cell.
   */ close() {
        super.close();
        (0, _showNativePicker.hideNativePicker)(this.hot, this.TEXTAREA);
    }
    /**
   * Opens the editor and shows the native picker, unless a key opened the editor.
   * A keyboard open leaves the picker closed so Tab and Escape keep reaching the grid.
   *
   * @param {Event} [event] The event that opened the editor.
   */ open(event) {
        super.open(event);
        (0, _showNativePicker.showNativePicker)(this.TEXTAREA, event);
    }
    constructor(...args){
        super(...args), _class_private_method_init(this, _isIncomplete), _class_private_field_init(this, _inputEventFired, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _dateSeeded, {
            writable: true,
            value: void 0
        }), _class_private_field_set(this, _inputEventFired, false), _class_private_field_set(this, _dateSeeded, false);
    }
}
function isIncomplete(ctrlDown) {
    const input = this.TEXTAREA;
    if (input.value !== '') {
        return false;
    }
    // `allowEmpty: false` with `allowInvalid: false` keeps the editor open on the empty value. Without
    // `allowInvalid: false` the empty value would still be saved, and only marked invalid.
    if (this.cellProperties.allowEmpty === false && this.cellProperties.allowInvalid === false) {
        return false;
    }
    // An empty edited cell has no date to keep, and an untouched input there is just empty. Only a fill
    // is at stake: Ctrl+Enter writes the empty value over the other selected cells, which hold dates, and
    // that is wrong only when the input is flagged as incomplete.
    if ((0, _mixed.isEmpty)(this.originalValue)) {
        return ctrlDown === true && input.validity.badInput;
    }
    return input.validity.badInput || !_class_private_field_get(this, _dateSeeded) && !_class_private_field_get(this, _inputEventFired);
}
