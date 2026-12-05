import type { HotInstance } from '../../core/types';
/**
 * Predefined items class factory for menu items.
 *
 * @private
 * @class ItemsFactory
 */
export declare class ItemsFactory {
    #private;
    /**
     * @type {Core}
     */
    hot: HotInstance;
    /**
     * @type {object}
     */
    predefinedItems: Record<string, Record<string, unknown>>;
    /**
     * @type {Array}
     */
    defaultOrderPattern: string[];
    /**
     * Initializes the items factory with a Handsontable instance, an optional default ordering
     * pattern for menu items, and the name of the menu it builds.
     */
    constructor(hotInstance: HotInstance, orderPattern?: string[] | null, menuName?: string);
    /**
     * Set predefined items.
     *
     * @param {Array} predefinedItemsCollection Array of predefined items.
     */
    setPredefinedItems(predefinedItemsCollection: Record<string, unknown>[] | Record<string, Record<string, unknown>>): void;
    /**
     * Get all menu items based on pattern.
     *
     * @param {Array|object|boolean} pattern Pattern which you can define by displaying menu items order. If `true` default
     *                                       pattern will be used.
     * @param {boolean} [reportUnresolvedKeys=true] Whether a key that names nothing is reported. A caller that builds
     *                                              the list before every plugin has enabled passes `false`: the key
     *                                              is still skipped, but a later build decides if it is a mistake.
     * @returns {Array}
     */
    getItems(pattern?: unknown, reportUnresolvedKeys?: boolean): Record<string, unknown>[];
}
