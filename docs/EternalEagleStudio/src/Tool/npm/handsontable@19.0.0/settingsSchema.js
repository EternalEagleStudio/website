/**
 * The JSON Schema of the Handsontable settings, and a validator that checks a settings object
 * against it and against what is registered on the page.
 *
 * ```js
 * import { settingsSchema, validateSettings } from 'handsontable/settingsSchema';
 * ```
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
    get settingsSchema () {
        return _schema.settingsSchema;
    },
    get validateSettings () {
        return _validateSettings.validateSettings;
    }
});
const _schema = require("./settingsSchema/schema");
const _validateSettings = require("./settingsSchema/validateSettings");
