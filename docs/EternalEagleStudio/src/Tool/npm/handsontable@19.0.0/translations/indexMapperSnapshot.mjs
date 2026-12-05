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
import { deepClone } from '../helpers/object.mjs';
import { isFunction } from '../helpers/function.mjs';
import { IndexesSequence } from './maps/indexesSequence.mjs';
import { BooleanMap } from './maps/booleanMap.mjs';
import { LinkedPhysicalIndexToValueMap } from './maps/linkedPhysicalIndexToValueMap.mjs';
/**
 * The maps that hold measurements rather than state: their plugin derives the values from the
 * rendered grid (or, for a sorting plugin's `<key>.columnMeta`, from the column settings). Restoring
 * one would put back a measurement of a layout that no longer exists, so they are never captured, and
 * a change to one never makes the tracker dirty – the size plugins write on the render path.
 * Pagination's map is derived too: the plugin rebuilds it from the page it restores and from the
 * other maps, and with `pageSize: 'auto'` it rebuilds it on every render. It is registered under the
 * plugin's registry name, which is capitalized (`'Pagination'`), not under its settings key.
 * AsyncValues' map (`'AsyncValues'`, the registry name too) holds in-flight requests and their errors,
 * which never come back on an undo: a restored row would bring back a request nothing settles.
 */ const DERIVED_INDEX_MAP_NAMES = new Set([
    'autoRowSize',
    'autoColumnSize',
    'stretchColumns',
    'nestedHeaders.widthsMap',
    'Pagination',
    'AsyncValues'
]);
/**
 * Above this share of non-default entries a map is stored whole: the pairs would take more memory
 * than the plain array.
 */ const SPARSE_DENSITY_LIMIT = 0.25;
