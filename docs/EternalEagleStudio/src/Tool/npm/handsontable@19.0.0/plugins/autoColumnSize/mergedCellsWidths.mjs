/**
 * The geometry of a merged cell, in visual indexes.
 */ function _check_private_redeclaration(obj, privateCollection) {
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
const NO_CHANGE = {
    changed: false,
    mergesChangedIn: []
};
/**
 * Tells whether a merged cell spans more than one column.
 *
 * @param {*} colspan The `colspan` value.
 * @returns {boolean}
 */ export function isMultiColumnMerge(colspan) {
    return Number(colspan) > 1;
}
var /**
   * The host grid.
   *
   * @type {MergedCellsWidthsHost}
   */ _host = /*#__PURE__*/ new WeakMap(), /**
   * The demands, keyed by physical column.
   *
   * @type {Map<number, number>}
   */ _demands = /*#__PURE__*/ new WeakMap(), /**
   * The formatted text of each merge's first cell, keyed by physical column and then physical row.
   *
   * @type {Map<number, Map<number, unknown>>}
   */ _texts = /*#__PURE__*/ new WeakMap(), /**
   * A counter per physical column, raised whenever a text in the column is forgotten. It is part of
   * every group signature, so a group whose texts changed is measured again.
   *
   * @type {Map<number, number>}
   */ _textVersions = /*#__PURE__*/ new WeakMap(), /**
   * The measured width of each group of merges with the same lead column and span, keyed by
   * `<physical column>:<colspan>`, with the signature of the rows and texts it was measured from.
   *
   * @type {Map<string, { width: number, signature: string }>}
   */ _groupWidths = /*#__PURE__*/ new WeakMap(), /**
   * The merges taken by `snapshotMerges()`, keyed by their physical first row and column and their
   * span. The next fit compares the merges with it, so a merge that appeared or went away with no
   * merge hook (MergeCells' undo and redo) is reported. `null` when no snapshot waits for a fit, which
   * keeps the comparison off every other fit.
   *
   * @type {Map<string, { physicalColumn: number, colspan: number }> | null}
   */ _areaSnapshot = /*#__PURE__*/ new WeakMap(), /**
   * `true` when the merges, the rows or columns they are drawn on, or their texts or styles may have
   * changed since the last fit. Without it only widths changed, and a fit resolves the demands again
   * from `#resolved`, without reading the merges.
   *
   * @type {boolean}
   */ _layoutDirty = /*#__PURE__*/ new WeakMap(), /**
   * The groups the last full fit resolved: the merges' drawing columns from the rightmost one, the
   * distinct spans drawn from each, and the measured text widths.
   *
   * @type {ResolvedMerges | null}
   */ _resolved = /*#__PURE__*/ new WeakMap(), /**
   * `true` when an input of the demands changed since the last fit.
   *
   * @type {boolean}
   */ _pending = /*#__PURE__*/ new WeakMap(), /**
   * `true` when the merges or their rows may have changed in a way no column-level signal describes.
   * The next fit then re-measures every merge and reports the demands it dropped.
   *
   * @type {boolean}
   */ _stale = /*#__PURE__*/ new WeakMap(), /**
   * `true` when the grid had a merge spanning several columns at the last fit, or one was added since.
   *
   * @type {boolean}
   */ _hasMultiColumnMerges = /*#__PURE__*/ new WeakMap(), /**
   * Compares the merges with the snapshot `snapshotMerges()` took and returns the visual columns
   * spanned by a merge that appeared or went away. Without a snapshot it compares nothing.
   *
   * @param {MergedCellArea[]} areas Every merge the grid draws.
   * @returns {number[]}
   */ _diffAreas = /*#__PURE__*/ new WeakSet(), /**
   * Keys every merge by its physical first row and column and its span.
   *
   * @param {MergedCellArea[]} areas The merges.
   * @returns {Map<string, object>}
   */ _collectAreaKeys = /*#__PURE__*/ new WeakSet(), /**
   * Groups the merges by the column they are drawn from, rightmost first, keeping one merge per lead
   * column and span (merges drawn alike need the same room, so a long list of group rows merged alike
   * is one entry), and measures their texts.
   *
   * @param {MergedCellArea[]} areas The merges to fit.
   * @returns {ResolvedMerges}
   */ _resolveMerges = /*#__PURE__*/ new WeakSet(), /**
   * Computes every demand from the rightmost drawing column leftwards, writing each one before the
   * next is read, so a column's width already holds the demand of a merge drawn in it.
   *
   * @param {ResolvedMerges} resolved The grouped merges and their text widths.
   * @returns {boolean} `true` when any demand changed.
   */ _applyResolved = /*#__PURE__*/ new WeakSet(), /**
   * Returns how much wider than the rest of its span the drawing column has to be for a merge's text.
   *
   * @param {MergedCellArea} area The merge.
   * @param {number} target The visual column the merge is drawn from.
   * @param {Map<string, number>} contentWidths The measured text widths, keyed by lead column and span.
   * @returns {number}
   */ _getAreaDemand = /*#__PURE__*/ new WeakSet(), /**
   * Returns the widest text of the merges per lead column and span. A group whose rows and texts did
   * not change since it was measured reuses its width; the others are measured from the kept texts,
   * reading only the texts that are not kept yet.
   *
   * @param {MergedCellArea[]} areas The merges.
   * @returns {Map<string, number>} The widths keyed by `<visual lead column>:<colspan>`.
   */ _measureContent = /*#__PURE__*/ new WeakSet(), /**
   * Groups the merges by lead column and span, with the physical rows and the signature of each group.
   *
   * @param {MergedCellArea[]} areas The merges.
   * @returns {MergeGroup[]}
   */ _groupAreas = /*#__PURE__*/ new WeakSet(), /**
   * Returns a signature of the rows a group holds and of the texts kept for its column. Two equal
   * signatures mean the group would measure the same.
   *
   * @param {number} physicalColumn The physical lead column.
   * @param {number[]} physicalRows The physical rows of the group's merges.
   * @returns {string}
   */ _getSignature = /*#__PURE__*/ new WeakSet(), /**
   * Returns the kept text of a merge's first cell, reading and keeping it when it is not kept yet.
   *
   * @param {number} row The visual row.
   * @param {number} column The visual column.
   * @param {number} physicalRow The physical row.
   * @param {number} physicalColumn The physical column.
   * @returns {*}
   */ _getText = /*#__PURE__*/ new WeakSet(), /**
   * Raises the text version of a column, so every group that starts in it is measured again.
   *
   * @param {number} physicalColumn The physical column.
   */ _bumpTextVersion = /*#__PURE__*/ new WeakSet(), /**
   * Forgets every kept text and measured group width.
   */ _forgetTexts = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether a merge is drawn at all (not every row of it is hidden).
   *
   * @param {MergedCellArea} area The merge.
   * @returns {boolean}
   */ _isDrawnArea = /*#__PURE__*/ new WeakSet(), /**
   * Returns the first column of a merge's span that is not hidden, or `null` when all are.
   *
   * @param {MergedCellArea} area The merge.
   * @returns {number|null}
   */ _getDrawingColumn = /*#__PURE__*/ new WeakSet();
/**
 * Tracks the width that merged cells spanning several columns need from the column they are drawn in.
 *
 * A merge spanning several columns cannot size one column from its text alone, so its demand is the
 * text width minus the widths of the other columns it spans, and it lands on the first column of the
 * span that is not hidden (the one MergeCells draws the merge from). Demands are read only from columns
 * to the right of that column, so resolving them from the rightmost column leftwards lets a merge that
 * starts inside another one's span be sized first.
 *
 * A fit is not free (it reads every merge and may measure text), so it runs only when something it
 * depends on changed: a column width, a merge's text, the set of merges, or the hidden rows.
 *
 * The formatted text of each merge is kept by physical row and column, and the measured width of each
 * group of merges (same lead column, same span) by a signature of its rows and texts. Hiding or showing
 * rows changes which merges a group holds and re-measures only the groups that changed, from texts
 * already read; an edit re-reads one text.
 */ export class MergedCellsWidths {
    /**
   * Tells whether the grid may have a merge spanning several columns. It answers `false` only when
   * none can exist, so a caller can skip reading cell meta per change.
   *
   * @returns {boolean}
   */ mayHaveMultiColumnMerges() {
        return _class_private_field_get(this, _hasMultiColumnMerges);
    }
    /**
   * Returns the demand of a column.
   *
   * @param {number} physicalColumn The physical column index.
   * @returns {number|undefined}
   */ getWidth(physicalColumn) {
        return _class_private_field_get(this, _demands).get(physicalColumn);
    }
    /**
   * Records that some column widths changed, so the demands that read them are fitted again.
   */ markWidthsChanged() {
        _class_private_field_set(this, _pending, true);
    }
    /**
   * Records that the text of one merge's first cell may have changed.
   *
   * @param {number} visualRow The visual row index.
   * @param {number} visualColumn The visual column index.
   */ invalidateCell(visualRow, visualColumn) {
        const physicalRow = _class_private_field_get(this, _host).toPhysicalRow(visualRow);
        const physicalColumn = _class_private_field_get(this, _host).toPhysicalColumn(visualColumn);
        if (physicalRow !== null && physicalColumn !== null) {
            _class_private_field_get(this, _texts).get(physicalColumn)?.delete(physicalRow);
            _class_private_method_get(this, _bumpTextVersion, bumpTextVersion).call(this, physicalColumn);
        }
        _class_private_field_set(this, _pending, true);
        _class_private_field_set(this, _layoutDirty, true);
    }
    /**
   * Records that the text of the merges starting in a column may have changed, or that the set of
   * merges covering it did.
   *
   * @param {number} visualColumn The visual column index.
   */ invalidateColumn(visualColumn) {
        const physicalColumn = _class_private_field_get(this, _host).toPhysicalColumn(visualColumn);
        if (physicalColumn !== null) {
            _class_private_field_get(this, _texts).delete(physicalColumn);
            _class_private_method_get(this, _bumpTextVersion, bumpTextVersion).call(this, physicalColumn);
        }
        _class_private_field_set(this, _pending, true);
        _class_private_field_set(this, _layoutDirty, true);
    }
    /**
   * Records that merges were added or removed in a column through a merge hook.
   *
   * @param {number} visualColumn The visual column index.
   */ markMergesChanged(visualColumn) {
        this.invalidateColumn(visualColumn);
        _class_private_field_set(this, _hasMultiColumnMerges, true);
    }
    /**
   * Records the merges as they are now and asks for a fit, which reports the columns of every merge
   * that appeared or went away since. Call it right before a change that can add or remove merges with
   * no merge hook.
   */ snapshotMerges() {
        _class_private_field_set(this, _areaSnapshot, _class_private_method_get(this, _collectAreaKeys, collectAreaKeys).call(this, _class_private_field_get(this, _host).getMergedAreas()));
        _class_private_field_set(this, _pending, true);
        _class_private_field_set(this, _layoutDirty, true);
    }
    /**
   * Records that the texts may have changed anywhere. The next fit reads and measures every merge's
   * text again.
   */ markStale() {
        _class_private_field_set(this, _stale, true);
    }
    /**
   * Records that the physical row or column numbering may have changed. Like `markStale()`, and a
   * snapshot waiting for a fit is dropped, since its keys no longer name the same cells.
   */ markRenumbered() {
        _class_private_field_set(this, _stale, true);
        _class_private_field_set(this, _areaSnapshot, null);
    }
    /**
   * Records that the styles may have changed: every group of merges is measured again from the kept
   * texts, without reading a cell.
   */ markStylesChanged() {
        _class_private_field_get(this, _groupWidths).clear();
        _class_private_field_set(this, _pending, true);
        _class_private_field_set(this, _layoutDirty, true);
    }
    /**
   * Records that the drawn merges may have changed without a text change: rows or columns hidden,
   * shown, or trimmed.
   */ markLayoutChanged() {
        _class_private_field_set(this, _pending, true);
        _class_private_field_set(this, _layoutDirty, true);
    }
    /**
   * Forgets every demand and every measurement.
   */ clear() {
        _class_private_field_get(this, _demands).clear();
        _class_private_method_get(this, _forgetTexts, forgetTexts).call(this);
        _class_private_field_set(this, _pending, false);
        _class_private_field_set(this, _stale, false);
        _class_private_field_set(this, _hasMultiColumnMerges, false);
        _class_private_field_set(this, _areaSnapshot, null);
        _class_private_field_set(this, _layoutDirty, true);
        _class_private_field_set(this, _resolved, null);
    }
    /**
   * Forgets the demand and the measurements of one column.
   *
   * @param {number} physicalColumn The physical column index.
   */ clearColumn(physicalColumn) {
        _class_private_field_get(this, _demands).delete(physicalColumn);
        _class_private_field_get(this, _texts).delete(physicalColumn);
        _class_private_method_get(this, _bumpTextVersion, bumpTextVersion).call(this, physicalColumn);
        _class_private_field_set(this, _layoutDirty, true);
    }
    /**
   * Fits the demands again when an input changed since the last fit.
   *
   * @returns {MergedCellsFitResult}
   */ fit() {
        if (!_class_private_field_get(this, _pending) && !_class_private_field_get(this, _stale)) {
            return NO_CHANGE;
        }
        if (!_class_private_field_get(this, _layoutDirty) && !_class_private_field_get(this, _stale) && _class_private_field_get(this, _resolved) !== null) {
            _class_private_field_set(this, _pending, false);
            return {
                changed: _class_private_method_get(this, _applyResolved, applyResolved).call(this, _class_private_field_get(this, _resolved)),
                mergesChangedIn: []
            };
        }
        _class_private_field_set(this, _layoutDirty, false);
        if (_class_private_field_get(this, _stale)) {
            _class_private_method_get(this, _forgetTexts, forgetTexts).call(this);
        }
        _class_private_field_set(this, _pending, false);
        _class_private_field_set(this, _stale, false);
        const allAreas = _class_private_field_get(this, _host).getMergedAreas();
        const mergesChangedIn = _class_private_method_get(this, _diffAreas, diffAreas).call(this, allAreas);
        const multiColumnAreas = allAreas.filter(({ colspan })=>isMultiColumnMerge(colspan));
        // Counted before the hidden rows are left out, so a merge that a hidden row keeps off screen still
        // counts: showing the row must reach a fit.
        const areas = multiColumnAreas.filter((area)=>_class_private_method_get(this, _isDrawnArea, isDrawnArea).call(this, area));
        _class_private_field_set(this, _hasMultiColumnMerges, multiColumnAreas.length > 0);
        if (areas.length === 0 && _class_private_field_get(this, _demands).size === 0) {
            _class_private_field_set(this, _resolved, {
                contentWidths: new Map(),
                targets: []
            });
            return {
                changed: false,
                mergesChangedIn
            };
        }
        _class_private_field_set(this, _resolved, _class_private_method_get(this, _resolveMerges, resolveMerges).call(this, areas));
        return {
            changed: _class_private_method_get(this, _applyResolved, applyResolved).call(this, _class_private_field_get(this, _resolved)),
            mergesChangedIn
        };
    }
    /**
   * Creates the tracker for one grid.
   *
   * @param {MergedCellsWidthsHost} host What the tracker reads from the grid.
   */ constructor(host){
        _class_private_method_init(this, _diffAreas);
        _class_private_method_init(this, _collectAreaKeys);
        _class_private_method_init(this, _resolveMerges);
        _class_private_method_init(this, _applyResolved);
        _class_private_method_init(this, _getAreaDemand);
        _class_private_method_init(this, _measureContent);
        _class_private_method_init(this, _groupAreas);
        _class_private_method_init(this, _getSignature);
        _class_private_method_init(this, _getText);
        _class_private_method_init(this, _bumpTextVersion);
        _class_private_method_init(this, _forgetTexts);
        _class_private_method_init(this, _isDrawnArea);
        _class_private_method_init(this, _getDrawingColumn);
        _class_private_field_init(this, _host, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _demands, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _texts, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _textVersions, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _groupWidths, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _areaSnapshot, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _layoutDirty, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _resolved, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _pending, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _stale, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _hasMultiColumnMerges, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _demands, new Map());
        _class_private_field_set(this, _texts, new Map());
        _class_private_field_set(this, _textVersions, new Map());
        _class_private_field_set(this, _groupWidths, new Map());
        _class_private_field_set(this, _areaSnapshot, null);
        _class_private_field_set(this, _layoutDirty, true);
        _class_private_field_set(this, _resolved, null);
        _class_private_field_set(this, _pending, false);
        _class_private_field_set(this, _stale, false);
        _class_private_field_set(this, _hasMultiColumnMerges, false);
        _class_private_field_set(this, _host, host);
    }
}
function diffAreas(areas) {
    const previous = _class_private_field_get(this, _areaSnapshot);
    if (previous === null) {
        return [];
    }
    const keys = _class_private_method_get(this, _collectAreaKeys, collectAreaKeys).call(this, areas);
    const columns = new Set();
    _class_private_field_set(this, _areaSnapshot, null);
    const addSpan = ({ physicalColumn, colspan })=>{
        const visualColumn = _class_private_field_get(this, _host).toVisualColumn(physicalColumn);
        for(let offset = 0; visualColumn !== null && offset < colspan; offset++){
            columns.add(visualColumn + offset);
        }
    };
    keys.forEach((area, key)=>previous.has(key) ? undefined : addSpan(area));
    previous.forEach((area, key)=>keys.has(key) ? undefined : addSpan(area));
    return Array.from(columns);
}
function collectAreaKeys(areas) {
    const keys = new Map();
    areas.forEach(({ row, col, rowspan, colspan })=>{
        const physicalRow = _class_private_field_get(this, _host).toPhysicalRow(row);
        const physicalColumn = _class_private_field_get(this, _host).toPhysicalColumn(col);
        if (physicalRow !== null && physicalColumn !== null) {
            keys.set(`${physicalRow}:${physicalColumn}:${rowspan}:${colspan}`, {
                physicalColumn,
                colspan
            });
        }
    });
    return keys;
}
function resolveMerges(areas) {
    const contentWidths = _class_private_method_get(this, _measureContent, measureContent).call(this, areas);
    const spansByTarget = new Map();
    areas.forEach((area)=>{
        const target = _class_private_method_get(this, _getDrawingColumn, getDrawingColumn).call(this, area);
        if (target !== null) {
            const spans = spansByTarget.get(target) ?? new Map();
            spans.set(`${area.col}:${area.colspan}`, area);
            spansByTarget.set(target, spans);
        }
    });
    const targets = Array.from(spansByTarget, ([target, spans])=>({
            target,
            spans: Array.from(spans.values())
        })).sort((left, right)=>right.target - left.target);
    return {
        contentWidths,
        targets
    };
}
function applyResolved({ contentWidths, targets }) {
    const previous = _class_private_field_get(this, _demands);
    _class_private_field_set(this, _demands, new Map());
    targets.forEach(({ target, spans })=>{
        const physicalTarget = _class_private_field_get(this, _host).toPhysicalColumn(target);
        let demand = 0;
        spans.forEach((area)=>{
            demand = Math.max(demand, _class_private_method_get(this, _getAreaDemand, getAreaDemand).call(this, area, target, contentWidths));
        });
        if (physicalTarget !== null && demand > 0) {
            _class_private_field_get(this, _demands).set(physicalTarget, demand);
        }
    });
    return !haveSameEntries(previous, _class_private_field_get(this, _demands));
}
function getAreaDemand(area, target, contentWidths) {
    let demand = contentWidths.get(`${area.col}:${area.colspan}`) ?? 0;
    for(let column = area.col; column < area.col + area.colspan; column++){
        // A hidden column draws no part of the merge, whatever hides it (HiddenColumns or the
        // CollapsibleColumns hiding map, whose columns keep their width).
        if (column !== target && !_class_private_field_get(this, _host).isColumnHidden(column)) {
            demand -= _class_private_field_get(this, _host).getColumnWidth(column);
        }
    }
    return demand;
}
function measureContent(areas) {
    const widths = new Map();
    const toMeasure = new Map();
    _class_private_method_get(this, _groupAreas, groupAreas).call(this, areas).forEach((group)=>{
        const cached = _class_private_field_get(this, _groupWidths).get(group.cacheKey);
        if (cached !== undefined && cached.signature === group.signature) {
            widths.set(group.key, cached.width);
            return;
        }
        const list = toMeasure.get(group.colspan) ?? [];
        list.push(group);
        toMeasure.set(group.colspan, list);
    });
    // The measurement holds one column per visual index, so each span is measured on its own.
    toMeasure.forEach((groups)=>{
        const measured = _class_private_field_get(this, _host).measureTexts(groups.map((group)=>({
                column: group.col,
                texts: group.rows.map((row, index)=>({
                        row,
                        value: _class_private_method_get(this, _getText, getText).call(this, row, group.col, group.physicalRows[index], group.physicalColumn)
                    }))
            })));
        groups.forEach((group)=>{
            const width = measured.get(group.col) ?? 0;
            widths.set(group.key, width);
            _class_private_field_get(this, _groupWidths).set(group.cacheKey, {
                width,
                signature: group.signature
            });
        });
    });
    return widths;
}
function groupAreas(areas) {
    const groups = new Map();
    areas.forEach(({ row, col, colspan })=>{
        const physicalRow = _class_private_field_get(this, _host).toPhysicalRow(row);
        const physicalColumn = _class_private_field_get(this, _host).toPhysicalColumn(col);
        if (physicalRow === null || physicalColumn === null) {
            return;
        }
        const key = `${col}:${colspan}`;
        const group = groups.get(key) ?? {
            key,
            cacheKey: `${physicalColumn}:${colspan}`,
            col,
            colspan,
            physicalColumn,
            rows: [],
            physicalRows: [],
            signature: ''
        };
        group.rows.push(row);
        group.physicalRows.push(physicalRow);
        groups.set(key, group);
    });
    groups.forEach((group)=>{
        group.signature = _class_private_method_get(this, _getSignature, getSignature).call(this, group.physicalColumn, group.physicalRows);
    });
    return Array.from(groups.values());
}
function getSignature(physicalColumn, physicalRows) {
    let sum = 0;
    let hash = 0;
    physicalRows.forEach((physicalRow)=>{
        sum += physicalRow;
        // eslint-disable-next-line no-bitwise
        hash = hash ^ Math.imul(physicalRow + 1, 2654435761) | 0;
    });
    return `${_class_private_field_get(this, _textVersions).get(physicalColumn) ?? 0}:${physicalRows.length}:${sum}:${hash}`;
}
function getText(row, column, physicalRow, physicalColumn) {
    const texts = _class_private_field_get(this, _texts).get(physicalColumn) ?? new Map();
    if (!texts.has(physicalRow)) {
        texts.set(physicalRow, _class_private_field_get(this, _host).formatCellText(row, column));
        _class_private_field_get(this, _texts).set(physicalColumn, texts);
    }
    return texts.get(physicalRow);
}
function bumpTextVersion(physicalColumn) {
    _class_private_field_get(this, _textVersions).set(physicalColumn, (_class_private_field_get(this, _textVersions).get(physicalColumn) ?? 0) + 1);
}
function forgetTexts() {
    _class_private_field_get(this, _texts).clear();
    _class_private_field_get(this, _groupWidths).clear();
    _class_private_field_get(this, _textVersions).clear();
}
function isDrawnArea(area) {
    for(let row = area.row; row < area.row + area.rowspan; row++){
        if (!_class_private_field_get(this, _host).isRowHidden(row)) {
            return true;
        }
    }
    return false;
}
function getDrawingColumn(area) {
    for(let column = area.col; column < area.col + area.colspan; column++){
        if (!_class_private_field_get(this, _host).isColumnHidden(column)) {
            return column;
        }
    }
    return null;
}
/**
 * Tells whether two maps hold the same keys with the same values.
 *
 * @param {Map} left One map.
 * @param {Map} right The other map.
 * @returns {boolean}
 */ function haveSameEntries(left, right) {
    if (left.size !== right.size) {
        return false;
    }
    for (const [key, value] of left){
        if (right.get(key) !== value) {
            return false;
        }
    }
    return true;
}
