import { error } from '../../../helpers/console.mjs';
import { CONTEXTMENU_ITEMS_EXPORT, CONTEXTMENU_ITEMS_EXPORT_FILE_CSV, CONTEXTMENU_ITEMS_EXPORT_FILE_XLSX } from '../../../i18n/constants.mjs';
import { PLUGIN_KEY } from '../exportFile.mjs';
import { getExportOptions } from './utils.mjs';
import { LICENSE } from '../feature.generated.mjs';
import { hasLicenseCapability } from '../../../utils/licenseCapabilities/index.mjs';
/**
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
 */ export default function exportItem(exportFilePlugin) {
    return {
        key: 'export_file',
        name () {
            return this.getTranslatedPhrase(CONTEXTMENU_ITEMS_EXPORT);
        },
        hidden () {
            return this.getSettings()[PLUGIN_KEY] === undefined || !hasLicenseCapability(this, LICENSE.capability);
        },
        submenu: {
            items: [
                {
                    key: 'export_file:csv',
                    name () {
                        return this.getTranslatedPhrase(CONTEXTMENU_ITEMS_EXPORT_FILE_CSV);
                    },
                    callback () {
                        exportFilePlugin.downloadFile('csv', getExportOptions(this));
                    },
                    disabled: false
                },
                {
                    key: 'export_file:xlsx',
                    name () {
                        return this.getTranslatedPhrase(CONTEXTMENU_ITEMS_EXPORT_FILE_XLSX);
                    },
                    hidden () {
                        return !exportFilePlugin.supportsExportFormat('xlsx');
                    },
                    callback () {
                        exportFilePlugin.downloadFileAsync('xlsx', getExportOptions(this)).catch((err)=>{
                            error('ExportFile: XLSX export failed.', err);
                        });
                    }
                }
            ]
        }
    };
}
