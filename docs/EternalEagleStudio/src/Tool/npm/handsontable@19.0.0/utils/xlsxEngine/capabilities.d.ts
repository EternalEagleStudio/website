/**
 * The engines the xlsx code paths know how to drive. ExcelJS is injected through `engines`; `native`
 * is the built-in engine used when nothing is injected.
 */
export type XlsxEngineKind = 'exceljs' | 'native';
/**
 * The name each engine goes by in a message. The guides call the built-in engine "built-in", so a
 * console warning or an error says the same, not the internal `native` kind.
 */
export declare const ENGINE_DISPLAY_NAMES: Record<XlsxEngineKind, string>;
/**
 * What an engine can honor when writing or recover when reading.
 */
export interface XlsxEngineCapabilities {
    styles: boolean;
    conditionalFormatting: boolean;
    dataValidation: boolean;
    perCellProtection: boolean;
    comments: boolean;
    freezePanes: boolean;
    rtl: boolean;
    compressionLevel: boolean;
    readFormats: string[];
}
/**
 * Static capability table, one row per engine kind.
 */
export declare const CAPABILITIES: Record<XlsxEngineKind, XlsxEngineCapabilities>;
/**
 * The feature names a dropped-feature report may carry, declared once because both adapters and
 * `importFile` raise them and they are public output: they land on `ImportResult.dropped` and in
 * the console warning, and the guides' dropped-features tables document them one for one. A typo
 * at one of those sites would otherwise produce a different result key for the same condition,
 * with nothing to catch it — so every site names a member of this object rather than a literal.
 */
export declare const DROPPED_FEATURES: {
    readonly autoFilter: "autoFilter";
    readonly hyperlink: "hyperlink";
    readonly images: "images";
    readonly mergeOverlap: "merge:overlap";
    readonly richText: "richText";
    readonly sheetProtectionPassword: "sheetProtection:password";
    readonly tables: "tables";
    readonly chartSheets: "chartSheets";
    readonly dialogSheets: "dialogSheets";
    readonly macroSheets: "macroSheets";
    readonly vbaProject: "vbaProject";
    readonly formulaTooLong: "formula:tooLong";
    readonly definedNamesTruncated: "definedNames:truncated";
    readonly cellValueDate: "cellValue:date";
    readonly cellValueSharedString: "cellValue:sharedString";
    readonly cellValueRichValue: "cellValue:richValue";
    readonly formulaDataTable: "formula:dataTable";
    readonly threadedComments: "threadedComments";
    readonly commentUnreadable: "comment:unreadable";
    readonly dynamicArrays: "dynamicArrays";
    readonly definedNamesUnsupported: "definedNames:unsupported";
    readonly formulaArrayExcluded: "formula:arrayExcluded";
    readonly compressionLevel: "compressionLevel";
    readonly conditionalFormattingInvalid: "conditionalFormatting:invalid";
    readonly conditionalFormattingExpression: "conditionalFormatting:expression";
    readonly conditionalFormattingTimePeriod: "conditionalFormatting:timePeriod";
    readonly cellTextTruncated: "cellText:truncated";
    readonly columnWidthClamped: "columnWidth:clamped";
    readonly rowHeightClamped: "rowHeight:clamped";
    readonly cellStyles: "cellStyles";
    readonly cellStylesBorders: "cellStyles:borders";
    readonly comments: "comments";
    readonly conditionalFormattingUnparsedRef: "conditionalFormatting:unparsedRef";
    readonly dataValidationUnresolvedList: "dataValidation:unresolvedList";
    readonly formulaOutOfRange: "formula:outOfRange";
    readonly formulaOtherSheet: "formula:otherSheet";
    readonly formulaDefinedName: "formula:definedName";
    readonly formulaNoCachedValue: "formula:noCachedValue";
    readonly formulaArraySpill: "formula:arraySpill";
    readonly formulaSpillReference: "formula:spillReference";
    readonly commentHeader: "comment:header";
    readonly layoutDirection: "layoutDirection";
    readonly mergeCells: "mergeCells";
    readonly hiddenRows: "hiddenRows";
    readonly hiddenColumns: "hiddenColumns";
};
/**
 * A name `record()` accepts: one of the declared names and nothing else. The three families whose
 * tail is the file's own value are NOT part of it — they go through `recordUnsupported()`, which
 * builds the name from a declared group, so a hand-written `conditionalFormatting:unparsedRefs`
 * cannot type-check its way into the result the way a `` `conditionalFormatting:${string}` ``
 * member of this union let it.
 */
export type DroppedFeatureName = typeof DROPPED_FEATURES[keyof typeof DROPPED_FEATURES];
/**
 * The feature groups whose dropped name ends in a value read from the file rather than in a name
 * this module declares: an unsupported validation type, an unsupported conditional-formatting rule
 * kind, and a number format with no `Intl.NumberFormat` equivalent. The tail is genuinely
 * data-driven — it is whatever the workbook wrote — so it cannot be enumerated here, and the group
 * in front of it is what stays checked. `cellType` is the exception whose tail is not file text: it
 * is an inferred cell type the cell type registry does not hold (`importFile`), a bounded set that
 * goes through the same door so the name is built in one place.
 */
export type DroppedFeatureGroup = 'cellType' | 'conditionalFormatting' | 'dataValidation' | 'numFmt';
/**
 * Collects the features an adapter was asked for but could not honor, and reports them once.
 */
export declare class DroppedFeatures {
    #private;
    /**
     * Records one dropped occurrence of a feature.
     */
    record(feature: DroppedFeatureName): void;
    /**
     * Records one dropped occurrence of a feature named `<group>:<value>`, where the value is read
     * from the file. The group is checked, the value is not — which is the whole reason this is a
     * separate entry point rather than a wider `record()` parameter.
     *
     * Both halves of "not checked" are bounded here, because this is the one door the file's own text
     * comes through and everything else this engine reads from a file already has a cap. The value is
     * trimmed and its control characters replaced, and once `MAX_UNSUPPORTED_NAMES` distinct names
     * have been recorded the rest of them count into `<group>:other` instead of adding a key. Nothing
     * is lost that a caller can act on: the count still rises, and the guides document the bucket.
     */
    recordUnsupported(group: DroppedFeatureGroup, value: string): void;
    /**
     * Records a feature the license does not unlock, as `license:<token>`. The token comes from the
     * license capability dictionary, never from the file, so it is neither bounded nor counted
     * against the budget the file-driven names share.
     */
    recordLicense(token: string): void;
    /**
     * The tokens recorded through `recordLicense`, in recorded order, without the `license:` prefix.
     */
    licenseTokens(): string[];
    /**
     * How many times a feature was dropped.
     */
    count(feature: string): number;
    /**
     * The distinct dropped features, in first-seen order.
     */
    list(): string[];
    /**
     * Emits one warning naming the engine and every dropped feature. Silent when nothing was dropped.
     * The `license:<token>` entries are left out: the plugin's own missing-token warning already
     * names them, and the engine did not drop them.
     */
    warn(kind: XlsxEngineKind): void;
}
