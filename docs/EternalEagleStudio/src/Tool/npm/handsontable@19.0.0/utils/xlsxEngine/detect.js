"use strict";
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
    get detectXlsxEngine () {
        return detectXlsxEngine;
    },
    get resolveEngineOverride () {
        return resolveEngineOverride;
    },
    get tryDetectXlsxEngine () {
        return tryDetectXlsxEngine;
    }
});
const _errors = require("../../helpers/errors");
const _capabilities = require("./capabilities");
const _exceljs = require("./adapters/exceljs");
const _native = require("./adapters/native");
/**
 * Builds the invalid-engine message for the plugin that asked for detection. Only the option name
 * varies; the leading sentence is part of the plugin's public error contract.
 */ function engineErrorMessage(optionName) {
    return 'Invalid xlsx engine module. Pass a supported engine module via the `engines` option ' + `in the ${optionName} plugin settings (\`${optionName}: { engines: { xlsx: ExcelJS } }\`), ` + 'or omit `engines` to use the built-in engine.';
}
/**
 * The built-in engine, selected when nothing was injected.
 */ function nativeDetected() {
    return {
        kind: 'native',
        version: null,
        module: null,
        adapter: _native.nativeAdapter,
        capabilities: _capabilities.CAPABILITIES.native
    };
}
/**
 * Matches an injected module against the known engine shapes. Returns `null` for no match.
 * The ExcelJS check runs first so a module exposing both shapes keeps today's path.
 */ function toDetected(injected) {
    if ((0, _exceljs.isExcelJsModule)(injected)) {
        return {
            kind: 'exceljs',
            version: null,
            module: injected,
            adapter: _exceljs.excelJsAdapter,
            capabilities: _capabilities.CAPABILITIES.exceljs
        };
    }
    return null;
}
function resolveEngineOverride(override, configured) {
    return override ?? configured;
}
function detectXlsxEngine(injected, optionName) {
    if (injected === undefined || injected === null) {
        return nativeDetected();
    }
    const direct = toDetected(injected);
    if (direct) {
        return direct;
    }
    const nested = typeof injected === 'object' && injected !== null ? injected.default : undefined;
    const viaDefault = nested === undefined ? null : toDetected(nested);
    if (viaDefault) {
        return viaDefault;
    }
    (0, _errors.throwWithCause)(engineErrorMessage(optionName));
}
function tryDetectXlsxEngine(injected, optionName) {
    try {
        return detectXlsxEngine(injected, optionName);
    } catch  {
        // The only thing `detectXlsxEngine` throws is the invalid-engine error, and this helper's
        // contract is to answer "unsupported" for exactly that case. The predicates that call it
        // must not throw, so the error is dropped here; the matching export or import call still
        // raises it with the full message when the user actually runs it.
        return null;
    }
}
