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
 * The options whose array form is followed by an origin map.
 */ export const ROW_SIZE_OPTIONS = [
    'rowHeights',
    'minRowHeights'
];
/**
 * Returns the entry index after the highest one in use, which the next row appended after the last one takes,
 * so a row added at the end gets the next height listed. No row still in use shares its entry, but the entry of a
 * removed last row is handed out again, as in 18.1.
 *
 * @param {Array} values The entry index of each physical row (`null` for a row with none).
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
 * Tells whether a row the index mapper just inserted comes after every other row on screen. The mapper puts the
 * new indexes into its sequence before the maps take their slots, so the sequence already shows where the row
 * sits. A row appended at the physical end after the rows were moved can sit between others on screen.
 *
 * @param {number[]} sequence The index mapper's sequence of physical indexes, in screen order.
 * @param {number} physicalRow The physical index of the first inserted row.
 * @returns {boolean}
 */ function endsScreenOrder(sequence, physicalRow) {
    const position = sequence.indexOf(physicalRow);
    for(let index = position + 1; index < sequence.length; index += 1){
        // Only the other inserted rows, which take the indexes after the first one, may follow it.
        if (sequence[index] < physicalRow) {
            return false;
        }
    }
    return true;
}
var /**
   * The Handsontable instance.
   */ _hot = /*#__PURE__*/ new WeakMap(), /**
   * The registered origin maps, by option.
   */ _maps = /*#__PURE__*/ new WeakMap(), /**
   * The name each origin map is registered under, by option. A new array registers a new map under a new name,
   * so UndoRedo, which compares the names, drops the steps recorded with the origins of the previous array.
   */ _names = /*#__PURE__*/ new WeakMap(), /**
   * The number of origin maps registered so far, which makes each name unique.
   */ _registrations = /*#__PURE__*/ new WeakMap(), /**
   * The disposers of the observers that drop the row height cache when an origin map changes, by option.
   */ _disposeObservers = /*#__PURE__*/ new WeakMap(), /**
   * The array each origin map was filled for, by option. A new array replaces the map, the same one keeps it.
   */ _declared = /*#__PURE__*/ new WeakMap(), /**
   * The physical index at which the maps took the slots of the index mapper's last insert, until
   * `alignInsertedRows()` reads it.
   */ _lastSlot = /*#__PURE__*/ new WeakMap(), /**
   * For an insert in progress at the end of the rows, the first entry index each map hands out, by option;
   * `null` for an insert anywhere else.
   */ _appendFrom = /*#__PURE__*/ new WeakMap(), /**
   * The data array the grid works on, as the last data load passed it.
   */ _data = /*#__PURE__*/ new WeakMap(), /**
   * The origins each data array had when the grid loaded another one, by option and by the array they were
   * declared for. A `loadData()` declares every row at its own index again, and the sheets bar loads a sheet's own
   * data array each time the sheet is shown, so its heights come back on the rows they were on.
   */ _kept = /*#__PURE__*/ new WeakMap(), /**
   * The origins of an array replaced while the data shown now stays, by option, kept here until the next data
   * load: a sheet switch applies the arriving sheet's settings before it loads its data, so they belong to the
   * departing sheet. A later replacement overwrites them, so an app that builds a new array on each render keeps
   * one copy, not one per array.
   */ _departing = /*#__PURE__*/ new WeakMap(), /**
   * `true` between the start and the end of a data load, whose row changes come from the new data.
   */ _loading = /*#__PURE__*/ new WeakMap(), /**
   * Records where the maps take the slots of an insert, and which entries a block appended after the last row
   * takes.
   *
   * @param {number[]} insertedIndexes The inserted physical indexes.
   * @param {string} [mode] `end` when the maps take the slots one index after `insertedIndexes`.
   */ _onIndexesInserted = /*#__PURE__*/ new WeakMap(), /**
   * Drops the origins kept for the data shown now when its rows change outside a data load: they describe the
   * rows as they were.
   */ _onRowsChanged = /*#__PURE__*/ new WeakMap(), /**
   * Keeps the origins of the data array the grid is about to leave.
   */ _onBeforeDataLoad = /*#__PURE__*/ new WeakMap(), /**
   * Registers, replaces, or unregisters each origin map so it follows the current value of its option.
   */ _onSettingsChange = /*#__PURE__*/ new WeakMap(), /**
   * Keeps the origins of every option for the data array shown now.
   */ _keepAll = /*#__PURE__*/ new WeakSet(), /**
   * Follows the data array a load passed, and puts back the origins it had for the arrays the options hold now,
   * once: everything kept for that data is dropped then, since its rows now live in the maps.
   *
   * @param {Array} data The loaded data.
   */ _onDataLoaded = /*#__PURE__*/ new WeakMap(), /**
   * Keeps the origins of one option for the current data array, under the array of the option they were declared
   * for, so origins kept for another array never replace them.
   *
   * @param {string} option The option.
   * @param {Array} declared The array of the option the origins were declared for.
   * @param {Array} values The origins.
   */ _keep = /*#__PURE__*/ new WeakSet(), /**
   * Puts back the origins of one option kept for the current data array and the array the option holds now, when
   * the data still has as many rows.
   *
   * @param {string} option The option.
   */ _restore = /*#__PURE__*/ new WeakSet(), /**
   * Starts following an array, or replaces the origin map when a new array replaced the previous one.
   *
   * @param {string} option The option.
   * @param {Array} value The array.
   */ _follow = /*#__PURE__*/ new WeakSet(), /**
   * Stops following an option that is no longer an array, or whose array was replaced.
   *
   * @param {string} option The option.
   */ _unfollow = /*#__PURE__*/ new WeakSet();
