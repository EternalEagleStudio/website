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
function _class_private_method_get(receiver, privateSet, fn) {
    if (!privateSet.has(receiver)) {
        throw new TypeError("attempted to get private field on non-instance");
    }
    return fn;
}
function _class_private_method_init(obj, privateSet) {
    _check_private_redeclaration(obj, privateSet);
    privateSet.add(obj);
}
import { BasePlugin } from '../base/index.mjs';
import { throwWithCause } from '../../helpers/errors.mjs';
import { isObject } from '../../helpers/object.mjs';
import { LOADING_CLASS_NAME } from '../../helpers/constants.mjs';
import { EXPORT_FILE_DIALOG_TITLE } from '../../i18n/constants.mjs';
import { resolveEngineOverride, tryDetectXlsxEngine } from '../../utils/xlsxEngine/detect.mjs';
import { EXPORT_FILE_CAPABILITY_IDS } from '../../utils/xlsxEngine/licenseCapabilities.mjs';
import { getXlsxEntitlement } from '../../core/license.mjs';
import ExportDataProvider from './dataProvider.mjs';
import typeFactory, { EXPORT_TYPES } from './typeFactory.mjs';
import exportItem from './contextMenuItem/exportItem.mjs';
import { registerMenuEntries } from '../../utils/menu/menuEntries.mjs';
import { buildExportDialogContent } from './utils.mjs';
import { LICENSE } from './feature.generated.mjs';
import { assertLicensedCall } from '../../utils/licenseNotification.mjs';
import { hasLicenseCapability } from '../../utils/licenseCapabilities/index.mjs';
export const PLUGIN_KEY = 'exportFile';
export const PLUGIN_PRIORITY = 240;
/**
 * Local type-guard narrowing `unknown` to `ExportFileSettings`.
 * `isObject` is intentionally non-narrowing in the public API, so we wrap it here.
 *
 * @param {unknown} v The value to check.
 * @returns {boolean}
 */ function isExportFileSettings(v) {
    return isObject(v);
}
/**
 * Type guard returning the user-provided `exportFile` settings when they are an object.
 *
 * @param {unknown} settings Raw value read from `hot.getSettings()[PLUGIN_KEY]`.
 * @returns {ExportFileSettings|undefined}
 */ function getPluginSettings(settings) {
    return isExportFileSettings(settings) ? settings : undefined;
}
/**
 * Whether a value is a thenable, whatever realm or `Promise` implementation built it.
 */ function isThenable(value) {
    return typeof value?.then === 'function';
}
var /**
   * Object URLs of downloads whose revoke timeout has not run yet, revoked by `destroy()`.
   */ _pendingObjectUrls = /*#__PURE__*/ new WeakMap(), /**
   * The number of `loadData()` calls the grid has made, read by `downloadFileAsync()` to notice data
   * that replaced the grid's while it waited for the progress overlay to paint.
   */ _dataLoads = /*#__PURE__*/ new WeakMap(), /**
   * Triggers a browser file download for the given blob.
   *
   * @param {Blob} blob The blob to download.
   * @param {string} name The filename (including extension).
   */ _triggerDownload = /*#__PURE__*/ new WeakSet(), /**
   * Rejects a download whose grid was destroyed while the file was being built. `BasePlugin#destroy`
   * deletes `hot`, so continuing would surface as a raw `TypeError`.
   */ _assertAlive = /*#__PURE__*/ new WeakSet(), /**
   * Rejects a download whose grid loaded other data while the progress overlay was being painted. The
   * export was asked for the data shown when it was called, and with a sheets bar the data loaded since
   * is another sheet's.
   *
   * @param {number} loadsAtStart The number of data loads when the export was called.
   */ _assertDataKept = /*#__PURE__*/ new WeakSet(), /**
   * Counts the grid's data loads, for `#assertDataKept()`.
   */ _onBeforeLoadData = /*#__PURE__*/ new WeakMap();
