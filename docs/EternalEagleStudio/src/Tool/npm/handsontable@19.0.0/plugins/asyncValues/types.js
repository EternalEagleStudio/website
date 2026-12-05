/**
 * Every reason a pending request can be canceled for, for exhaustive handling.
 *
 * - `'edit'`: the cell's value was changed (an edit, a paste, an autofill, an undo, or an API write).
 * - `'dependency'`: the value of a cell listed in `dependsOn` was changed.
 * - `'restart'`: a new request was started for the same cell.
 * - `'rowRemoved'`: the cell's row was removed, or a data replacement no longer holds its row.
 * - `'columnsChanged'`: a column was inserted or removed at or before the cell's column, which shifts the columns
 *   of array data.
 * - `'dataReplaced'`: `loadData()` replaced the data and the rows have no ids to follow.
 * - `'manual'`: the request was canceled with `cancel()`, `cancelAt()`, or `cancelAll()`.
 * - `'disabled'`: the plugin was disabled, or the grid destroyed.
 * - `'vetoed'`: a `beforeAsyncValueStart` or `beforeAsyncValueResolve` listener returned `false`.
 */ "use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "ASYNC_VALUE_CANCEL_REASONS", {
    enumerable: true,
    get: function() {
        return ASYNC_VALUE_CANCEL_REASONS;
    }
});
const ASYNC_VALUE_CANCEL_REASONS = [
    'edit',
    'dependency',
    'restart',
    'rowRemoved',
    'columnsChanged',
    'dataReplaced',
    'manual',
    'disabled',
    'vetoed'
];
