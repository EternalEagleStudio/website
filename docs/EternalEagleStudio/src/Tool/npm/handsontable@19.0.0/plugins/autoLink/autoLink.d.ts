import { BasePlugin } from '../base';
import { type LinkScheme, type LinkTarget } from '../../utils/cellLinks';
export declare const PLUGIN_KEY = "autoLink";
export declare const PLUGIN_PRIORITY = 270;
/**
 * The object form of the `autoLink` option.
 */
export interface AutoLinkSettings {
    /**
     * Where the links open. Default `'_blank'`.
     */
    target?: LinkTarget;
    /**
     * The URL schemes to link, a subset of `http`, `https`, `mailto`, and `tel`. Default: all four.
     */
    schemes?: LinkScheme[];
    /**
     * `true` links URLs inside longer text; `false` links only a cell whose whole value is one URL. Default `true`.
     */
    inline?: boolean;
    /**
     * `true` links only URLs that carry a scheme (`http`, `https`, `mailto`, `tel`). `false` also links
     * bare domains (`example.com`, as `https`) and bare email addresses (`jane@example.com`, as
     * `mailto`), validated against the IANA top-level domain list bundled with Handsontable. Default `true`.
     */
    strict?: boolean;
    /**
     * Extra class name(s) added to every anchor. Default `''`.
     */
    className?: string;
}
/**
 * @plugin AutoLink
 * @class AutoLink
 *
 * @description
 * The `AutoLink` plugin renders the URLs found in cell values as clickable links. It detects `http`,
 * `https`, `mailto`, and `tel` URLs in the text a cell renders and wraps each one in an anchor. The
 * cell keeps its own renderer, its value is left unchanged, and the anchor is rebuilt on every render.
 *
 * Enable it at the grid level with the [`autoLink`](@/api/options.md#autolink) option. A column or
 * a cell can opt out with `autoLink: false`, or override the settings with an object.
 *
 * @example
 * ::: only-for javascript
 * ```js
 * const hot = new Handsontable(container, {
 *   data: getData(),
 *   autoLink: true,
 * });
 * ```
 * :::
 *
 * ::: only-for react
 * ```jsx
 * <HotTable
 *   data={getData()}
 *   autoLink={true}
 * />
 * ```
 * :::
 */
export declare class AutoLink extends BasePlugin {
    #private;
    /**
     * Returns the plugin key used to identify this plugin in Handsontable settings.
     */
    static get PLUGIN_KEY(): string;
    /**
     * Returns the priority order used to determine the order in which plugins are initialized.
     */
    static get PLUGIN_PRIORITY(): number;
    /**
     * Returns the license token of the plugin, its display name, where it is checked, and the tokens it
     * requires.
     */
    static get LICENSE(): import("../../utils/licenseCapabilities").PluginLicense;
    /**
     * Returns the default settings applied when the plugin is enabled without explicit configuration.
     */
    static get DEFAULT_SETTINGS(): {
        target: string;
        schemes: LinkScheme[];
        inline: boolean;
        strict: boolean;
        className: string;
    };
    /**
     * Returns an object of validator functions used to type-check each settings property at runtime.
     */
    static get SETTINGS_VALIDATORS(): {
        target: (value: unknown) => value is "_blank" | "_self";
        schemes: (value: unknown) => boolean;
        inline: (value: unknown) => value is boolean;
        strict: (value: unknown) => value is boolean;
        className: (value: unknown) => value is string;
    };
    /**
     * Checks if the plugin is enabled in the Handsontable settings.
     *
     * @returns {boolean}
     */
    isEnabled(): boolean;
    /**
     * Enables the plugin functionality for this Handsontable instance.
     */
    enablePlugin(): void;
    /**
     * Updates the plugin's state. This method is executed when `updateSettings()` is invoked with any
     * of the plugin's settings.
     */
    updatePlugin(): void;
    /**
     * Disables the plugin functionality for this Handsontable instance.
     */
    disablePlugin(): void;
    /**
     * Destroys the plugin instance.
     */
    destroy(): void;
}