/**
 * Tells whether a map holds derived measurements rather than state (see `DERIVED_INDEX_MAP_NAMES`).
 * Two name patterns are derived as well: a sorting plugin's `<key>.columnMeta`, and the Filters menu
 * components' `Filters.component.<id>` maps. Those hold the menu's UI state per column (the value
 * list included, rewritten on every edit in a column filtered by value), and the Filters plugin
 * rebuilds them from the conditions its `restoreState()` imports.
 *
 * @param {string} name The map name.
 * @returns {boolean}
 */ export function isDerivedIndexMap(name) {
    return DERIVED_INDEX_MAP_NAMES.has(name) || name.endsWith('.columnMeta') || name.startsWith('Filters.component.');
}
/**
 * Tells whether two entry lists hold the same indexes and values. Values are compared by identity
 * first and then structurally, since a linked map stores objects (filter conditions) that are
 * rebuilt on every write.
 *
 * @param {Array} left One list.
 * @param {Array} right The other list.
 * @returns {boolean}
 */ function areEntriesEqual(left, right) {
    return left.length === right.length && left.every(([index, value], position)=>{
        const [otherIndex, otherValue] = right[position];
        return index === otherIndex && (value === otherValue || JSON.stringify(value) === JSON.stringify(otherValue));
    });
}
/**
 * Tells whether two array-likes hold the same values, compared by identity.
 *
 * @param {ArrayLike} left One array.
 * @param {ArrayLike} right The other array.
 * @returns {boolean}
 */ function areValuesEqual(left, right) {
    if (left.length !== right.length) {
        return false;
    }
    for(let index = 0; index < left.length; index += 1){
        if (left[index] !== right[index]) {
            return false;
        }
    }
    return true;
}
/**
 * Tells whether two snapshots describe the same map state. A map fires `change` for a write that
 * leaves it as it was (a sequence set to itself, a flag re-written), and such a write must not look
 * like a change – UndoRedo records a step only when the state differs.
 *
 * @param {IndexMapSnapshot} left One snapshot.
 * @param {IndexMapSnapshot} right The other snapshot.
 * @returns {boolean}
 */ export function areIndexMapSnapshotsEqual(left, right) {
    if (left === right) {
        return true;
    }
    switch(left.kind){
        case 'default':
            return right.kind === 'default' && left.length === right.length;
        case 'sequence':
            return right.kind === 'sequence' && areValuesEqual(left.values, right.values);
        case 'bitset':
            return right.kind === 'bitset' && left.length === right.length && areValuesEqual(left.bits, right.bits);
        case 'linked':
            return right.kind === 'linked' && left.length === right.length && areEntriesEqual(left.entries, right.entries);
        case 'sparse':
            return right.kind === 'sparse' && left.length === right.length && areEntriesEqual(left.entries, right.entries);
        default:
            return right.kind === 'dense' && areValuesEqual(left.values, right.values);
    }
}
/**
 * Captures a boolean map as a bitset.
 *
 * @param {BooleanMap} map The map.
 * @returns {IndexMapSnapshot}
 */ function captureBooleanMap(map) {
    const length = map.getLength();
    if (map.isAllDefault()) {
        return {
            kind: 'default',
            length
        };
    }
    const values = map.getValues();
    const bits = new Uint8Array(Math.ceil(length / 8));
    for(let index = 0; index < length; index += 1){
        if (values[index] === true) {
            bits[index >> 3] |= 1 << (index & 7); // eslint-disable-line no-bitwise
        }
    }
    return {
        kind: 'bitset',
        length,
        bits
    };
}
/**
 * Captures a map whose default is a constant as its non-default entries, or whole when most entries
 * are set.
 *
 * @param {IndexMap} map The map.
 * @returns {IndexMapSnapshot}
 */ function captureValueMap(map) {
    const values = map.getValues();
    if (isFunction(map.initValueOrFn)) {
        return {
            kind: 'dense',
            values: values.map((value)=>deepClone(value))
        };
    }
    const defaultValue = map.initValueOrFn;
    const entries = [];
    const denseLimit = values.length * SPARSE_DENSITY_LIMIT;
    for(let index = 0; index < values.length; index += 1){
        if (values[index] !== defaultValue) {
            if (entries.length >= denseLimit) {
                return {
                    kind: 'dense',
                    values: values.map((value)=>deepClone(value))
                };
            }
            entries.push([
                index,
                deepClone(values[index])
            ]);
        }
    }
    return {
        kind: 'sparse',
        length: values.length,
        entries
    };
}
/**
 * Captures the state of one index map.
 *
 * @param {IndexMap} map The map.
 * @returns {IndexMapSnapshot}
 */ export function captureIndexMap(map) {
    if (map instanceof IndexesSequence) {
        return map.isIdentity() ? {
            kind: 'default',
            length: map.getLength()
        } : {
            kind: 'sequence',
            values: Int32Array.from(map.getValues())
        };
    }
    if (map instanceof BooleanMap) {
        return captureBooleanMap(map);
    }
    if (map instanceof LinkedPhysicalIndexToValueMap) {
        return {
            kind: 'linked',
            length: map.indexedValues.length,
            entries: map.orderOfIndexes.map((physicalIndex)=>[
                    physicalIndex,
                    deepClone(map.indexedValues[physicalIndex])
                ])
        };
    }
    return captureValueMap(map);
}
/**
 * Builds the array a `sparse` snapshot describes.
 *
 * @param {IndexMap} map The map the array is for (its default value fills the gaps).
 * @param {number} length The array length.
 * @param {Array} entries The `[index, value]` pairs.
 * @returns {Array}
 */ function expandSparse(map, length, entries) {
    const values = new Array(length).fill(map.initValueOrFn);
    entries.forEach(([index, value])=>{
        values[index] = deepClone(value);
    });
    return values;
}
/**
 * Builds the flags a `bitset` snapshot describes.
 *
 * @param {number} length The number of flags.
 * @param {Uint8Array} bits The bitset.
 * @returns {boolean[]}
 */ function expandBitset(length, bits) {
    const values = new Array(length);
    for(let index = 0; index < length; index += 1){
        values[index] = (bits[index >> 3] & 1 << (index & 7)) !== 0; // eslint-disable-line no-bitwise
    }
    return values;
}
/**
 * Returns the indexes `0` to `length - 1`.
 *
 * @param {number} length The number of indexes.
 * @returns {number[]}
 */ function identitySequence(length) {
    const indexes = new Array(length);
    for(let index = 0; index < length; index += 1){
        indexes[index] = index;
    }
    return indexes;
}
/**
 * Fits a captured indexes sequence to an axis whose length changed outside the journal. Rows and
 * columns change that way only at the end of the axis (the grid's own `auto` rows, a settings update),
 * so the captured order is kept for the indexes the snapshot knows, an index past its end keeps the
 * place it holds now, and an index the axis no longer has is dropped.
 *
 * @param {IndexMapSnapshot} snapshot A `default` or `sequence` snapshot.
 * @param {number} snapshotLength The axis length the snapshot was taken at.
 * @param {number[]} currentOrder The sequence the axis holds now.
 * @returns {number[]}
 */ function fitSequence(snapshot, snapshotLength, currentOrder) {
    const captured = snapshot.kind === 'sequence' ? Array.from(snapshot.values) : identitySequence(snapshotLength);
    const length = currentOrder.length;
    if (length <= snapshotLength) {
        return captured.filter((index)=>index < length);
    }
    return captured.concat(currentOrder.filter((index)=>index >= snapshotLength));
}
/**
 * Returns the values a snapshot of a value map (not an indexes sequence, not a linked map) describes.
 *
 * @param {IndexMap} map The map (its default value fills the gaps).
 * @param {IndexMapSnapshot} snapshot The snapshot.
 * @param {number} length The axis length the snapshot was taken at.
 * @returns {Array}
 */ function snapshotValues(map, snapshot, length) {
    switch(snapshot.kind){
        case 'bitset':
            return expandBitset(snapshot.length, snapshot.bits);
        case 'sparse':
            return expandSparse(map, snapshot.length, snapshot.entries);
        case 'dense':
            return snapshot.values.map((value)=>deepClone(value));
        default:
            // A `default` snapshot of a boolean map: every flag holds the default.
            return new Array(length).fill(map.initValueOrFn);
    }
}
/**
 * Puts a captured state back into a map of an axis whose length changed outside the journal (see
 * `fitSequence()`). The captured state covers the indexes the snapshot knows; an index past its end
 * keeps its current value.
 *
 * @param {IndexMap} map The map.
 * @param {IndexMapSnapshot} snapshot The state to restore.
 * @param {number} snapshotLength The axis length the snapshot was taken at.
 * @param {number} length The axis length now.
 */ function restoreFittedIndexMap(map, snapshot, snapshotLength, length) {
    if (map instanceof IndexesSequence) {
        map.setValues(fitSequence(snapshot, snapshotLength, map.getValues()));
        return;
    }
    if (map instanceof LinkedPhysicalIndexToValueMap) {
        const kept = [];
        map.orderOfIndexes.forEach((physicalIndex)=>{
            if (physicalIndex >= snapshotLength) {
                kept.push([
                    physicalIndex,
                    map.getValueAtIndex(physicalIndex)
                ]);
            }
        });
        // A reset clears the link order, and each write links its index again – in the captured order.
        map.setDefaultValues(length);
        if (snapshot.kind === 'linked') {
            snapshot.entries.forEach(([physicalIndex, value])=>{
                if (physicalIndex < length) {
                    map.setValueAtIndex(physicalIndex, deepClone(value));
                }
            });
        }
        kept.forEach(([physicalIndex, value])=>map.setValueAtIndex(physicalIndex, value));
        return;
    }
    const current = map.getValues();
    const captured = snapshotValues(map, snapshot, snapshotLength);
    const values = new Array(length);
    for(let index = 0; index < length; index += 1){
        values[index] = index < snapshotLength ? captured[index] : current[index];
    }
    map.setValues(values);
}
/**
 * Puts a captured state back into a map (other than the indexes sequence).
 *
 * @param {IndexMap} map The map.
 * @param {IndexMapSnapshot} snapshot The state to restore.
 */ function restoreIndexMap(map, snapshot) {
    switch(snapshot.kind){
        case 'default':
            map.setDefaultValues(snapshot.length);
            break;
        case 'bitset':
            map.setValues(expandBitset(snapshot.length, snapshot.bits));
            break;
        case 'linked':
            // A reset clears the link order, and each write links its index again – in the captured order.
            map.setDefaultValues(snapshot.length);
            snapshot.entries.forEach(([physicalIndex, value])=>{
                map.setValueAtIndex(physicalIndex, deepClone(value));
            });
            break;
        case 'sparse':
            map.setValues(expandSparse(map, snapshot.length, snapshot.entries));
            break;
        case 'dense':
            map.setValues(snapshot.values.map((value)=>deepClone(value)));
            break;
        default:
            // An indexes sequence registered as a map (the unsorted order the sorting plugins keep). The axis's
            // own sequence does not come here: it is restored through the mapper.
            map.setValues(Array.from(snapshot.values));
            break;
    }
}
/**
 * The three map collections an `IndexMapper` holds, by snapshot key.
 */ const COLLECTION_KEYS = [
    'trimming',
    'hiding',
    'various'
];
/**
 * Returns one of the mapper's map collections by snapshot key.
 *
 * @param {IndexMapper} mapper The index mapper.
 * @param {string} key The snapshot key.
 * @returns {MapCollection}
 */ function getCollection(mapper, key) {
    if (key === 'trimming') {
        return mapper.trimmingMapsCollection;
    }
    return key === 'hiding' ? mapper.hidingMapsCollection : mapper.variousMapsCollection;
}
/**
 * Tells whether two maps hold the same keys.
 *
 * @param {Map} first The first map.
 * @param {Map} second The second map.
 * @returns {boolean}
 */ function haveSameKeys(first, second) {
    return first === second || first.size === second.size && Array.from(first.keys()).every((key)=>second.has(key));
}
/**
 * Tells whether two snapshots of an axis name the same index maps. The names change when a plugin
 * that owns a map is turned on or off; a plugin that re-registers its map under the same name (a
 * settings update that disables and enables it again) does not change them.
 *
 * @param {IndexMapperSnapshot} first The first snapshot.
 * @param {IndexMapperSnapshot} second The second snapshot.
 * @returns {boolean}
 */ export function haveSameIndexMaps(first, second) {
    return first === second || COLLECTION_KEYS.every((key)=>haveSameKeys(first[key], second[key]));
}
var /**
   * The tracked mapper.
   */ _mapper = /*#__PURE__*/ new WeakMap(), /**
   * The maps that changed since the previous capture.
   */ _dirty = /*#__PURE__*/ new WeakMap(), /**
   * The snapshot the previous capture took of each map.
   */ _lastMapSnapshots = /*#__PURE__*/ new WeakMap(), /**
   * The previous capture.
   */ _lastSnapshot = /*#__PURE__*/ new WeakMap(), /**
   * Writes the indexes sequence back through the mapper, so its listeners (the Formulas plugin's
   * axis syncer) receive a regular sequence update.
   *
   * @param {IndexMapSnapshot} snapshot The sequence state.
   * @param {number} length The axis length.
   */ _restoreSequence = /*#__PURE__*/ new WeakSet(), /**
   * Captures every state map of a collection, reusing the previous snapshot of each map that did not
   * change.
   *
   * @param {MapCollection} collection The map collection.
   * @returns {Map<string, IndexMapSnapshot>}
   */ _captureCollection = /*#__PURE__*/ new WeakSet(), /**
   * Captures one map, reusing its previous snapshot when it did not change.
   *
   * @param {IndexMap} map The map.
   * @returns {IndexMapSnapshot}
   */ _captureMap = /*#__PURE__*/ new WeakSet(), /**
   * Marks a map as changed. A derived map is ignored. An unregistered map is still marked: the set of
   * maps changed, so the next capture must rebuild the collection.
   *
   * @param {IndexMap} changedMap The map that changed.
   * @param {MapCollection|null} collection The collection that holds it (`null` for the sequence).
   */ _onMapChange = /*#__PURE__*/ new WeakMap(), /**
   * Tells whether a map that fired a change is one of the derived maps of its collection.
   *
   * @param {IndexMap} map The map.
   * @param {MapCollection} collection The collection that holds it.
   * @returns {boolean}
   */ _isDerived = /*#__PURE__*/ new WeakSet();
