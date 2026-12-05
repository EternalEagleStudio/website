import { isPlainObject } from '../../helpers/object.mjs';
import { warn } from '../../helpers/console.mjs';
import { captureViewState, createNeutralViewState, fitsGrid, getEnabledPlugin, keepSelectionOnPage, restoreViewState, restoreViewport } from '../../utils/viewState/viewState.mjs';
import { withoutUndoEntry } from '../../utils/viewState/withoutUndoEntry.mjs';
/**
 * The version of the {@link GridViewState} shape this build reads and writes.
 */ export const GRID_VIEW_STATE_VERSION = 1;
/**
 * Every part, in the order a restore applies them.
 */ const PARTS = [
    'columnOrder',
    'rowOrder',
    'sort',
    'filters',
    'trimmedRows',
    'hiddenRows',
    'hiddenColumns',
    'collapsedRows',
    'columnWidths',
    'rowHeights',
    'frozen',
    'pagination',
    'selection',
    'scroll'
];
/**
 * The plugins a part needs, any one of which is enough. A part not listed needs none.
 */ const REQUIRED_PLUGINS = {
    sort: [
        'multiColumnSorting',
        'columnSorting'
    ],
    filters: [
        'filters'
    ],
    trimmedRows: [
        'trimRows'
    ],
    hiddenRows: [
        'hiddenRows'
    ],
    hiddenColumns: [
        'hiddenColumns'
    ],
    collapsedRows: [
        'nestedRows'
    ],
    columnWidths: [
        'manualColumnResize'
    ],
    rowHeights: [
        'manualRowResize'
    ],
    pagination: [
        'pagination'
    ]
};
/**
 * The parts a grid with an external data source (DataProvider) cannot take. The sort, the filters and the
 * page each answer with a server fetch. The rest address rows by their position in the page the grid has
 * loaded, and the page itself is the server's, so a state saved on page 3 would land on other records on
 * page 1: the row order, the hidden, trimmed and collapsed rows, the row heights, and the selection.
 */ const SERVER_DRIVEN_PARTS = new Set([
    'sort',
    'filters',
    'pagination',
    'rowOrder',
    'hiddenRows',
    'trimmedRows',
    'collapsedRows',
    'rowHeights',
    'selection'
]);
/**
 * The parts that change how many rows the grid shows. A selection or a scroll position in the same state
 * is read against the row count they leave, which is not known before they are applied.
 */ const ROW_COUNT_PARTS = [
    'filters',
    'trimmedRows',
    'collapsedRows'
];
/**
 * Returns why a part cannot be captured or restored on this grid, or `null` when it can.
 */ function getUnavailability(hot, part) {
    return describeUnavailability(hot, part)?.reason ?? null;
}
/**
 * Whether a value is an integer.
 */ function isInteger(value) {
    return Number.isInteger(value);
}
/**
 * Whether a value is an array of integers.
 */ function isIntegerArray(value) {
    return Array.isArray(value) && value.every(isInteger);
}
/**
 * Whether a value is an array of indexes: integers that are not negative.
 */ function isIndexList(value) {
    return isIntegerArray(value) && value.every((index)=>index >= 0);
}
/**
 * Whether a list of indexes names each of `0` to `length - 1` exactly once.
 */ function isPermutation(indexes, length) {
    return new Set(indexes).size === length && indexes.every((index)=>index < length);
}
/**
 * Whether a value is an array of `[index, size]` pairs with a positive size.
 */ function isSizePairs(value) {
    return Array.isArray(value) && value.every((pair)=>Array.isArray(pair) && pair.length === 2 && isInteger(pair[0]) && pair[0] >= 0 && Number.isFinite(pair[1]) && pair[1] > 0);
}
/**
 * Whether a value is a `[row, column]` pair.
 */ function isCoords(value) {
    return Array.isArray(value) && value.length === 2 && isInteger(value[0]) && isInteger(value[1]);
}
/**
 * Turns a live coordinate into a `[row, column]` pair.
 */ function toCoordsTuple(coords) {
    return [
        coords.row ?? 0,
        coords.col ?? 0
    ];
}
/**
 * Turns a captured selection state into its plain form.
 */ function serializeSelection(state) {
    if (!state) {
        return null;
    }
    return {
        ranges: state.ranges.map((range)=>({
                from: toCoordsTuple(range.from),
                to: toCoordsTuple(range.to),
                highlight: toCoordsTuple(range.highlight)
            })),
        activeLayer: state.activeSelectionLayer,
        selectedByRowHeader: state.selectedByRowHeader.slice(),
        selectedByColumnHeader: state.selectedByColumnHeader.slice(),
        rowExtentSpansGrid: state.rowExtentSpansGrid.slice(),
        columnExtentSpansGrid: state.columnExtentSpansGrid.slice(),
        disableHeadersHighlight: state.disableHeadersHighlight
    };
}
/**
 * Whether a value has the shape of a {@link GridViewStateSelection}.
 */ function isSelection(value) {
    if (!isPlainObject(value)) {
        return false;
    }
    const selection = value;
    const ranges = selection.ranges;
    return Array.isArray(ranges) && ranges.length > 0 && ranges.every((range)=>isPlainObject(range) && isCoords(range.from) && isCoords(range.to) && isCoords(range.highlight)) && isInteger(selection.activeLayer) && selection.activeLayer >= 0 && selection.activeLayer < ranges.length && isIndexList(selection.selectedByRowHeader) && isIndexList(selection.selectedByColumnHeader) && isIndexList(selection.rowExtentSpansGrid) && isIndexList(selection.columnExtentSpansGrid) && typeof selection.disableHeadersHighlight === 'boolean';
}
/**
 * Builds live selection objects from the plain form, through the instance's own coordinate and
 * range factories, so the restore can measure and clone them.
 */ function deserializeSelection(hot, selection) {
    const toCoords = ([row, col])=>hot._createCellCoords(row, col);
    const ranges = selection.ranges.map(({ from, to, highlight })=>hot._createCellRange(toCoords(highlight), toCoords(from), toCoords(to)));
    return {
        selection: selection.ranges.map(({ from, to })=>[
                from[0],
                from[1],
                to[0],
                to[1]
            ]),
        selectionState: {
            ranges,
            activeRange: ranges[selection.activeLayer].clone(),
            activeSelectionLayer: selection.activeLayer,
            selectedByRowHeader: selection.selectedByRowHeader.slice(),
            selectedByColumnHeader: selection.selectedByColumnHeader.slice(),
            rowExtentSpansGrid: selection.rowExtentSpansGrid.slice(),
            columnExtentSpansGrid: selection.columnExtentSpansGrid.slice(),
            disableHeadersHighlight: selection.disableHeadersHighlight
        }
    };
}
/**
 * Reads one part off a captured view state, as a plain value.
 */ function readPart(hot, state, part) {
    switch(part){
        case 'columnOrder':
            return state.columnSequence;
        case 'rowOrder':
            return state.rowSequence;
        case 'sort':
            return {
                columns: state.sortConfig
            };
        case 'filters':
            return state.filterConditions ?? [];
        case 'hiddenRows':
            return state.hiddenRows;
        case 'hiddenColumns':
            return state.hiddenColumns;
        case 'trimmedRows':
            return state.trimmedRows;
        case 'collapsedRows':
            return state.collapsedParents;
        case 'columnWidths':
            return state.colWidths;
        case 'rowHeights':
            return state.rowHeights;
        case 'frozen':
            return {
                rowsTop: state.fixedRowsTop ?? 0,
                rowsBottom: state.fixedRowsBottom ?? 0,
                columnsStart: state.fixedColumnsStart ?? 0,
                columnsEnd: state.fixedColumnsEnd ?? 0
            };
        case 'pagination':
            return state.pagination ?? undefined;
        case 'selection':
            return serializeSelection(state.selectionState);
        case 'scroll':
            return isInteger(state.scroll.row) && isInteger(state.scroll.col) && state.scroll.row >= 0 && state.scroll.col >= 0 ? state.scroll : undefined;
        default:
            return undefined;
    }
}
/**
 * The view-state fields that hold a list of indexes, by the part they belong to.
 */ const INDEX_LIST_FIELDS = {
    columnOrder: 'columnSequence',
    rowOrder: 'rowSequence',
    hiddenRows: 'hiddenRows',
    hiddenColumns: 'hiddenColumns',
    trimmedRows: 'trimmedRows'
};
/**
 * The view-state fields that hold `[index, size]` pairs, by the part they belong to.
 */ const SIZE_FIELDS = {
    columnWidths: 'colWidths',
    rowHeights: 'rowHeights'
};
/**
 * Builds a {@link Failure}.
 */ function fail(reason, path, message) {
    return {
        reason,
        path,
        message
    };
}
/**
 * Describes why a part is not available on this grid, or returns `null` when it is.
 */ function describeUnavailability(hot, part) {
    const plugins = REQUIRED_PLUGINS[part];
    if (plugins && !plugins.some((name)=>getEnabledPlugin(hot, name))) {
        return fail('pluginDisabled', part, `${part} needs the ${plugins.join(' or ')} plugin enabled on this grid`);
    }
    if (SERVER_DRIVEN_PARTS.has(part) && hot.runHooks('hasExternalDataSource') === true) {
        return fail('externalDataSource', part, `the server owns ${part} on a grid that loads its rows through dataProvider`);
    }
    return null;
}
/**
 * Describes why a value is not a list of non-negative integers, or returns `null` when it is one.
 */ function describeIndexList(path, value) {
    if (!Array.isArray(value)) {
        return fail('invalid', path, `${path} must be an array of non-negative integers`);
    }
    const bad = value.findIndex((index)=>!(isInteger(index) && index >= 0));
    return bad === -1 ? null : fail('invalid', `${path}[${bad}]`, `${path}[${bad}] must be a non-negative integer`);
}
/**
 * Describes an index that lies past the end of the axis the part addresses, or returns `null`. The
 * restore would drop such an index without a word, so a stale state is reported instead.
 */ function describeRange(hot, part, indexes, axis, path = part) {
    const count = axis === 'row' ? hot.rowIndexMapper.getNumberOfIndexes() : hot.columnIndexMapper.getNumberOfIndexes();
    const bad = indexes.findIndex((index)=>index >= count);
    if (bad !== -1) {
        return fail('outOfRange', `${path}[${bad}]`, `${path}[${bad}] is ${indexes[bad]}, and the grid has ${count} ${axis}s`);
    }
    return null;
}
/**
 * Describes a physical column the grid does not show, or returns `null`: a trimming map removed it, or it
 * lies past `maxCols`. The restore reaches the hiding and sorting plugins through visual indexes, where
 * such a column would be dropped without a word, and its property does not resolve either, so a column
 * gets the same answer by index and by property. The manual widths are not checked: they are stored by
 * physical index for every column the mapper has, so a width on such a column restores, and
 * `getViewState()` reports it.
 */ function describeShownColumn(hot, path, column, name = `${column}`) {
    const visualColumn = hot.toVisualColumn(column);
    return visualColumn === null || visualColumn >= hot.countCols() ? fail('outOfRange', path, `${path} is ${name}, a column the grid does not show`) : null;
}
/**
 * Describes the first column of a list that the grid does not show, see {@link describeShownColumn}.
 */ function describeShownColumns(hot, path, columns) {
    for(let index = 0; index < columns.length; index++){
        const failure = describeShownColumn(hot, `${path}[${index}]`, columns[index]);
        if (failure) {
            return failure;
        }
    }
    return null;
}
/**
 * Describes the first entry of a list that names a column an earlier entry names. With column properties
 * a duplicate is easy to write by mistake (`'amount'` and `2` for one column), and the restore would keep
 * the last one without a word.
 */ function describeDuplicateColumn(columns, pathOf) {
    const firstIndexes = new Map();
    for(let index = 0; index < columns.length; index++){
        const earlier = firstIndexes.get(columns[index]);
        if (earlier !== undefined) {
            return fail('invalid', pathOf(index), `${pathOf(index)} names the same column as ${pathOf(earlier)}`);
        }
        firstIndexes.set(columns[index], index);
    }
    return null;
}
/**
 * Describes a hidden or trimmed index past the end of its axis.
 */ function describeIndexRange(hot, part, indexes) {
    if (part === 'hiddenRows' || part === 'trimmedRows') {
        return describeRange(hot, part, indexes, 'row');
    }
    return part === 'hiddenColumns' ? describeRange(hot, part, indexes, 'column') ?? describeShownColumns(hot, part, indexes) : null;
}
/**
 * Describes a size entry whose index is past the end of its axis.
 */ function describeSizeRange(hot, part, pairs) {
    const indexes = pairs.map(([index])=>index);
    if (part === 'rowHeights') {
        return describeRange(hot, part, indexes, 'row');
    }
    return describeRange(hot, part, indexes, 'column') ?? describeDuplicateColumn(indexes, (index)=>`${part}[${index}]`);
}
/**
 * Describes why a value is not a list of `[index, size]` pairs with a positive size.
 */ function describeSizePairs(path, value) {
    if (!Array.isArray(value)) {
        return fail('invalid', path, `${path} must be an array of [index, size] pairs`);
    }
    const bad = value.findIndex((pair)=>!isSizePairs([
            pair
        ]));
    return bad === -1 ? null : fail('invalid', `${path}[${bad}]`, `${path}[${bad}] must be [index, size] with a non-negative index and a positive size`);
}
/**
 * Describes the first filter entry on a column the grid does not show, see {@link describeShownColumn}. An
 * entry whose column is not an index of this grid is left to the Filters plugin to describe.
 */ function describeFilterColumns(hot, value) {
    if (!Array.isArray(value)) {
        return null;
    }
    const columnCount = hot.columnIndexMapper.getNumberOfIndexes();
    for(let index = 0; index < value.length; index++){
        const column = isPlainObject(value[index]) ? value[index].column : undefined;
        const failure = isInteger(column) && column >= 0 && column < columnCount ? describeShownColumn(hot, `filters[${index}].column`, column) : null;
        if (failure) {
            return failure;
        }
    }
    return null;
}
/**
 * Describes the first filter entry the Filters plugin cannot import on this grid. The plugin answers
 * because the import empties the current conditions first and throws on an entry it cannot take, so a
 * bad entry has to be refused before the restore starts.
 */ function describeFilters(hot, value) {
    const problem = getFiltersPlugin(hot)?._findInvalidConditions(value);
    return problem ? fail('invalid', `filters${problem.path}`, `filters${problem.path} ${problem.message}`) : null;
}
/**
 * Returns the Filters plugin when it is enabled.
 */ function getFiltersPlugin(hot) {
    return getEnabledPlugin(hot, 'filters');
}
/**
 * Leaves out the columns whose filter names a condition the column cannot offer, and describes each
 * entry that caused it. Unlike every other filter problem this does not skip the part: the other
 * columns' filters still restore, because a narrower `availableConditions` in a later release, or a
 * column whose type changed, must not throw away every saved filter.
 */ function splitUnavailableFilters(hot, value) {
    const problems = getFiltersPlugin(hot)?._findUnavailableConditions(value) ?? [];
    const droppedColumns = new Set(problems.map(({ index })=>value[index].column));
    return {
        kept: value.filter((entry)=>!droppedColumns.has(entry.column)),
        failures: problems.map(({ path, message })=>fail('invalid', `filters${path}`, `filters${path} ${message}`))
    };
}
/**
 * Locates the column of an entry that is an object with a `column` key (a sort column, a filter entry).
 */ function locateObjectColumn(prefix) {
    return (entry, index)=>({
            key: isPlainObject(entry) ? entry.column : undefined,
            path: `${prefix}[${index}].column`,
            replace: (column)=>({
                    ...entry,
                    column
                })
        });
}
/**
 * Returns a part's value as it is, for a part whose value is the list itself.
 */ function asList(value) {
    return value;
}
/**
 * How each part that can name a column by its property holds its columns.
 */ const COLUMN_KEY_LOCATORS = {
    sort: {
        shown: true,
        unwrap: (value)=>isPlainObject(value) ? value.columns : undefined,
        wrap: (value, columns)=>({
                ...value,
                columns
            }),
        locate: locateObjectColumn('sort.columns')
    },
    filters: {
        shown: true,
        unwrap: asList,
        wrap: (value, list)=>list,
        locate: locateObjectColumn('filters')
    },
    hiddenColumns: {
        shown: true,
        unwrap: asList,
        wrap: (value, list)=>list,
        locate: (entry, index)=>({
                key: entry,
                path: `hiddenColumns[${index}]`,
                replace: (column)=>column
            })
    },
    columnWidths: {
        shown: false,
        unwrap: asList,
        wrap: (value, list)=>list,
        locate: (entry, index)=>({
                key: Array.isArray(entry) ? entry[0] : undefined,
                path: `columnWidths[${index}]`,
                replace: (column)=>[
                        column,
                        ...entry.slice(1)
                    ]
            })
    }
};
/**
 * Returns the physical index of the column whose data is bound to a property, or the failure when there
 * is none. `propToCol()` hands an unknown property back unchanged, and answers `null` for a property
 * whose column has no visual index (a trimming map removed it), which the same column named by its
 * index is reported as too.
 */ function resolveColumnKey(hot, key, path, shown) {
    const column = hot.propToCol(key);
    if (column === null) {
        // A trimmed column has no visual index. Where a `columns` array declares it, the widths still find it.
        const declared = shown ? -1 : declaredColumnIndex(hot, key);
        return declared === -1 ? fail('outOfRange', path, `${path} is '${key}', a column the grid does not show`) : declared;
    }
    if (!isInteger(column)) {
        const declared = declaredColumnIndex(hot, key);
        if (declared === -1) {
            return fail('invalid', path, `${path} is '${key}', and no column of this grid has that property`);
        }
        return shown ? fail('outOfRange', path, `${path} is '${key}', a column the grid does not show`) : declared;
    }
    const physical = hot.toPhysicalColumn(column);
    return shown && describeShownColumn(hot, path, physical, `'${key}'`) || physical;
}
/**
 * Returns the physical index of the last column a `columns` array binds to a property, or `-1`. The grid
 * builds no column past `maxCols`, so `propToCol()` does not know that property, though the index of the same
 * column is out of range, not unknown.
 */ function declaredColumnIndex(hot, key) {
    const { columns } = hot.getSettings();
    return Array.isArray(columns) ? columns.findLastIndex((column)=>isPlainObject(column) && column.data === key) : -1;
}
/**
 * Replaces each column property a part names with the physical index of its column, so the part's own
 * checks see indexes only. Returns the failure for the first property that names no column the grid
 * shows. A value of another shape is handed back as it is, for those checks to report.
 */ function resolveColumnKeys(hot, part, value) {
    const locator = COLUMN_KEY_LOCATORS[part];
    const list = locator?.unwrap(value);
    if (!locator || !Array.isArray(list)) {
        return {
            value
        };
    }
    const resolved = [];
    for(let index = 0; index < list.length; index++){
        const { key, path, replace } = locator.locate(list[index], index);
        const column = typeof key === 'string' ? resolveColumnKey(hot, key, path, locator.shown) : undefined;
        if (column !== undefined && !isInteger(column)) {
            return {
                value,
                failure: column
            };
        }
        resolved.push(column === undefined ? list[index] : replace(column));
    }
    return {
        value: locator.wrap(value, resolved)
    };
}
/**
 * Describes why one sort entry is not a column the sorting plugin sorts by, or returns `null`. The plugin
 * takes visual columns below `countCols()`, which `maxCols` and a trimming map lower, so a physical
 * column past either is reported, not left for the plugin to drop after the restore cleared the sort.
 */ function describeSortColumn(hot, entry, at) {
    if (!isPlainObject(entry) || !isInteger(entry.column) || entry.column < 0) {
        return fail('invalid', `${at}.column`, `${at}.column must be a physical column index or a column property`);
    }
    const column = entry.column;
    const columnCount = hot.columnIndexMapper.getNumberOfIndexes();
    if (column >= columnCount) {
        return fail('outOfRange', `${at}.column`, `${at}.column is ${column}, and the grid has ${columnCount} columns`);
    }
    const hidden = describeShownColumn(hot, `${at}.column`, column);
    if (hidden) {
        return hidden;
    }
    if (entry.sortOrder !== 'asc' && entry.sortOrder !== 'desc') {
        return fail('invalid', `${at}.sortOrder`, `${at}.sortOrder must be 'asc' or 'desc'`);
    }
    return null;
}
/**
 * Describes why a value is not a sort configuration the enabled sorting plugin accepts: physical columns
 * the grid shows, each once, and at most one of them unless `MultiColumnSorting` is on. The restore
 * clears the current sort before the plugin checks the configuration, so a rejected one would leave
 * the grid unsorted.
 */ function describeSort(hot, value) {
    const columns = isPlainObject(value) ? value.columns : undefined;
    const maxColumns = getEnabledPlugin(hot, 'multiColumnSorting') ? hot.columnIndexMapper.getNumberOfIndexes() : 1;
    if (!Array.isArray(columns)) {
        return fail('invalid', 'sort.columns', 'sort.columns must be an array of { column, sortOrder }');
    }
    if (columns.length > maxColumns) {
        return fail('invalid', 'sort.columns', 'more than one sort column needs the MultiColumnSorting plugin');
    }
    for(let index = 0; index < columns.length; index++){
        const failure = describeSortColumn(hot, columns[index], `sort.columns[${index}]`);
        if (failure) {
            return failure;
        }
    }
    return describeDuplicateColumn(columns.map((entry)=>entry.column), (index)=>`sort.columns[${index}].column`);
}
/**
 * Writes one part of a public state into a captured view state. Returns what is wrong with the part,
 * or `null` when it was written.
 */ function writePart(hot, state, part, rawValue, deferRows = false, entryFailures = []) {
    const { value, failure: unknownColumn } = resolveColumnKeys(hot, part, rawValue);
    if (unknownColumn) {
        return unknownColumn;
    }
    if (part === 'columnOrder' || part === 'rowOrder') {
        return writeOrder(hot, state, part, value);
    }
    if (part in INDEX_LIST_FIELDS) {
        const failure = describeIndexList(part, value) ?? describeIndexRange(hot, part, value);
        if (!failure) {
            state[INDEX_LIST_FIELDS[part]] = value.slice();
        }
        return failure;
    }
    if (part in SIZE_FIELDS) {
        const failure = describeSizePairs(part, value) ?? describeSizeRange(hot, part, value);
        if (!failure) {
            state[SIZE_FIELDS[part]] = value.map(([index, size])=>[
                    index,
                    size
                ]);
        }
        return failure;
    }
    if (part === 'collapsedRows') {
        const bad = Array.isArray(value) ? value.findIndex((path)=>describeIndexList('', path) !== null) : -1;
        if (!Array.isArray(value) || bad !== -1) {
            return fail('invalid', Array.isArray(value) ? `collapsedRows[${bad}]` : 'collapsedRows', 'collapsedRows must be an array of tree paths, each an array of non-negative integers');
        }
        state.collapsedParents = value.map((path)=>path.slice());
        return null;
    }
    if (part === 'filters') {
        const failure = describeFilterColumns(hot, value) ?? describeFilters(hot, value);
        if (failure) {
            return failure;
        }
        const { kept, failures } = splitUnavailableFilters(hot, value);
        // With every column left out the part would clear the grid's filters, so it is skipped instead.
        if (failures.length > 0 && kept.length === 0) {
            entryFailures.push(...failures.slice(1));
            return failures[0];
        }
        entryFailures.push(...failures);
        state.filterConditions = toPlainData(kept);
        return null;
    }
    return writeObjectPart(hot, state, part, value, deferRows);
}
/**
 * Describes frozen rows on a paginated grid. The restore writes the frozen counts onto the table meta,
 * which skips the check `updateSettings()` makes, and Pagination refuses to run next to `fixedRowsTop`
 * and `fixedRowsBottom`. A value of the wrong shape is not a conflict, and is reported as invalid.
 */ function describeFrozenConflict(hot, value) {
    if (!isPlainObject(value) || !getEnabledPlugin(hot, 'pagination')) {
        return null;
    }
    const frozen = value;
    const counts = [
        frozen.rowsTop,
        frozen.rowsBottom,
        frozen.columnsStart,
        frozen.columnsEnd
    ];
    if (!counts.every((count)=>isInteger(count) && count >= 0) || frozen.rowsTop + frozen.rowsBottom === 0) {
        return null;
    }
    return fail('pluginConflict', 'frozen', 'frozen rows cannot run on a grid with Pagination; send rowsTop and rowsBottom as 0, or turn Pagination off');
}
/**
 * Writes a row or column order. It must name every physical index of the axis exactly once: an
 * index named twice would show one record in two places, and an index past the end would show
 * nothing. An order of another length was captured on other data.
 */ function writeOrder(hot, state, part, value) {
    const mapper = part === 'columnOrder' ? hot.columnIndexMapper : hot.rowIndexMapper;
    const failure = describeIndexList(part, value);
    if (failure) {
        return failure;
    }
    const order = value;
    const count = mapper.getNumberOfIndexes();
    const noun = part === 'columnOrder' ? 'columns' : 'rows';
    if (order.length !== count) {
        return fail('sizeMismatch', part, `${part} lists ${order.length} ${noun}, and the grid has ${count}`);
    }
    if (!isPermutation(order, count)) {
        return fail('invalid', part, `${part} must name each of the ${count} ${noun} (0 to ${count - 1}) exactly once`);
    }
    state[INDEX_LIST_FIELDS[part]] = order.slice();
    return null;
}
/**
 * Writes the parts whose value is an object, see {@link writePart}. Returns what is wrong with the part,
 * or `null` when it was written.
 */ function writeObjectPart(hot, state, part, value, deferRows) {
    if (part === 'selection' && value === null) {
        state.selection = undefined;
        state.selectionState = null;
        return null;
    }
    if (part === 'sort') {
        const failure = describeSort(hot, value);
        if (!failure) {
            state.sortConfig = toPlainData(value.columns);
            // The sorting plugin sorts from the pre-sort order it caches on its first sort, built from the
            // rows' order at that moment, so a grid that has not sorted yet starts from the order shown now.
            state.unsortedRowSequence = hot.rowIndexMapper.getIndexesSequence().slice();
        }
        return failure;
    }
    if (!isPlainObject(value)) {
        return fail('invalid', part, `${part} must be an object`);
    }
    const record = value;
    switch(part){
        case 'frozen':
            return writeFrozen(hot, state, record);
        case 'pagination':
            return writePagination(state, record);
        case 'selection':
            return writeSelection(hot, state, value, deferRows);
        case 'scroll':
            return writeScroll(hot, state, record, deferRows);
        default:
            return fail('invalid', part, `${part} is not a part of the view state`);
    }
}
/**
 * Writes the frozen counts.
 */ function writeFrozen(hot, state, record) {
    const bad = [
        'rowsTop',
        'rowsBottom',
        'columnsStart',
        'columnsEnd'
    ].find((key)=>!(isInteger(record[key]) && record[key] >= 0));
    if (bad) {
        return fail('invalid', `frozen.${bad}`, `frozen.${bad} must be a non-negative integer`);
    }
    const conflict = describeFrozenConflict(hot, record);
    if (conflict) {
        return conflict;
    }
    state.fixedRowsTop = record.rowsTop;
    state.fixedRowsBottom = record.rowsBottom;
    state.fixedColumnsStart = record.columnsStart;
    state.fixedColumnsEnd = record.columnsEnd;
    return null;
}
/**
 * Writes the page and the page size.
 */ function writePagination(state, record) {
    if (!(isInteger(record.page) && record.page >= 1)) {
        return fail('invalid', 'pagination.page', 'pagination.page must be an integer from 1');
    }
    if (!(record.pageSize === 'auto' || isInteger(record.pageSize) && record.pageSize >= 1)) {
        return fail('invalid', 'pagination.pageSize', 'pagination.pageSize must be a positive integer or \'auto\'');
    }
    state.pagination = {
        page: record.page,
        pageSize: record.pageSize
    };
    return null;
}
/**
 * Writes the scroll position. It must lie inside the grid, or the restore would scroll nowhere.
 */ function writeScroll(hot, state, record, deferRows) {
    const axes = [
        [
            'row',
            deferRows ? Infinity : hot.countRows()
        ],
        [
            'col',
            hot.countCols()
        ]
    ];
    for (const [key, count] of axes){
        const index = record[key];
        if (!isInteger(index) || index < 0) {
            return fail('invalid', `scroll.${key}`, `scroll.${key} must be a non-negative integer`);
        }
        if (index >= count) {
            return fail('outOfRange', `scroll.${key}`, `scroll.${key} is ${index}, and the grid has ${count} ${key === 'row' ? 'rows' : 'columns'}`);
        }
    }
    state.scroll = {
        row: record.row,
        col: record.col
    };
    return null;
}
/**
 * Writes the selection. The ranges are measured against the grid here, so a selection that does not
 * fit is reported with the other problems, before anything is applied. When the same state changes the
 * row count (filters, trimmed or collapsed rows), the fit is left to the apply, which measures the
 * selection against the rows the state leaves.
 */ function writeSelection(hot, state, value, deferRows) {
    if (!isSelection(value)) {
        return fail('invalid', 'selection', 'selection must have ranges (each with from, to and highlight as ' + '[row, column]), an activeLayer inside them, and the header and span lists of indexes');
    }
    const restored = deserializeSelection(hot, value);
    if (!deferRows && restored.selectionState && !fitsGrid(hot, restored.selectionState)) {
        return fail('outOfRange', 'selection', `the selection lies outside the grid (${hot.countRows()} rows, ${hot.countCols()} columns)`);
    }
    Object.assign(state, restored);
    return null;
}
/**
 * Copies a captured value so the returned state shares nothing with the grid.
 */ function toPlainData(value) {
    return JSON.parse(JSON.stringify(value));
}
/**
 * Captures the grid's view as a {@link GridViewState}. A part whose plugin is off, or that the
 * grid's external data source owns, is left out.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @returns {GridViewState}
 */ export function getGridViewState(hot) {
    const available = PARTS.filter((part)=>getUnavailability(hot, part) === null);
    // Only the parts the state carries are read, so a grid with merges and borders pays no scan for them.
    const captured = captureViewState(hot, [], new Set(available));
    const result = {
        version: GRID_VIEW_STATE_VERSION
    };
    available.forEach((part)=>{
        const value = readPart(hot, captured, part);
        if (value !== undefined) {
            result[part] = toPlainData(value);
        }
    });
    return result;
}
/**
 * Checks a state against the grid and reads the parts it can apply into the internal form. Nothing on
 * the grid changes.
 */ function planRestore(hot, state) {
    const plan = {
        internal: createNeutralViewState(),
        total: 0,
        parts: new Set(),
        presentParts: [],
        skipped: []
    };
    if (!isPlainObject(state)) {
        plan.error = {
            reason: 'notAnObject',
            message: `expected a view state object, got ${state === null ? 'null' : typeof state}`
        };
        return plan;
    }
    const record = state;
    plan.presentParts = PARTS.filter((part)=>record[part] !== undefined);
    const unknownKeys = Object.keys(record).filter((key)=>key !== 'version' && !PARTS.includes(key));
    plan.total = plan.presentParts.length + unknownKeys.length;
    if (record.version !== GRID_VIEW_STATE_VERSION) {
        plan.error = {
            reason: 'unsupportedVersion',
            message: `the view state version is not supported (expected ${GRID_VIEW_STATE_VERSION})`
        };
        plan.skipped = plan.presentParts.map((part)=>({
                part,
                reason: 'unsupportedVersion',
                path: 'version',
                message: `${part} comes from an unsupported view state version`
            }));
        return plan;
    }
    unknownKeys.forEach((key)=>{
        plan.skipped.push({
            part: key,
            reason: 'invalid',
            path: key,
            message: `${key} is not a part of the view state, the parts are: ${PARTS.join(', ')}`
        });
    });
    const deferRows = ROW_COUNT_PARTS.some((part)=>record[part] !== undefined);
    plan.presentParts.forEach((part)=>{
        // Problems with single entries of a part that is still applied without them (the filters).
        const entryFailures = [];
        const failure = describeUnavailability(hot, part) ?? writePart(hot, plan.internal, part, record[part], deferRows, entryFailures);
        if (failure) {
            plan.skipped.push({
                part,
                ...failure
            });
        } else {
            plan.parts.add(part);
        }
        entryFailures.forEach((entryFailure)=>plan.skipped.push({
                part,
                ...entryFailure
            }));
    });
    return plan;
}
/**
 * Lists parts in the order a restore applies them.
 */ function toPartList(parts) {
    const wanted = new Set(parts);
    return PARTS.filter((part)=>wanted.has(part));
}
/**
 * Checks a {@link GridViewState} against the grid, without applying anything.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @param {GridViewStateInput} state The state to check.
 * @returns {GridViewStateValidationResult} Whether the whole state can be applied, which parts can, and
 * what is wrong with the others.
 */ export function validateGridViewState(hot, state) {
    const plan = planRestore(hot, state);
    return {
        valid: !plan.error && plan.skipped.length === 0,
        applicable: toPartList(plan.parts),
        skipped: plan.skipped,
        ...plan.error ? {
            error: plan.error
        } : {}
    };
}
/**
 * Applies a {@link GridViewStateInput} to the grid. Only the parts the state carries are applied, in
 * the order a sheet switch applies them. The parts are checked first, and a part that cannot be
 * applied is reported, never thrown on. By default the rest is applied and no undo step is recorded;
 * `options.undo: 'record'` records the restore as one step, and `options.atomic` applies nothing
 * when any part is rejected.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @param {GridViewStateInput} state The state to apply.
 * @param {GridViewStateSetOptions} [options] The undo and atomic options.
 * @returns {GridViewStateRestoreResult} The parts that were applied and skipped, and the view they replaced.
 */ export function setGridViewState(hot, state, options = {}) {
    const plan = planRestore(hot, state);
    if (plan.error) {
        warn(`setViewState(): ${plan.error.message}, so nothing was applied.`);
        return {
            applied: [],
            skipped: plan.skipped,
            error: plan.error
        };
    }
    if (options.atomic && plan.skipped.length > 0) {
        return {
            applied: [],
            skipped: plan.skipped,
            error: {
                reason: 'atomicRejected',
                message: `${new Set(plan.skipped.map(({ part })=>part)).size} of ${plan.total} parts cannot be applied, ` + 'so nothing was applied'
            }
        };
    }
    if (plan.parts.size === 0) {
        return {
            applied: [],
            skipped: plan.skipped
        };
    }
    const previous = readPreviousState(hot, plan.parts);
    const skipped = plan.skipped.slice();
    const apply = ()=>applyParts(hot, plan.internal, plan.parts, skipped);
    if (options.undo === 'record') {
        hot._getOperationScope().run('view_state', 'setViewState', apply);
    } else {
        withoutUndoEntry(hot, apply);
    }
    // A planned part carries skipped entries of its own only when it is applied without them (the
    // filters of a column that cannot take them), so only a skip found while applying removes it.
    const skippedWhileApplying = skipped.slice(plan.skipped.length);
    return {
        applied: toPartList(plan.parts).filter((part)=>!skippedWhileApplying.some((entry)=>entry.part === part)),
        skipped,
        previous
    };
}
/**
 * Whether the grid is sorted, and sorts its own rows. Only then does a restore have a sort to put back.
 */ function isSortOn(hot) {
    const config = describeUnavailability(hot, 'sort') === null ? captureViewState(hot, [], new Set([
        'sort'
    ])).sortConfig : null;
    return config !== null && config.length > 0;
}
/**
 * Reads the view the given parts have now, in the public shape, so that passing it back reverts them.
 * A row order restored without a sort clears the sort, so the sort is part of what a revert has to put
 * back, and it is read as well.
 */ function readPreviousState(hot, restored) {
    const parts = new Set(restored);
    if (parts.has('rowOrder') && !parts.has('sort') && isSortOn(hot)) {
        parts.add('sort');
    }
    const captured = captureViewState(hot, [], parts);
    const previous = {
        version: GRID_VIEW_STATE_VERSION
    };
    toPartList(parts).forEach((part)=>{
        const value = readPart(hot, captured, part);
        if (value !== undefined) {
            previous[part] = toPlainData(value);
        }
    });
    return previous;
}
/**
 * The parts restored after the render batch, once the grid is painted at the restored sizes.
 */ const VIEWPORT_PARTS = new Set([
    'pagination',
    'selection',
    'scroll'
]);
/**
 * Runs the restore for the accepted parts and records the ones the grid turned down. The batch
 * that restores the view and the one that restores the viewport each run only when a part of theirs
 * is in the request, so a state that carries only a scroll position renders once.
 */ function applyParts(hot, state, partsToApply, skipped) {
    let parts = partsToApply;
    const requested = Array.from(parts);
    if (requested.some((part)=>!VIEWPORT_PARTS.has(part))) {
        restoreViewState(hot, state, parts).forEach((part)=>{
            skipped.push({
                part: part,
                reason: 'sizeMismatch',
                path: part,
                message: `${part} no longer matches the number of ${part === 'rowOrder' ? 'rows' : 'columns'} in the grid`
            });
        });
    }
    if (!requested.some((part)=>VIEWPORT_PARTS.has(part))) {
        return;
    }
    const coversSelection = parts.has('selection');
    let selectionRestored = false;
    // A state that changes the row count could not be measured for its scroll row before it was applied.
    if (parts.has('scroll') && state.scroll.row >= hot.countRows()) {
        skipped.push({
            part: 'scroll',
            reason: 'outOfRange',
            path: 'scroll.row',
            message: `scroll.row is ${state.scroll.row}, and the grid has ${hot.countRows()} rows once the state is applied`
        });
        parts = new Set(parts);
        parts.delete('scroll');
    }
    // The page, the selection, and the scroll need the grid painted with the restored sizes, so
    // they run after the batch above. Only the rendering is held here, never the index cache:
    // Pagination counts its pages from it, and a page set while it is held is clamped to a stale count.
    hot.suspendRender();
    try {
        selectionRestored = restoreViewport(hot, state, parts);
        if (coversSelection && !selectionRestored) {
            hot.deselectCell();
            if (state.selectionState) {
                skipped.push({
                    part: 'selection',
                    reason: 'outOfRange',
                    path: 'selection',
                    message: 'the selection could not be restored on this grid'
                });
            }
        }
    } finally{
        hot.resumeRender();
    }
    if (coversSelection || parts.has('pagination')) {
        keepSelectionOnPage(hot, selectionRestored);
    }
}
