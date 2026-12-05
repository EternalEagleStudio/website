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
import { PhysicalIndexToValueMap } from '../translations/maps/physicalIndexToValueMap.mjs';
/**
 * The prefix of the name the origin map is registered under in the column index mapper.
 */ const MAP_NAME = 'colWidths.declaredIndex';
/**
 * Returns the entry index after the highest one in use, which the next column appended after the last one takes,
 * so a column added at the end gets the next width listed after the columns that have one.
 *
 * @param {Array} values The entry index of each physical column (`null` for a column with none).
 * @returns {number}
 */ function nextUnusedEntry(values) {
    let next = 0;
    for(let index = 0; index < values.length; index += 1){
        const value = values[index];
        if (typeof value === 'number' && value >= next) {
            next = value + 1;
        }
    }
    return next;
}
/**
 * Tells whether two lists of origins hold the same entry index for every column.
 *
 * @param {Array} current The origins the map holds.
 * @param {Array} kept The origins kept for the data array.
 * @returns {boolean}
 */ function hasSameOrigins(current, kept) {
    if (current.length !== kept.length) {
        return false;
    }
    for(let index = 0; index < current.length; index += 1){
        if (current[index] !== kept[index]) {
            return false;
        }
    }
    return true;
}
/**
 * Tells whether a column the index mapper just inserted comes after every other column on screen. The mapper puts
 * the new indexes into its sequence before the maps take their slots, so the sequence already shows where the
 * column sits. A column appended at the physical end after the columns were moved can sit between others on screen.
 *
 * @param {number[]} sequence The index mapper's sequence of physical indexes, in screen order.
 * @param {number} physicalColumn The physical index of the first inserted column.
 * @returns {boolean}
 */ function endsScreenOrder(sequence, physicalColumn) {
    const position = sequence.indexOf(physicalColumn);
    for(let index = position + 1; index < sequence.length; index += 1){
        // Only the other inserted columns, which take the indexes after the first one, may follow it.
        if (sequence[index] < physicalColumn) {
            return false;
        }
    }
    return true;
}
var /**
   * The Handsontable instance.
   */ _hot = /*#__PURE__*/ new WeakMap(), /**
   * The registered origin map, or `null` while `colWidths` is not an array.
   */ _map = /*#__PURE__*/ new WeakMap(), /**
   * The name the origin map is registered under. A new array registers a new map under a new name, so UndoRedo,
   * which compares the names, drops the steps recorded with the origins of the previous array.
   */ _name = /*#__PURE__*/ new WeakMap(), /**
   * The number of origin maps registered so far, which makes each name unique.
   */ _registrations = /*#__PURE__*/ new WeakMap(), /**
   * The disposer of the observer that drops the column width cache when the origin map changes.
   */ _disposeObserver = /*#__PURE__*/ new WeakMap(), /**
   * The array the origin map was filled for. A new array replaces the map, the same one keeps it.
   */ _declared = /*#__PURE__*/ new WeakMap(), /**
   * The first entry index the columns of the insert in progress take, when the insert appends after the last
   * column; `null` otherwise. Read by the map's init function, which the index mapper calls once per column.
   */ _appendFrom = /*#__PURE__*/ new WeakMap(), /**
   * The data array the grid works on, as the last data load passed it.
   */ _data = /*#__PURE__*/ new WeakMap(), /**
   * The origins each data array had when the grid loaded another one, by the array of `colWidths` they were
   * declared for. A `loadData()` declares every column at its own index again, and the sheets bar loads a
   * sheet's own data array each time the sheet is shown, so its widths come back on the columns they were on.
   */ _kept = /*#__PURE__*/ new WeakMap(), /**
   * The origins of an array replaced while the data shown now stays, kept here until the next data load: a sheet
   * switch applies the arriving sheet's settings before it loads its data, so they belong to the departing sheet.
   * A later replacement overwrites them, so an app that builds a new array on each render keeps one copy, not one
   * per array.
   */ _departing = /*#__PURE__*/ new WeakMap(), /**
   * `true` between the start and the end of a data load, whose column changes come from the new data.
   */ _loading = /*#__PURE__*/ new WeakMap(), /**
   * Registers, replaces, or unregisters the origin map so it follows the current value of `colWidths`.
   */ _onSettingsChange = /*#__PURE__*/ new WeakMap(), /**
   * Keeps the origins of the data array the grid is about to leave.
   */ _onBeforeDataLoad = /*#__PURE__*/ new WeakMap(), /**
   * Clears the loading flag once the task that started the load ends, which also covers a load that threw
   * before `afterLoadData`.
   */ _onLoadSettled = /*#__PURE__*/ new WeakMap(), /**
   * Drops the origins kept for the data shown now when its columns change outside a data load.
   */ _onColumnsChanged = /*#__PURE__*/ new WeakMap(), /**
   * Keeps the origins of the data array shown now, under the array of `colWidths` they were declared for, so
   * origins kept for another array never replace them.
   *
   * @param {Array} declared The array of `colWidths` the origins were declared for.
   * @param {Array} values The origins.
   */ _keep = /*#__PURE__*/ new WeakSet(), /**
   * Follows the data array a load passed, and puts back, once, the origins it had for the array `colWidths` holds
   * now. Everything kept for that data is dropped then, since its columns now live in the map. A settings update
   * never puts them back: the columns may have changed since they were kept.
   *
   * @param {Array} data The loaded data.
   */ _onDataLoaded = /*#__PURE__*/ new WeakMap(), /**
   * Registers, replaces, or unregisters the origin map so it follows the current value of `colWidths`.
   */ _followSettings = /*#__PURE__*/ new WeakSet(), /**
   * Starts following an array, or replaces the origin map when a new array replaced the previous one.
   *
   * @param {Array} value The array.
   */ _follow = /*#__PURE__*/ new WeakSet(), /**
   * Stops following `colWidths` once it is no longer an array, or its array was replaced.
   */ _unfollow = /*#__PURE__*/ new WeakSet();
