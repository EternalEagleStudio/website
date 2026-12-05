import BaseType from './_base';
/**
 * One entry in the `conditionalFormatting` option array.
 */
interface ConditionalFormattingDescriptor {
    rows?: [number, number];
    cols?: [number, number];
    rules: unknown[];
}
/**
 * @private
 */
declare class Xlsx extends BaseType {
    #private;
    /**
     * Marks this formatter as binary (non-stringifiable).
     *
     * @returns {boolean}
     */
    static get BINARY(): boolean;
    /**
     * Returns true to indicate that XLSX data should be treated as binary output.
     */
    get binary(): boolean;
    /**
     * Default options for exporting XLSX format.
     *
     * @returns {object}
     */
    static get DEFAULT_OPTIONS(): {
        mimeType: string;
        fileExtension: string;
        bom: boolean;
        engine: object | null;
        compression: boolean | number | null;
        conditionalFormatting: ConditionalFormattingDescriptor[];
        exportFormulas: boolean;
        headerStyle: {
            backgroundColor: string;
            border: {
                style: string;
            };
        } | null;
        protection: {
            password?: string;
        } | null | undefined;
    };
    /**
     * Builds an XLSX workbook and returns its binary buffer.
     *
     * When the `sheets` option is provided the workbook contains one worksheet per entry,
     * each driven by its own Handsontable instance. Otherwise a single worksheet named
     * `'Sheet1'` is produced from the primary ExportDataProvider.
     *
     * @returns {Promise<Uint8Array>}
     */
    export(): Promise<Uint8Array>;
}
export default Xlsx;
