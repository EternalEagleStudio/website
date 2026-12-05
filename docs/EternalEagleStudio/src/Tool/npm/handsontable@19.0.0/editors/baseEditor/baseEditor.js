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
    get BaseEditor () {
        return BaseEditor;
    },
    get EDITOR_STATE () {
        return EDITOR_STATE;
    },
    get EDITOR_TYPE () {
        return EDITOR_TYPE;
    }
});
const _mixed = require("../../helpers/mixed");
const _errors = require("../../helpers/errors");
const _console = require("../../helpers/console");
const _object = require("../../helpers/object");
const _hooksRefRegisterer = /*#__PURE__*/ _interop_require_default(require("../../mixins/hooksRefRegisterer"));
const _element = require("../../helpers/dom/element");
const _valueAccessors = require("../../utils/valueAccessors");
const _fillSelection = require("../../selection/fillSelection");
const _editorSaveChangeSets = require("./editorSaveChangeSets");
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
function _interop_require_default(obj) {
    return obj && obj.__esModule ? obj : {
        default: obj
    };
}
const EDITOR_TYPE = 'base';
/**
 * The source every editor write and validation runs with. The validation wait tells the editor's own
 * answer from another validation of the same cell (a `validateCells()` batch) by it.
 */ const EDIT_SOURCE = 'edit';
