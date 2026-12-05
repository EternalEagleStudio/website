"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "default", {
    enumerable: true,
    get: function() {
        return _default;
    }
});
const _axisSyncer = /*#__PURE__*/ _interop_require_default(require("./axisSyncer"));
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
function _interop_require_default(obj) {
    return obj && obj.__esModule ? obj : {
        default: obj
    };
}
var _rowIndexSyncer = /*#__PURE__*/ new WeakMap(), _columnIndexSyncer = /*#__PURE__*/ new WeakMap(), _postponeAction = /*#__PURE__*/ new WeakMap(), _ownEngineWrite = /*#__PURE__*/ new WeakMap(), _isOrderSorted = /*#__PURE__*/ new WeakMap(), _onOrderSent = /*#__PURE__*/ new WeakMap(), /**
   * The HF's engine instance which will be synced.
   *
   * @private
   * @type {HyperFormula|null}
   */ _engine = /*#__PURE__*/ new WeakMap(), /**
   * HyperFormula's sheet id.
   *
   * @private
   * @type {number|null}
   */ _sheetId = /*#__PURE__*/ new WeakMap();
/**
 * @private
 * @class IndexSyncer
 * @description
 *
 * Indexes synchronizer responsible for providing logic for syncing actions done on indexes for HOT to actions performed
 * on HF's.
 *
 */ class IndexSyncer {
    /**
   * Gets index synchronizer for a particular axis.
   *
   * @param {'row'|'column'} indexType Type of indexes.
   * @returns {AxisSyncer}
   */ getForAxis(indexType) {
        if (indexType === 'row') {
            return _class_private_field_get(this, _rowIndexSyncer);
        }
        return _class_private_field_get(this, _columnIndexSyncer);
    }
    /**
   * Gets HyperFormula's sheet id.
   *
   * @returns {number|null}
   */ getSheetId() {
        return _class_private_field_get(this, _sheetId);
    }
    /**
   * Gets engine instance that will be used for handled instance of Handsontable.
   *
   * @type {HyperFormula|null}
   */ getEngine() {
        return _class_private_field_get(this, _engine);
    }
    /**
   * Gets method which will postpone execution of some action (needed when synchronization endpoint isn't setup yet).
   *
   * @returns {Function}
   */ getPostponeAction() {
        return _class_private_field_get(this, _postponeAction);
    }
    /**
   * Gets the function that runs a write to the engine as the grid's own: the other grids on the engine
   * paint once when it ends, this one is left to the caller.
   *
   * @returns {Function}
   */ getOwnEngineWrite() {
        return _class_private_field_get(this, _ownEngineWrite);
    }
    /**
   * Tells whether the grid's row order is a sort's (ColumnSorting or MultiColumnSorting), which reaches the
   * engine as one order, never as moves.
   *
   * @returns {boolean}
   */ isOrderSorted() {
        return _class_private_field_get(this, _isOrderSorted).call(this);
    }
    /**
   * Reports that an axis sent one order to the engine (a sort, a cleared sort, `setIndexesSequence()`, an
   * order the move guards or the cost choice sent as one). Such an order keeps each moved formula's relative
   * offsets, so the engine's formula text no longer follows the data.
   */ onOrderSent() {
        _class_private_field_get(this, _onOrderSent).call(this);
    }
    /**
   * Reports that an axis took a sequence no engine call followed (a reset of the grid's order). The engine
   * still holds the order it had, so whoever skips writing the data again has to write it.
   */ onOrderReset() {
        _class_private_field_get(this, _onOrderSent).call(this);
    }
    /**
   * Holds or releases the order changes of both axes (see `AxisSyncer#setOrderHeld()`). The column axis
   * is released even when sending the row order throws: left held, no column order change would reach
   * the engine until the plugin is turned off and on again.
   *
   * @param {boolean} held Whether the order is held.
   * @param {boolean} [syncOnRelease=true] Whether ending the hold sends the grid's current order.
   */ setOrderHeld(held, syncOnRelease = true) {
        try {
            _class_private_field_get(this, _rowIndexSyncer).setOrderHeld(held, syncOnRelease);
        } finally{
            _class_private_field_get(this, _columnIndexSyncer).setOrderHeld(held, syncOnRelease);
        }
    }
    /**
   * Setups a synchronization endpoint.
   *
   * @param {HyperFormula|null} engine The HF's engine instance which will be synced.
   * @param {string|null} sheetId HyperFormula's sheet name.
   * @param {boolean} [syncOrder=true] Whether to send the grid's current order to the engine (see
   * `AxisSyncer#init()`).
   */ setupSyncEndpoint(engine, sheetId, syncOrder = true) {
        _class_private_field_set(this, _engine, engine);
        _class_private_field_set(this, _sheetId, sheetId);
        _class_private_field_get(this, _rowIndexSyncer).init(syncOrder);
        _class_private_field_get(this, _columnIndexSyncer).init(syncOrder);
    }
    /**
   * Initializes the index syncer by creating row and column axis syncers and storing the deferred action callback.
   */ constructor(rowIndexMapper, columnIndexMapper, postponeAction, ownEngineWrite, isOrderSorted = ()=>false, onOrderSent = ()=>{}){
        /**
   * Indexes synchronizer for the axis of the rows.
   *
   * @private
   * @type {AxisSyncer}
   */ _class_private_field_init(this, _rowIndexSyncer, {
            writable: true,
            value: void 0
        });
        /**
   * Indexes synchronizer for the axis of the columns.
   *
   * @private
   * @type {AxisSyncer}
   */ _class_private_field_init(this, _columnIndexSyncer, {
            writable: true,
            value: void 0
        });
        /**
   * Method which will postpone execution of some action (needed when synchronization endpoint isn't setup yet).
   *
   * @private
   * @type {Function}
   */ _class_private_field_init(this, _postponeAction, {
            writable: true,
            value: void 0
        });
        /**
   * Runs a write to the engine as the grid's own (see `#writeOwnSheet()` in `Formulas`).
   *
   * @private
   * @type {Function}
   */ _class_private_field_init(this, _ownEngineWrite, {
            writable: true,
            value: void 0
        });
        /**
   * Tells whether the grid's row order is a sort's.
   *
   * @private
   * @type {Function}
   */ _class_private_field_init(this, _isOrderSorted, {
            writable: true,
            value: void 0
        });
        /**
   * Called whenever an axis sends one order (`setRowOrder()`/`setColumnOrder()`) to the engine, and whenever
   * an axis takes an order the engine did not follow (`onOrderReset()`).
   *
   * @private
   * @type {Function}
   */ _class_private_field_init(this, _onOrderSent, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _engine, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _sheetId, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _engine, null);
        _class_private_field_set(this, _sheetId, null);
        _class_private_field_set(this, _rowIndexSyncer, new _axisSyncer.default('row', rowIndexMapper, this));
        _class_private_field_set(this, _columnIndexSyncer, new _axisSyncer.default('column', columnIndexMapper, this));
        _class_private_field_set(this, _postponeAction, postponeAction);
        _class_private_field_set(this, _ownEngineWrite, ownEngineWrite);
        _class_private_field_set(this, _isOrderSorted, isOrderSorted);
        _class_private_field_set(this, _onOrderSent, onOrderSent);
    }
}
const _default = IndexSyncer;