/**
 * Keeps the `colWidths` array on the columns it was declared for.
 *
 * The array is read through a physical column index map, registered only while `colWidths` is an array. The map
 * holds, for every physical column, the index of the array entry the column was declared at, or `null` for a
 * column inserted between others after the declaration. The index mapper keeps the map aligned when columns are
 * inserted or removed, and UndoRedo puts it back with the other index maps, so a width stays with its column.
 *
 * The array itself is never changed: `getSettings()` keeps returning the value the user passed, so
 * `updateSettings()` re-declares it and the framework wrappers, which compare their props with that value, see
 * no difference after a column change. An entry the user changes in place still applies to its column.
 */ export class ColumnSizeSettings {
    /**
   * Returns the index of the array entry a physical column was declared at.
   *
   * @param {number} physicalColumn The physical column index.
   * @param {Array} array The `colWidths` array being read.
   * @returns {number|null} The entry index, or `null` when the column has no entry. For any other array than
   * the one the origin map was built for, the physical index is returned unchanged: one `updateSettings()`
   * call that carries `data` and a new `colWidths` array holds the new array in the settings before the map
   * follows it.
   */ getDeclaredIndex(physicalColumn, array) {
        if (_class_private_field_get(this, _map) === null || array !== _class_private_field_get(this, _declared)) {
            return physicalColumn;
        }
        const declaredIndex = _class_private_field_get(this, _map).getValueAtIndex(physicalColumn);
        return typeof declaredIndex === 'number' ? declaredIndex : null;
    }
    /**
   * Follows the settings, which decide whether the map is needed, and the data loads.
   *
   * @param {HotInstance} hot The Handsontable instance.
   */ constructor(hot){
        _class_private_method_init(this, _keep);
        _class_private_method_init(this, _followSettings);
        _class_private_method_init(this, _follow);
        _class_private_method_init(this, _unfollow);
        _class_private_field_init(this, _hot, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _map, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _name, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _registrations, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _disposeObserver, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _declared, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _appendFrom, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _data, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _kept, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _departing, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _loading, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _onSettingsChange, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _onBeforeDataLoad, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _onLoadSettled, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _onColumnsChanged, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _onDataLoaded, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _map, null);
        _class_private_field_set(this, _name, null);
        _class_private_field_set(this, _registrations, 0);
        _class_private_field_set(this, _disposeObserver, null);
        _class_private_field_set(this, _declared, null);
        _class_private_field_set(this, _appendFrom, null);
        _class_private_field_set(this, _data, null);
        _class_private_field_set(this, _kept, new WeakMap());
        _class_private_field_set(this, _departing, null);
        _class_private_field_set(this, _loading, false);
        _class_private_field_set(this, _onSettingsChange, ()=>{
            _class_private_method_get(this, _followSettings, followSettings).call(this);
        });
        _class_private_field_set(this, _onBeforeDataLoad, ()=>{
            _class_private_field_set(this, _loading, true);
            // A load runs synchronously, so a load that throws before `afterLoadData` cannot leave the flag on for the
            // column changes that follow it.
            _class_private_field_get(this, _hot)._registerMicrotask(_class_private_field_get(this, _onLoadSettled));
            // One `updateSettings()` call that carries `data` and a new `colWidths` array merges the array into the
            // settings before this load and fires `afterUpdateSettings` after it. Following the array here keeps the
            // origins of the previous array for the data shown until now, and the restore after the load looks them up
            // for the array the grid holds.
            _class_private_method_get(this, _followSettings, followSettings).call(this);
            if (_class_private_field_get(this, _departing) !== null) {
                _class_private_method_get(this, _keep, keep).call(this, _class_private_field_get(this, _departing).declared, _class_private_field_get(this, _departing).values);
                _class_private_field_set(this, _departing, null);
            }
            if (_class_private_field_get(this, _map) !== null && _class_private_field_get(this, _declared) !== null) {
                _class_private_method_get(this, _keep, keep).call(this, _class_private_field_get(this, _declared), _class_private_field_get(this, _map).getValues().slice());
            }
        });
        _class_private_field_set(this, _onLoadSettled, ()=>{
            _class_private_field_set(this, _loading, false);
        });
        _class_private_field_set(this, _onColumnsChanged, ()=>{
            if (!_class_private_field_get(this, _loading) && typeof _class_private_field_get(this, _data) === 'object' && _class_private_field_get(this, _data) !== null) {
                _class_private_field_get(this, _kept).delete(_class_private_field_get(this, _data));
                _class_private_field_set(this, _departing, null);
            }
        });
        _class_private_field_set(this, _onDataLoaded, (data)=>{
            _class_private_field_set(this, _loading, false);
            _class_private_field_set(this, _data, data);
            const map = _class_private_field_get(this, _map);
            const declared = _class_private_field_get(this, _declared);
            const byDeclared = typeof data === 'object' && data !== null ? _class_private_field_get(this, _kept).get(data) : undefined;
            if (byDeclared !== undefined) {
                _class_private_field_get(this, _kept).delete(data);
            }
            if (map === null || declared === null || byDeclared === undefined) {
                return;
            }
            const values = byDeclared.get(declared);
            // A framework wrapper loads the same data array on every render. Writing the same origins back would fire
            // the map change and drop the column width cache each time.
            if (values !== undefined && values.length === map.getLength() && !hasSameOrigins(map.getValues(), values)) {
                map.setValues(values);
            }
        });
        _class_private_field_set(this, _hot, hot);
        // Registered before the first data load and after every settings update, never lazily on a lookup: UndoRedo
        // drops its history when the set of index map names changes, and a settings update is where a user expects
        // that, the way enabling a plugin does it.
        hot.addHook('beforeInit', _class_private_field_get(this, _onSettingsChange));
        hot.addHook('afterUpdateSettings', _class_private_field_get(this, _onSettingsChange));
        hot.addHook('beforeLoadData', _class_private_field_get(this, _onBeforeDataLoad));
        hot.addHook('beforeUpdateData', _class_private_field_get(this, _onBeforeDataLoad));
        hot.addHook('afterLoadData', _class_private_field_get(this, _onDataLoaded));
        hot.addHook('afterUpdateData', _class_private_field_get(this, _onDataLoaded));
        // Origins kept for the data shown now describe its columns as they were: a column inserted or removed since
        // then, while `colWidths` was not followed, makes them stale.
        hot.columnIndexMapper.addLocalHook('indexesInserted', _class_private_field_get(this, _onColumnsChanged));
        hot.columnIndexMapper.addLocalHook('indexesRemoved', _class_private_field_get(this, _onColumnsChanged));
    }
}
function keep(declared, values) {
    const data = _class_private_field_get(this, _data);
    if (typeof data !== 'object' || data === null) {
        return;
    }
    let byDeclared = _class_private_field_get(this, _kept).get(data);
    if (byDeclared === undefined) {
        byDeclared = new Map();
        _class_private_field_get(this, _kept).set(data, byDeclared);
    }
    byDeclared.set(declared, values);
}
function followSettings() {
    const value = _class_private_field_get(this, _hot).getSettings().colWidths;
    if (Array.isArray(value)) {
        _class_private_method_get(this, _follow, follow).call(this, value);
    } else {
        _class_private_method_get(this, _unfollow, unfollow).call(this);
    }
}
function follow(value) {
    if (_class_private_field_get(this, _declared) === value) {
        return;
    }
    if (_class_private_field_get(this, _declared) !== null) {
        // The origins of the previous array wait in `#departing` for the next data load (a sheet switch applies the
        // arriving sheet's settings before it loads its data), and a new map declares every column at its own index for the
        // new array, under a new name.
        _class_private_method_get(this, _unfollow, unfollow).call(this);
    }
    // A load declares every column at its own index (called with the index alone). An inserted column is called
    // with the index it takes, and its ordinal in the insert: while the map still has its length from before the
    // insert, an index past it that also ends the screen order is an append (`insert_col_end` on the last column
    // included), which takes the next unused entries, and any other insert takes none.
    const map = new PhysicalIndexToValueMap((index, ordinal)=>{
        if (ordinal === undefined) {
            return index;
        }
        if (ordinal === 0) {
            // An `'end'` insert past the last column is called with one index more than the slot it takes.
            const slot = Math.min(index, map.getLength());
            const { columnIndexMapper } = _class_private_field_get(this, _hot);
            // A sequence nobody reordered ends with the new column, so it is not copied and scanned.
            const appends = index >= map.getLength() && (columnIndexMapper.indexesSequence.isIdentity() || endsScreenOrder(columnIndexMapper.getIndexesSequence(), slot));
            _class_private_field_set(this, _appendFrom, appends ? nextUnusedEntry(map.getValues()) : null);
        }
        return _class_private_field_get(this, _appendFrom) === null ? null : _class_private_field_get(this, _appendFrom) + ordinal;
    });
    const name = `${MAP_NAME}.${_class_private_field_get(this, _registrations)}`;
    _class_private_field_set(this, _registrations, _class_private_field_get(this, _registrations) + 1);
    _class_private_field_set(this, _map, map);
    _class_private_field_set(this, _name, name);
    _class_private_field_set(this, _declared, value);
    _class_private_field_get(this, _hot).columnIndexMapper.registerMap(name, map);
    // A restore after a data load that keeps the column count changes the widths without changing the count, which
    // the column width cache does not notice on its own.
    _class_private_field_set(this, _disposeObserver, _class_private_field_get(this, _hot).columnIndexMapper.observeMapChange(map, ()=>{
        _class_private_field_get(this, _hot).view?.invalidateColumnWidthCache();
    }));
}
function unfollow() {
    var _this, _this1, _ref;
    if (_class_private_field_get(this, _name) === null) {
        return;
    }
    if (_class_private_field_get(this, _map) !== null && _class_private_field_get(this, _declared) !== null) {
        _class_private_field_set(this, _departing, {
            declared: _class_private_field_get(this, _declared),
            values: _class_private_field_get(this, _map).getValues().slice()
        });
    }
    (_this = _class_private_field_get(_ref = _this1 = this, _disposeObserver)) === null || _this === void 0 ? void 0 : _this.call(_this1);
    _class_private_field_get(this, _hot).columnIndexMapper.unregisterMap(_class_private_field_get(this, _name));
    _class_private_field_set(this, _map, null);
    _class_private_field_set(this, _name, null);
    _class_private_field_set(this, _disposeObserver, null);
    _class_private_field_set(this, _declared, null);
}