/**
 * Tells whether a validation hook's cell (`beforeValidate` or `postAfterValidate`) is the cell of a stored
 * cell meta. The hooks name the cell the way `Core#validateCell` does: by the meta's `visualRow`, and by its
 * `prop`, or its `visualCol` when the property is a data accessor function.
 *
 * @param {CellProperties} meta The stored cell meta.
 * @param {number} row The visual row of the hook.
 * @param {number|string} col The column property of the hook, or the visual column for an accessor.
 * @returns {boolean}
 */ function isCellOfMeta(meta, row, col) {
    if (row !== meta.visualRow) {
        return false;
    }
    return typeof meta.prop === 'function' ? col === meta.visualCol : col === meta.prop;
}
const EDITOR_STATE = Object.freeze({
    VIRGIN: 'STATE_VIRGIN',
    EDITING: 'STATE_EDITING',
    WAITING: 'STATE_WAITING',
    FINISHED: 'STATE_FINISHED'
});
var /**
   * The string form of the value the editor was opened with, when it was opened from the cell.
   *
   * Taken from the seed in `beginEditing()`, not from `getValue()` after `setValue()`. `DateEditor`
   * substitutes `defaultDate` inside `setValue()`, so a later `getValue()` is not the cell. A text
   * editor's `getValue()` is this string, and an untouched confirm has to match it. Reading
   * `getValue()` instead would save `''` over a `null` cell (#3927).
   */ _seededString = /*#__PURE__*/ new WeakMap(), /**
   * The same seed after the value getter and before stringifying, when the editor was opened from
   * the cell.
   *
   * An editor whose `getValue()` returns the argument `setValue()` received matches this on an
   * untouched confirm. Seeded the same way as `#seededString`, and for the same reason. `DateEditor`
   * may have substituted `defaultDate`, so `getValue()` after `setValue()` is not the cell.
   */ _seededCellValue = /*#__PURE__*/ new WeakMap(), /**
   * Whether the seeded baselines hold a value at all.
   *
   * Kept separate from the value: `getValue()` is typed `unknown`, and a custom editor is free to
   * return `null` or `undefined` from it. Using the value itself as the "armed" marker would arm the
   * guard with `undefined` for such an editor, `undefined === undefined` would hold on every confirm,
   * and the cell could never be saved.
   */ _hasValueBeforeEdit = /*#__PURE__*/ new WeakMap(), /**
   * The wait for the validator that decides whether the editor closes. Each wait gets a new object,
   * and its `postAfterValidate` listener acts only while that object is still the current one, so a
   * wait ended early by `_endValidationWait()` or `cancelChanges()` cannot reopen the editor when its
   * validator answers.
   */ _validationWait = /*#__PURE__*/ new WeakMap(), /**
   * The record the editor saved its value to, followed while the editor waits for the validator (core's
   * `_trackRecord()`), so a sort, a move, a filter, or an insert or removal made meanwhile cannot make a rejected
   * value reopen the editor on another record.
   */ _waitRecord = /*#__PURE__*/ new WeakMap(), /**
   * The visual row the waited-on record had when the validator answered: a number, `null` when the record is
   * gone or not rendered, or `undefined` when no answer was recorded. Read once by `discardEditor()`.
   */ _answeredRow = /*#__PURE__*/ new WeakMap(), /**
   * The visual column the waited-on edited column had when the validator answered, or `undefined` when no answer
   * was recorded or no column was followed. A column a removal took or a trim hid makes `#answeredRow` `null`.
   * Read once by `discardEditor()`.
   */ _answeredColumn = /*#__PURE__*/ new WeakMap(), /**
   * Brings the waited-on record into view when a rejected value reopens the editor on it, prepared when the wait
   * started (`Core#_prepareRowReveal()`), so a feature that hides the record can tell a reorder that carried it off
   * screen from the user moving away. `null` when no record is followed.
   *
   * @type {Function|null}
   */ _rowReveal = /*#__PURE__*/ new WeakMap(), /**
   * The `postAfterValidate` listener of the current wait. It removes itself on the editor's own first
   * answer that is not stale, and it is removed when the wait is ended (`_endValidationWait()`,
   * `cancelChanges()`) or replaced by the next one. A wait ended early cannot count on its own answer to
   * remove it, because the answer of a dropped call is stale.
   */ _validationWaitListener = /*#__PURE__*/ new WeakMap(), /**
   * The functions run each time the editor finishes an edit (`discardEditor()`): it closes, or reopens on a
   * rejection. See `_addFinishListener()`.
   */ _finishListeners = /*#__PURE__*/ new WeakMap(), /**
   * Writes the editor's value into the single cell the editor was opened on.
   *
   * @param {Array[]} value The editor value, in the 2D form `saveValue()` receives it.
   */ _saveValueToEditedCell = /*#__PURE__*/ new WeakSet(), /**
   * Writes the editor's value into every cell of every selection layer.
   *
   * The collecting is shared with the grid's own `Ctrl`/`Cmd`+`Enter` fill, so both answer that
   * keystroke the same way - see `selection/fillSelection.ts` for what the walk skips and why the
   * whole fill has to leave through a single `setDataAtCell()` call.
   *
   * Only the first cell of the 2D wrapper is read. A fill writes one value into every selected
   * cell, so there is nothing to tile - unlike `#saveValueToEditedCell()`, which hands the block to
   * `populateFromArray()` and does tile it over a rectangle. A custom editor passing a real 2D block
   * with `ctrlDown` therefore has every cell of that block but the first ignored.
   *
   * @param {*} value The editor value, as `saveValue()` receives it.
   * @param {CellRange[]} selectedRanges The selection layers to fill.
   */ _saveValueToSelection = /*#__PURE__*/ new WeakSet(), /**
   * Saves the editor value and tells whether the save asked for the edited cell's own validation. The
   * request is seen on `beforeValidate`, which `Core#validateCell` runs synchronously, so the answer is
   * known when `saveValue()` returns. The source of every validation of the edited cell made during the
   * save is recorded on the wait, so the answer of a `saveValue()` override that writes with another
   * source (or none, as a bare `setDataAtCell(row, column, value)` does) still counts as the editor's own.
   *
   * It also lists every cell the save asked to validate, which a save that writes later leaves empty, and
   * the cells of the change sets the save made that wait for their validators (`[visualRow, prop]`, copied
   * before any answer takes a rejected change out of its set). And it tells whether the save started a write
   * (`beforeChange` ran during it), which a save that writes later does not.
   *
   * @param {*} value The value to save.
   * @param {boolean} [ctrlDown] If `true`, applies the value to each cell in every selected range.
   * @returns {{ validatesEditedCell: boolean, validatedCells: ValidatedCell[], writtenCells: Array[], startsWrite: boolean }}
   */ _saveValueValidatingEditedCell = /*#__PURE__*/ new WeakSet(), /**
   * Returns the stored cell meta of a cell a validation hook names. The hook names the column by its `prop`:
   * the physical column for array data, a key for object data, so the visual column comes from
   * `propToCol()`. Only for a data accessor function is it the visual column itself, so that is the fallback
   * when the column `propToCol()` finds is not the cell the hook names.
   *
   * @param {number} row The visual row the hook names.
   * @param {number|string} col The column property the hook names, or the visual column for an accessor.
   * @returns {CellProperties}
   */ _getMetaOfValidatedCell = /*#__PURE__*/ new WeakSet(), /**
   * Closes an editor whose content the user never changed, without writing anything.
   *
   * Nothing is written on either branch, so the stored value is untouched and no `afterChange` fires
   * for an edit that never happened - whether or not the cell has a validator. Writing the value back
   * to trigger validation was tried and rejected: re-entering the write path re-applies `valueSetter`
   * and `emptyValue` to an already-stored value, which can change it, and it made the event fire in a
   * validated column but not an unvalidated one, a split nothing in the configuration predicted.
   *
   * A validated cell is still validated, because `allowInvalid: false` has to keep the editor open on
   * an invalid value however the user got there. `discardEditor()` is driven from `postAfterValidate`
   * rather than from `validateCell()`'s own callback: the callback runs first, and closing from there
   * leaves the `allowInvalid: false` reopen unable to hold the editor open.
   *
   * Renders on the way out, matching `beginEditing()` and the `cancelChanges()` path. The normal save
   * path gets its render from `populateFromArray()`, which this one deliberately never reaches.
   */ _finishUnchangedEdit = /*#__PURE__*/ new WeakSet(), /**
   * Starts a wait for the next `postAfterValidate`, which finishes the editor with the validator's
   * answer. The wait starts before the value is saved, so a `loadData()` from a listener of the save's own
   * hooks finds it and ends it. An answer to a validator call made before the last `loadData()`
   * (`_isAnsweringStaleValidation()`) is skipped: it belongs to a change the load dropped, and taken as
   * this wait's answer it closed the editor before its own value was validated, or reopened it. The answer
   * is ignored once the wait has been ended or replaced.
   *
   * The wait also ends on the editor's own answer only: the edited cell (`#isEditedCell()`), validated with
   * the editor's source or a source its save validated the cell with (`#saveValueValidatingEditedCell()`),
   * unless the save validated no cell at all (`ValidationWait#acceptsAnyAnswer`). `postAfterValidate` is
   * instance-wide: the Formulas plugin validates
   * the cells that depend on the edited one, and a `validateCells()` batch can still be in flight, also for
   * the edited cell itself (its old value), so another answer often arrives first. Taken as this wait's
   * answer, a `true` closed the editor and the own rejection under `allowInvalid: false` then landed on
   * nothing, and a `false` reopened it. Such an answer is skipped and the listener stays registered.
   *
   * @param {Function} onAnswer Called with the validation result once the editor is `FINISHED`.
   * @returns {Function} Finishes the wait with a result, as its own answer would. Does nothing once the wait
   *   has been ended or replaced.
   */ _waitForValidation = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether an answer belongs to the wait: the edited cell's, validated with the editor's source or a
   * source the save validated the cell with, or, when a single-cell save never validated the edited cell, an
   * answer for one of the cells it validated, with the source it validated that cell with.
   *
   * @param {ValidationWait} wait The wait.
   * @param {number} row The visual row the answer is for.
   * @param {number|string} col The column property the answer is for, or the visual column for an accessor.
   * @param {string} [source] The validation source.
   * @returns {boolean}
   */ _isAnswerOfWait = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether a validation (its `beforeValidate` request or its `postAfterValidate` answer) is for the
   * cell this editor edits. The hooks name the cell the way `Core#validateCell` does: by the meta's
   * `visualRow`, and by its `prop`, or its `visualCol` when the property is a data accessor function.
   *
   * The comparison is with the cell meta the editor holds, never with `this.row`/`this.prop`. The meta is
   * the stored object the save validates, and its `visualRow` follows the record when a row is inserted or
   * removed above it during the wait, while `EditorManager` rebinds the editor's coordinates only before
   * the save (a waiting editor kept the old row and took its own answer for a foreign one). The meta also
   * names the cell a `modifyGetCellCoords` listener redirected the save to.
   *
   * @param {number} row The visual row the validation is for.
   * @param {number|string} col The column property the validation is for, or the visual column for an accessor.
   * @returns {boolean}
   */ _isEditedCell = /*#__PURE__*/ new WeakSet(), /**
   * Reads the visual row the waited-on record has now: `null` when the record is gone or trimmed out of the visual
   * space, and `undefined` when no record is followed. A hidden record keeps its visual row; whether it can be
   * shown again is decided when the editor reopens (`discardEditor()`).
   *
   * @returns {number|null|undefined}
   */ _readWaitRecordRow = /*#__PURE__*/ new WeakSet(), /**
   * Reads the visual column the waited-on column has now: `null` when a removal took it, a trim hid it, or it is
   * hidden (a hidden column cannot show the editor), and `undefined` when no column is followed.
   *
   * @returns {number|null|undefined}
   */ _readWaitRecordColumn = /*#__PURE__*/ new WeakSet(), /**
   * Points the open editor at the cell its record and column moved to while it waited for the validator, so the
   * next confirm writes to that cell. The value the editor holds stays; the cell, its meta and its position are
   * read again.
   *
   * @param {number} row The visual row the record has now.
   * @param {number} col The visual column the edited column has now.
   */ _moveToCell = /*#__PURE__*/ new WeakSet(), /**
   * Stops following the waited-on record.
   */ _releaseWaitRecord = /*#__PURE__*/ new WeakSet(), /**
   * Removes the `postAfterValidate` listener of the current wait, if there is one.
   */ _removeValidationWaitListener = /*#__PURE__*/ new WeakSet(), /**
   * Reopens or closes the finished editor (`#settleAnswer()`), then runs the finish listeners
   * (`_addFinishListener()`). A rejection whose reveal waits for the validator's answer to release its hold
   * finishes the edit only then, so a listener never sees the editor between the answer and its reopen.
   *
   * @param {boolean} isRejected Whether the validator rejected the value under `allowInvalid: false`.
   * @param {number|null|undefined} answeredRow The visual row of the record (`null` when no cell of it can be
   * shown), or `undefined` when no record was followed.
   * @param {number|undefined} answeredColumn The visual column of the edited column, or `undefined` when no column
   * was followed.
   */ _finishEdit = /*#__PURE__*/ new WeakSet(), /**
   * Reopens the editor on the row of its record after a rejected value, or closes it. A reveal that changes what a
   * feature shows (Pagination's page) runs as an operation of its own, so `discardEditor()` calls this method for
   * such a reveal through `Core#_runAfterValidatorAnswer()`, once the validator's answer released its hold on the
   * transaction of the change it answers (`operationScope.hold()`): a page change made inside it joined that
   * transaction, so UndoRedo recorded the page change as part of an empty change step.
   *
   * @param {boolean} isRejected Whether the validator rejected the value under `allowInvalid: false`.
   * @param {number|null|undefined} answeredRow The visual row of the record (`null` when no cell of it can be
   * shown), or `undefined` when no record was followed.
   * @param {number|undefined} answeredColumn The visual column of the edited column, or `undefined` when no column
   * was followed.
   */ _settleAnswer = /*#__PURE__*/ new WeakSet(), /**
   * Whether the pixel in front of the edited cell lies under an inline-start overlay, so the editor
   * would show nothing of it. That is the gridline the row header owns in front of column 0 and, for a
   * cell of the master table or of a frozen top or bottom row, the one in front of the first column
   * after the overlay: the first visible column of a scrolled grid, the first one past `fixedColumnsStart`.
   *
   * The overlay that can cover it is the one whose layer is above the editor's own holder: the
   * inline-start clone (120) over the master's (100), the top start corner (180) over the top clone's
   * (160), and the bottom start corner (150) over the bottom clone's (130). A frozen column's holder is
   * part of its own clone and paints over the row header by DOM order, so it never loses the pixel. It
   * is canceled there too, by the row header test alone, so that column A is the same width with and
   * without `fixedColumnsStart`.
   *
   * @param {HTMLTableCellElement} TD The edited cell.
   * @param {string} overlayName The name of the overlay containing the edited cell.
   * @returns {boolean}
   */ _isStartPixelCovered = /*#__PURE__*/ new WeakSet(), /**
   * Calculates the width the editor of a cell may not grow into because the frozen end columns (`fixedColumnsEnd`)
   * are painted over it, the pixel their first column reaches over the freeze line included. It is `0` for a cell
   * of an end clone, which stands at the band itself, and for a grid without end columns.
   *
   * @param {string} overlayName The name of the overlay containing the edited cell.
   * @returns {number}
   */ _calcEndBandWidth = /*#__PURE__*/ new WeakSet(), /**
   * Calculates the top offset of the edited cell within the overlay's coordinate space.
   *
   * @param {HTMLTableCellElement} TD The edited cell element.
   * @param {string} overlayName The name of the overlay containing the cell.
   * @param {number} firstRowOffset The start position of the rows render calculator.
   * @param {number} verticalScrollPosition The current vertical scroll position.
   * @param {number} scrollbarWidth The scrollbar width in pixels.
   * @returns {number}
   */ _calcCellTopOffset = /*#__PURE__*/ new WeakSet(), /**
   * Calculates the inline-start offset of the edited cell within the overlay's coordinate space.
   *
   * @param {HTMLTableCellElement} TD The edited cell element.
   * @param {string} overlayName The name of the overlay containing the cell.
   * @param {object} overlayTable The Walkontable table instance for the overlay.
   * @param {number} cellWidth The width of the edited cell.
   * @param {number} firstColumnOffset The start position of the columns render calculator.
   * @param {number} horizontalScrollPosition The current horizontal scroll position.
   * @returns {number}
   */ _calcCellStartOffset = /*#__PURE__*/ new WeakSet();