/**
 * Keeps the `rowHeights` and `minRowHeights` arrays on the rows they were declared for.
 *
 * Each array is read through a physical row index map (one per option, registered only while the option is an
 * array). The map holds, for every physical row, the index of the array entry the row was declared at, or `null`
 * for a row inserted between others after the declaration. The index mapper keeps the map aligned when rows are
 * inserted or removed, and UndoRedo puts it back with the other index maps, so a height stays with its row.
 *
 * The arrays themselves are never changed: `getSettings()` keeps returning the value the user passed, so
 * `updateSettings()` re-declares it and the framework wrappers, which compare their props with that value, see
 * no difference after a row change. An entry the user changes in place still applies to the row it belongs to.
 */ export class RowSizeSettings {
    /**
   * Returns the index of the array entry a physical row was declared at.
   *
   * @param {string} option The option to read.
   * @param {number} physicalRow The physical row index.
   * @returns {number|null} The entry index, or `null` when the row has no entry (created after the declaration).
   * Without an origin map (the option is not an array) the physical index is returned unchanged.
   */ getDeclaredIndex(option, physicalRow) {
        const map = _class_private_field_get(this, _maps).get(option);
        if (map === undefined) {
            return physicalRow;
        }
        const declaredIndex = map.getValueAtIndex(physicalRow);
        return typeof declaredIndex === 'number' ? declaredIndex : null;
    }
    /**
   * Moves the slots of the row a hand-built insert just created (the NestedRows plugin) to the physical index the
   * row really took. Such an insert hands the index mapper a position, not always the row's physical index (a
   * position inside the parent, or one past the last row for a child added to the last parent), so the maps take
   * the slots elsewhere. A row that ends the rows takes the next entries, any other row none.
   *
   * @param {number} physicalRow The physical index of the first created row.
   * @param {number} amount The number of created rows.
   */ alignInsertedRows(physicalRow, amount) {
        const slot = _class_private_field_get(this, _lastSlot);
        _class_private_field_set(this, _lastSlot, null);
        if (slot === null || slot === physicalRow || amount <= 0) {
            return;
        }
        _class_private_field_get(this, _maps).forEach((map)=>{
            const values = map.getValues();
            const from = Math.min(slot, values.length - amount);
            const rest = values.slice(0, from).concat(values.slice(from + amount));
            const endsRows = physicalRow + amount >= values.length;
            const next = endsRows ? nextUnusedEntry(rest) : 0;
            const block = new Array(amount);
            for(let ordinal = 0; ordinal < amount; ordinal += 1){
                block[ordinal] = endsRows ? next + ordinal : null;
            }
            // `concat`, not a spread: an insert can create many rows at once.
            map.setValues(rest.slice(0, physicalRow).concat(block, rest.slice(physicalRow)));
        });
    }
    /**
   * Returns a copy of every origin map's values, for a caller that moves rows by rewriting the data rather than
   * through the index mapper (the NestedRows plugin), or `null` when no map is registered.
   *
   * @returns {Map<string, Array>|null}
   */ readOrigins() {
        if (_class_private_field_get(this, _maps).size === 0) {
            return null;
        }
        const origins = new Map();
        _class_private_field_get(this, _maps).forEach((map, option)=>origins.set(option, map.getValues().slice()));
        return origins;
    }
    /**
   * Writes origin values back, as `readOrigins()` returned them after the caller rearranged them.
   *
   * @param {Map<string, Array>} origins The values, by option.
   */ writeOrigins(origins) {
        origins.forEach((values, option)=>{
            _class_private_field_get(this, _maps).get(option)?.setValues(values);
        });
    }
    /**
   * Follows the settings, which decide whether a map is needed, and the index mapper's inserts.
   *
   * @param {HotInstance} hot The Handsontable instance.
   */ constructor(hot){
        _class_private_method_init(this, _keepAll);
        _class_private_method_init(this, _keep);
        _class_private_method_init(this, _restore);
        _class_private_method_init(this, _follow);
        _class_private_method_init(this, _unfollow);
        _class_private_field_init(this, _hot, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _maps, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _names, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _registrations, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _disposeObservers, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _declared, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _lastSlot, {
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
        _class_private_field_init(this, _onIndexesInserted, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _onRowsChanged, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _onBeforeDataLoad, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _onSettingsChange, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _onDataLoaded, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _maps, new Map());
        _class_private_field_set(this, _names, new Map());
        _class_private_field_set(this, _registrations, 0);
        _class_private_field_set(this, _disposeObservers, new Map());
        _class_private_field_set(this, _declared, new Map());
        _class_private_field_set(this, _lastSlot, null);
        _class_private_field_set(this, _appendFrom, null);
        _class_private_field_set(this, _data, null);
        _class_private_field_set(this, _kept, new WeakMap());
        _class_private_field_set(this, _departing, new Map());
        _class_private_field_set(this, _loading, false);
        _class_private_field_set(this, _onIndexesInserted, (insertedIndexes, mode)=>{
            _class_private_field_get(this, _onRowsChanged).call(this);
            _class_private_field_set(this, _lastSlot, null);
            _class_private_field_set(this, _appendFrom, null);
            // Without a map nothing reads the slot, and the screen order check walks every row.
            if (insertedIndexes.length === 0 || _class_private_field_get(this, _maps).size === 0) {
                return;
            }
            const length = _class_private_field_get(this, _hot).rowIndexMapper.getNumberOfIndexes() - insertedIndexes.length;
            // An `'end'` insert takes its slots one index after `insertedIndexes`; past the last row, that is the end.
            const slot = Math.min(insertedIndexes[0] + (mode === 'end' ? 1 : 0), length);
            // Only a block appended after the last row on screen takes the next entries.
            const appends = slot >= length && endsScreenOrder(_class_private_field_get(this, _hot).rowIndexMapper.getIndexesSequence(), slot);
            _class_private_field_set(this, _lastSlot, slot);
            _class_private_field_set(this, _appendFrom, new Map());
            _class_private_field_get(this, _maps).forEach((map, option)=>{
                if (appends) {
                    _class_private_field_get(this, _appendFrom).set(option, nextUnusedEntry(map.getValues()));
                }
            });
        });
        _class_private_field_set(this, _onRowsChanged, ()=>{
            if (!_class_private_field_get(this, _loading) && typeof _class_private_field_get(this, _data) === 'object' && _class_private_field_get(this, _data) !== null) {
                _class_private_field_get(this, _kept).delete(_class_private_field_get(this, _data));
                _class_private_field_get(this, _departing).clear();
            }
        });
        _class_private_field_set(this, _onBeforeDataLoad, ()=>{
            _class_private_field_set(this, _loading, true);
            _class_private_field_get(this, _departing).forEach(({ declared, values }, option)=>_class_private_method_get(this, _keep, keep).call(this, option, declared, values));
            _class_private_field_get(this, _departing).clear();
            _class_private_method_get(this, _keepAll, keepAll).call(this);
        });
        _class_private_field_set(this, _onSettingsChange, ()=>{
            const settings = _class_private_field_get(this, _hot).getSettings();
            ROW_SIZE_OPTIONS.forEach((option)=>{
                const value = settings[option];
                if (Array.isArray(value)) {
                    _class_private_method_get(this, _follow, follow).call(this, option, value);
                } else {
                    _class_private_method_get(this, _unfollow, unfollow).call(this, option);
                }
            });
        });
        _class_private_field_set(this, _onDataLoaded, (data)=>{
            _class_private_field_set(this, _loading, false);
            _class_private_field_set(this, _data, data);
            _class_private_field_get(this, _maps).forEach((_, option)=>_class_private_method_get(this, _restore, restore).call(this, option));
            if (typeof data === 'object' && data !== null) {
                _class_private_field_get(this, _kept).delete(data);
            }
        });
        _class_private_field_set(this, _hot, hot);
        // Runs before the maps insert their slots, so their length is still the one before the insert.
        hot.rowIndexMapper.addLocalHook('indexesInserted', _class_private_field_get(this, _onIndexesInserted));
        hot.rowIndexMapper.addLocalHook('indexesRemoved', _class_private_field_get(this, _onRowsChanged));
        // Registered before the first data load and after every settings update, never lazily on a lookup: UndoRedo
        // drops its history when the set of index map names changes, and a settings update is where a user expects
        // that, the way enabling a plugin does it.
        hot.addHook('beforeInit', _class_private_field_get(this, _onSettingsChange));
        hot.addHook('afterUpdateSettings', _class_private_field_get(this, _onSettingsChange));
        hot.addHook('beforeLoadData', _class_private_field_get(this, _onBeforeDataLoad));
        hot.addHook('beforeUpdateData', _class_private_field_get(this, _onBeforeDataLoad));
        hot.addHook('afterLoadData', _class_private_field_get(this, _onDataLoaded));
        hot.addHook('afterUpdateData', _class_private_field_get(this, _onDataLoaded));
    }
}
function keepAll() {
    _class_private_field_get(this, _maps).forEach((map, option)=>{
        const declared = _class_private_field_get(this, _declared).get(option);
        if (declared !== undefined) {
            _class_private_method_get(this, _keep, keep).call(this, option, declared, map.getValues().slice());
        }
    });
}
function keep(option, declared, values) {
    const data = _class_private_field_get(this, _data);
    if (typeof data !== 'object' || data === null) {
        return;
    }
    let kept = _class_private_field_get(this, _kept).get(data);
    if (kept === undefined) {
        kept = new Map();
        _class_private_field_get(this, _kept).set(data, kept);
    }
    let byDeclared = kept.get(option);
    if (byDeclared === undefined) {
        byDeclared = new Map();
        kept.set(option, byDeclared);
    }
    byDeclared.set(declared, values);
}
function restore(option) {
    const map = _class_private_field_get(this, _maps).get(option);
    const declared = _class_private_field_get(this, _declared).get(option);
    const data = _class_private_field_get(this, _data);
    const byDeclared = typeof data === 'object' && data !== null ? _class_private_field_get(this, _kept).get(data)?.get(option) : undefined;
    if (map === undefined || declared === undefined || byDeclared === undefined) {
        return;
    }
    const values = byDeclared.get(declared);
    if (values !== undefined && values.length === map.getLength()) {
        map.setValues(values);
    }
}
function follow(option, value) {
    const declared = _class_private_field_get(this, _declared).get(option);
    if (declared === value) {
        return;
    }
    if (declared !== undefined) {
        // The origins of the previous array wait in `#departing` for the next data load (a sheet switch applies the
        // arriving sheet's settings before it loads its data), and a new map declares every row at its own index for the new
        // array, under a new name.
        _class_private_method_get(this, _unfollow, unfollow).call(this, option);
    }
    // A load declares every row at its own index (called with the index alone); an inserted row takes the next
    // unused entry when it is appended after the last row (called with the ordinal too), and none otherwise.
    const map = new PhysicalIndexToValueMap((index, ordinal)=>{
        if (ordinal === undefined) {
            return index;
        }
        const from = _class_private_field_get(this, _appendFrom)?.get(option);
        return from === undefined ? null : from + ordinal;
    });
    const name = `${option}.declaredIndex.${_class_private_field_get(this, _registrations)}`;
    _class_private_field_set(this, _registrations, _class_private_field_get(this, _registrations) + 1);
    _class_private_field_get(this, _maps).set(option, map);
    _class_private_field_get(this, _names).set(option, name);
    _class_private_field_get(this, _declared).set(option, value);
    _class_private_field_get(this, _hot).rowIndexMapper.registerMap(name, map);
    // A NestedRows drag or detach moves an entry to another row while the row count and the index order stay
    // the same, which the row height cache does not notice on its own.
    _class_private_field_get(this, _disposeObservers).set(option, _class_private_field_get(this, _hot).rowIndexMapper.observeMapChange(map, ()=>{
        _class_private_field_get(this, _hot).view?.invalidateRowHeightCache();
    }));
}
function unfollow(option) {
    const name = _class_private_field_get(this, _names).get(option);
    if (name === undefined) {
        return;
    }
    const map = _class_private_field_get(this, _maps).get(option);
    const declared = _class_private_field_get(this, _declared).get(option);
    if (map !== undefined && declared !== undefined) {
        _class_private_field_get(this, _departing).set(option, {
            declared,
            values: map.getValues().slice()
        });
    }
    _class_private_field_get(this, _disposeObservers).get(option)?.();
    _class_private_field_get(this, _hot).rowIndexMapper.unregisterMap(name);
    _class_private_field_get(this, _maps).delete(option);
    _class_private_field_get(this, _names).delete(option);
    _class_private_field_get(this, _disposeObservers).delete(option);
    _class_private_field_get(this, _declared).delete(option);
}
