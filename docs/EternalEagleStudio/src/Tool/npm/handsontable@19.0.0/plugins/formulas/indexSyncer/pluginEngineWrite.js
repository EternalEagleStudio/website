/**
 * What the plugin writes to one engine right now: how deep the writes nest and which grids the
 * engine's `valuesUpdated` events named meanwhile.
 *
 * HyperFormula emits `valuesUpdated` before the mutating call returns. Inside `batch()` the emit
 * happens after the callback, still before `batch()` returns, so a scope wraps that call.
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
    get deferPaintToPluginEngineWrite () {
        return deferPaintToPluginEngineWrite;
    },
    get holdPluginEngineWritePaints () {
        return holdPluginEngineWritePaints;
    },
    get isPluginEngineProbe () {
        return isPluginEngineProbe;
    },
    get withPluginEngineProbe () {
        return withPluginEngineProbe;
    },
    get withPluginEngineWrite () {
        return withPluginEngineWrite;
    }
});
const writesByEngine = new WeakMap();
const heldPaintsByEngine = new WeakMap();
function withPluginEngineWrite(engine, fn) {
    if (engine === null || engine === undefined) {
        return fn();
    }
    let write = writesByEngine.get(engine);
    if (write === undefined) {
        write = {
            depth: 0,
            grids: new Set(),
            held: false
        };
        writesByEngine.set(engine, write);
    }
    write.depth += 1;
    let result;
    try {
        result = fn();
    } catch (e) {
        endPluginEngineWrite(engine, write);
        throw e;
    }
    const paintErrors = endPluginEngineWrite(engine, write);
    if (paintErrors.length > 0) {
        throw paintErrors[0];
    }
    return result;
}
/**
 * Closes one level of a write. The outermost level paints the grids the write collected.
 *
 * @param {object} engine The engine being written.
 * @param {EngineWrite} write The scope of that engine.
 * @returns {unknown[]} What the paints threw, in order.
 */ function endPluginEngineWrite(engine, write) {
    const paintErrors = [];
    write.depth -= 1;
    if (write.depth > 0) {
        return paintErrors;
    }
    // Gone before the paints run, so an engine write a paint's `afterRender` makes is an external one.
    writesByEngine.delete(engine);
    heldPaintsByEngine.get(engine)?.forEach((paint)=>write.grids.add(paint));
    if (write.held) {
        heldPaintsByEngine.set(engine, write.grids);
        return paintErrors;
    }
    heldPaintsByEngine.delete(engine);
    write.grids.forEach((paint)=>{
        try {
            paint();
        } catch (e) {
            paintErrors.push(e);
        }
    });
    return paintErrors;
}
function deferPaintToPluginEngineWrite(engine, paint) {
    const write = engine === null || engine === undefined ? undefined : writesByEngine.get(engine);
    if (write === undefined) {
        return false;
    }
    write.grids.add(paint);
    return true;
}
function holdPluginEngineWritePaints(engine) {
    const write = writesByEngine.get(engine);
    if (write !== undefined && write.depth === 1) {
        write.held = true;
    }
}
const probesByEngine = new WeakMap();
function withPluginEngineProbe(engine, fn) {
    probesByEngine.set(engine, (probesByEngine.get(engine) ?? 0) + 1);
    try {
        return fn();
    } finally{
        const depth = (probesByEngine.get(engine) ?? 1) - 1;
        if (depth > 0) {
            probesByEngine.set(engine, depth);
        } else {
            probesByEngine.delete(engine);
        }
    }
}
function isPluginEngineProbe(engine) {
    return engine !== null && engine !== undefined && probesByEngine.has(engine);
}
