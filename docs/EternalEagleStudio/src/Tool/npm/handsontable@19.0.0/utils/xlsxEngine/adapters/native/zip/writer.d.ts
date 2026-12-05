/**
 * One file to place in the archive. `name` is the path inside the package (`xl/workbook.xml`).
 */
export interface ZipEntryInput {
    name: string;
    data: Uint8Array;
}
/**
 * Packs entries into a ZIP archive. `compress` selects DEFLATE for every entry; `false` stores
 * them. The Web `CompressionStream` has no level parameter, so a numeric level maps to the
 * platform default.
 *
 * Only the classic format is written: an archive past 65535 entries or 4 GB in any size or offset
 * needs ZIP64 and is refused rather than written with wrapped header fields.
 */
export declare function writeZip(entries: ZipEntryInput[], compress: boolean): Promise<Uint8Array>;
