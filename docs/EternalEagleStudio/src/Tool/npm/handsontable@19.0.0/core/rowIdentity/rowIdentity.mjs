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
import { warnOnce } from '../../helpers/console.mjs';
import { getRowIdFromRowData } from '../../utils/rowId.mjs';
import { PhysicalIndexToValueMap } from '../../translations/maps/physicalIndexToValueMap.mjs';
/**
 * The name of the row index map that holds the generated ids.
 */ export const GENERATED_ROW_IDS_MAP_NAME = 'rowId';
/**
 * The hooks after which the data may hold other row ids, so the lookup cache must be rebuilt.
 */ const DATA_HOOKS = [
    'afterChange',
    'afterSetSourceDataAtCell',
    'afterCreateRow',
    'afterRemoveRow',
    'afterLoadData',
    'afterUpdateData'
];
/**
 * Tells whether a row ids setting gives the rows ids.
 *
 * @param {*} key The row key or mode.
 * @returns {boolean}
 */ function isActiveKey(key) {
    return key === true || isRowIdKey(key);
}
/**
 * Reads the ids of physical rows, leaving out the rows without one.
 *
 * @param {number[]} physicalRows The physical row indexes.
 * @param {Function} readId Reads the id of a physical row.
 * @returns {Array}
 */ function readIds(physicalRows, readId) {
    const ids = [];
    physicalRows.forEach((physicalRow)=>{
        const id = readId(physicalRow);
        if (id !== null) {
            ids.push(id);
        }
    });
    return ids;
}
/**
 * Tells whether a value is a row key: a property path or a function.
 *
 * @param {*} value The value to check.
 * @returns {boolean}
 */ function isRowIdKey(value) {
    return typeof value === 'string' || typeof value === 'function';
}
var /**
   * Tells whether the next re-initialization belongs to a data replacement.
   */ _isReplacingData = /*#__PURE__*/ new WeakMap();
