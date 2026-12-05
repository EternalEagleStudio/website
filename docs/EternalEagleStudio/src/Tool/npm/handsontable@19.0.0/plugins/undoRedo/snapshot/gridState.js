"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "GridStateTracker", {
    enumerable: true,
    get: function() {
        return GridStateTracker;
    }
});
const _registry = require("../../registry");
const _indexMapperSnapshot = require("../../../translations/indexMapperSnapshot");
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
/**
 * Tells whether two settings snapshots describe the same settings.
 *
 * @param {GridSettingsSnapshot} left One snapshot.
 * @param {GridSettingsSnapshot} right The other snapshot.
 * @returns {boolean}
 */ function areSettingsEqual(left, right) {
    return left.fixedRowsTop === right.fixedRowsTop && left.fixedRowsBottom === right.fixedRowsBottom && left.fixedColumnsStart === right.fixedColumnsStart && left.fixedColumnsEnd === right.fixedColumnsEnd && areHeadersEqual(left.colHeaders, right.colHeaders);
}
/**
 * Tells whether two captured `colHeaders` arrays hold the same headers.
 *
 * @param {Array|null} left One capture.
 * @param {Array|null} right The other capture.
 * @returns {boolean}
 */ function areHeadersEqual(left, right) {
    if (left === null || right === null) {
        return left === right;
    }
    return left.length === right.length && left.every((header, index)=>header === right[index]);
}
/**
 * Builds the settings an undo step leaves behind: each setting the step changed takes the target
 * value, and every other one keeps the value it had before the restore – a row replay moves the
 * frozen counts, and a change made outside any step since must survive.
 *
 * @param {GridSettingsSnapshot} target The settings on the side of the step being restored.
 * @param {GridSettingsSnapshot} other The settings on the other side of the step.
 * @param {GridSettingsSnapshot} base The settings before the restore started.
 * @returns {GridSettingsSnapshot}
 */ function mergeChangedSettings(target, other, base) {
    return {
        fixedRowsTop: target.fixedRowsTop === other.fixedRowsTop ? base.fixedRowsTop : target.fixedRowsTop,
        fixedRowsBottom: target.fixedRowsBottom === other.fixedRowsBottom ? base.fixedRowsBottom : target.fixedRowsBottom,
        fixedColumnsStart: target.fixedColumnsStart === other.fixedColumnsStart ? base.fixedColumnsStart : target.fixedColumnsStart,
        fixedColumnsEnd: target.fixedColumnsEnd === other.fixedColumnsEnd ? base.fixedColumnsEnd : target.fixedColumnsEnd,
        colHeaders: areHeadersEqual(target.colHeaders, other.colHeaders) ? base.colHeaders : target.colHeaders
    };
}
/**
 * Tells whether two maps hold the same values under the same keys.
 *
 * @param {Map} left One map.
 * @param {Map} right The other map.
 * @returns {boolean}
 */ function areMapsEqual(left, right) {
    if (left.size !== right.size) {
        return false;
    }
    for (const [key, value] of left){
        if (!right.has(key) || right.get(key) !== value) {
            return false;
        }
    }
    return true;
}
var /**
   * The Handsontable instance.
   */ _hot = /*#__PURE__*/ new WeakMap(), /**
   * Tracks the row index maps.
   */ _rows = /*#__PURE__*/ new WeakMap(), /**
   * Tracks the column index maps.
   */ _columns = /*#__PURE__*/ new WeakMap(), /**
   * The previous capture.
   */ _last = /*#__PURE__*/ new WeakMap(), /**
   * Captures the table settings an action can change, reusing the previous snapshot when equal.
   *
   * @param {GridSettingsSnapshot} [previous] The previous snapshot.
   * @returns {GridSettingsSnapshot}
   */ _captureSettings = /*#__PURE__*/ new WeakSet(), /**
   * Writes the captured settings back into the table meta. The frozen counts are written by
   * reference, the way `alter()` changes them, and an array `colHeaders` is refilled in place, so
   * whoever holds the array keeps seeing the grid's headers.
   *
   * @param {GridSettingsSnapshot} settings The settings to restore.
   */ _restoreSettings = /*#__PURE__*/ new WeakSet(), /**
   * Captures one kind of plugin state from every enabled plugin that provides it, reusing the
   * previous map when no plugin's state changed.
   *
   * @param {string} methodName `captureState` or `captureSourceStructure`.
   * @param {Map} [previous] The previous capture of that kind.
   * @returns {Map<string, *>}
   */ _capturePlugins = /*#__PURE__*/ new WeakSet(), /**
   * Calls the callback for every plugin a snapshot recorded a state for that is still enabled. A
   * plugin disabled or unregistered since is skipped – its part of the grid is restored anyway.
   *
   * @param {Map} states The recorded states, by plugin name.
   * @param {Function} callback Called with the plugin, its state and its name.
   */ _forEachEnabledPlugin = /*#__PURE__*/ new WeakSet();