class BaseEditor {
    /**
   * Returns the unique editor type identifier for the base editor.
   */ static get EDITOR_TYPE() {
        return EDITOR_TYPE;
    }
    /**
   * Re-arms the unchanged-edit guard after the editor's content has been reloaded from the data
   * source, so the baseline describes what the editor shows now rather than what it showed when it
   * opened. Does nothing while the guard is disarmed.
   */ resetValueBeforeEdit() {
        if (!_class_private_field_get(this, _hasValueBeforeEdit)) {
            return;
        }
        _class_private_field_set(this, _seededString, this.getValue());
        // The same post-getter value `beginEditing()` stores. `originalValue` is the stored cell,
        // and seeding that here treats a later edit of the stored value as untouched.
        _class_private_field_set(this, _seededCellValue, (0, _valueAccessors.getValueGetterValue)(this.originalValue, this.cellProperties));
    }
    /**
   * Fires callback after closing editor.
   *
   * @private
   * @param {boolean} result The editor value.
   */ _fireCallbacks(result) {
        if (this._closeCallback) {
            this._closeCallback(result);
            this._closeCallback = null;
        }
    }
    /**
   * Initializes an editor's intance.
   */ init() {}
    /**
   * Required method to get current value from editable element.
   */ getValue() {
        (0, _errors.throwWithCause)('Editor getValue() method unimplemented');
    }
    /**
   * Required method to set new value into editable element.
   *
   * `beginEditing()` passes the cell value after the value getter, or the string it was given.
   * When the editor needs a string, use `value == null ? '' : String(value)`.
   *
   * @param {*} value The editor value.
   */ setValue(value) {
        (0, _errors.throwWithCause)('Editor setValue() method unimplemented');
    }
    /**
   * Required method to open editor.
   */ open(_event) {
        (0, _errors.throwWithCause)('Editor open() method unimplemented');
    }
    /**
   * Required method to close editor.
   */ close() {
        (0, _errors.throwWithCause)('Editor close() method unimplemented');
    }
    /**
   * Required method to focus editor.
   */ focus() {
        (0, _errors.throwWithCause)('Editor focus() method unimplemented');
    }
    /**
   * Prepares editor's meta data.
   *
   * @param {number} row The visual row index.
   * @param {number} col The visual column index.
   * @param {number|string} prop The column property (passed when datasource is an array of objects).
   * @param {HTMLTableCellElement} td The rendered cell element.
   * @param {*} value The rendered value.
   * @param {object} cellProperties The cell meta object (see {@link Core#getCellMeta}).
   */ prepare(row, col, prop, td, value, cellProperties) {
        this.TD = td;
        this.row = row;
        this.col = col;
        this.prop = prop;
        this.originalValue = value;
        this.cellProperties = cellProperties;
        this.state = this.isOpened() ? this.state : EDITOR_STATE.VIRGIN;
    }
    /**
   * Fallback method to provide extendable editors in ES5.
   *
   * @returns {Function}
   */ extend() {
        return class Editor extends this.constructor {
        };
    }
    /**
   * Saves value from editor into data storage.
   *
   * With `ctrlDown` the value goes into every cell of **every** selection layer, not only the layer
   * that holds the focus - the same reach the grid's own `Ctrl`/`Cmd`+`Enter` fill has when no
   * editor is open. The whole fill leaves through one `setDataAtCell()` call, so it fires one
   * `afterChange` and costs one undo step however many layers it spans.
   *
   * @param {*} value The editor value.
   * @param {boolean} ctrlDown If `true`, applies value to each cell in every selected range.
   */ saveValue(value, ctrlDown) {
        // if ctrl+enter and multiple cells selected, behave like Excel (finish editing and apply to all cells)
        if (ctrlDown) {
            const selectedRanges = this.hot.getSelectedRange();
            // The editor can outlive the selection - a custom editor saving from a detached UI, say - and
            // then there is no layer to fill, so the value goes to the cell the editor was opened on.
            if (selectedRanges?.length) {
                _class_private_method_get(this, _saveValueToSelection, saveValueToSelection).call(this, value, selectedRanges);
                return;
            }
        }
        _class_private_method_get(this, _saveValueToEditedCell, saveValueToEditedCell).call(this, value);
    }
    /**
   * Begins editing on a highlighted cell and hides fillHandle corner if was present.
   *
   * In full edit mode, a string `newInitialValue` is passed to `setValue()` unchanged. Any other
   * value, including `undefined`, passes the cell value after the value getter.
   *
   * @param {*} newInitialValue The initial editor value.
   * @param {Event} event The keyboard event object.
   */ beginEditing(newInitialValue, event) {
        if (this.state !== EDITOR_STATE.VIRGIN) {
            return;
        }
        if (this.row === null || this.col === null) {
            (0, _console.warn)('Editor opened without valid cell coordinates.');
            return;
        }
        const hotInstance = this.hot;
        // We have to convert visual indexes into renderable indexes
        // due to hidden columns don't participate in the rendering process
        const renderableRowIndex = hotInstance.rowIndexMapper.getRenderableFromVisualIndex(this.row);
        const renderableColumnIndex = hotInstance.columnIndexMapper.getRenderableFromVisualIndex(this.col);
        if (renderableRowIndex !== null && renderableColumnIndex !== null) {
            hotInstance.view.scrollViewport({
                row: renderableRowIndex,
                col: renderableColumnIndex
            });
        }
        this.state = EDITOR_STATE.EDITING;
        // Set the editor value only in the full edit mode. In other mode the focusable element has to be empty,
        // otherwise IME (editor for Asia users) doesn't work.
        let seededFromCell = false;
        let seededValue = null;
        let rawSeed = null;
        if (this.isInFullEditMode()) {
            const originalValue = (0, _valueAccessors.getValueGetterValue)(this.originalValue, this.hot.getCellMeta(this.row, this.col));
            const openedFromCell = typeof newInitialValue !== 'string';
            seededFromCell = openedFromCell;
            seededValue = openedFromCell ? (0, _mixed.stringify)(originalValue) : newInitialValue;
            rawSeed = openedFromCell ? originalValue : null;
            this.setValue(openedFromCell ? originalValue : newInitialValue);
        }
        this.open(event);
        this._opened = true;
        this.focus();
        _class_private_field_set(this, _hasValueBeforeEdit, seededFromCell);
        _class_private_field_set(this, _seededString, seededFromCell ? seededValue : null);
        _class_private_field_set(this, _seededCellValue, rawSeed);
        // only rerender the selections (FillHandle should disappear when beginEditing is triggered)
        hotInstance.view.render();
        hotInstance.runHooks('afterBeginEditing', this.row, this.col);
        this.addHook('beforeDialogShow', ()=>this.cancelChanges());
    }
    /**
   * Finishes editing and start saving or restoring process for the editing cell, or for every selected range.
   *
   * @param {boolean} restoreOriginalValue If true, then closes editor without saving value from the editor into a cell.
   * @param {boolean} ctrlDown If true, then saveValue will save editor's value to each cell in every selected range.
   * @param {Function} callback The callback function, fired after editor closing.
   */ finishEditing(restoreOriginalValue, ctrlDown, callback) {
        if (callback) {
            const previousCloseCallback = this._closeCallback;
            this._closeCallback = (result)=>{
                if (previousCloseCallback) {
                    previousCloseCallback(result);
                }
                callback(result);
                this.hot.view.render();
            };
        }
        if (this.isWaiting()) {
            return;
        }
        if (this.state === EDITOR_STATE.VIRGIN) {
            this.hot._registerTimeout(()=>{
                this._fireCallbacks(true);
            });
            return;
        }
        if (this.state === EDITOR_STATE.EDITING) {
            if (restoreOriginalValue) {
                this.cancelChanges();
                this.hot.view.render();
                return;
            }
            let value = this.getValue();
            // Compared after trim and `valueParser`, so an untouched `"5"` still becomes the number 5.
            // `held` has to match as well: a parser result equal to the getter display is a new edit when
            // that text changed. Trim stays in front, so an untouched `"  hi  "` still saves `"hi"`.
            if (this.cellProperties.trimWhitespace) {
                value = typeof value === 'string' ? String.prototype.trim.call(value || '') : value;
            }
            const held = value;
            if (typeof this.cellProperties.valueParser === 'function') {
                value = this.cellProperties.valueParser(value, this.cellProperties);
            }
            // Ctrl/Meta + Enter over a real range copies the edited value into every other cell of the
            // selection, so an unchanged editor still has work to do there. Where it writes only the
            // edited cell it is the same gesture as a plain Enter, and the guard has to stay armed: that
            // is the #3927 case, where the editor's `''` was written over a `null` cell.
            //
            // The question is asked of the cells the fill would actually reach, not of the selection's
            // shape. A single-cell active layer says nothing about the other layers (DEV-103), and a
            // layer that contributes no writable cell - all `readOnly`, or a header - is not work either.
            //
            // It is asked of the NORMALIZED value, which is the one `saveValue()` goes on to write. A
            // `valueParser` returning an object would otherwise have the guard read the raw string and the
            // write read the object, and the two answer the object-cell rule differently.
            const fillsOtherCells = ctrlDown === true && (0, _fillSelection.selectionFillsOtherCells)(this.hot, value, this.row, this.col);
            const isUnchanged = !fillsOtherCells && this.isEditUnchanged(held, value);
            if (isUnchanged) {
                _class_private_method_get(this, _finishUnchangedEdit, finishUnchangedEdit).call(this);
                return;
            }
            this.state = EDITOR_STATE.WAITING;
            if (!this.hot.getCellValidator(this.cellProperties)) {
                (0, _editorSaveChangeSets.markEditorSaveChangeSets)(this.hot, ()=>this.saveValue([
                        [
                            value
                        ]
                    ], ctrlDown));
                // A listener of the save (`beforeChange`, `afterChange`, ...) destroyed the grid, and the
                // editor's DOM went with it.
                if (this.hot.isDestroyed) {
                    return;
                }
                this.state = EDITOR_STATE.FINISHED;
                this.discardEditor(true);
                return;
            }
            const finishWait = _class_private_method_get(this, _waitForValidation, waitForValidation).call(this, (result)=>{
                this.discardEditor(result);
            });
            const { validatesEditedCell, validatedCells, writtenCells, startsWrite } = _class_private_method_get(this, _saveValueValidatingEditedCell, saveValueValidatingEditedCell).call(this, value, ctrlDown);
            // A listener of the save destroyed the grid, and the editor's DOM went with it.
            if (this.hot.isDestroyed) {
                return;
            }
            if (validatesEditedCell || !this.isWaiting()) {
                return;
            }
            if (validatedCells.length > 0 && fillsOtherCells) {
                // A `beforeChange` listener took the edited cell out of a Ctrl+Enter fill, so no answer of the editor's
                // own will ever come. The editor closes as on a save the listener chose not to write: a rejection of
                // another cell of the fill must not reopen it on a cell the listener refuses to write (re-confirming
                // would loop). A veto of the whole write has already canceled the editor (`isWaiting()` is false).
                finishWait(true);
            } else if (validatedCells.length > 0) {
                if (_class_private_field_get(this, _validationWait)) {
                    // A single-cell save validated another cell but never the edited one: a `saveValue()` override or a
                    // `beforeChange` listener moved the write. The first answer among the cells the save wrote ends the
                    // wait, and a rejection under `allowInvalid: false` reopens the editor. A cell the save validated
                    // without writing it (a Formulas dependent of the moved write) is not the save's answer. The cells
                    // are kept as their stored meta, whose `visualRow` follows the record, as `#isEditedCell()` does.
                    const ownCells = validatedCells.filter((cell)=>writtenCells.some(([row, prop])=>row === cell.row && (prop === cell.col || prop === this.hot.colToProp(cell.col))));
                    if (ownCells.length === 0) {
                        // The save validated only cells it did not write (dependents of a write to a cell without a
                        // validator), so nothing the save wrote can be rejected and no answer is the save's own.
                        finishWait(true);
                    } else {
                        _class_private_field_get(this, _validationWait).validatedCells = ownCells.map(({ row, col, source })=>({
                                meta: _class_private_method_get(this, _getMetaOfValidatedCell, getMetaOfValidatedCell).call(this, row, col),
                                source
                            }));
                    }
                }
            } else if (startsWrite) {
                // The save wrote, but nothing it wrote has a validator (a `beforeChange` listener took the edited cell
                // out of a Ctrl+Enter fill whose other cells have none, or moved the write to such a cell), so no
                // answer will ever come.
                finishWait(true);
            } else if (_class_private_field_get(this, _validationWait)) {
                // The save validated nothing yet: a `saveValue()` override that writes later. Its answer cannot be
                // told from a foreign one, so the first answer ends the wait.
                _class_private_field_get(this, _validationWait).acceptsAnyAnswer = true;
            }
        }
    }
    /**
   * Tells whether the edit being confirmed leaves the cell as it was, so the confirm writes nothing. The
   * base rule compares the value the editor holds and the value that would be written with the seeds
   * taken when editing began. An editor whose `getValue()` resolves its text into another form (the
   * autocomplete editor turns a label into a key/value entry) adds its own rule.
   *
   * @private
   * @param {*} held The editor value after `trimWhitespace`.
   * @param {*} value The value that would be written, after `valueParser`.
   * @returns {boolean}
   */ isEditUnchanged(held, value) {
        const heldIsSeed = held === _class_private_field_get(this, _seededString) || held === _class_private_field_get(this, _seededCellValue);
        const valueIsSeed = value === _class_private_field_get(this, _seededString) || value === _class_private_field_get(this, _seededCellValue);
        return _class_private_field_get(this, _hasValueBeforeEdit) && heldIsSeed && valueIsSeed;
    }
    /**
   * Closes an editor that waits for a validator whose answer no longer applies, because `loadData()`
   * replaced the data the editor saved its value to. Nothing is written, and the answer, when it
   * arrives, leaves the editor closed instead of reopening it on a record of the loaded data. Does
   * nothing unless the editor is waiting.
   *
   * The close callbacks are not run here: the caller is inside the load, before the new data is in, and
   * a callback that reads `true` as "saved" re-prepared the editor against the replaced data. They are
   * returned instead, for the caller to run with `false` once the load is done.
   *
   * @private
   * @returns {Function|null} Runs the close callbacks with `false`, or `null` when the editor was not waiting.
   */ _endValidationWait() {
        if (!this.isWaiting()) {
            return null;
        }
        const closeCallback = this._closeCallback;
        this._closeCallback = null;
        _class_private_field_set(this, _validationWait, null);
        _class_private_method_get(this, _removeValidationWaitListener, removeValidationWaitListener).call(this);
        _class_private_method_get(this, _releaseWaitRecord, releaseWaitRecord).call(this);
        this.cancelChanges();
        return closeCallback ? ()=>closeCallback(false) : null;
    }
    /**
   * Finishes editing without saving value.
   */ cancelChanges() {
        // A canceled wait is over: its answer, or another validation of the cell, must not close or reopen
        // the editor later.
        _class_private_field_set(this, _validationWait, null);
        _class_private_method_get(this, _removeValidationWaitListener, removeValidationWaitListener).call(this);
        _class_private_method_get(this, _releaseWaitRecord, releaseWaitRecord).call(this);
        this.state = EDITOR_STATE.FINISHED;
        this.discardEditor();
    }
    /**
   * Verifies result of validation or closes editor if user's canceled changes.
   *
   * A value the validator rejected under `allowInvalid: false` reopens the editor on the record the value was
   * typed into, at the visual row that record has when the validator answers (a sort, a move, a filter, or an
   * insert or removal can move it while the editor waits). A record a feature that can show it again keeps off
   * screen (a sort moved it to another Pagination page) is brought back first, through the reveal prepared when the
   * wait started (`Core#_prepareRowReveal()`), and the editor reopens there with the typed text. A page the user
   * moved to while the editor waited is kept, and the editor closes. When the record is gone, trimmed out of the
   * visual space (a filter, a collapse), or hidden for good (`hiddenRows`), the editor closes instead: no cell of
   * that record can be shown.
   * Nothing was written, so the close callbacks receive `false`.
   *
   * @param {boolean|undefined} result If `false` and the cell using allowInvalid option,
   *                                   then an editor won't be closed until validation is passed.
   */ discardEditor(result) {
        if (this.state !== EDITOR_STATE.FINISHED) {
            return;
        }
        const isRejected = result === false && this.cellProperties.allowInvalid !== true;
        const rowReveal = _class_private_field_get(this, _rowReveal);
        const answeredRow = _class_private_field_get(this, _answeredRow);
        const answeredColumn = _class_private_field_get(this, _answeredColumn);
        _class_private_field_set(this, _answeredRow, undefined);
        _class_private_field_set(this, _answeredColumn, undefined);
        _class_private_field_set(this, _rowReveal, null);
        if (!isRejected || typeof answeredRow !== 'number' || rowReveal === null) {
            _class_private_method_get(this, _finishEdit, finishEdit).call(this, isRejected, answeredRow, answeredColumn);
            return;
        }
        if (this.hot.rowIndexMapper.getRenderableFromVisualIndex(answeredRow) !== null) {
            _class_private_method_get(this, _finishEdit, finishEdit).call(this, isRejected, rowReveal(answeredRow) ? answeredRow : null, answeredColumn);
            return;
        }
        this.hot._runAfterValidatorAnswer(()=>{
            if (this.state === EDITOR_STATE.FINISHED) {
                _class_private_method_get(this, _finishEdit, finishEdit).call(this, isRejected, rowReveal(answeredRow) ? answeredRow : null, answeredColumn);
            }
        });
    }
    /**
   * Adds a function run each time the editor finishes an edit: it closes (saved, canceled by Escape or by a
   * `beforeChange` veto, or its wait canceled without an answer) or reopens on a rejection. An edit can end
   * with no validation at all, so code that waits for the editor (a header sort) cannot rely on
   * `postAfterValidate` alone. Adding a function that is already there changes nothing.
   *
   * @private
   * @param {Function} listener The function to add.
   */ _addFinishListener(listener) {
        _class_private_field_get(this, _finishListeners).add(listener);
    }
    /**
   * Removes a function `_addFinishListener()` added.
   *
   * @private
   * @param {Function} listener The function to remove.
   */ _removeFinishListener(listener) {
        _class_private_field_get(this, _finishListeners).delete(listener);
    }
    /**
   * Switch editor into full edit mode. In this state navigation keys don't close editor. This mode is activated
   * automatically after hit ENTER or F2 key on the cell or while editing cell press F2 key.
   */ enableFullEditMode() {
        this._fullEditMode = true;
    }
    /**
   * Checks if editor is in full edit mode.
   *
   * @returns {boolean}
   */ isInFullEditMode() {
        return this._fullEditMode;
    }
    /**
   * Returns information whether the editor is open.
   *
   * @returns {boolean}
   */ isOpened() {
        return this._opened;
    }
    /**
   * Returns information whether the editor is waiting, eg.: for async validation.
   *
   * @returns {boolean}
   */ isWaiting() {
        return this.state === EDITOR_STATE.WAITING;
    }
    /**
   * Gets the object that provides information about the edited cell size and its position
   * relative to the table viewport.
   *
   * The rectangle has six integer properties:
   *  - `top` The top position relative to the table viewport
   *  - `start` The left (or right in RTL) position relative to the table viewport
   *  - `width` The cell's current width;
   *  - `maxWidth` The maximum cell's width after which the editor goes out of the table viewport
   *  - `height` The cell's current height;
   *  - `maxHeight` The maximum cell's height after which the editor goes out of the table viewport
   *
   * @returns {{top: number, start: number, width: number, maxWidth: number, height: number, maxHeight: number} | undefined}
   */ getEditedCellRect() {
        const TD = this.getEditedCell();
        // TD is outside of the viewport.
        if (!TD) {
            return;
        }
        const { wtOverlays, wtViewport } = this.hot.view._wt;
        const rootWindow = this.hot.rootWindow;
        const currentOffset = (0, _element.offset)(TD);
        const cellWidth = (0, _element.outerWidth)(TD);
        const containerOffset = (0, _element.offset)(this.hot.rootElement);
        const containerWidth = (0, _element.outerWidth)(this.hot.rootElement);
        const scrollableContainerTop = wtOverlays.topOverlay?.holder;
        const scrollableContainerLeft = wtOverlays.inlineStartOverlay?.holder;
        const containerScrollTop = scrollableContainerTop !== rootWindow ? scrollableContainerTop.scrollTop : 0;
        const containerScrollLeft = scrollableContainerLeft !== rootWindow ? scrollableContainerLeft.scrollLeft : 0;
        const gridMostRightPos = rootWindow.innerWidth - containerOffset.left - containerWidth;
        const { wtTable: overlayTable } = wtOverlays.getParentOverlay(TD) ?? this.hot.view._wt;
        const overlayName = overlayTable.name;
        // `offset()` walks the layout chain and misses the transform that places the spreader
        // (`walkontable/src/overlay/spreaderOffset.ts`); fold that offset into the cell's document position.
        const spreaderOffset = overlayTable.getSpreaderOffset();
        currentOffset.top += spreaderOffset.y;
        currentOffset.left += spreaderOffset.x;
        const scrollTop = [
            'master',
            'inline_start',
            'inline_end'
        ].includes(overlayName) ? containerScrollTop : 0;
        const scrollLeft = [
            'master',
            'top',
            'bottom'
        ].includes(overlayName) ? containerScrollLeft : 0;
        // If colHeaders is disabled, cells in the first row have border-top
        const editTopModifier = currentOffset.top === containerOffset.top ? 0 : 1;
        let topPos = currentOffset.top - containerOffset.top - editTopModifier - scrollTop;
        let inlineStartPos = 0;
        if (this.hot.isRtl()) {
            inlineStartPos = rootWindow.innerWidth - currentOffset.left - cellWidth - gridMostRightPos - 1 + scrollLeft;
        } else {
            inlineStartPos = currentOffset.left - containerOffset.left - 1 - scrollLeft;
        }
        // When the scrollable element is Window object then the editor position needs to be compensated
        // by the overlays' position (position relative to the table viewport). In other cases, the overlay's
        // position always returns 0.
        // Only the part the offset chain cannot see: a clone pinned with `position: sticky` is already
        // shifted in the layout `offset()` walks (DEV-126 on this axis).
        if ([
            'top',
            'top_inline_start_corner',
            'top_inline_end_corner'
        ].includes(overlayName)) {
            topPos += wtOverlays.topOverlay?.getOverlayTransformOffset() ?? 0;
        }
        // Only the part the offset chain cannot see: a clone pinned with `position: sticky` is already
        // shifted in the layout `offset()` walks (DEV-127).
        if ([
            'inline_start',
            'top_inline_start_corner'
        ].includes(overlayName)) {
            inlineStartPos += Math.abs(wtOverlays.inlineStartOverlay?.getOverlayTransformOffset() ?? 0);
        }
        // The same for the clones pinned to the inline-end edge, which have an overlay of their own.
        if ([
            'inline_end',
            'top_inline_end_corner'
        ].includes(overlayName)) {
            inlineStartPos += Math.abs(wtOverlays.inlineEndOverlay?.getOverlayTransformOffset() ?? 0);
        }
        const hasColumnHeaders = this.hot.hasColHeaders();
        const renderableRow = this.hot.rowIndexMapper.getRenderableFromVisualIndex(this.row ?? 0);
        const nrOfRenderableRowIndexes = this.hot.rowIndexMapper.getRenderableIndexesLength();
        const firstRowIndexOfTheBottomOverlay = nrOfRenderableRowIndexes - this.hot.view._wt.getSetting('fixedRowsBottom');
        if (hasColumnHeaders && (renderableRow ?? 0) <= 0 || renderableRow === firstRowIndexOfTheBottomOverlay) {
            topPos += 1;
        }
        const cellComputedStyle = rootWindow.getComputedStyle(TD);
        const borderPhysicalWidthProp = this.hot.isRtl() ? 'borderRightWidth' : 'borderLeftWidth';
        const ownsInlineStartBorder = Number.parseFloat(cellComputedStyle[borderPhysicalWidthProp]) > 0;
        const inlineStartBorderCompensation = ownsInlineStartBorder || _class_private_method_get(this, _isStartPixelCovered, isStartPixelCovered).call(this, TD, overlayName) ? 0 : 1;
        // The position above shifted the editor 1px towards the inline start so that it covers the
        // gridline the previous cell draws on its inline-end side. A cell that draws its OWN
        // inline-start border keeps that gridline inside its box, and one whose gridline is covered by
        // the inline-start overlay shows nothing of the shifted pixel, so the shift is canceled for both.
        // Which cells those are is not a fixed index: `htFirstDatasetColumnNotRendered` takes the border
        // off the first rendered column - so read the DOM rather than the index, and key it off the same
        // value that sizes the editor below, or the two disagree by a pixel.
        if (inlineStartBorderCompensation === 0) {
            inlineStartPos += 1;
        }
        const firstRowOffset = wtViewport.rowsRenderCalculator?.startPosition ?? 0;
        const firstColumnOffset = wtViewport.columnsRenderCalculator?.startPosition ?? 0;
        const horizontalScrollPosition = Math.abs(wtOverlays.inlineStartOverlay?.getScrollPosition() ?? 0);
        const verticalScrollPosition = wtOverlays.topOverlay?.getScrollPosition() ?? 0;
        const scrollbarWidth = (0, _element.getScrollbarWidth)(this.hot.rootDocument);
        const cellTopOffset = _class_private_method_get(this, _calcCellTopOffset, calcCellTopOffset).call(this, TD, overlayName, firstRowOffset, verticalScrollPosition, scrollbarWidth);
        // The end clones are pinned to the inline-end edge, so a position inside the clone says nothing about
        // where the cell stands in the grid. The editor's own inline-start position is measured from the grid's
        // inline-start edge already, and the width the editor may grow to is the room left from there. When the
        // window scrolls the grid, that position is in the page, so the scroll comes off it, the way it does for
        // the cells of the main table.
        const cellStartOffset = [
            'inline_end',
            'top_inline_end_corner',
            'bottom_inline_end_corner'
        ].includes(overlayName) ? inlineStartPos - (wtOverlays.inlineStartOverlay?.mainTableScrollableElement === rootWindow ? horizontalScrollPosition : 0) : _class_private_method_get(this, _calcCellStartOffset, calcCellStartOffset).call(this, TD, overlayName, overlayTable, cellWidth, firstColumnOffset, horizontalScrollPosition);
        const topBorderCompensation = Number.parseFloat(cellComputedStyle.borderTopWidth) > 0 ? 0 : 1;
        const width = (0, _element.outerWidth)(TD) + inlineStartBorderCompensation;
        const height = (0, _element.outerHeight)(TD) + topBorderCompensation;
        const actualVerticalScrollbarWidth = scrollableContainerTop && (0, _element.hasVerticalScrollbar)(scrollableContainerTop) ? scrollbarWidth : 0;
        const actualHorizontalScrollbarWidth = scrollableContainerLeft && (0, _element.hasHorizontalScrollbar)(scrollableContainerLeft) ? scrollbarWidth : 0;
        // The end clones paint over the master editor (z-index), so the room it may grow into ends where the band starts.
        const maxWidth = Math.max(this.hot.view.maximumVisibleElementWidth(cellStartOffset) - actualVerticalScrollbarWidth + inlineStartBorderCompensation - _class_private_method_get(this, _calcEndBandWidth, calcEndBandWidth).call(this, overlayName), 0);
        const maxHeight = Math.max(this.hot.view.maximumVisibleElementHeight(cellTopOffset ?? 0) - actualHorizontalScrollbarWidth + topBorderCompensation, this.hot.stylesHandler.getDefaultRowHeight() ?? 0);
        return {
            top: topPos,
            start: inlineStartPos,
            height,
            maxHeight,
            width,
            maxWidth
        };
    }
    /**
   * Gets the `className` of the edited cell, if it exists.
   *
   * @returns {string}
   */ getEditedCellsLayerClass() {
        const editorSection = this.checkEditorSection();
        switch(editorSection){
            case 'inline-start':
                return 'ht_clone_left ht_clone_inline_start';
            case 'inline-end':
                return 'ht_clone_inline_end';
            case 'bottom':
                return 'ht_clone_bottom';
            case 'bottom-inline-start-corner':
                return 'ht_clone_bottom_left_corner ht_clone_bottom_inline_start_corner';
            case 'bottom-inline-end-corner':
                return 'ht_clone_bottom_inline_end_corner';
            case 'top':
                return 'ht_clone_top';
            case 'top-inline-start-corner':
                return 'ht_clone_top_left_corner ht_clone_top_inline_start_corner';
            case 'top-inline-end-corner':
                return 'ht_clone_top_inline_end_corner';
            default:
                return 'ht_clone_master';
        }
    }
    /**
   * Gets the `HTMLTableCellElement` of the edited cell, if it exists.
   *
   * @returns {HTMLTableCellElement|null}
   */ getEditedCell() {
        if (this.row === null || this.col === null) {
            return null;
        }
        return this.hot.getCell(this.row, this.col, true);
    }
    /**
   * Returns name of the overlay, where editor is placed.
   *
   * @private
   * @returns {string}
   */ checkEditorSection() {
        if (this.row === null || this.col === null) {
            return '';
        }
        const totalRows = this.hot.countRows();
        const totalColumns = this.hot.countCols();
        const fixedColumnsStart = this.hot.view.countFixedColumnsStart();
        const fixedRowsBottom = this.hot.view.countFixedRowsBottom();
        // The start band has priority, so only the columns it leaves can belong to the end band.
        const firstFixedColumnEnd = totalColumns - this.hot.view.countFixedColumnsEnd();
        const isInlineStart = this.col < fixedColumnsStart;
        const isInlineEnd = !isInlineStart && this.col >= firstFixedColumnEnd;
        let section = '';
        if (this.row < this.hot.view.countFixedRowsTop()) {
            if (isInlineStart) {
                section = 'top-inline-start-corner';
            } else if (isInlineEnd) {
                section = 'top-inline-end-corner';
            } else {
                section = 'top';
            }
        } else if (fixedRowsBottom && this.row >= totalRows - fixedRowsBottom) {
            if (isInlineStart) {
                section = 'bottom-inline-start-corner';
            } else if (isInlineEnd) {
                section = 'bottom-inline-end-corner';
            } else {
                section = 'bottom';
            }
        } else if (isInlineStart) {
            section = 'inline-start';
        } else if (isInlineEnd) {
            section = 'inline-end';
        }
        return section;
    }
    /**
   * @param {Handsontable} hotInstance A reference to the source instance of the Handsontable.
   */ constructor(hotInstance){
        _class_private_method_init(this, _saveValueToEditedCell);
        _class_private_method_init(this, _saveValueToSelection);
        _class_private_method_init(this, _saveValueValidatingEditedCell);
        _class_private_method_init(this, _getMetaOfValidatedCell);
        _class_private_method_init(this, _finishUnchangedEdit);
        _class_private_method_init(this, _waitForValidation);
        _class_private_method_init(this, _isAnswerOfWait);
        _class_private_method_init(this, _isEditedCell);
        _class_private_method_init(this, _readWaitRecordRow);
        _class_private_method_init(this, _readWaitRecordColumn);
        _class_private_method_init(this, _moveToCell);
        _class_private_method_init(this, _releaseWaitRecord);
        _class_private_method_init(this, _removeValidationWaitListener);
        _class_private_method_init(this, _finishEdit);
        _class_private_method_init(this, _settleAnswer);
        _class_private_method_init(this, _isStartPixelCovered);
        _class_private_method_init(this, _calcEndBandWidth);
        _class_private_method_init(this, _calcCellTopOffset);
        _class_private_method_init(this, _calcCellStartOffset);
        _class_private_field_init(this, _seededString, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _seededCellValue, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _hasValueBeforeEdit, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _validationWait, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _waitRecord, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _answeredRow, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _answeredColumn, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _rowReveal, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _validationWaitListener, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _finishListeners, {
            writable: true,
            value: void 0
        });
        /**
   * Editor's state.
   *
   * @type {string}
   */ this.state = EDITOR_STATE.VIRGIN;
        /**
   * Flag to store information about editor's opening status.
   *
   * @private
   *
   * @type {boolean}
   */ this._opened = false;
        /**
   * Defines the editor's editing mode. When false, then an editor works in fast editing mode.
   *
   * @private
   *
   * @type {boolean}
   */ this._fullEditMode = false;
        /**
   * Callback to call after closing editor.
   *
   * @private
   *
   * @type {Function}
   */ this._closeCallback = null;
        /**
   * Flag to specify if the editor should be closed after data change.
   *
   * @type {boolean}
   */ this._closeAfterDataChange = true;
        /**
   * Currently rendered cell's `TD` element.
   *
   * @type {HTMLTableCellElement}
   */ this.TD = null;
        /**
   * Visual row index.
   *
   * @type {number}
   */ this.row = null;
        /**
   * Visual column index.
   *
   * @type {number}
   */ this.col = null;
        /**
   * Column property name or a column index, if datasource is an array of arrays.
   *
   * @type {number|string}
   */ this.prop = null;
        /**
   * Original cell's value.
   *
   * @type {*}
   */ this.originalValue = null;
        _class_private_field_set(this, _seededString, null);
        _class_private_field_set(this, _seededCellValue, null);
        _class_private_field_set(this, _hasValueBeforeEdit, false);
        _class_private_field_set(this, _validationWait, null);
        _class_private_field_set(this, _waitRecord, null);
        _class_private_field_set(this, _answeredRow, undefined);
        _class_private_field_set(this, _answeredColumn, undefined);
        _class_private_field_set(this, _rowReveal, null);
        _class_private_field_set(this, _validationWaitListener, null);
        _class_private_field_set(this, _finishListeners, new Set());
        this.hot = hotInstance;
        this.init();
    }
}
function saveValueToEditedCell(value) {
    let visualRow = this.row;
    let visualColumn = this.col;
    const modifiedCellCoords = this.hot.runHooks('modifyGetCellCoords', visualRow, visualColumn, false, 'meta');
    if (Array.isArray(modifiedCellCoords)) {
        [visualRow, visualColumn] = modifiedCellCoords;
    }
    // Saving values using the modified coordinates.
    this.hot.populateFromArray(visualRow, visualColumn, value, null, null, EDIT_SOURCE);
}
function saveValueToSelection(value, selectedRanges) {
    // `saveValue()` is called with the value wrapped in a 2D array, which is the shape
    // `populateFromArray()` tiles over a rectangle. A fill writes one value into every cell, so the
    // wrapper is unwrapped here rather than indexed per cell - and anything that is not that shape
    // (a custom editor passing the raw value) is written as it stands instead of being indexed into
    // characters.
    const cellValue = Array.isArray(value) && Array.isArray(value[0]) ? value[0][0] : value;
    const changes = (0, _fillSelection.collectSelectionFillChanges)(this.hot, cellValue, selectedRanges);
    if (changes.length > 0) {
        this.hot.setDataAtCell(changes, null, null, EDIT_SOURCE);
    }
}
function saveValueValidatingEditedCell(value, ctrlDown) {
    let validatesEditedCell = false;
    let startsWrite = false;
    const onBeforeChange = ()=>{
        startsWrite = true;
    };
    const validatedCells = [];
    const onBeforeValidate = (cellValue, row, col, source)=>{
        validatedCells.push({
            row,
            col,
            source
        });
        if (_class_private_method_get(this, _isEditedCell, isEditedCell).call(this, row, col)) {
            validatesEditedCell = true;
            _class_private_field_get(this, _validationWait)?.sources.add(source);
        }
    };
    this.hot.addHook('beforeValidate', onBeforeValidate);
    this.hot.addHook('beforeChange', onBeforeChange);
    let writtenCells = [];
    try {
        writtenCells = (0, _editorSaveChangeSets.markEditorSaveChangeSets)(this.hot, ()=>this.saveValue([
                [
                    value
                ]
            ], ctrlDown)).flatMap((changes)=>changes.map(([row, prop])=>[
                    row,
                    prop
                ]));
    } finally{
        if (!this.hot.isDestroyed) {
            this.hot.removeHook('beforeValidate', onBeforeValidate);
            this.hot.removeHook('beforeChange', onBeforeChange);
        }
    }
    return {
        validatesEditedCell,
        validatedCells,
        writtenCells,
        startsWrite
    };
}
function getMetaOfValidatedCell(row, col) {
    const visualColumn = this.hot.propToCol(col);
    if (typeof visualColumn === 'number') {
        const meta = this.hot.getCellMeta(row, visualColumn);
        if (isCellOfMeta(meta, row, col)) {
            return meta;
        }
    }
    return this.hot.getCellMeta(row, col);
}
function finishUnchangedEdit() {
    if (!this.hot.getCellValidator(this.cellProperties)) {
        this.state = EDITOR_STATE.FINISHED;
        this.discardEditor(true);
        this.hot.view.render();
        return;
    }
    this.state = EDITOR_STATE.WAITING;
    _class_private_method_get(this, _waitForValidation, waitForValidation).call(this, (result)=>{
        this.discardEditor(result);
        this.hot.view.render();
    });
    this.hot.validateCell(this.originalValue, this.cellProperties, ()=>{}, EDIT_SOURCE);
}
function waitForValidation(onAnswer) {
    const wait = {
        sources: new Set(),
        acceptsAnyAnswer: false,
        validatedCells: null
    };
    const finish = (result)=>{
        this.hot.removeHook('postAfterValidate', onPostAfterValidate);
        if (_class_private_field_get(this, _validationWait) !== wait) {
            return;
        }
        _class_private_field_set(this, _validationWait, null);
        _class_private_field_set(this, _validationWaitListener, null);
        const answeredColumn = _class_private_method_get(this, _readWaitRecordColumn, readWaitRecordColumn).call(this);
        _class_private_field_set(this, _answeredRow, answeredColumn === null ? null : _class_private_method_get(this, _readWaitRecordRow, readWaitRecordRow).call(this));
        _class_private_field_set(this, _answeredColumn, answeredColumn ?? undefined);
        _class_private_method_get(this, _releaseWaitRecord, releaseWaitRecord).call(this);
        this.state = EDITOR_STATE.FINISHED;
        onAnswer(result);
    };
    const onPostAfterValidate = (result, value, row, col, source)=>{
        // An earlier `postAfterValidate` listener destroyed the grid. The hook registry still reaches
        // this listener, and every method of the destroyed instance throws.
        if (this.hot.isDestroyed) {
            return;
        }
        if (this.hot._isAnsweringStaleValidation()) {
            return;
        }
        if (!wait.acceptsAnyAnswer && !_class_private_method_get(this, _isAnswerOfWait, isAnswerOfWait).call(this, wait, row, col, source)) {
            return;
        }
        finish(result);
    };
    _class_private_method_get(this, _removeValidationWaitListener, removeValidationWaitListener).call(this);
    _class_private_method_get(this, _releaseWaitRecord, releaseWaitRecord).call(this);
    _class_private_field_set(this, _answeredRow, undefined);
    _class_private_field_set(this, _answeredColumn, undefined);
    _class_private_field_set(this, _waitRecord, this.row === null ? null : this.hot._trackRecord(this.row, this.col ?? undefined));
    _class_private_field_set(this, _rowReveal, _class_private_field_get(this, _waitRecord) === null ? null : this.hot._prepareRowReveal());
    _class_private_field_set(this, _validationWait, wait);
    _class_private_field_set(this, _validationWaitListener, onPostAfterValidate);
    this.hot.addHook('postAfterValidate', onPostAfterValidate);
    return finish;
}
function isAnswerOfWait(wait, row, col, source) {
    if (wait.validatedCells !== null) {
        return wait.validatedCells.some((cell)=>cell.source === source && isCellOfMeta(cell.meta, row, col));
    }
    return _class_private_method_get(this, _isEditedCell, isEditedCell).call(this, row, col) && (source === EDIT_SOURCE || wait.sources.has(source));
}
function isEditedCell(row, col) {
    return isCellOfMeta(this.cellProperties, row, col);
}
function readWaitRecordRow() {
    if (_class_private_field_get(this, _waitRecord) === null) {
        return undefined;
    }
    return _class_private_field_get(this, _waitRecord).getVisualRow();
}
function readWaitRecordColumn() {
    if (_class_private_field_get(this, _waitRecord) === null) {
        return undefined;
    }
    const column = _class_private_field_get(this, _waitRecord).getVisualColumn();
    if (typeof column === 'number' && this.hot.columnIndexMapper.getRenderableFromVisualIndex(column) === null) {
        return null;
    }
    return column;
}
function moveToCell(row, col) {
    const td = this.hot.getCell(row, col, true);
    this.prepare(row, col, this.hot.colToProp(col) ?? this.prop, td ?? this.TD, this.originalValue, this.hot.getCellMeta(row, col));
    if ('refreshDimensions' in this && typeof this.refreshDimensions === 'function') {
        this.refreshDimensions();
    }
}
function releaseWaitRecord() {
    _class_private_field_get(this, _waitRecord)?.release();
    _class_private_field_set(this, _waitRecord, null);
}
function removeValidationWaitListener() {
    if (_class_private_field_get(this, _validationWaitListener)) {
        this.hot.removeHook('postAfterValidate', _class_private_field_get(this, _validationWaitListener));
        _class_private_field_set(this, _validationWaitListener, null);
    }
}
function finishEdit(isRejected, answeredRow, answeredColumn) {
    try {
        _class_private_method_get(this, _settleAnswer, settleAnswer).call(this, isRejected, answeredRow, answeredColumn);
    } finally{
        if (!this.hot.isDestroyed) {
            [
                ..._class_private_field_get(this, _finishListeners)
            ].forEach((listener)=>listener());
        }
    }
}
function settleAnswer(isRejected, answeredRow, answeredColumn) {
    if (isRejected && answeredRow !== null) {
        const row = answeredRow ?? this.row;
        const col = answeredColumn ?? this.col;
        if (row === null || col === null) {
            return;
        }
        if (row !== this.row || col !== this.col) {
            _class_private_method_get(this, _moveToCell, moveToCell).call(this, row, col);
        }
        this.hot.selectCell(row, col);
        this.focus();
        this.state = EDITOR_STATE.EDITING;
        this._fireCallbacks(false);
    } else {
        this.close();
        this._opened = false;
        this._fullEditMode = false;
        // Released only once the editor really closes - this branch. `allowInvalid: false` returns to
        // EDITING through the branch above without closing, so the baseline has to survive that: a
        // rejected edit leaves the same editor open, and disarming here would let the NEXT confirm of
        // that session write the editor's stringified value, reintroducing #3927.
        _class_private_field_set(this, _hasValueBeforeEdit, false);
        _class_private_field_set(this, _seededString, null);
        _class_private_field_set(this, _seededCellValue, null);
        this.state = EDITOR_STATE.VIRGIN;
        this._fireCallbacks(!isRejected);
        const shortcutManager = this.hot.getShortcutManager();
        shortcutManager.setActiveContextName('grid');
    }
}
function isStartPixelCovered(TD, overlayName) {
    if ((0, _element.standsBehindRowHeader)(TD)) {
        return true;
    }
    const { wtOverlays } = this.hot.view._wt;
    const coveringOverlay = {
        master: wtOverlays.inlineStartOverlay,
        top: wtOverlays.topInlineStartCornerOverlay,
        bottom: wtOverlays.bottomInlineStartCornerOverlay
    }[overlayName];
    // A grid with nothing frozen on that side has no overlay there to paint over anything.
    if (!coveringOverlay?.needFullRender || !coveringOverlay.clone) {
        return false;
    }
    return (0, _element.isStartGapCovered)(TD.getBoundingClientRect(), coveringOverlay.clone.wtTable.TABLE.getBoundingClientRect(), this.hot.isRtl());
}
function calcEndBandWidth(overlayName) {
    if ([
        'inline_end',
        'top_inline_end_corner',
        'bottom_inline_end_corner'
    ].includes(overlayName)) {
        return 0;
    }
    const { wtOverlays, wtViewport, wtTable } = this.hot.view._wt;
    const bandWidth = wtOverlays.inlineEndOverlay?.getBandWidth() ?? 0;
    if (bandWidth === 0) {
        return 0;
    }
    // Without a horizontal scroll the columns do not fill the holder and the band rests against the last column,
    // so the free room between the two counts as taken as well.
    const restingGap = wtViewport.hasHorizontalScroll() ? 0 : Math.max(wtViewport.getWorkspaceWidth() - wtTable.getTotalWidth(), 0);
    // The band's first column reaches over the freeze line, and the end clones paint that pixel too.
    const freezeLineOverlap = wtOverlays.inlineEndOverlay?.getFreezeLineOverlap() ?? 0;
    return bandWidth + restingGap + freezeLineOverlap;
}
function calcCellTopOffset(TD, overlayName, firstRowOffset, verticalScrollPosition, scrollbarWidth) {
    let cellTopOffset = TD.offsetTop;
    const { wtOverlays } = this.hot.view._wt;
    if ([
        'inline_start',
        'inline_end',
        'master'
    ].includes(overlayName)) {
        cellTopOffset += firstRowOffset - verticalScrollPosition;
    }
    if ([
        'bottom',
        'bottom_inline_start_corner',
        'bottom_inline_end_corner'
    ].includes(overlayName) && wtOverlays.bottomOverlay?.clone) {
        const { wtViewport: bottomWtViewport, wtTable: bottomWtTable } = wtOverlays.bottomOverlay.clone;
        cellTopOffset += bottomWtViewport.getWorkspaceHeight() - bottomWtTable.getHeight() - scrollbarWidth;
    }
    return cellTopOffset;
}
function calcCellStartOffset(TD, overlayName, overlayTable, cellWidth, firstColumnOffset, horizontalScrollPosition) {
    let cellStartOffset = TD.offsetLeft;
    if (this.hot.isRtl()) {
        if (cellStartOffset >= 0) {
            cellStartOffset = overlayTable.getWidth() - TD.offsetLeft;
        } else {
            // The `offsetLeft` returns negative values when the parent offset element has position relative
            // (it happens when on the cell the selection is applied - the `area` CSS class).
            // When it happens the `offsetLeft` value is calculated from the right edge of the parent element.
            cellStartOffset = Math.abs(cellStartOffset);
        }
        cellStartOffset += firstColumnOffset - horizontalScrollPosition - cellWidth;
    } else if ([
        'top',
        'master',
        'bottom'
    ].includes(overlayName)) {
        cellStartOffset += firstColumnOffset - horizontalScrollPosition;
    }
    return cellStartOffset;
}
(0, _object.mixin)(BaseEditor, _hooksRefRegisterer.default);