/**
 * The generated ids by physical row. `updateSettings()` re-initializes every row index map on a `columns` payload
 * without `data` (which the Vue wrapper sends whenever the columns change), while the rows stay the same records,
 * so a re-initialization keeps the ids, unless it comes from a data replacement or changes the row count.
 */ class GeneratedRowIdsMap extends PhysicalIndexToValueMap {
    /**
   * Initializes the map, keeping the ids when only the index maps start over.
   *
   * @param {number} length The number of rows.
   * @returns {GeneratedRowIdsMap}
   */ init(length) {
        if (length > 0 && length === this.getLength() && !_class_private_field_get(this, _isReplacingData).call(this)) {
            this.runLocalHooks('init');
            return this;
        }
        return super.init(length);
    }
    /**
   * Creates the map with the function that generates an id per new row.
   */ constructor(generateId, isReplacingData){
        super(generateId), _class_private_field_init(this, _isReplacingData, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _isReplacingData, isReplacingData);
    }
}
var /**
   * The Handsontable instance.
   */ _hot = /*#__PURE__*/ new WeakMap(), /**
   * Reads a source row by its physical index, the row object itself rather than a copy.
   */ _readSourceRow = /*#__PURE__*/ new WeakMap(), /**
   * The generated ids by physical row, registered only while `rowId: true` is set.
   */ _generatedIds = /*#__PURE__*/ new WeakMap(), /**
   * The next generated id. Ids are never reused, so an id that undo brings back cannot collide.
   */ _nextGeneratedId = /*#__PURE__*/ new WeakMap(), /**
   * Physical rows by id, built on the first lookup. It stays after a change, because every hit is verified
   * against the row before it is returned, so a lookup between two writes does not read every row again.
   */ _physicalRowsById = /*#__PURE__*/ new WeakMap(), /**
   * Whether the data may have changed since the lookup cache was built, so a miss must rebuild it.
   */ _isStale = /*#__PURE__*/ new WeakMap(), /**
   * Whether `loadData()` is replacing the data, so the generated ids start over.
   */ _isReplacingData1 = /*#__PURE__*/ new WeakMap(), /**
   * Whether the data hooks that drop the lookup cache are registered (only while a row key is used).
   */ _listensToData = /*#__PURE__*/ new WeakMap(), /**
   * The row key or mode the ids were last read with, to tell when a settings update changes what an id means.
   */ _appliedKey = /*#__PURE__*/ new WeakMap(), /**
   * The ids every row had when the current burst of removals and data replacements started, or `null` outside
   * one. Taken only while something listens to `afterRowIdsRemoved`.
   */ _idsBeforeRemoval = /*#__PURE__*/ new WeakMap(), /**
   * The source of the first change of the current burst, passed on to `afterRowIdsRemoved`.
   */ _removalSource = /*#__PURE__*/ new WeakMap(), /**
   * Reads the row key that applies: `dataProvider.rowId` when it is set, the `rowId` option otherwise.
   *
   * @returns {string|Function|boolean|undefined|null}
   */ _readKey = /*#__PURE__*/ new WeakSet(), /**
   * Reads the id of a physical row with a row key.
   *
   * @param {number} physicalRow The physical row index.
   * @param {string|Function} key The row key.
   * @returns {*} The id, or `null` when the row has none.
   */ _readKeyedId = /*#__PURE__*/ new WeakSet(), /**
   * Returns a function that reads the id of a physical row, with the settings read once, or `null` when no row
   * ids are configured.
   *
   * @returns {Function|null}
   */ _createIdReader = /*#__PURE__*/ new WeakSet(), /**
   * Builds the physical rows by id, the first row winning when two rows share an id.
   *
   * @returns {Map}
   */ _buildIndex = /*#__PURE__*/ new WeakSet(), /**
   * Registers the generated ids map when `rowId: true` turns on, and unregisters it when it turns off. It runs
   * before the first data load and after every settings update, never lazily on a lookup: UndoRedo drops its
   * whole history when the set of index map names changes, so a lookup would drop it at a moment the user cannot
   * foresee, while a settings update that turns the option on drops it the way enabling a plugin does.
   */ _onSettingsChange = /*#__PURE__*/ new WeakMap(), /**
   * Starts tracking the ids a removal takes away.
   *
   * @param {number|boolean} index The visual index of the first removed row, or `false` when an earlier listener
   * canceled the removal.
   * @param {number} amount The number of removed rows.
   * @param {number[]} physicalRows The physical indexes of the removed rows.
   * @param {string} [source] The source of the removal.
   */ _onBeforeRemoveRow = /*#__PURE__*/ new WeakMap(), /**
   * Starts tracking the ids a data replacement takes away. A grid backed by an external data source (the
   * DataProvider plugin) loads a page, a sort, or a filter that way, and the rows it drops still exist on the
   * server, so it is not tracked.
   *
   * @param {Array} data The new data.
   * @param {boolean} firstRun Whether it is the first data load of the grid.
   * @param {string} [source] The source of the replacement.
   */ _onBeforeDataReplacement = /*#__PURE__*/ new WeakMap(), /**
   * Reports the ids of the rows a server-backed grid (the DataProvider plugin) removed. That plugin removes rows
   * on the server and then reloads the page, so no `beforeRemoveRow` fires and the reload is not tracked.
   *
   * @param {string} operation The mutation: `'create'`, `'update'`, or `'remove'`.
   * @param {object} payload The mutation payload; a removal carries the removed ids in `rowsRemove`.
   */ _onAfterRowsMutation = /*#__PURE__*/ new WeakMap(), /**
   * Reads the ids every row has, once per burst of changes, and schedules the report for when the call that made
   * the changes has finished. Reporting then, and not from `afterRemoveRow`, leaves out the rows that come back
   * within the same call: a NestedRows detach removes a subtree and adds it back under another parent, and an
   * UndoRedo restore asks `beforeRemoveRow` for every change before it makes any of them.
   *
   * @param {string} [source] The source of the change.
   */ _trackRemovals = /*#__PURE__*/ new WeakSet(), /**
   * Reports the ids no row holds since the burst of changes started.
   */ _reportRemovals = /*#__PURE__*/ new WeakMap(), /**
   * Returns every physical row index.
   *
   * @returns {number[]}
   */ _allPhysicalRows = /*#__PURE__*/ new WeakSet(), /**
   * Registers or removes the hooks that drop the lookup cache when the data may hold other ids. Only a row key
   * needs them: generated ids change only through their map, which reports its own changes. They are not
   * registered without a row key, because `setSourceDataAtCell()` skips building its hook payload while
   * nothing listens to `afterSetSourceDataAtCell`.
   *
   * @param {boolean} listen Whether the hooks are needed.
   */ _toggleDataHooks = /*#__PURE__*/ new WeakSet(), /**
   * Returns a new generated id.
   *
   * @returns {number}
   */ _generateId = /*#__PURE__*/ new WeakMap(), /**
   * Marks the start of a data replacement, after which the generated ids start over.
   */ _onBeforeLoadData = /*#__PURE__*/ new WeakMap(), /**
   * Marks the end of a data replacement, so the next re-initialization of the index maps keeps the ids.
   */ _endDataReplacement = /*#__PURE__*/ new WeakMap(), /**
   * Marks the lookup cache stale, so the next lookup that misses or finds another id rebuilds it.
   */ _invalidate = /*#__PURE__*/ new WeakMap();