/**
 * @plugin ExportFile
 * @class ExportFile
 *
 * @description
 * The `ExportFile` plugin lets you export table data as a string, blob, or downloadable file.
 *
 * Supported formats:
 * - **CSV** (`'csv'`) — synchronous, no additional setup required.
 * - **XLSX** (`'xlsx'`) — asynchronous (returns a `Promise`). Uses the built-in xlsx engine unless
 *   one is passed through the `engines` option, e.g. [ExcelJS](https://github.com/exceljs/exceljs).
 *   Features the engine cannot write are reported in one console warning per export.
 *
 * @example
 * ::: only-for javascript
 * ```js
 * import ExcelJS from 'exceljs';
 *
 * const container = document.getElementById('example');
 * const hot = new Handsontable(container, {
 *   data: getData(),
 *   exportFile: {
 *     engines: { xlsx: ExcelJS },
 *   },
 * });
 *
 * const exportPlugin = hot.getPlugin('exportFile');
 *
 * // CSV — synchronous
 * exportPlugin.exportAsString('csv');
 * exportPlugin.exportAsBlob('csv');
 * exportPlugin.downloadFile('csv', { filename: 'MyFile' });
 *
 * // XLSX — asynchronous
 * const blob = await exportPlugin.exportAsBlobAsync('xlsx');
 * await exportPlugin.downloadFileAsync('xlsx', { filename: 'MyFile' });
 *
 * // CSV with options
 * exportPlugin.exportAsString('csv', {
 *   exportHiddenRows: true,     // default false
 *   exportHiddenColumns: true,  // default false
 *   colHeaders: true,            // default false
 *   rowHeaders: true,           // default false
 *   columnDelimiter: ';',       // default ','
 *   range: [1, 1, 6, 6]         // [startRow, startColumn, endRow, endColumn]
 * });
 *
 * // XLSX with options
 * await exportPlugin.downloadFileAsync('xlsx', {
 *   filename: 'MyFile',
 *   colHeaders: true,
 *   rowHeaders: true,
 *   exportHiddenRows: false,
 *   exportHiddenColumns: false,
 *   range: [0, 0, 9, 4],
 * });
 * ```
 * :::
 *
 * ::: only-for react
 * ```jsx
 * const hotRef = useRef(null);
 *
 * ...
 *
 * <HotTable
 *   ref={hotRef}
 *   data={getData()}
 *   exportFile={true}
 * />
 *
 * const hot = hotRef.current.hotInstance;
 * const exportPlugin = hot.getPlugin('exportFile');
 *
 * // CSV — synchronous
 * exportPlugin.exportAsString('csv');
 * exportPlugin.exportAsBlob('csv');
 * exportPlugin.downloadFile('csv', { filename: 'MyFile' });
 *
 * // XLSX — asynchronous
 * await exportPlugin.downloadFileAsync('xlsx', { filename: 'MyFile' });
 * ```
 * :::
 *
 * ::: only-for angular
 * ```ts
 * @Component({
 *   template: `<hot-table [settings]="settings"></hot-table>`,
 * })
 * export class AppComponent {
 *   settings = {
 *     data: getData(),
 *     exportFile: true,
 *   };
 *
 *   @ViewChild(HotTableComponent) hotTableComponent!: HotTableComponent;
 *
 *   async exportXlsx() {
 *     const hot = this.hotTableComponent.hotInstance;
 *     const exportPlugin = hot.getPlugin('exportFile');
 *
 *     // CSV — synchronous
 *     exportPlugin.exportAsString('csv');
 *     exportPlugin.downloadFile('csv', { filename: 'MyFile' });
 *
 *     // XLSX — asynchronous
 *     await exportPlugin.downloadFileAsync('xlsx', { filename: 'MyFile' });
 *   }
 * }
 * ```
 * :::
 */ export class ExportFile extends BasePlugin {
    /**
   * Returns the plugin key used to identify this plugin in Handsontable settings.
   */ static get PLUGIN_KEY() {
        return PLUGIN_KEY;
    }
    /**
   * Returns the priority order used to determine the order in which plugins are initialized.
   */ static get PLUGIN_PRIORITY() {
        return PLUGIN_PRIORITY;
    }
    /**
   * Returns the ids of the license capability tokens this plugin gates.
   *
   * @private
   * @returns {string[]}
   */ static get CAPABILITIES() {
        return EXPORT_FILE_CAPABILITY_IDS;
    }
    /**
   * Returns the license token of the plugin, its display name, where it is checked, and the tokens it
   * requires.
   */ static get LICENSE() {
        return LICENSE;
    }
    /**
   * Returns the setting keys that trigger a plugin update when changed via `updateSettings`.
   */ static get SETTING_KEYS() {
        return [
            PLUGIN_KEY
        ];
    }
    /**
   * Checks if the plugin is enabled in the handsontable settings. This method is executed in {@link Hooks#beforeInit}
   * hook and if it returns `true` then the {@link ExportFile#enablePlugin} method is called.
   *
   * @returns {boolean}
   */ isEnabled() {
        return true;
    }
    /**
   * Enables the plugin functionality for this Handsontable instance.
   */ enablePlugin() {
        if (this.enabled) {
            return;
        }
        registerMenuEntries(this, ()=>[
                exportItem(this)
            ], {
            contextMenu: {}
        });
        this.addHook('beforeLoadData', _class_private_field_get(this, _onBeforeLoadData));
        super.enablePlugin();
    }
    /**
   * Disables the plugin functionality for this Handsontable instance.
   */ disablePlugin() {
        super.disablePlugin();
    }
    /**
   * Revokes the object URL of every download whose revoke timeout has not run yet, then runs the
   * base plugin teardown. `Core#destroy` clears every `_registerTimeout` before the plugins are
   * destroyed, so a grid torn down within the timeout would otherwise keep each blob alive until the
   * page unloads.
   */ destroy() {
        // `BasePlugin#destroy` deletes `hot`; a second direct call must not throw.
        if (this.hot) {
            const { rootWindow } = this.hot;
            const URL = rootWindow.URL || rootWindow.webkitURL;
            _class_private_field_get(this, _pendingObjectUrls).forEach((url)=>URL.revokeObjectURL(url));
        }
        _class_private_field_get(this, _pendingObjectUrls).clear();
        super.destroy();
    }
    /**
   * Exports table data as a string.
   *
   * This method is only supported for text-based formats such as CSV.
   * Calling it with a binary format (e.g. `'xlsx'`) throws an error.
   *
   * @param {string} format Export format type eq. `'csv'`.
   * @param {object} options Export options.
   * @param {string} [options.mimeType] MIME type (e.g. `'text/csv'` for CSV). Default depends on format.
   * @param {string} [options.fileExtension] File extension (e.g. `'csv'`). Default depends on format.
   * @param {string} [options.filename='Handsontable [YYYY]-[MM]-[DD]'] File name. Placeholders `[YYYY]`, `[MM]`, `[DD]` are replaced with the current date.
   * @param {string} [options.encoding='utf-8'] Charset label of the Blob; the content is always UTF-8.
   * @param {boolean} [options.bom] Include BOM signature. Default depends on format (e.g. `true` for CSV).
   * @param {string} [options.columnDelimiter=','] Column delimiter (CSV only).
   * @param {string} [options.rowDelimiter='\r\n'] Row delimiter (CSV only).
   * @param {boolean} [options.colHeaders=false] Include column headers in the exported file.
   * @param {boolean} [options.rowHeaders=false] Include row headers in the exported file.
   * @param {boolean|string} [options.exportHiddenColumns=false] Controls how hidden columns are handled. `true` or `'hide'` exports them as normal columns, `false` omits them.
   * @param {boolean|string} [options.exportHiddenRows=false] Controls how hidden rows are handled. `true` or `'hide'` exports them as normal rows, `false` omits them.
   * @param {number[]} [options.range=[]] Cell range to export: `[startRow, startColumn, endRow, endColumn]` (visual indexes).
   * @param {boolean|RegExp|Function} [options.sanitizeValues=false] Controls the sanitization of cell values (CSV only).
   * @returns {string}
   * @throws {Error} When the license key names tiers and none of them includes Export to file.
   */ exportAsString(format, options = {}) {
        assertLicensedCall(this.hot, LICENSE);
        const formatter = this._createTypeFormatter(format, options);
        if (formatter.binary) {
            throwWithCause(`Export format type "${format}" cannot be exported as a string (binary format).`);
        }
        return formatter.export();
    }
    /**
   * Exports table data as a blob object.
   *
   * This method is only supported for text-based formats such as CSV.
   * Calling it with a binary format (e.g. `'xlsx'`) throws an error — use
   * {@link ExportFile#exportAsBlobAsync} instead.
   *
   * @param {string} format Export format type e.g. `'csv'`.
   * @param {object} options Export options.
   * @param {string} [options.mimeType] MIME type. Default depends on format.
   * @param {string} [options.fileExtension] File extension. Default depends on format.
   * @param {string} [options.filename='Handsontable [YYYY]-[MM]-[DD]'] File name.
   * @param {string} [options.encoding='utf-8'] Charset label of the Blob; the content is always UTF-8.
   * @param {boolean} [options.bom] Include BOM signature. Default depends on format (e.g. `true` for CSV).
   * @param {string} [options.columnDelimiter=','] Column delimiter (CSV only).
   * @param {string} [options.rowDelimiter='\r\n'] Row delimiter (CSV only).
   * @param {boolean} [options.colHeaders=false] Include column headers.
   * @param {boolean} [options.rowHeaders=false] Include row headers.
   * @param {boolean} [options.exportHiddenColumns=false] Include hidden columns.
   * @param {boolean} [options.exportHiddenRows=false] Include hidden rows.
   * @param {number[]} [options.range=[]] Cell range: `[startRow, startColumn, endRow, endColumn]`.
   * @param {boolean|RegExp|Function} [options.sanitizeValues=false] Sanitization (CSV only).
   * @returns {Blob}
   * @throws {Error} When the license key names tiers and none of them includes Export to file.
   */ exportAsBlob(format, options = {}) {
        assertLicensedCall(this.hot, LICENSE);
        const formatter = this._createTypeFormatter(format, options);
        if (formatter.binary) {
            throwWithCause(`exportAsBlob() does not support binary formats such as "${format}". ` + 'Use exportAsBlobAsync() instead.');
        }
        return this._createBlob(formatter);
    }
    /**
   * Exports table data as a blob object, asynchronously.
   *
   * Supports all export formats. For text-based formats (e.g. `'csv'`),
   * the `Promise` resolves immediately. For binary formats (e.g. `'xlsx'`),
   * the export runs asynchronously.
   *
   * @param {string} format Export format type e.g. `'csv'` or `'xlsx'`.
   * @param {object} options Export options.
   * @param {string} [options.mimeType] MIME type. Default depends on format.
   * @param {string} [options.fileExtension] File extension. Default depends on format.
   * @param {string} [options.filename='Handsontable [YYYY]-[MM]-[DD]'] File name.
   * @param {string} [options.encoding='utf-8'] Charset label of the Blob and the download; the content is always UTF-8 (text formats only).
   * @param {boolean} [options.bom] Include BOM signature (text formats only).
   * @param {string} [options.columnDelimiter=','] Column delimiter (CSV only).
   * @param {string} [options.rowDelimiter='\r\n'] Row delimiter (CSV only).
   * @param {boolean} [options.colHeaders=false] Include column headers.
   * @param {boolean} [options.rowHeaders=false] Include row headers.
   * @param {boolean|string} [options.exportHiddenColumns=false] Hidden columns: `true` exports them visible, `false` leaves them out, `'hide'` writes them hidden in the sheet (XLSX only).
   * @param {boolean|string} [options.exportHiddenRows=false] Hidden rows: `true` exports them visible, `false` leaves them out, `'hide'` writes them hidden in the sheet (XLSX only).
   * @param {number[]} [options.range=[]] Cell range: `[startRow, startColumn, endRow, endColumn]`.
   * @param {boolean|RegExp|Function} [options.sanitizeValues=false] Sanitization (CSV only).
   * @param {boolean} [options.exportFormulas=false] Export cell formulas instead of their computed values (XLSX only).
   * @param {boolean|number} [options.compression] DEFLATE compression (XLSX only). Omitted, `null`, `true` or any value other than `false` and a number 1–9 compresses at level 6. A number 1–9 sets the level on the ExcelJS engine; the built-in engine always uses the platform's default level. `false` stores the entries uncompressed.
   * @param {ConditionalFormattingDescriptor[]} [options.conditionalFormatting=[]] Conditional formatting rules to apply to the exported file (XLSX only).
   * @param {SheetOptions[]} [options.sheets=[]] Configuration for multi-sheet export. Each entry defines one worksheet (XLSX only).
   * @param {HeaderStyle|null} [options.headerStyle] Fill and border of the header cells (XLSX only). Defaults to a light-gray fill with a thin border; an object replaces the whole default, `null` writes unstyled headers.
   * @param {object|null} [options.engine] Engine for this call only (XLSX only). `null` or an absent key keeps the engine from the `engines` setting, or the built-in one.
   * @param {object|null} [options.protection] Sheet protection of read-only cells (XLSX only). Unset protects a sheet that has a read-only cell with no password, and `null` protects no sheet. With the built-in engine, an export that protects a sheet with a password needs a secure context (https or localhost), or it rejects.
   * @param {string} [options.protection.password] The sheet password, at most 255 characters. An empty one sets no password.
   * @returns {Promise<Blob>}
   * @since 17.1.0
   * @throws {Error} The returned promise rejects when the license key names tiers and none of them includes Export to file.
   */ async exportAsBlobAsync(format, options = {}) {
        assertLicensedCall(this.hot, LICENSE);
        return this._createBlob(this._createTypeFormatter(format, options));
    }
    /**
   * Triggers a synchronous file download for text-based export formats (e.g. `'csv'`).
   *
   * Calling this method with a binary format (e.g. `'xlsx'`) throws an error — use
   * {@link ExportFile#downloadFileAsync} instead.
   *
   * @param {string} format Export format type e.g. `'csv'`.
   * @param {object} options Export options.
   * @param {string} [options.mimeType] MIME type. Default depends on format.
   * @param {string} [options.fileExtension] File extension. Default depends on format.
   * @param {string} [options.filename='Handsontable [YYYY]-[MM]-[DD]'] File name.
   * @param {string} [options.encoding='utf-8'] Charset label of the Blob; the content is always UTF-8.
   * @param {boolean} [options.bom] Include BOM signature. Default depends on format.
   * @param {string} [options.columnDelimiter=','] Column delimiter (CSV only).
   * @param {string} [options.rowDelimiter='\r\n'] Row delimiter (CSV only).
   * @param {boolean} [options.colHeaders=false] Include column headers.
   * @param {boolean} [options.rowHeaders=false] Include row headers.
   * @param {boolean} [options.exportHiddenColumns=false] Include hidden columns.
   * @param {boolean} [options.exportHiddenRows=false] Include hidden rows.
   * @param {number[]} [options.range=[]] Cell range: `[startRow, startColumn, endRow, endColumn]`.
   * @param {boolean|RegExp|Function} [options.sanitizeValues=false] Sanitization (CSV only).
   * @returns {void}
   * @throws {Error} When the license key names tiers and none of them includes Export to file.
   */ downloadFile(format, options = {}) {
        assertLicensedCall(this.hot, LICENSE);
        const formatter = this._createTypeFormatter(format, options);
        if (formatter.binary) {
            throwWithCause(`downloadFile() does not support binary formats such as "${format}". ` + 'Use downloadFileAsync() instead.');
        }
        const name = `${formatter.options.filename}.${formatter.options.fileExtension}`;
        _class_private_method_get(this, _triggerDownload, triggerDownload).call(this, this._createBlob(formatter), name);
    }
    /**
   * Triggers an asynchronous file download. Supports all export formats.
   *
   * For text-based formats (e.g. `'csv'`), the download is triggered immediately
   * and the returned `Promise` resolves right away.
   * For binary formats (e.g. `'xlsx'`), the export runs asynchronously. When the
   * `dialog` plugin is enabled, a progress overlay is shown for the duration of the export. The
   * export reads the data after the overlay is painted, so a {@link Core#loadData} call made before
   * that, for example a sheets bar switch, rejects the returned `Promise` and downloads nothing.
   *
   * @param {string} format Export format type e.g. `'csv'` or `'xlsx'`.
   * @param {object} options Export options.
   * @param {string} [options.mimeType] MIME type. Default depends on format.
   * @param {string} [options.fileExtension] File extension. Default depends on format.
   * @param {string} [options.filename='Handsontable [YYYY]-[MM]-[DD]'] File name.
   * @param {string} [options.encoding='utf-8'] Charset label of the Blob and the download; the content is always UTF-8 (text formats only).
   * @param {boolean} [options.bom] Include BOM signature (text formats only).
   * @param {string} [options.columnDelimiter=','] Column delimiter (CSV only).
   * @param {string} [options.rowDelimiter='\r\n'] Row delimiter (CSV only).
   * @param {boolean} [options.colHeaders=false] Include column headers.
   * @param {boolean} [options.rowHeaders=false] Include row headers.
   * @param {boolean|string} [options.exportHiddenColumns=false] Hidden columns: `true` exports them visible, `false` leaves them out, `'hide'` writes them hidden in the sheet (XLSX only).
   * @param {boolean|string} [options.exportHiddenRows=false] Hidden rows: `true` exports them visible, `false` leaves them out, `'hide'` writes them hidden in the sheet (XLSX only).
   * @param {number[]} [options.range=[]] Cell range: `[startRow, startColumn, endRow, endColumn]`.
   * @param {boolean|RegExp|Function} [options.sanitizeValues=false] Sanitization (CSV only).
   * @param {boolean} [options.exportFormulas=false] Export cell formulas instead of their computed values (XLSX only).
   * @param {boolean|number} [options.compression] DEFLATE compression (XLSX only). Omitted, `null`, `true` or any value other than `false` and a number 1–9 compresses at level 6. A number 1–9 sets the level on the ExcelJS engine; the built-in engine always uses the platform's default level. `false` stores the entries uncompressed.
   * @param {ConditionalFormattingDescriptor[]} [options.conditionalFormatting=[]] Conditional formatting rules to apply to the exported file (XLSX only).
   * @param {SheetOptions[]} [options.sheets=[]] Configuration for multi-sheet export. Each entry defines one worksheet (XLSX only).
   * @param {HeaderStyle|null} [options.headerStyle] Fill and border of the header cells (XLSX only). Defaults to a light-gray fill with a thin border; an object replaces the whole default, `null` writes unstyled headers.
   * @param {object|null} [options.engine] Engine for this call only (XLSX only). `null` or an absent key keeps the engine from the `engines` setting, or the built-in one.
   * @param {object|null} [options.protection] Sheet protection of read-only cells (XLSX only). Unset protects a sheet that has a read-only cell with no password, and `null` protects no sheet. With the built-in engine, an export that protects a sheet with a password needs a secure context (https or localhost), or it rejects.
   * @param {string} [options.protection.password] The sheet password, at most 255 characters. An empty one sets no password.
   * @returns {Promise<void>}
   * @since 17.1.0
   * @throws {Error} The returned promise rejects when the license key names tiers and none of them includes Export to file.
   */ async downloadFileAsync(format, options = {}) {
        assertLicensedCall(this.hot, LICENSE);
        const formatter = this._createTypeFormatter(format, options);
        const dialogPlugin = this.hot.getPlugin('dialog');
        const hasDialog = dialogPlugin?.enabled;
        const { rootWindow } = this.hot;
        const name = `${formatter.options.filename}.${formatter.options.fileExtension}`;
        const runExport = async ()=>{
            const blob = await Promise.resolve(this._createBlob(formatter));
            _class_private_method_get(this, _assertAlive, assertAlive).call(this);
            _class_private_method_get(this, _triggerDownload, triggerDownload).call(this, blob, name);
        };
        if (hasDialog && formatter.binary) {
            const loadsAtStart = _class_private_field_get(this, _dataLoads);
            dialogPlugin.show({
                content: buildExportDialogContent(this.hot.getTranslatedPhrase(EXPORT_FILE_DIALOG_TITLE), this.hot.rootDocument),
                customClassName: LOADING_CLASS_NAME,
                background: 'semi-transparent',
                closable: false,
                animation: false
            });
            // rAF fires at the START of a frame, before paint. A double-rAF lets the
            // browser complete one full paint cycle (dialog becomes visible) before
            // the export blocks the main thread.
            await new Promise((resolve)=>{
                rootWindow.requestAnimationFrame(()=>{
                    rootWindow.requestAnimationFrame(resolve);
                });
            });
            try {
                _class_private_method_get(this, _assertAlive, assertAlive).call(this);
                _class_private_method_get(this, _assertDataKept, assertDataKept).call(this, loadsAtStart);
                await runExport();
            } finally{
                // A destroyed grid has already torn the dialog down with it.
                if (this.hot) {
                    dialogPlugin.hide();
                }
            }
            return;
        }
        await runExport();
    }
    /**
   * Returns `true` when the plugin can produce an export in the given format. `'csv'` always can,
   * because it needs no engine. `'xlsx'` can through the built-in xlsx engine or through the one
   * configured in `engines`; an engine of unknown shape writes nothing and answers `false`, which
   * is the same answer `ImportFile#supportsImportFormat` gives for that configuration. `'xlsx'` also
   * answers `false` whenever an xlsx export would throw for the license: when the license key names
   * tiers and none of them includes `feat:export_file`, the plugin's own feature, or none includes
   * `xlsx:export`. A key that names no tier is not restricted. `'csv'` does not read the license here, although the
   * export methods still need `feat:export_file` for it.
   *
   * @param {string} format Export format — `'csv'` or `'xlsx'`.
   * @returns {boolean}
   */ supportsExportFormat(format) {
        if (!EXPORT_TYPES[format]) {
            return false;
        }
        if (format !== 'xlsx') {
            return true;
        }
        if (!hasLicenseCapability(this.hot, LICENSE.capability) || !getXlsxEntitlement(this.hot).export) {
            return false;
        }
        const pluginSettings = getPluginSettings(this.hot.getSettings()[PLUGIN_KEY]);
        const engines = pluginSettings && isObject(pluginSettings.engines) ? pluginSettings.engines : undefined;
        return tryDetectXlsxEngine(resolveEngineOverride(undefined, engines?.[format]), PLUGIN_KEY) !== null;
    }
    /**
   * Creates and returns a class formatter for the specified export type.
   *
   * The engine for the requested format is the per-call `engine` option when the caller passed one,
   * and the plugin's `engines` entry for that format otherwise. A per-call `null` or `undefined`
   * means "no override", so it never bypasses a configured engine; with neither, the format's
   * exporter falls back to the built-in engine.
   *
   * @private
   * @param {string} format Export format type eq. `'csv'` or `'xlsx'`.
   * @param {object} options Export options.
   * @returns {BaseType}
   */ _createTypeFormatter(format, options = {}) {
        // Every public export method builds its formatter first, so this is the one place that turns a call
        // on a destroyed grid into a clear error instead of a TypeError on `this.hot.getSettings()`.
        if (!this.hot) {
            throwWithCause('ExportFile: the Handsontable instance is destroyed, so nothing can be exported.');
        }
        if (!EXPORT_TYPES[format]) {
            throwWithCause(`Export format type "${format}" is not supported.`);
        }
        if (format === 'xlsx' && !getXlsxEntitlement(this.hot).export) {
            throwWithCause('ExportFile: the license does not unlock "xlsx:export".');
        }
        const pluginSettings = getPluginSettings(this.hot.getSettings()[PLUGIN_KEY]);
        const engines = pluginSettings && isObject(pluginSettings.engines) ? pluginSettings.engines : undefined;
        const engine = resolveEngineOverride(options.engine, engines?.[format]);
        // `ExportOptions` declares no index signature, so it is widened here for the formatter, which
        // reads the options by key.
        const mergedOptions = engine !== undefined ? {
            ...options,
            engine
        } : options;
        const formatter = typeFactory(format, new ExportDataProvider(this.hot), mergedOptions);
        if (formatter === null) {
            throwWithCause(`Export format type "${format}" is not supported.`);
        }
        return formatter;
    }
    /**
   * Creates a blob object from the provided type formatter.
   *
   * For synchronous formatters (e.g. CSV), returns a `Blob` directly.
   * For asynchronous formatters (e.g. XLSX), returns a `Promise<Blob>`.
   *
   * @private
   * @param {BaseType} typeFormatter The instance of the specific formatter/exporter.
   * @returns {Blob|Promise<Blob>}
   */ _createBlob(typeFormatter) {
        if (typeof Blob === 'undefined') {
            throwWithCause('Blob is not available in this environment.');
        }
        const exported = typeFormatter.export();
        const { mimeType, encoding } = typeFormatter.options;
        // A thenable, not `instanceof Promise`: Zone.js (loaded by every Angular app) replaces the
        // global `Promise`, while the xlsx formatter's `async export()` still returns a native one, so
        // the check failed and the promise itself went into the blob - a 16-byte `[object Promise]`
        // file.
        if (isThenable(exported)) {
            return Promise.resolve(exported).then((buffer)=>new Blob([
                    buffer
                ], {
                    type: mimeType
                }));
        }
        return new Blob([
            exported
        ], {
            type: `${mimeType};charset=${encoding}`
        });
    }
    constructor(...args){
        super(...args), _class_private_method_init(this, _triggerDownload), _class_private_method_init(this, _assertAlive), _class_private_method_init(this, _assertDataKept), _class_private_field_init(this, _pendingObjectUrls, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _dataLoads, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeLoadData, {
            writable: true,
            value: void 0
        }), _class_private_field_set(this, _pendingObjectUrls, new Set()), _class_private_field_set(this, _dataLoads, 0), _class_private_field_set(this, _onBeforeLoadData, ()=>{
            _class_private_field_set(this, _dataLoads, _class_private_field_get(this, _dataLoads) + 1);
        });
    }
}
function triggerDownload(blob, name) {
    const { rootDocument, rootWindow } = this.hot;
    const URL = rootWindow.URL || rootWindow.webkitURL;
    const url = URL.createObjectURL(blob);
    const a = rootDocument.createElement('a');
    a.style.display = 'none';
    a.setAttribute('href', url);
    a.setAttribute('download', name);
    rootDocument.body.appendChild(a);
    a.dispatchEvent(new MouseEvent('click'));
    rootDocument.body.removeChild(a);
    _class_private_field_get(this, _pendingObjectUrls).add(url);
    this.hot._registerTimeout(()=>{
        _class_private_field_get(this, _pendingObjectUrls).delete(url);
        URL.revokeObjectURL(url);
    }, 100);
}
function assertAlive() {
    if (!this.hot) {
        throwWithCause('ExportFile: the Handsontable instance was destroyed while the file was being exported.');
    }
}
function assertDataKept(loadsAtStart) {
    if (_class_private_field_get(this, _dataLoads) !== loadsAtStart) {
        throwWithCause('ExportFile: the grid\'s data was replaced while the file was being exported, so nothing was ' + 'downloaded.');
    }
}
