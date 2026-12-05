"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "settingsSchema", {
    enumerable: true,
    get: function() {
        return settingsSchema;
    }
});
const _schemagenerated = /*#__PURE__*/ _interop_require_default(require("./schema.generated"));
const _constants = require("../core/hooks/constants");
const _registries = require("./registries");
function _interop_require_default(obj) {
    return obj && obj.__esModule ? obj : {
        default: obj
    };
}
/**
 * Freezes an object and everything it holds.
 *
 * @param {object} value The object to freeze.
 * @returns {object} The same object.
 */ function deepFreeze(value) {
    if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
        Object.values(value).forEach(deepFreeze);
        Object.freeze(value);
    }
    return value;
}
/**
 * Builds the schema node of a hook callback.
 *
 * @param {string} hookName The hook name.
 * @returns {JsonSchemaObject}
 */ function createHookNode(hookName) {
    return {
        description: `The \`${hookName}\` hook callback.`,
        ..._constants.DEPRECATED_HOOKS.has(hookName) ? {
            deprecated: true
        } : {},
        // JSON can hold only the values Handsontable skips for a hook: `null` and `false`.
        enum: [
            null,
            false
        ],
        'x-handsontable': {
            levels: [
                'grid'
            ],
            hook: true,
            runtimeTypes: [
                'function'
            ]
        }
    };
}
/**
 * Builds the published schema: the generated options plus one property per hook registered
 * when the module loads. The hooks come from the hook registry, not from the generator, so the
 * list cannot drift from what `addHook()` accepts.
 *
 * @returns {JsonSchemaObject}
 */ function buildSchema() {
    const properties = {
        ..._schemagenerated.default.properties
    };
    (0, _registries.getHooks)().getRegistered().forEach((hookName)=>{
        properties[hookName] ??= createHookNode(hookName);
    });
    return deepFreeze({
        ..._schemagenerated.default,
        properties
    });
}
const settingsSchema = buildSchema();
