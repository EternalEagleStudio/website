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
    get TimeEditor () {
        return TimeEditor;
    }
});
const _textEditor = require("../textEditor");
const _dateTime = require("../../helpers/dateTime");
const _console = require("../../helpers/console");
const _templateLiteralTag = require("../../helpers/templateLiteralTag");
const _showNativePicker = require("../utils/showNativePicker");
const EDITOR_TYPE = 'time';
class TimeEditor extends _textEditor.TextEditor {
    /**
   * Returns the unique editor type identifier for the time editor.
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
   * Creates the editor's textarea element as a native time input.
   */ createElements(type) {
        super.createElements('input');
        this.TEXTAREA.setAttribute('type', 'time');
        this.TEXTAREA.setAttribute('dir', 'ltr');
    }
    /**
   * Sets the editor value and warns if the value does not match the 24-hour time format required by the native time input.
   */ setValue(value) {
        if (!(0, _dateTime.isValidTime)(value)) {
            (0, _console.warn)((0, _templateLiteralTag.toSingleLine)`TimeEditor: value must be in 24-hour time format ("HH:mm", "HH:mm:ss" or "HH:mm:ss.SSS")\x20
        required by the native time input. Received:`, value);
            super.setValue('');
            return;
        }
        super.setValue(value);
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
