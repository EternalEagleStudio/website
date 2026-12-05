/**
 * One call of a source (a single cell or a batch) waiting for, or holding, a concurrency slot.
 */ "use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
function _export(target, all) {
    for(var name in all)Object.defineProperty(target, name, {
        enumerable: true,
        get: Object.getOwnPropertyDescriptor(all, name).get
    });
}
_export(exports, {
    get Launch () {
        return Launch;
    },
    get LaunchQueue () {
        return LaunchQueue;
    }
});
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
var _run = /*#__PURE__*/ new WeakMap(), _isLive = /*#__PURE__*/ new WeakMap(), /**
   * Frees the slot the launch holds.
   */ _onRelease = /*#__PURE__*/ new WeakMap(), /**
   * Whether the source was called.
   */ _started = /*#__PURE__*/ new WeakMap(), /**
   * Whether the slot was freed (or the launch never took one).
   */ _released = /*#__PURE__*/ new WeakMap();
class Launch {
    /**
   * Tells whether the launch still has a cell to compute.
   *
   * @returns {boolean}
   */ isLive() {
        return !_class_private_field_get(this, _released) && _class_private_field_get(this, _isLive).call(this);
    }
    /**
   * Whether the source was called.
   *
   * @returns {boolean}
   */ isStarted() {
        return _class_private_field_get(this, _started);
    }
    /**
   * Calls the source, holding a slot until `release()`.
   *
   * @param {Function} onRelease Frees the slot.
   */ start(onRelease) {
        _class_private_field_set(this, _started, true);
        _class_private_field_set(this, _onRelease, onRelease);
        _class_private_field_get(this, _run).call(this, this.release);
    }
    /**
   * Creates a launch.
   *
   * @param {Function} run Calls the source, with a function to call once it settled.
   * @param {Function} isLive Tells whether the launch still has a cell to compute.
   */ constructor(run, isLive){
        /**
   * Calls the source. It receives `release`, which it calls once the source settled.
   */ _class_private_field_init(this, _run, {
            writable: true,
            value: void 0
        });
        /**
   * Tells whether the launch still has a cell to compute.
   */ _class_private_field_init(this, _isLive, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _onRelease, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _started, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _released, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _onRelease, null);
        _class_private_field_set(this, _started, false);
        _class_private_field_set(this, _released, false);
        /**
   * Frees the slot. Safe to call more than once, and before the source settles: a launch whose cells were
   * all canceled gives its slot back at once, even when its source ignores the abort signal.
   */ this.release = ()=>{
            if (_class_private_field_get(this, _released)) {
                return;
            }
            _class_private_field_set(this, _released, true);
            const onRelease = _class_private_field_get(this, _onRelease);
            _class_private_field_set(this, _onRelease, null);
            onRelease?.();
        };
        _class_private_field_set(this, _run, run);
        _class_private_field_set(this, _isLive, isLive);
    }
}
/**
 * How many started launches the queue keeps at its head before it compacts the array.
 */ const COMPACT_THRESHOLD = 1024;
var /**
   * The launches waiting for a slot, from `#head` on.
   */ _waiting = /*#__PURE__*/ new WeakMap(), /**
   * The index of the first waiting launch. A head index rather than `shift()`, which moves every waiting
   * launch on each start.
   */ _head = /*#__PURE__*/ new WeakMap(), /**
   * The number of slots taken.
   */ _active = /*#__PURE__*/ new WeakMap(), /**
   * Whether `pump()` is running. A source that starts a request runs inside `pump()`, and the outer loop
   * picks the new launch up.
   */ _pumping = /*#__PURE__*/ new WeakMap(), _limit = /*#__PURE__*/ new WeakMap(), _onRelease1 = /*#__PURE__*/ new WeakMap();
class LaunchQueue {
    /**
   * Queues a launch and starts what fits.
   *
   * @param {Launch} launch The launch.
   */ push(launch) {
        _class_private_field_get(this, _waiting).push(launch);
        this.pump();
    }
    /**
   * Starts waiting launches while slots are free. A launch with nothing left to compute is dropped.
   */ pump() {
        if (_class_private_field_get(this, _pumping)) {
            return;
        }
        _class_private_field_set(this, _pumping, true);
        try {
            while(_class_private_field_get(this, _head) < _class_private_field_get(this, _waiting).length && _class_private_field_get(this, _active) < _class_private_field_get(this, _limit).call(this)){
                const launch = _class_private_field_get(this, _waiting)[_class_private_field_get(this, _head)];
                _class_private_field_set(this, _head, _class_private_field_get(this, _head) + 1);
                if (launch.isLive()) {
                    _class_private_field_set(this, _active, _class_private_field_get(this, _active) + 1);
                    launch.start(_class_private_field_get(this, _onRelease1));
                }
            }
        } finally{
            _class_private_field_set(this, _pumping, false);
            if (_class_private_field_get(this, _head) === _class_private_field_get(this, _waiting).length) {
                this.clear();
            } else if (_class_private_field_get(this, _head) > COMPACT_THRESHOLD && _class_private_field_get(this, _head) * 2 > _class_private_field_get(this, _waiting).length) {
                // With a standing backlog the array never empties, so the started launches (and the cells their
                // closures hold) are cut off here.
                _class_private_field_set(this, _waiting, _class_private_field_get(this, _waiting).slice(_class_private_field_get(this, _head)));
                _class_private_field_set(this, _head, 0);
            }
        }
    }
    /**
   * Drops every waiting launch. Running ones keep their slots until they release them.
   */ clear() {
        _class_private_field_set(this, _waiting, []);
        _class_private_field_set(this, _head, 0);
    }
    /**
   * Creates a queue.
   *
   * @param {Function} limit Returns the number of slots.
   */ constructor(limit){
        _class_private_field_init(this, _waiting, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _head, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _active, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _pumping, {
            writable: true,
            value: void 0
        });
        /**
   * Reads the slot limit, so a settings update takes effect on the next pump.
   */ _class_private_field_init(this, _limit, {
            writable: true,
            value: void 0
        });
        /**
   * Frees a slot and starts the next launch.
   */ _class_private_field_init(this, _onRelease1, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _waiting, []);
        _class_private_field_set(this, _head, 0);
        _class_private_field_set(this, _active, 0);
        _class_private_field_set(this, _pumping, false);
        _class_private_field_set(this, _onRelease1, ()=>{
            _class_private_field_set(this, _active, _class_private_field_get(this, _active) - 1);
            this.pump();
        });
        _class_private_field_set(this, _limit, limit);
    }
}
