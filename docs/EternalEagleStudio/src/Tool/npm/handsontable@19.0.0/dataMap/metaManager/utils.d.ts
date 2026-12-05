/**
 * The cell meta key that records an `editor: true` written through `setCellMeta()` or the `cell` option.
 * Those paths store keys one at a time and drop the `true` itself (it names no editor), while the cell's
 * `type` is expanded later, from `{ type }` alone. The marker is an ordinary recorded key, so it survives
 * the cache resets that replay user-defined and `cell`-option writes.
 */
export declare const TYPE_EDITOR_REQUESTED_KEY = "_typeEditorRequested";
/**
 * Expands "type" property of the meta object to single values. For example `type: 'numeric'` sets
 * "renderer", "editor", "validator" properties to specific functions designed for numeric values.
 * If "type" is passed as an object that object will be returned, excluding properties that
 * already exist in the "metaObject".
 *
 * The function utilizes `_automaticallyAssignedMetaProps` meta property that allows tracking what
 * properties are changed by the "type" expanding feature. That properties can be always overwritten by
 * the user.
 *
 * The one key a type never supplies is "editor" when editing is already disabled - see
 * {@link isEditingDisabled}. Every other key of the type, "renderer" and "validator" included, is
 * applied as usual, so a column keeps its type's formatting while staying non-editable.
 *
 * @param {object} metaObject The meta object.
 * @param {object} settings The settings object with the "type" setting.
 * @param {object} settingsToCompareWith The object to compare which properties need to be updated.
 * @param {boolean} [typeEditorRequested=false] Whether the settings carried `editor: true`, which
 * `normalizeEditorSetting()` removes. It asks for the type's editor even when editing is disabled.
 * @param {Map} [assigned] When passed, receives every key the expansion wrote with the value it wrote. The global
 * layer keeps no `_automaticallyAssignedMetaProps`, so this is how it learns what a later type change must undo.
 */
export declare function extendByMetaType(metaObject: Record<string, unknown>, settings: Record<string, unknown>, settingsToCompareWith?: Record<string, unknown>, typeEditorRequested?: boolean, assigned?: Map<string, unknown>): void;
/**
 * Supplies the editor of an INHERITED `type` to a cell meta object that asked for it with
 * `editor: true` (the `TYPE_EDITOR_REQUESTED_KEY` marker). The dynamic extension expands only a `type`
 * the cell owns, so a cell whose `type` comes from its column would otherwise keep the column's
 * `editor: false` despite the request. It acts only while the cell resolves `editor` to `false`: an
 * inherited named editor is already the editor the request asks to keep. Only the editor is applied:
 * expanding the whole inherited type onto the cell would shadow the options the column sets next to
 * its `type` (a custom `renderer`, for example). The value is recorded in `TYPE_ASSIGNED_EDITOR` and is not a stored key, so removing the
 * marker removes it too (see `CellMeta#removeMeta`).
 *
 * @param {object} metaObject The cell meta object.
 * @returns {boolean} `true` when the editor was applied.
 */
export declare function applyRequestedTypeEditor(metaObject: Record<string, unknown>): boolean;
/**
 * Creates new class which extends properties from TableMeta layer class.
 *
 * @param {TableMeta} TableMeta The TableMeta which the new ColumnMeta is created from.
 * @param {string[]} [conflictList] List of the properties which are conflicted with the column meta layer.
 *                                  Conflicted properties are overwritten by `undefined` value, to separate them
 *                                  from the TableMeta layer.
 * @returns {ColumnMeta} Returns constructor ready to initialize with `new` operator.
 */
export declare function columnFactory(TableMeta: Function, conflictList?: string[]): () => void;
/**
 * Function which makes assertion by custom condition. Function throws an error when assertion doesn't meet the spec.
 *
 * @param {Function} condition Function with custom logic. The condition has to return boolean values.
 * @param {string} errorMessage String which describes assertion error.
 */
export declare function assert(condition: () => boolean, errorMessage: string): void;
/**
 * Check if given variable is null or undefined.
 *
 * @param {*} variable Variable to check.
 * @returns {boolean}
 */
export declare function isNullish(variable: unknown): variable is null | undefined;
/**
 * Normalizes the "editor" property of the passed settings object.
 *
 * An `editor` of `true` names no editor, so it is treated as if the setting was not passed at all.
 * The property is dropped rather than resolved to the text editor here, so the cell still receives
 * the editor that its "type" (or a higher meta layer) provides - for example, a `type: 'numeric'`
 * column keeps the numeric editor.
 *
 * @param {object} settings The settings object to normalize.
 * @returns {object} The passed object, or a copy of it with the "editor" property removed.
 */
export declare function normalizeEditorSetting<T extends Record<string, unknown>>(settings: T): T;
