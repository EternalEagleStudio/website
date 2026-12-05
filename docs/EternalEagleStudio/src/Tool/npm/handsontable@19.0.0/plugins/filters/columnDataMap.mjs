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
/**
 * Writes the coordinate stamps a filter condition and a `valueGetter` read off cell meta.
 *
 * Both pairs get the PHYSICAL indexes. That is a historical quirk of the filter's column read, kept
 * on purpose: consumers correlate rows through the entry's own `row`, never through these stamps.
 *
 * @param {object} cellMeta The cell meta to stamp.
 * @param {number} physicalRow The physical row index.
 * @param {number} physicalColumn The physical column index.
 */ export function stampPhysicalCoordinates(cellMeta, physicalRow, physicalColumn) {
    cellMeta.visualRow = physicalRow;
    cellMeta.visualCol = physicalColumn;
    cellMeta.row = physicalRow;
    cellMeta.col = physicalColumn;
}
var /**
   * Resolves an entry's cell meta on demand.
   *
   * @type {Function}
   */ _resolveMeta = /*#__PURE__*/ new WeakMap();
/**
 * A columnar read of one column: the physical row indexes and the cell values in two parallel
 * arrays, plus an accessor that resolves each entry's cell meta on demand.
 *
 * The filter scan builds each row's `{ row, meta, value }` object inside its own loop and drops it
 * once the row's condition call returns, so the scan never holds a whole column of those objects
 * alive at once – an array of them keeps every one past the young-generation collections for the
 * length of the scan. A row that stores no meta of its own gets a fresh one there too, unless the
 * read already resolved it for a `valueGetter`. It is internal: `Filters#getDataMapAtColumn()`
 * materializes it back into that array.
 *
 * @private
 * @class ColumnDataMap
 */ export class ColumnDataMap {
    /**
   * Builds a read with no entries, for the callers that have no column to read.
   *
   * @returns {ColumnDataMap}
   */ static empty() {
        // An empty read resolves to `undefined`, which is what `entries[0]?.meta` yielded when this
        // read was an array. Throwing here would turn a harmless guard-less probe into an error.
        return new ColumnDataMap([], [], -1, ()=>undefined);
    }
    /**
   * The number of entries the read produced.
   *
   * @returns {number}
   */ get length() {
        return this.rows.length;
    }
    /**
   * Gets the physical row index of the entry at the given position.
   *
   * @param {number} index The entry position.
   * @returns {number}
   */ getRow(index) {
        return this.rows[index];
    }
    /**
   * Gets the value of the entry at the given position.
   *
   * @param {number} index The entry position.
   * @returns {*}
   */ getValue(index) {
        return this.values[index];
    }
    /**
   * Gets the cell meta of the entry at the given position, stamped with the entry's coordinates on
   * every call. The object belongs to that entry alone, so it is safe to keep.
   *
   * @param {number} index The entry position.
   * @returns {object}
   */ getMeta(index) {
        const cellMeta = _class_private_field_get(this, _resolveMeta).call(this, index);
        if (cellMeta !== undefined) {
            stampPhysicalCoordinates(cellMeta, this.rows[index], this.column);
        }
        return cellMeta;
    }
    /**
   * Returns a read over the same entries whose cell meta is resolved at most once per entry.
   *
   * Only for a read that is itself memoized, which owes its several passes the same meta object
   * per row. The cache holds one object per entry for as long as the returned instance lives. The
   * coordinate stamps are still rewritten on every {@link ColumnDataMap#getMeta} call.
   *
   * @returns {ColumnDataMap}
   */ withMemoizedMeta() {
        const resolveMeta = _class_private_field_get(this, _resolveMeta);
        const cache = new Array(this.rows.length);
        return new ColumnDataMap(this.rows, this.values, this.column, (index)=>{
            let cellMeta = cache[index];
            if (cellMeta === undefined) {
                cellMeta = resolveMeta(index);
                cache[index] = cellMeta;
            }
            return cellMeta;
        });
    }
    /**
   * Materializes the read as the array of `{ row, meta, value }` objects the column read produced
   * before it went columnar. One cell meta per entry, so the result is safe to keep – and every
   * entry stays alive for as long as the array does, which is why the filter scan never calls it.
   *
   * @returns {Array<{row: number, meta: object, value: *}>}
   */ toArray() {
        const entries = [];
        for(let index = 0; index < this.rows.length; index++){
            entries.push({
                row: this.rows[index],
                meta: this.getMeta(index),
                value: this.values[index]
            });
        }
        return entries;
    }
    /**
   * Builds a column data map over two parallel arrays and a meta resolver.
   */ constructor(rows, values, column, resolveMeta){
        _class_private_field_init(this, _resolveMeta, {
            writable: true,
            value: void 0
        });
        this.rows = rows;
        this.values = values;
        this.column = column;
        _class_private_field_set(this, _resolveMeta, resolveMeta);
    }
}