class GridStateTracker {
    /**
   * Captures the grid state. When nothing changed since the previous capture, the previous snapshot
   * itself is returned.
   *
   * @returns {GridStateSnapshot}
   */ capture() {
        const previous = _class_private_field_get(this, _last);
        const rows = _class_private_field_get(this, _rows).capture();
        const columns = _class_private_field_get(this, _columns).capture();
        const settings = _class_private_method_get(this, _captureSettings, captureSettings).call(this, previous?.settings);
        const plugins = _class_private_method_get(this, _capturePlugins, capturePlugins).call(this, 'captureState', previous?.plugins);
        const sourceStructures = _class_private_method_get(this, _capturePlugins, capturePlugins).call(this, 'captureSourceStructure', previous?.sourceStructures);
        if (previous !== null && previous.rows === rows && previous.columns === columns && previous.settings === settings && previous.plugins === plugins && previous.sourceStructures === sourceStructures) {
            return previous;
        }
        _class_private_field_set(this, _last, {
            rows,
            columns,
            settings,
            plugins,
            sourceStructures
        });
        return _class_private_field_get(this, _last);
    }
    /**
   * Tells whether every plugin that recorded a source shape in the snapshot can put it back. A shape
   * that cannot be restored leaves the recorded rows without the data they address.
   *
   * @param {GridStateSnapshot} snapshot The snapshot to restore.
   * @returns {boolean}
   */ canRestoreSourceStructures(snapshot) {
        return Array.from(snapshot.sourceStructures.keys()).every((pluginName)=>{
            const plugin = _class_private_field_get(this, _hot).getPlugin(pluginName);
            return plugin?.enabled === true && typeof plugin.restoreSourceStructure === 'function';
        });
    }
    /**
   * Puts back the source shape of every plugin that recorded one. Runs before any recorded data
   * change is replayed. With `changedFrom` (see `restore()`), a shape the step did not change is kept.
   *
   * @param {GridStateSnapshot} snapshot The snapshot to restore.
   * @param {GridStateSnapshot} [changedFrom] The snapshot from the other side of the step.
   */ restoreSourceStructures(snapshot, changedFrom) {
        _class_private_method_get(this, _forEachEnabledPlugin, forEachEnabledPlugin).call(this, snapshot.sourceStructures, (plugin, state, name)=>{
            if (typeof plugin.restoreSourceStructure === 'function' && changedFrom?.sourceStructures.get(name) !== state) {
                plugin.restoreSourceStructure(state);
            }
        });
    }
    /**
   * Puts the index maps, the plugin states and the settings back, in that order: a plugin's restore
   * reads the visual index space, which the maps define.
   *
   * Given `changedFrom` – the snapshot from the other side of an undo step – only the parts the step
   * changed are written back (the two snapshots share every part the step left alone), so a change
   * made outside any step since, such as a trim a settings update applied, survives the undo. A step
   * that inserts or removes rows or columns changes the length of every index map, so the two
   * snapshots share no map; `restoreStep()` puts back the trims and hides such a step left alone
   * after this call. Without `changedFrom`, everything the snapshot records is written back.
   *
   * @param {GridStateSnapshot} snapshot The snapshot to restore.
   * @param {object} [options] Restore options.
   * @param {GridStateSnapshot} [options.changedFrom] The snapshot from the other side of the step.
   * @param {GridStateSnapshot} [options.base] The state before the restore started. The settings the
   *   step did not change are put back to it, and so are, with `forceOrder`, the plugin states the
   *   step did not change – a journal replay can move both. Without it, they are left as they are.
   * @param {boolean} [options.forceOrder=false] Write the row and column order and the trimming maps back
   *   even when the step did not change them – a replay reset them to the physical order.
   * @param {string} [options.direction] `'undo'` or `'redo'`, handed to the plugins with `changedFrom`.
   * @param {Function} [options.toRestoredIndex] Maps a physical index of `changedFrom` to the restored grid,
   *   handed to the plugins with `changedFrom` when `forceOrder` is set.
   */ restore(snapshot, { changedFrom, base, forceOrder = false, direction, toRestoredIndex } = {}) {
        // Each axis takes the length the data implies, the one `updateData()` fits it to. With no source
        // rows the data implies no column count (plain arrays count the columns in the first row), while
        // the grid keeps its columns – the replay left them where the step recorded them.
        const rowCount = _class_private_field_get(this, _hot).countSourceRows();
        _class_private_field_get(this, _rows).restore(snapshot.rows, {
            changedFrom: changedFrom?.rows,
            forceOrder,
            length: rowCount
        });
        _class_private_field_get(this, _columns).restore(snapshot.columns, {
            changedFrom: changedFrom?.columns,
            forceOrder,
            length: rowCount === 0 ? _class_private_field_get(this, _hot).columnIndexMapper.getNumberOfIndexes() : _class_private_field_get(this, _hot).getInitialColumnCount()
        });
        _class_private_method_get(this, _forEachEnabledPlugin, forEachEnabledPlugin).call(this, snapshot.plugins, (plugin, state, name)=>{
            if (typeof plugin.restoreState !== 'function') {
                return;
            }
            if (changedFrom?.plugins.get(name) !== state) {
                plugin.restoreState(state, changedFrom === undefined ? undefined : {
                    other: changedFrom.plugins.get(name),
                    direction,
                    reordered: forceOrder,
                    toRestoredIndex
                });
            } else if (forceOrder && base?.plugins.has(name)) {
                // The step left this state alone, but the row and column replay may have moved it (a merge
                // shifted by a replayed removal), so it goes back to what it was before the restore. Only a
                // state the replay did move: re-applied, an unmoved one loses what no capture holds (Filters
                // would drop a condition added but not applied yet).
                const baseState = base.plugins.get(name);
                if (plugin.captureState?.(baseState) !== baseState) {
                    plugin.restoreState(baseState);
                }
            }
        });
        if (changedFrom === undefined) {
            _class_private_method_get(this, _restoreSettings, restoreSettings).call(this, snapshot.settings);
        } else if (base !== undefined || changedFrom.settings !== snapshot.settings) {
            const baseSettings = base?.settings ?? _class_private_method_get(this, _captureSettings, captureSettings).call(this, undefined);
            _class_private_method_get(this, _restoreSettings, restoreSettings).call(this, mergeChangedSettings(snapshot.settings, changedFrom.settings, baseSettings));
        }
        // The grid holds the snapshot's parts only where they were written back; the next capture
        // re-reads the rest.
        _class_private_field_set(this, _last, null);
    }
    /**
   * Resets the row and column order to the identity and lifts every trim, so a visual index names
   * the physical index of the same number while a journal is replayed. Hiding maps are left alone:
   * they do not move visual indexes. The caller restores the snapshot afterwards.
   */ resetToPhysicalOrder() {
        [
            _class_private_field_get(this, _hot).rowIndexMapper,
            _class_private_field_get(this, _hot).columnIndexMapper
        ].forEach((mapper)=>{
            const length = mapper.indexesSequence.getLength();
            const identity = new Array(length);
            for(let index = 0; index < length; index += 1){
                identity[index] = index;
            }
            mapper.suspendOperations();
            try {
                mapper.setIndexesSequence(identity);
                mapper.trimmingMapsCollection.get().forEach((map)=>map.setDefaultValues(length));
            } finally{
                mapper.resumeOperations();
            }
        });
    }
    /**
   * Forgets the previous capture, so the next one copies everything again.
   */ reset() {
        _class_private_field_get(this, _rows).reset();
        _class_private_field_get(this, _columns).reset();
        _class_private_field_set(this, _last, null);
    }
    /**
   * Stops tracking the grid.
   */ destroy() {
        _class_private_field_get(this, _rows).destroy();
        _class_private_field_get(this, _columns).destroy();
        _class_private_field_set(this, _last, null);
    }
    /**
   * Starts tracking the grid.
   *
   * @param {HotInstance} hot The Handsontable instance.
   */ constructor(hot){
        _class_private_method_init(this, _captureSettings);
        _class_private_method_init(this, _restoreSettings);
        _class_private_method_init(this, _capturePlugins);
        _class_private_method_init(this, _forEachEnabledPlugin);
        _class_private_field_init(this, _hot, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _rows, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _columns, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _last, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _last, null);
        _class_private_field_set(this, _hot, hot);
        _class_private_field_set(this, _rows, new _indexMapperSnapshot.IndexMapperStateTracker(hot.rowIndexMapper));
        _class_private_field_set(this, _columns, new _indexMapperSnapshot.IndexMapperStateTracker(hot.columnIndexMapper));
    }
}
function captureSettings(previous) {
    const tableMeta = _class_private_field_get(this, _hot).getSettings();
    const settings = {
        fixedRowsTop: tableMeta.fixedRowsTop ?? 0,
        fixedRowsBottom: tableMeta.fixedRowsBottom ?? 0,
        fixedColumnsStart: tableMeta.fixedColumnsStart ?? 0,
        fixedColumnsEnd: tableMeta.fixedColumnsEnd ?? 0,
        colHeaders: Array.isArray(tableMeta.colHeaders) ? tableMeta.colHeaders.slice() : null
    };
    return previous !== undefined && areSettingsEqual(previous, settings) ? previous : settings;
}
function restoreSettings(settings) {
    const tableMeta = _class_private_field_get(this, _hot).getSettings();
    tableMeta.fixedRowsTop = settings.fixedRowsTop;
    tableMeta.fixedRowsBottom = settings.fixedRowsBottom;
    tableMeta.fixedColumnsEnd = settings.fixedColumnsEnd;
    if ((tableMeta.fixedColumnsStart ?? 0) !== settings.fixedColumnsStart) {
        // `fixedColumnsStart` reads back `_fixedColumnsStart`, the internal property `alter()` and
        // ManualColumnFreeze write – it is not part of the settings type.
        Reflect.set(tableMeta, '_fixedColumnsStart', settings.fixedColumnsStart);
    }
    const headers = tableMeta.colHeaders;
    if (settings.colHeaders !== null && Array.isArray(headers)) {
        // Refilled in place (no spread: the header count is the column count).
        headers.length = settings.colHeaders.length;
        settings.colHeaders.forEach((header, index)=>{
            headers[index] = header;
        });
    }
}
function capturePlugins(methodName, previous) {
    const states = new Map();
    (0, _registry.getPluginsNames)().forEach((pluginName)=>{
        const plugin = _class_private_field_get(this, _hot).getPlugin(pluginName);
        const capture = plugin?.[methodName];
        if (plugin === undefined || !plugin.enabled || typeof capture !== 'function') {
            return;
        }
        const state = capture.call(plugin, previous?.get(pluginName));
        if (state !== undefined) {
            states.set(pluginName, state);
        }
    });
    return previous !== undefined && areMapsEqual(previous, states) ? previous : states;
}
function forEachEnabledPlugin(states, callback) {
    (0, _registry.getPluginsNames)().forEach((pluginName)=>{
        if (!states.has(pluginName)) {
            return;
        }
        const plugin = _class_private_field_get(this, _hot).getPlugin(pluginName);
        if (plugin?.enabled) {
            callback(plugin, states.get(pluginName), pluginName);
        }
    });
}