/**
 * Captures and restores the state of one `IndexMapper` – its indexes sequence and every map it
 * holds – copy-on-change: it listens to the mapper and copies a map only when the map changed since
 * the previous capture. A capture of an axis nothing changed on returns the previous snapshot
 * itself, and within a snapshot every map that did not change is the previous snapshot's object,
 * so a chain of snapshots costs memory only for what actually changed.
 *
 * The maps are recorded by name, not by reference: disabling a plugin destroys its maps, and
 * enabling it again registers new ones under the same names. A restore skips a name the mapper no
 * longer holds, and leaves alone a map the snapshot does not name.
 */ export class IndexMapperStateTracker {
    /**
   * Tells whether any state map changed since the previous capture.
   *
   * @returns {boolean}
   */ isDirty() {
        return _class_private_field_get(this, _lastSnapshot) === null || _class_private_field_get(this, _dirty).size > 0;
    }
    /**
   * Captures the mapper's state, copying only the maps that changed since the previous capture.
   *
   * @returns {IndexMapperSnapshot}
   */ capture() {
        const previous = _class_private_field_get(this, _lastSnapshot);
        if (previous !== null && _class_private_field_get(this, _dirty).size === 0) {
            return previous;
        }
        const mapper = _class_private_field_get(this, _mapper);
        const snapshot = {
            // Not `getNumberOfIndexes()`: it reads the length off `getValues()`, which materializes an
            // identity sequence.
            length: mapper.indexesSequence.getLength(),
            sequence: _class_private_method_get(this, _captureMap, captureMap).call(this, mapper.indexesSequence),
            trimming: _class_private_method_get(this, _captureCollection, captureCollection).call(this, mapper.trimmingMapsCollection, previous?.trimming),
            hiding: _class_private_method_get(this, _captureCollection, captureCollection).call(this, mapper.hidingMapsCollection, previous?.hiding),
            various: _class_private_method_get(this, _captureCollection, captureCollection).call(this, mapper.variousMapsCollection, previous?.various)
        };
        _class_private_field_get(this, _dirty).clear();
        // Every part unchanged (the maps only fired `change` for writes that left them as they were):
        // the previous snapshot still describes the axis.
        if (previous !== null && previous.length === snapshot.length && previous.sequence === snapshot.sequence && previous.trimming === snapshot.trimming && previous.hiding === snapshot.hiding && previous.various === snapshot.various) {
            return previous;
        }
        _class_private_field_set(this, _lastSnapshot, snapshot);
        return snapshot;
    }
    /**
   * Puts the mapper into a captured state. The maps are written back inside one suspended batch, so the
   * index caches are rebuilt once.
   *
   * The axis takes the length the data implies (`length`), never the snapshot's: a snapshot of another
   * length was taken before rows or columns the journal does not describe were added or removed at the
   * end of the axis (the grid's own `auto` rows, a settings update inside the step), and resizing the
   * axis to it would leave the index mapper out of step with the data. Such a snapshot is fitted to the
   * axis instead (`fitSequence()`). When the axis itself is at another length – removing the last column
   * empties the row axis while the rows stay in the data – it is resized first, and every map is then
   * written back.
   *
   * Which maps are written depends on `changedFrom`. Given the snapshot from the other side of an undo
   * step, only the maps the step changed are written (the two snapshots hold different objects for
   * them) – a map the step left alone keeps its current state, including a change made to it outside
   * any step since. Without it, every map whose state differs from the current one is written.
   *
   * @param {IndexMapperSnapshot} snapshot The state to restore.
   * @param {object} [options] Restore options.
   * @param {IndexMapperSnapshot} [options.changedFrom] The snapshot from the other side of the step.
   * @param {boolean} [options.forceOrder=false] Write the sequence and the trimming maps back even
   *   when the step did not change them – a replay reset them to the physical order.
   * @param {number} [options.length] The axis length the data implies. Defaults to the current length.
   */ restore(snapshot, { changedFrom, forceOrder = false, length: targetLength } = {}) {
        const mapper = _class_private_field_get(this, _mapper);
        const current = this.capture();
        const reference = changedFrom ?? current;
        const length = targetLength ?? current.length;
        const resized = current.length !== length;
        const fitted = snapshot.length !== length;
        const restored = [];
        if (resized) {
            mapper.fitToLength(length);
        }
        mapper.suspendOperations();
        try {
            if (resized || forceOrder || reference.sequence !== snapshot.sequence) {
                if (fitted) {
                    mapper.setIndexesSequence(fitSequence(snapshot.sequence, snapshot.length, mapper.getIndexesSequence()));
                } else {
                    _class_private_method_get(this, _restoreSequence, restoreSequence).call(this, snapshot.sequence, length);
                    restored.push([
                        mapper.indexesSequence,
                        snapshot.sequence
                    ]);
                }
            }
            COLLECTION_KEYS.forEach((key)=>{
                const collection = getCollection(mapper, key);
                const referenceMaps = reference[key];
                const forced = forceOrder && key === 'trimming';
                snapshot[key].forEach((mapSnapshot, name)=>{
                    const map = collection.get(name);
                    if (map === undefined || !resized && !forced && referenceMaps.get(name) === mapSnapshot) {
                        return;
                    }
                    if (fitted) {
                        restoreFittedIndexMap(map, mapSnapshot, snapshot.length, length);
                    } else {
                        restoreIndexMap(map, mapSnapshot);
                        restored.push([
                            map,
                            mapSnapshot
                        ]);
                    }
                });
            });
        } finally{
            mapper.resumeOperations();
        }
        // The written maps hold exactly their snapshots now, so the next capture reuses them instead of
        // copying the maps back. Every other map keeps its own state and is captured as usual.
        restored.forEach(([map, mapSnapshot])=>{
            _class_private_field_get(this, _lastMapSnapshots).set(map, mapSnapshot);
            _class_private_field_get(this, _dirty).delete(map);
        });
        _class_private_field_set(this, _lastSnapshot, null);
    }
    /**
   * Forgets the previous capture, so the next capture copies every map again.
   */ reset() {
        _class_private_field_get(this, _dirty).clear();
        _class_private_field_set(this, _lastSnapshot, null);
        _class_private_field_set(this, _lastMapSnapshots, new WeakMap());
    }
    /**
   * Stops tracking the mapper.
   */ destroy() {
        _class_private_field_get(this, _mapper).removeLocalHook('change', _class_private_field_get(this, _onMapChange));
        this.reset();
    }
    /**
   * Starts tracking the mapper.
   *
   * @param {IndexMapper} mapper The index mapper.
   */ constructor(mapper){
        _class_private_method_init(this, _restoreSequence);
        _class_private_method_init(this, _captureCollection);
        _class_private_method_init(this, _captureMap);
        _class_private_method_init(this, _isDerived);
        _class_private_field_init(this, _mapper, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _dirty, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _lastMapSnapshots, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _lastSnapshot, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _onMapChange, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _dirty, new Set());
        _class_private_field_set(this, _lastMapSnapshots, new WeakMap());
        _class_private_field_set(this, _lastSnapshot, null);
        _class_private_field_set(this, _onMapChange, (changedMap, collection)=>{
            if (collection !== null && _class_private_method_get(this, _isDerived, isDerived).call(this, changedMap, collection)) {
                return;
            }
            _class_private_field_get(this, _dirty).add(changedMap);
        });
        _class_private_field_set(this, _mapper, mapper);
        _class_private_field_get(this, _mapper).addLocalHook('change', _class_private_field_get(this, _onMapChange));
    }
}
function restoreSequence(snapshot, length) {
    if (snapshot.kind === 'sequence') {
        _class_private_field_get(this, _mapper).setIndexesSequence(Array.from(snapshot.values));
        return;
    }
    _class_private_field_get(this, _mapper).setIndexesSequence(identitySequence(length));
}
function captureCollection(collection, previous) {
    const snapshots = new Map();
    collection.collection.forEach((map, name)=>{
        if (!isDerivedIndexMap(name)) {
            snapshots.set(name, _class_private_method_get(this, _captureMap, captureMap).call(this, map));
        }
    });
    if (previous !== undefined && previous.size === snapshots.size && Array.from(snapshots).every(([name, snapshot])=>previous.get(name) === snapshot)) {
        return previous;
    }
    return snapshots;
}
function captureMap(map) {
    const previous = _class_private_field_get(this, _lastMapSnapshots).get(map);
    if (previous !== undefined && !_class_private_field_get(this, _dirty).has(map)) {
        return previous;
    }
    const snapshot = captureIndexMap(map);
    if (previous !== undefined && areIndexMapSnapshotsEqual(previous, snapshot)) {
        return previous;
    }
    _class_private_field_get(this, _lastMapSnapshots).set(map, snapshot);
    return snapshot;
}
function isDerived(map, collection) {
    for (const [name, registeredMap] of collection.collection){
        if (registeredMap === map) {
            return isDerivedIndexMap(name);
        }
    }
    return false;
}
