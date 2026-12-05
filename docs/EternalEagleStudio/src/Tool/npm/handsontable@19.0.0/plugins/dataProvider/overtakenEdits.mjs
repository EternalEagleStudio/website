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
import { isRootInstance } from '../../utils/rootInstance.mjs';
import { isValidatorCorrection } from '../../core/writeLedger.mjs';
import { readRowIdAtPhysicalRowOrUndefined, readRowIdOrUndefined } from './query/crud.mjs';
var /**
   * The Handsontable instance.
   *
   * @type {Core}
   */ _hot = /*#__PURE__*/ new WeakMap(), /**
   * Returns the `rowId` option the row ids are read with.
   *
   * @type {Function}
   */ _getRowIdOption = /*#__PURE__*/ new WeakMap(), /**
   * The change sets a refetch that follows a save overtook, waiting for the drop that writes them again.
   *
   * @type {Map<Array, object>}
   */ _overtakenSets = /*#__PURE__*/ new WeakMap(), /**
   * The properties, by row id, the overtaken sets write. Only a later write to one of these cells is recorded.
   *
   * @type {Map<*, Set<*>>}
   */ _overtakenCells = /*#__PURE__*/ new WeakMap(), /**
   * The properties the overtaken sets write, so a later write to another property reads no row id.
   *
   * @type {Set<*>}
   */ _overtakenProps = /*#__PURE__*/ new WeakMap(), /**
   * Advances on every set made, and orders the overtaken sets against the writes made after them.
   *
   * @type {number}
   */ _sequence = /*#__PURE__*/ new WeakMap(), /**
   * The sequence of the latest write made after an overtaking load to a cell an overtaken set writes, by row id
   * and property. Such a write is newer than the overtaken one and wins.
   *
   * @type {Map<*, Map<*, number>>}
   */ _laterWrites = /*#__PURE__*/ new WeakMap(), /**
   * `true` while a set is written again, so that write does not count as a newer one.
   *
   * @type {boolean}
   */ _isWritingAgain = /*#__PURE__*/ new WeakMap(), /**
   * Opens the editor again on the record the user edited, with the text they typed, and, for a value the first
   * validation accepted, confirms it, so the editor saves it, waits for the validator, and stays open when the
   * validator rejects it under `allowInvalid: false`, as on a grid no load interrupted. A value the first
   * validation rejected is left open for the user to correct. The selection moves to the record's cell only when
   * the editor opens there: when the cell takes no editor, or the editor declines to open
   * (`beforeBeginEditing`), the selection is put back on the cell it was on.
   *
   * @param {object} overtaken The overtaken set.
   * @param {boolean} confirms Whether to confirm the typed value.
   * @returns {boolean} `false` when the editor did not open, and nothing was written through it.
   */ _reopenEditor = /*#__PURE__*/ new WeakSet(), /**
   * Puts the selection back on the cell it was on before the editor was to open again.
   *
   * @param {object} editor The editor that waited.
   */ _restoreHighlight = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether a cell can take an editor before the selection moves there: it is shown, not read-only, and has
   * an editor.
   *
   * @param {number} row The visual row.
   * @param {number} col The visual column.
   * @returns {boolean}
   */ _takesEditor = /*#__PURE__*/ new WeakSet(), /**
   * Writes the change the user confirmed in the editor without the editor, when it cannot open again.
   *
   * @param {object} overtaken The overtaken set.
   * @param {string} [source] The change source.
   */ _writeEditorChange = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether the editor may open again: no editor is open, the grid still listens, nothing covers the grid
   * body (a dialog, the loading overlay), no other focus scope holds the keyboard, and the selection is still on
   * the cell it was on when the load closed the editor (the cell Enter moved it to, for an edit confirmed with
   * Enter). Otherwise the user moved on, and opening the editor would take the focus away from what they do now.
   *
   * @param {object} editor The editor that waited.
   * @returns {boolean}
   */ _canReopenEditor = /*#__PURE__*/ new WeakSet(), /**
   * Reads the cell the selection highlights, or `null` without a selection.
   *
   * @returns {object|null}
   */ _readHighlight = /*#__PURE__*/ new WeakSet(), /**
   * Finds the visual row of the record a change addressed, or `null` when the change stays dropped.
   *
   * @param {object} overtaken The overtaken set.
   * @param {Array} change The change.
   * @returns {number|null}
   */ _findRecord = /*#__PURE__*/ new WeakSet(), /**
   * Reads the editor that waits for its validator, if any. Only an editor whose value is text is kept: it is
   * opened again with that text, and a value of another kind (the multi-select editor's array) would not come back
   * from it, so such a change is written without the editor.
   *
   * @returns {object|null}
   */ _readWaitingEditor = /*#__PURE__*/ new WeakSet(), /**
   * Indexes a cell an overtaken set writes.
   *
   * @param {*} rowId The record's row id.
   * @param {*} prop The property.
   */ _addOvertakenCell = /*#__PURE__*/ new WeakSet(), /**
   * Forgets the cells of the overtaken sets and the later writes to them.
   */ _clearCellIndex = /*#__PURE__*/ new WeakSet(), /**
   * Reads the row id of a visual row, or `undefined` when it has none or the `rowId` function throws.
   *
   * @param {number} visualRow The visual row index.
   * @returns {*}
   */ _readRowId = /*#__PURE__*/ new WeakSet();
