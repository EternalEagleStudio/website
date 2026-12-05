/**
 * A writable snapshot of the clipboard content of a paste, passed to the `beforePasteParse` hook.
 *
 * A subset of `DataTransfer`. It holds every string flavor the paste event carries, such as
 * `text/plain` and `text/html`, and edits to it never reach the system clipboard. File entries are
 * not copied: read them from `event.clipboardData.files`. Like `DataTransfer`, it lowercases a type
 * and reads `'text'` as `'text/plain'` and `'url'` as `'text/uri-list'`.
 */
export interface PasteClipboardData {
    /**
     * The flavors the snapshot currently holds.
     */
    readonly types: string[];
    /**
     * Returns the content of a flavor, or an empty string when the flavor is absent.
     */
    getData(type: string): string;
    /**
     * Sets the content of a flavor.
     */
    setData(type: string, value: string): void;
    /**
     * Removes a flavor, or every flavor when called without an argument.
     */
    clearData(type?: string): void;
}
/**
 * The part of a paste event's clipboard that the snapshot reads. Both a real `DataTransfer` and the
 * `ClipboardData` stand-in that the public `paste()` method builds satisfy it.
 */
export interface PasteClipboardSource {
    readonly types?: readonly string[];
    getData(type: string): string | undefined;
}
/**
 * The flavor Handsontable writes on copy, with the source data of the copied cells.
 */
export declare const SOURCE_DATA_HTML_MIME_TYPE = "application/ht-source-data-json-html";
/**
 * A writable snapshot of the clipboard that `beforePasteParse` callbacks edit.
 *
 * Copies the string flavors out of the source on construction, so editing it never touches the
 * (read-only) native clipboard. The plugin reads a flavor no callback touched straight from the source,
 * exactly as it did before the hook existed: a real `DataTransfer` answers `''` for a missing
 * `text/plain`, while the programmatic `paste()` answers `undefined`, and `parse('')` and `undefined`
 * lead to different outcomes.
 *
 * @private
 */
export declare class PasteClipboardSnapshot implements PasteClipboardData {
    #private;
    /**
     * Copies the string flavors of `source`. With `copyEveryType` off nothing is copied, because a
     * paste with no callback reads the source directly.
     */
    constructor(source: PasteClipboardSource, copyEveryType?: boolean);
    /**
     * The flavors currently in the snapshot.
     */
    get types(): string[];
    /**
     * Returns the content of a flavor, or `''` when it is absent, as `DataTransfer` does.
     */
    getData(type: string): string;
    /**
     * Sets the content of a flavor.
     */
    setData(type: string, value: string): void;
    /**
     * Removes one flavor, or all of them when called without an argument.
     */
    clearData(type?: string): void;
    /**
     * Whether a flavor holds another string than it did when the snapshot was built.
     */
    isChanged(type: string): boolean;
    /**
     * Returns the content of a known flavor for the plugin to parse: `undefined` when there is none.
     *
     * A flavor no callback touched answers exactly what the source does, which is the behavior from
     * before the hook existed. A flavor a callback set or cleared answers what the callbacks left.
     */
    resolve(type: string): string | undefined;
}
