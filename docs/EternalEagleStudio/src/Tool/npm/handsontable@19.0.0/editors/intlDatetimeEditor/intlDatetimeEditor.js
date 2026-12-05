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
    get EDITOR_TYPE () {
        return EDITOR_TYPE;
    },
    get IntlDatetimeEditor () {
        return IntlDatetimeEditor;
    }
});
const _textEditor = require("../textEditor");
const _dateTime = require("../../helpers/dateTime");
const _console = require("../../helpers/console");
const _templateLiteralTag = require("../../helpers/templateLiteralTag");
const _mixed = require("../../helpers/mixed");
const _showNativePicker = require("../utils/showNativePicker");
const EDITOR_TYPE = 'intl-datetime';
const DATE_ONLY_RE = /^\d{4}-\d{2}-\d{2}$/;
const NO_SECONDS_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
class IntlDatetimeEditor extends _textEditor.TextEditor {
    /**
   * Returns the unique editor type identifier for the intl-datetime editor.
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
   * Prepares the editor, replacing the display value with the raw ISO source data for the native input.
   */ prepare(row, col, prop, td, value, cellProperties) {
        super.prepare(row, col, prop, td, value, cellProperties);
        // The value passed to prepare() is the formatted display value. Replace originalValue with the
        // raw source data so the native datetime-local input receives an ISO string.
        const physicalRow = this.hot.toPhysicalRow(row);
        this.originalValue = this.hot.getSourceDataAtCell(physicalRow, col);
    }
    /**
   * Creates the editor's element as a native datetime-local input that shows seconds.
   */ createElements(type) {
        super.createElements('input');
        this.TEXTAREA.setAttribute('type', 'datetime-local');
        this.TEXTAREA.setAttribute('step', '1');
        this.TEXTAREA.setAttribute('dir', 'ltr');
    }
    /**
   * Sets the editor value, normalizing to the `YYYY-MM-DDTHH:mm:ss` form the native input expects,
   * and warns if the value is not a valid ISO date-time string.
   */ setValue(value) {
        if ((0, _mixed.isEmpty)(value)) {
            super.setValue('');
            return;
        }
        if (!(0, _dateTime.isValidISODateTime)(value)) {
            (0, _console.warn)((0, _templateLiteralTag.toSingleLine)`IntlDatetimeEditor: value must be in ISO date-time format ("YYYY-MM-DDTHH:mm:ss")\x20
        required by the native datetime-local input. Received:`, value);
            super.setValue('');
            return;
        }
        // The native datetime-local input (even with step="1") cannot represent milliseconds, so drop the
        // fractional-second part here rather than letting the browser silently truncate an unparsed value.
        let normalized = String(value).replace(' ', 'T').replace(/\.\d+$/, '');
        if (DATE_ONLY_RE.test(normalized)) {
            normalized += 'T00:00:00';
        } else if (NO_SECONDS_RE.test(normalized)) {
            normalized += ':00';
        }
        super.setValue(normalized);
    }
    /**
   * Returns the editor value, canonicalizing to `YYYY-MM-DDTHH:mm:ss` (native input may omit seconds).
   */ getValue() {
        const value = super.getValue();
        if (value && NO_SECONDS_RE.test(value)) {
            return `${value}:00`;
        }
        return value;
    }
    /**
   * Focuses the native input and selects its text. Firefox does not move the focus on `select()`
   * for this input type.
   */ focus() {
        this.TEXTAREA.focus({
            preventScroll: true
        });
        this.TEXTAREA.select();
    }
    /**
   * Closes the editor and the native picker it showed.
   *
   * The blur comes after the base `close()`, which hands the keyboard back to the grid while the input
   * still has the focus.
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
}