/**
 * Writes again the edits a refetch that follows a save dropped. Core drops a change that waits for its validator
 * when `loadData()` replaces the data, and every save DataProvider makes refetches through `loadData()`, so a
 * second edit committed while the first save refetched was lost. The refetch brings the same records back, so the
 * edit is written again into the record it addressed, found by row id, with its own source, and DataProvider's
 * own `afterChange` path validates and saves it. An edit the user confirmed in an editor that a validator then
 * rejected opens the editor again on the record, with the typed text, as it stays open when no load intervenes.
 *
 * Only a set made with a source DataProvider saves is written again, and only when the load that dropped it is a
 * refetch that follows a save. A sort, a filter, a page change, `fetchData()`, or a load DataProvider did not make
 * drops it for good: they bring other rows.
 */ export class OvertakenEdits {
    /**
   * Notes a change set made through `setDataAtCell()` or `setDataAtRowProp()` while an overtaken set waits to be
   * written again: the cells it shares with an overtaken set are marked as written later. A validator's
   * correction belongs to the change it corrects, so it marks nothing.
   *
   * @param {Array} changes The change set.
   * @param {string} [source] The change source.
   */ trackSet(changes, source) {
        _class_private_field_set(this, _sequence, _class_private_field_get(this, _sequence) + 1);
        if (_class_private_field_get(this, _overtakenSets).size === 0 || _class_private_field_get(this, _isWritingAgain) || isValidatorCorrection(source)) {
            return;
        }
        changes.forEach(([row, prop])=>{
            if (!_class_private_field_get(this, _overtakenProps).has(prop)) {
                return;
            }
            const rowId = _class_private_method_get(this, _readRowId, readRowId).call(this, row);
            if (!_class_private_field_get(this, _overtakenCells).get(rowId)?.has(prop)) {
                return;
            }
            if (!_class_private_field_get(this, _laterWrites).has(rowId)) {
                _class_private_field_get(this, _laterWrites).set(rowId, new Map());
            }
            _class_private_field_get(this, _laterWrites).get(rowId).set(prop, _class_private_field_get(this, _sequence));
        });
    }
    /**
   * Called right before a refetch that follows a save loads its rows. Every set core still lists as waiting for
   * its validators will be dropped by the load, so the row id each change of a set DataProvider saves addresses is
   * read now, while the rows it was made on are still loaded. The id is read from the record core tracks for the
   * change (`getPhysicalRowOfChange()`), not from the visual row it was made at: a row move or an insert made while
   * it waits leaves another record there. An editor that waits for its validator is closed by
   * the load; its cell and the text the user typed are kept with the set it saved.
   *
   * @param {Function} isSaved Tells whether DataProvider saves a set of the given changes and source.
   */ overtakeWaitingSets(isSaved) {
        const editor = _class_private_method_get(this, _readWaitingEditor, readWaitingEditor).call(this);
        _class_private_field_get(this, _hot)._getWaitingChangeSets().forEach(({ changes, source })=>{
            if (!isSaved(changes, source)) {
                return;
            }
            const rowIds = new Map();
            let editorChange;
            changes.forEach((change)=>{
                const rowId = readRowIdAtPhysicalRowOrUndefined(_class_private_field_get(this, _hot), _class_private_field_get(this, _getRowIdOption).call(this), _class_private_field_get(this, _hot).getPhysicalRowOfChange(change));
                rowIds.set(change, rowId);
                _class_private_method_get(this, _addOvertakenCell, addOvertakenCell).call(this, rowId, change[1]);
                if (editor && source === 'edit' && change[0] === editor.row && change[1] === editor.prop) {
                    editorChange = change;
                }
            });
            _class_private_field_get(this, _overtakenSets).set(changes, {
                rowIds,
                sequence: _class_private_field_get(this, _sequence),
                editor: editor && editorChange ? {
                    row: editor.row,
                    col: editor.col,
                    typedValue: editor.typedValue,
                    change: editorChange,
                    highlight: editor.highlight
                } : null
            });
        });
    }
    /**
   * Forgets every set. Called on a load that is not a refetch that follows a save, and when the plugin is
   * disabled: such a load drops the waiting sets for good.
   */ reset() {
        _class_private_field_get(this, _overtakenSets).clear();
        _class_private_method_get(this, _clearCellIndex, clearCellIndex).call(this);
    }
    /**
   * Writes again a dropped set a refetch that follows a save overtook. Each change goes to the record it
   * addressed, found by its row id, with the set's own source. A change whose record is gone (removed on the
   * server, on another page, or without an id) stays dropped, and so does one whose cell was written again after
   * the load. The change the user confirmed in an editor goes through that editor again, see
   * `#reopenEditor()`.
   *
   * @param {Array} changes The dropped set.
   * @param {string} [source] The change source.
   * @param {Array} rejectedChanges The changes of the set a validator rejected under `allowInvalid: false`.
   */ writeAgain(changes, source, rejectedChanges) {
        const overtaken = _class_private_field_get(this, _overtakenSets).get(changes);
        if (!overtaken) {
            return;
        }
        _class_private_field_get(this, _overtakenSets).delete(changes);
        const { editor } = overtaken;
        const writes = [];
        let reopensEditor = false;
        changes.forEach((change)=>{
            const row = _class_private_method_get(this, _findRecord, findRecord).call(this, overtaken, change);
            if (row === null) {
                return;
            }
            if (change === editor?.change && _class_private_method_get(this, _canReopenEditor, canReopenEditor).call(this, editor)) {
                reopensEditor = true;
                return;
            }
            writes.push([
                row,
                change[1],
                change[3]
            ]);
        });
        _class_private_field_set(this, _isWritingAgain, true);
        try {
            if (writes.length > 0) {
                _class_private_field_get(this, _hot).setDataAtRowProp(writes, source);
            }
            if (reopensEditor && !_class_private_method_get(this, _reopenEditor, reopenEditor).call(this, overtaken, true)) {
                _class_private_method_get(this, _writeEditorChange, writeEditorChange).call(this, overtaken, source);
            } else if (editor && rejectedChanges.includes(editor.change) && _class_private_method_get(this, _canReopenEditor, canReopenEditor).call(this, editor)) {
                _class_private_method_get(this, _reopenEditor, reopenEditor).call(this, overtaken, false);
            }
        } finally{
            _class_private_field_set(this, _isWritingAgain, false);
            if (_class_private_field_get(this, _overtakenSets).size === 0) {
                _class_private_method_get(this, _clearCellIndex, clearCellIndex).call(this);
            }
        }
    }
    /**
   * @param {Core} hot The Handsontable instance.
   * @param {Function} getRowIdOption Returns the `rowId` option.
   */ constructor(hot, getRowIdOption){
        _class_private_method_init(this, _reopenEditor);
        _class_private_method_init(this, _restoreHighlight);
        _class_private_method_init(this, _takesEditor);
        _class_private_method_init(this, _writeEditorChange);
        _class_private_method_init(this, _canReopenEditor);
        _class_private_method_init(this, _readHighlight);
        _class_private_method_init(this, _findRecord);
        _class_private_method_init(this, _readWaitingEditor);
        _class_private_method_init(this, _addOvertakenCell);
        _class_private_method_init(this, _clearCellIndex);
        _class_private_method_init(this, _readRowId);
        _class_private_field_init(this, _hot, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _getRowIdOption, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _overtakenSets, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _overtakenCells, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _overtakenProps, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _sequence, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _laterWrites, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _isWritingAgain, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _overtakenSets, new Map());
        _class_private_field_set(this, _overtakenCells, new Map());
        _class_private_field_set(this, _overtakenProps, new Set());
        _class_private_field_set(this, _sequence, 0);
        _class_private_field_set(this, _laterWrites, new Map());
        _class_private_field_set(this, _isWritingAgain, false);
        _class_private_field_set(this, _hot, hot);
        _class_private_field_set(this, _getRowIdOption, getRowIdOption);
    }
}
function reopenEditor(overtaken, confirms) {
    const hot = _class_private_field_get(this, _hot);
    const editor = overtaken.editor;
    const row = _class_private_method_get(this, _findRecord, findRecord).call(this, overtaken, editor.change);
    const col = hot.propToCol(editor.change[1]);
    if (row === null || col === null || col < 0 || !_class_private_method_get(this, _takesEditor, takesEditor).call(this, row, col)) {
        return false;
    }
    const editorManager = hot._getEditorManager();
    hot.selectCell(row, col);
    editorManager.prepareEditor();
    const activeEditor = hot.getActiveEditor();
    if (activeEditor?.row === row && activeEditor.col === col) {
        editorManager.openEditor(editor.typedValue, undefined, true);
    }
    if (!activeEditor?.isOpened() || activeEditor.row !== row || activeEditor.col !== col) {
        _class_private_method_get(this, _restoreHighlight, restoreHighlight).call(this, editor);
        return false;
    }
    if (confirms) {
        activeEditor.finishEditing();
    }
    return true;
}
function restoreHighlight(editor) {
    const { highlight } = editor;
    if (highlight?.row !== null && highlight?.row !== undefined && highlight.col !== null) {
        _class_private_field_get(this, _hot).selectCell(highlight.row, highlight.col, highlight.row, highlight.col, false);
    }
}
function takesEditor(row, col) {
    const hot = _class_private_field_get(this, _hot);
    if (hot.rowIndexMapper.getRenderableFromVisualIndex(row) === null || hot.columnIndexMapper.getRenderableFromVisualIndex(col) === null) {
        return false;
    }
    const cellMeta = hot.getCellMetaTransient(row, col);
    return cellMeta.readOnly !== true && Boolean(hot.getCellEditor(cellMeta));
}
function writeEditorChange(overtaken, source) {
    const { change } = overtaken.editor;
    const row = _class_private_method_get(this, _findRecord, findRecord).call(this, overtaken, change);
    if (row !== null) {
        _class_private_field_get(this, _hot).setDataAtRowProp(row, change[1], change[3], source);
    }
}
function canReopenEditor(editor) {
    const hot = _class_private_field_get(this, _hot);
    if (hot._getEditorManager().isEditorOpened() || !hot.isListening()) {
        return false;
    }
    if (isRootInstance(hot)) {
        const scopeManager = hot.getFocusScopeManager();
        const activeScopeId = scopeManager.getActiveScopeId();
        if (scopeManager.isGridBodyCovered() || activeScopeId !== null && activeScopeId !== 'grid') {
            return false;
        }
    }
    const highlight = _class_private_method_get(this, _readHighlight, readHighlight).call(this);
    return highlight !== null && editor.highlight !== null && highlight.row === editor.highlight.row && highlight.col === editor.highlight.col;
}
function readHighlight() {
    const highlight = _class_private_field_get(this, _hot).getSelectedRangeActive()?.highlight;
    return highlight ? {
        row: highlight.row,
        col: highlight.col
    } : null;
}
function findRecord(overtaken, change) {
    const rowId = overtaken.rowIds.get(change);
    if (rowId === null || rowId === undefined) {
        return null;
    }
    const laterWrite = _class_private_field_get(this, _laterWrites).get(rowId)?.get(change[1]);
    if (laterWrite !== undefined && laterWrite > overtaken.sequence) {
        return null;
    }
    return _class_private_field_get(this, _hot).getVisualRowById(rowId);
}
function readWaitingEditor() {
    const activeEditor = _class_private_field_get(this, _hot).getActiveEditor();
    if (!activeEditor?.isWaiting() || activeEditor.row === null || activeEditor.col === null) {
        return null;
    }
    const value = activeEditor.getValue();
    if (typeof value !== 'string') {
        return null;
    }
    return {
        row: activeEditor.row,
        col: activeEditor.col,
        prop: _class_private_field_get(this, _hot).colToProp(activeEditor.col),
        typedValue: value,
        highlight: _class_private_method_get(this, _readHighlight, readHighlight).call(this)
    };
}
function addOvertakenCell(rowId, prop) {
    if (rowId === null || rowId === undefined) {
        return;
    }
    if (!_class_private_field_get(this, _overtakenCells).has(rowId)) {
        _class_private_field_get(this, _overtakenCells).set(rowId, new Set());
    }
    _class_private_field_get(this, _overtakenCells).get(rowId).add(prop);
    _class_private_field_get(this, _overtakenProps).add(prop);
}
function clearCellIndex() {
    _class_private_field_get(this, _overtakenCells).clear();
    _class_private_field_get(this, _overtakenProps).clear();
    _class_private_field_get(this, _laterWrites).clear();
}
function readRowId(visualRow) {
    return readRowIdOrUndefined(_class_private_field_get(this, _hot), _class_private_field_get(this, _getRowIdOption).call(this), visualRow);
}
