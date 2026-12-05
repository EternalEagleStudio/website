/**
 * The global meta object is a root of all default settings, which are recognizable by Handsontable.
 * Other layers are inherited from this object. Adding, removing, or changing property in that
 * object has a direct reflection to all layers such as: TableMeta, ColumnMeta, or CellMeta layers.
 *
 * +-------------+.
 * │ GlobalMeta  │
 * │ (prototype) │
 * +-------------+\
 *       │         \
 *       │          \
 *      \│/         _\|
 * +-------------+    +-------------+.
 * │ TableMeta   │    │ ColumnMeta  │
 * │ (instance)  │    │ (prototype) │
 * +-------------+    +-------------+.
 *                         │
 *                         │
 *                        \│/
 *                    +-------------+.
 *                    │  CellMeta   │
 *                    │ (instance)  │
 *                    +-------------+.
 */
export default class GlobalMeta {
    #private;
    /**
     * An alias for the constructor. Necessary for inheritance for creating new layers.
     *
     * @type {TableMeta}
     */
    metaCtor: {
        new (): {};
    };
    /**
     * Main object (prototype of the internal TableMeta class), holder for all default settings.
     *
     * @type {object}
     */
    meta: Record<string, unknown>;
    /**
     * Initializes the global meta layer, populates the meta prototype with schema defaults, and attaches the Handsontable instance reference.
     */
    constructor(hot: unknown);
    /**
     * Gets constructor of the global meta object. Necessary for inheritance for creating the next meta layers.
     *
     * @returns {Function}
     */
    getMetaConstructor(): {
        new (): {};
    };
    /**
     * Gets settings object for this layer.
     *
     * @returns {object}
     */
    getMeta(): Record<string, unknown>;
    /**
     * Updates global settings object by merging settings with the current state.
     *
     * @param {object} settings An object to merge with.
     */
    updateMeta(settings: Record<string, unknown>): void;
    /**
     * Keeps the grid-level `type` in step with an `updateSettings()` payload whose options are already written
     * onto the meta. The payload's keys are recorded as set by the user, and the `type` is expanded again when the
     * payload names one, or when it unsets an option the current type supplies (`undefined`, unless the grid was created with an explicit `undefined` for that key).
     *
     * A key the user set, in this payload or an earlier one, keeps its value. The keys of the previous type are
     * restored to their defaults first, so the grid ends up as one created with the new type. A type name that
     * no cell type is registered under is ignored, as it was before the type was expanded on update.
     *
     * @param {object} settings The `updateSettings()` payload.
     * @returns {boolean} `true` when the expanded type is a different one than before. A type object with the same
     * members as the one in force is not a different one. The cell meta objects already stored keep what the
     * previous type's renderer wrote onto them, so the caller resets them.
     */
    updateTypeFromSettings(settings: Record<string, unknown>): boolean;
}
