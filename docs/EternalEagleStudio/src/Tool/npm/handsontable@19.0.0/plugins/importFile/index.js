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
    get ImportFile () {
        return _importFile.ImportFile;
    },
    get PLUGIN_KEY () {
        return _importFile.PLUGIN_KEY;
    },
    get PLUGIN_PRIORITY () {
        return _importFile.PLUGIN_PRIORITY;
    },
    get convertToInferredTypes () {
        return _columnTypeInference.convertToInferredTypes;
    },
    get inferColumnTypes () {
        return _columnTypeInference.inferColumnTypes;
    }
});
const _importFile = require("./importFile");
const _columnTypeInference = require("../../utils/columnTypeInference");
