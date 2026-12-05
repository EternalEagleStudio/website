"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, /**
 * Returns the ExportFile context menu item descriptor with a submenu
 * containing "To CSV" and "To Excel" sub-items.
 *
 * The parent item is hidden when `exportFile` is not explicitly configured
 * in the Handsontable settings, and when the license key does not include the
 * export (a click would only report it). The "To Excel" sub-item is hidden when
 * {@link ExportFile#supportsExportFormat} answers `false` for `'xlsx'`, which happens when
 * `engines.xlsx` holds a module that is not a recognized engine, or when the license key
 * does not unlock the `xlsx:export` capability. The default setup with a key that unlocks
 * it exports through the built-in engine, so the sub-item shows there.
 *
 * @param {ExportFile} exportFilePlugin The plugin instance.
 * @returns {object}
 */ "default", {
    enumerable: true,
    get: function() {
        return exportItem;
    }
});
const _console = require("../../../helpers/console");
const _constants = require("../../../i18n/constants");
const _exportFile = require("../exportFile");
const _utils = require("./utils");
const _featuregenerated = require("../feature.generated");
const _licenseCapabilities = require("../../../utils/licenseCapabilities");
function exportItem(exportFilePlugin) {
    return {
        key: 'export_file',
        name () {
            return this.getTranslatedPhrase(_constants.CONTEXTMENU_ITEMS_EXPORT);
        },
        hidden () {
            return this.getSettings()[_exportFile.PLUGIN_KEY] === undefined || !(0, _licenseCapabilities.hasLicenseCapability)(this, _featuregenerated.LICENSE.capability);
        },
        submenu: {
            items: [
                {
                    key: 'export_file:csv',
                    name () {
                        return this.getTranslatedPhrase(_constants.CONTEXTMENU_ITEMS_EXPORT_FILE_CSV);
                    },
                    callback () {
                        exportFilePlugin.downloadFile('csv', (0, _utils.getExportOptions)(this));
                    },
                    disabled: false
                },
                {
                    key: 'export_file:xlsx',
                    name () {
                        return this.getTranslatedPhrase(_constants.CONTEXTMENU_ITEMS_EXPORT_FILE_XLSX);
                    },
                    hidden () {
                        return !exportFilePlugin.supportsExportFormat('xlsx');
                    },
                    callback () {
                        exportFilePlugin.downloadFileAsync('xlsx', (0, _utils.getExportOptions)(this)).catch((err)=>{
                            (0, _console.error)('ExportFile: XLSX export failed.', err);
                        });
                    }
                }
            ]
        }
    };
}