/**
 * Gives every row an id that stays with the record across sorting, filtering, moving, trimming, inserting,
 * removing, and undo/redo, and finds a row by its id.
 *
 * The id comes from the row data through a row key (the `rowId` option, or `dataProvider.rowId`, which wins), or
 * from a counter (`rowId: true`). Generated ids live in a row index map, so the index mapper keeps them with
 * their physical rows on inserts and removals, and UndoRedo's index map snapshot puts them back. The map is
 * registered only while `rowId: true` is set: registered for every grid, it would cost every grid a
 * full-length map and every structural undo step a copy of it.
 */ export class RowIdentity {
    /**
   * Returns the id of a physical row.
   *
   * @param {number} physicalRow The physical row index.
   * @returns {*} The id, or `null` when the row has none.
   */ getRowIdAtPhysicalRow(physicalRow) {
        if (!Number.isInteger(physicalRow) || physicalRow < 0) {
            return null;
        }
        if (_class_private_field_get(this, _generatedIds)) {
            return _class_private_field_get(this, _generatedIds).getValueAtIndex(physicalRow) ?? null;
        }
        const key = _class_private_method_get(this, _readKey, readKey).call(this);
        if (!isRowIdKey(key) || physicalRow >= _class_private_field_get(this, _hot).rowIndexMapper.getNumberOfIndexes()) {
            return null;
        }
        return _class_private_method_get(this, _readKeyedId, readKeyedId).call(this, physicalRow, key);
    }
    /**
   * Returns the id a row KEY reads from a physical row: the `rowId` option or `dataProvider.rowId` set to a
   * property path or a function. Generated ids (`rowId: true`) are not returned, and a key function that throws
   * reads as no id.
   *
   * @param {number} physicalRow The physical row index.
   * @returns {*} The id, or `null` when no key is configured or the row has none.
   */ getKeyedRowIdAtPhysicalRow(physicalRow) {
        if (_class_private_field_get(this, _generatedIds)) {
            return null;
        }
        try {
            return this.getRowIdAtPhysicalRow(physicalRow);
        } catch  {
            return null;
        }
    }
    /**
   * Returns the ids of several physical rows, reading the settings once.
   *
   * @param {Array<number|null>} physicalRows The physical row indexes (`null` for a row that does not exist).
   * @returns {Array} The ids, with `null` for a row that does not exist or has no id.
   */ getRowIdsAtPhysicalRows(physicalRows) {
        const readId = _class_private_method_get(this, _createIdReader, createIdReader).call(this);
        const rowsCount = _class_private_field_get(this, _hot).rowIndexMapper.getNumberOfIndexes();
        return physicalRows.map((physicalRow)=>{
            if (readId === null || physicalRow === null || !Number.isInteger(physicalRow) || physicalRow < 0 || physicalRow >= rowsCount) {
                return null;
            }
            return readId(physicalRow);
        });
    }
    /**
   * Returns the physical row that holds an id.
   *
   * @param {*} id The row id.
   * @returns {number|null} The physical row index, or `null` when no row holds the id.
   */ getPhysicalRowById(id) {
        if (id === null || id === undefined) {
            return null;
        }
        const cached = _class_private_field_get(this, _physicalRowsById)?.get(id);
        if (cached !== undefined && this.getRowIdAtPhysicalRow(cached) === id) {
            return cached;
        }
        // A clean cache without the id answers at once, so asking for a removed row repeatedly stays cheap.
        if (cached === undefined && !_class_private_field_get(this, _isStale)) {
            return null;
        }
        _class_private_field_set(this, _physicalRowsById, _class_private_method_get(this, _buildIndex, buildIndex).call(this));
        _class_private_field_set(this, _isStale, false);
        return _class_private_field_get(this, _physicalRowsById).get(id) ?? null;
    }
    /**
   * Follows the settings, which decide how rows get their ids.
   */ constructor(hot, readSourceRow){
        _class_private_method_init(this, _readKey);
        _class_private_method_init(this, _readKeyedId);
        _class_private_method_init(this, _createIdReader);
        _class_private_method_init(this, _buildIndex);
        _class_private_method_init(this, _trackRemovals);
        _class_private_method_init(this, _allPhysicalRows);
        _class_private_method_init(this, _toggleDataHooks);
        _class_private_field_init(this, _hot, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _readSourceRow, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _generatedIds, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _nextGeneratedId, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _physicalRowsById, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _isStale, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _isReplacingData1, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _listensToData, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _appliedKey, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _idsBeforeRemoval, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _removalSource, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _onSettingsChange, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _onBeforeRemoveRow, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _onBeforeDataReplacement, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _onAfterRowsMutation, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _reportRemovals, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _generateId, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _onBeforeLoadData, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _endDataReplacement, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _invalidate, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _generatedIds, null);
        _class_private_field_set(this, _nextGeneratedId, 1);
        _class_private_field_set(this, _physicalRowsById, null);
        _class_private_field_set(this, _isStale, true);
        _class_private_field_set(this, _isReplacingData1, false);
        _class_private_field_set(this, _listensToData, false);
        _class_private_field_set(this, _appliedKey, undefined);
        _class_private_field_set(this, _idsBeforeRemoval, null);
        _class_private_field_set(this, _removalSource, undefined);
        _class_private_field_set(this, _onSettingsChange, ()=>{
            const key = _class_private_method_get(this, _readKey, readKey).call(this);
            const generates = key === true;
            const rowIndexMapper = _class_private_field_get(this, _hot).rowIndexMapper;
            const previousKey = _class_private_field_get(this, _appliedKey);
            _class_private_field_set(this, _appliedKey, key);
            _class_private_method_get(this, _toggleDataHooks, toggleDataHooks).call(this, isRowIdKey(key));
            // NestedRows moves and detaches rows by rewriting the source tree, not by moving indexes, so an id kept in
            // a row index map stays at the position while the record moves away.
            if (generates && _class_private_field_get(this, _hot).getSettings().nestedRows) {
                warnOnce(this, 'rowId.nestedRows', 'Generated row ids (`rowId: true`) do not follow the rows that the ' + '`nestedRows` plugin moves or detaches. Store the ids in the data and set `rowId` to their property.');
            }
            if (generates && !_class_private_field_get(this, _generatedIds)) {
                _class_private_field_set(this, _generatedIds, rowIndexMapper.registerMap(GENERATED_ROW_IDS_MAP_NAME, new GeneratedRowIdsMap(_class_private_field_get(this, _generateId), ()=>_class_private_field_get(this, _isReplacingData1))));
                _class_private_field_get(this, _generatedIds).addLocalHook('change', _class_private_field_get(this, _invalidate));
            } else if (!generates && _class_private_field_get(this, _generatedIds)) {
                rowIndexMapper.unregisterMap(GENERATED_ROW_IDS_MAP_NAME);
                _class_private_field_set(this, _generatedIds, null);
            }
            _class_private_field_get(this, _invalidate).call(this);
            if (key !== previousKey && isActiveKey(previousKey)) {
                _class_private_field_get(this, _hot).runHooks('afterRowIdsReset');
            }
        });
        _class_private_field_set(this, _onBeforeRemoveRow, (index, amount, physicalRows, source)=>{
            if (index !== false) {
                _class_private_method_get(this, _trackRemovals, trackRemovals).call(this, source);
            }
        });
        _class_private_field_set(this, _onBeforeDataReplacement, (data, firstRun, source)=>{
            if (!firstRun && _class_private_field_get(this, _hot).runHooks('hasExternalDataSource') !== true) {
                _class_private_method_get(this, _trackRemovals, trackRemovals).call(this, source);
            }
        });
        _class_private_field_set(this, _onAfterRowsMutation, (operation, payload)=>{
            if (operation !== 'remove' || !_class_private_field_get(this, _hot).hasHook('afterRowIdsRemoved') || payload === null || typeof payload !== 'object' || !('rowsRemove' in payload) || !Array.isArray(payload.rowsRemove)) {
                return;
            }
            const removedIds = payload.rowsRemove.filter((id)=>id !== null && id !== undefined);
            if (removedIds.length > 0) {
                _class_private_field_get(this, _hot).runHooks('afterRowIdsRemoved', removedIds, 'dataProvider');
            }
        });
        _class_private_field_set(this, _reportRemovals, ()=>{
            const previousIds = _class_private_field_get(this, _idsBeforeRemoval);
            const source = _class_private_field_get(this, _removalSource);
            _class_private_field_set(this, _idsBeforeRemoval, null);
            _class_private_field_set(this, _removalSource, undefined);
            if (!previousIds || _class_private_field_get(this, _hot).isDestroyed) {
                return;
            }
            const readId = _class_private_method_get(this, _createIdReader, createIdReader).call(this);
            const currentIds = new Set(readId ? readIds(_class_private_method_get(this, _allPhysicalRows, allPhysicalRows).call(this), readId) : []);
            const removedIds = [
                ...previousIds
            ].filter((id)=>!currentIds.has(id));
            if (removedIds.length > 0) {
                _class_private_field_get(this, _hot).runHooks('afterRowIdsRemoved', removedIds, source);
            }
        });
        _class_private_field_set(this, _generateId, ()=>{
            const id = _class_private_field_get(this, _nextGeneratedId);
            _class_private_field_set(this, _nextGeneratedId, _class_private_field_get(this, _nextGeneratedId) + 1);
            return id;
        });
        _class_private_field_set(this, _onBeforeLoadData, (data, firstRun, source)=>{
            _class_private_field_get(this, _onBeforeDataReplacement).call(this, data, firstRun, source);
            // Only generated ids read the flag, and a grid with an external data source calls `loadData()` for every page.
            if (!_class_private_field_get(this, _generatedIds)) {
                return;
            }
            _class_private_field_set(this, _isReplacingData1, true);
            // `loadData()` runs synchronously, so a load that throws before `afterLoadData` cannot leave the flag on for
            // a later settings update.
            _class_private_field_get(this, _hot)._registerMicrotask(_class_private_field_get(this, _endDataReplacement));
        });
        _class_private_field_set(this, _endDataReplacement, ()=>{
            _class_private_field_set(this, _isReplacingData1, false);
        });
        _class_private_field_set(this, _invalidate, ()=>{
            _class_private_field_set(this, _isStale, true);
        });
        _class_private_field_set(this, _hot, hot);
        _class_private_field_set(this, _readSourceRow, readSourceRow);
        hot.addHook('beforeInit', _class_private_field_get(this, _onSettingsChange));
        hot.addHook('afterUpdateSettings', _class_private_field_get(this, _onSettingsChange));
        hot.addHook('beforeLoadData', _class_private_field_get(this, _onBeforeLoadData));
        hot.addHook('afterLoadData', _class_private_field_get(this, _endDataReplacement));
        hot.addHook('beforeUpdateData', _class_private_field_get(this, _onBeforeDataReplacement));
        // Last, so it sees a veto as the `false` the earlier listeners hand on.
        hot.addHook('beforeRemoveRow', _class_private_field_get(this, _onBeforeRemoveRow), Number.MAX_SAFE_INTEGER);
        hot.addHook('afterRowsMutation', _class_private_field_get(this, _onAfterRowsMutation));
    }
}
function readKey() {
    const settings = _class_private_field_get(this, _hot).getSettings();
    const dataProviderKey = settings.dataProvider?.rowId;
    if (isRowIdKey(dataProviderKey)) {
        const ownKey = settings.rowId;
        if (ownKey !== undefined && ownKey !== null && ownKey !== false && ownKey !== dataProviderKey) {
            warnOnce(this, 'rowId.dataProvider', 'The `rowId` option is ignored, because `dataProvider.rowId` ' + 'is set. Handsontable reads row ids with `dataProvider.rowId`.');
        }
        return dataProviderKey;
    }
    return settings.rowId;
}
function readKeyedId(physicalRow, key) {
    return getRowIdFromRowData(_class_private_field_get(this, _readSourceRow).call(this, physicalRow), key) ?? null;
}
function createIdReader() {
    const generatedIds = _class_private_field_get(this, _generatedIds);
    if (generatedIds) {
        return (physicalRow)=>generatedIds.getValueAtIndex(physicalRow) ?? null;
    }
    const key = _class_private_method_get(this, _readKey, readKey).call(this);
    return isRowIdKey(key) ? (physicalRow)=>_class_private_method_get(this, _readKeyedId, readKeyedId).call(this, physicalRow, key) : null;
}
function buildIndex() {
    const index = new Map();
    const rowsCount = _class_private_field_get(this, _hot).rowIndexMapper.getNumberOfIndexes();
    const readId = _class_private_method_get(this, _createIdReader, createIdReader).call(this);
    if (!readId) {
        return index;
    }
    for(let physicalRow = 0; physicalRow < rowsCount; physicalRow += 1){
        const id = readId(physicalRow);
        if (id === null) {
            continue;
        }
        if (index.has(id)) {
            warnOnce(this, 'rowId.duplicate', `Two rows have the same id (${String(id)}). Row ids must be unique: ` + 'the lookups return the row with the lower physical index.');
        } else {
            index.set(id, physicalRow);
        }
    }
    return index;
}
function trackRemovals(source) {
    if (_class_private_field_get(this, _idsBeforeRemoval) !== null || !_class_private_field_get(this, _hot).hasHook('afterRowIdsRemoved')) {
        return;
    }
    const readId = _class_private_method_get(this, _createIdReader, createIdReader).call(this);
    if (!readId) {
        return;
    }
    _class_private_field_set(this, _idsBeforeRemoval, new Set(readIds(_class_private_method_get(this, _allPhysicalRows, allPhysicalRows).call(this), readId)));
    _class_private_field_set(this, _removalSource, source);
    _class_private_field_get(this, _hot)._registerMicrotask(_class_private_field_get(this, _reportRemovals));
}
function allPhysicalRows() {
    return Array.from({
        length: _class_private_field_get(this, _hot).rowIndexMapper.getNumberOfIndexes()
    }, (_, physicalRow)=>physicalRow);
}
function toggleDataHooks(listen) {
    if (listen === _class_private_field_get(this, _listensToData)) {
        return;
    }
    DATA_HOOKS.forEach((hookName)=>{
        if (listen) {
            // Ahead of the other listeners of the instance, so one of them that looks up an id it just wrote finds it.
            _class_private_field_get(this, _hot).addHook(hookName, _class_private_field_get(this, _invalidate), Number.MIN_SAFE_INTEGER);
        } else {
            _class_private_field_get(this, _hot).removeHook(hookName, _class_private_field_get(this, _invalidate));
        }
    });
    _class_private_field_set(this, _listensToData, listen);
}
