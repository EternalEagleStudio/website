import type { HotInstance } from '../../../core/types';
import type { ExportFile } from '../exportFile';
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
 */
export default function exportItem(exportFilePlugin: ExportFile): {
    key: string;
    name(this: HotInstance): string;
    hidden(this: HotInstance): boolean;
    submenu: {
        items: ({
            key: string;
            name(this: HotInstance): string;
            callback(this: HotInstance): void;
            disabled: boolean;
            hidden?: undefined;
        } | {
            key: string;
            name(this: HotInstance): string;
            hidden(): boolean;
            callback(this: HotInstance): void;
            disabled?: undefined;
        })[];
    };
};
