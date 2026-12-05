import { BasePlugin } from '../base';
import { LOADING_CLASS_NAME } from '../../helpers/constants';
/**
 * The built-in spinner, as markup.
 *
 * Hoisted out of `DEFAULT_SETTINGS` so `content.ts` can tell the default from a caller-supplied
 * icon and build the default as DOM nodes instead of parsing it. The string itself is unchanged and
 * still the option's documented default value, because `icon` is public API.
 */
export declare const DEFAULT_ICON = "<svg class=\"ht-loading__icon-svg\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" viewBox=\"0 0 16 16\"><path stroke=\"currentColor\" stroke-width=\"2\" d=\"M15 8a7 7 0 1 1-3.5-6.062\"></path></svg>";
export declare const PLUGIN_KEY = "loading";
export declare const PLUGIN_PRIORITY = 350;
export { LOADING_CLASS_NAME };
/**
 * @plugin Loading
 * @class Loading
 *
 * @description
 * The loading plugin provides a loading overlay system for Handsontable DataGrid using the Dialog plugin.
 * It displays a loading indicator with customizable title, icon, and description.
 *
 * In order to enable the loading mechanism, {@link Options#loading} option must be set to `true`.
 *
 * The loading overlay is a dialog, so enabling this plugin also turns the Dialog plugin on, without
 * changing the {@link Options#dialog} option. The Dialog plugin stays on while `loading` is on or the
 * `dialog` option is set, and turns off when neither holds.
 *
 * If you register modules one by one, register the Dialog plugin too: `new Handsontable()` throws an error
 * when the Loading plugin is registered without it.
 *
 * Calling `updateSettings()` with new `loading` options updates a visible loading overlay in place,
 * without hiding it.
 *
 * `isVisible()`, `hide()`, and `update()` act on the loading overlay only. A dialog your application shows
 * through the Dialog plugin is left alone, and `show()` replaces it with the loading overlay. When the
 * loading overlay is hidden through the Dialog plugin, the `afterLoadingHide` hook still fires.
 *
 * The plugin provides several configuration options to customize the loading behavior and appearance:
 * - `icon`: Loading icon to display HTML (as string) in svg format (default: `<svg ... />`).
 * - `title`: Loading title to display, rendered as text (default: 'Loading...').
 * - `description`: Loading description to display, rendered as text (default: '').
 *
 * `icon` is the only option written to the DOM as markup. `title` and `description` are escaped, so
 * markup passed in them shows up literally instead of being interpreted.
 *
 * @example
 *
 * ::: only-for javascript
 * ```js
 * // Enable loading plugin with default options
 * loading: true,
 *
 * // Enable loading plugin with custom configuration
 * loading: {
 *   icon: 'A custom loading icon in SVG format',
 *   title: 'Custom loading title',
 *   description: 'Custom loading description',
 * }
 *
 * // Access to loading plugin instance:
 * const loadingPlugin = hot.getPlugin('loading');
 *
 * // Show a loading programmatically:
 * loadingPlugin.show();
 *
 * // Hide the loading programmatically:
 * loadingPlugin.hide();
 *
 * // Check if dialog is visible:
 * const isVisible = loadingPlugin.isVisible();
 * ```
 * :::
 *
 * ::: only-for react
 * ```jsx
 * const MyComponent = () => {
 *   const hotRef = useRef(null);
 *
 *   useEffect(() => {
 *     const hot = hotRef.current.hotInstance;
 *     const loadingPlugin = hot.getPlugin('loading');
 *
 *     loadingPlugin.show();
 *   }, []);
 *
 *   return (
 *     <HotTable
 *       ref={hotRef}
 *       settings={{
 *         data: data,
 *         loading: {
 *           icon: 'A custom loading icon in SVG format',
 *           title: 'Custom loading title',
 *           description: 'Custom loading description',
 *         }
 *       }}
 *     />
 *   );
 * }
 * ```
 * :::
 *
 * ::: only-for angular
 * ```ts
 * hotSettings: Handsontable.GridSettings = {
 *   data: data,
 *   loading: {
 *     icon: 'A custom loading icon in SVG format',
 *     title: 'Custom loading title',
 *     description: 'Custom loading description',
 *   }
 * }
 * ```
 *
 * ```html
 * <hot-table
 *   [settings]="hotSettings">
 * </hot-table>
 * ```
 * :::
 */
export declare class Loading extends BasePlugin {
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
     * Returns the default settings applied when the plugin is enabled without explicit configuration.
     */
    static get DEFAULT_SETTINGS(): {
        icon: string;
        title: string | undefined;
        description: string;
    };
    /**
     * Returns an object of validator functions used to type-check each settings property at runtime.
     */
    static get SETTINGS_VALIDATORS(): {
        icon: (value: unknown) => value is string;
        title: (value: unknown) => value is string | undefined;
        description: (value: unknown) => value is string;
    };
    /**
     * Returns the list of plugin dependencies required before this plugin can be initialized.
     */
    static get PLUGIN_DEPS(): string[];
    /**
     * Returns the license token of the plugin, its display name, where it is checked, and the tokens it
     * requires.
     */
    static get LICENSE(): import("../../utils/licenseCapabilities").PluginLicense;
    /**
     * Check if the plugin is enabled in the handsontable settings.
     *
     * The loading indicator renders through the Dialog plugin, which is available on the main
     * Handsontable instance only. In a nested grid (the one the `handsontable`, `autocomplete`, and
     * `dropdown` cell types create) there is nothing to render into, so the plugin stays disabled
     * there.
     *
     * @returns {boolean}
     */
    isEnabled(): boolean;
    /**
     * Enable plugin for this Handsontable instance.
     */
    enablePlugin(): void;
    /**
     * Update plugin state after Handsontable settings update. The plugin stays enabled, so a loading
     * screen on screen stays there and shows the new options, and no `beforeLoadingHide` or
     * `afterLoadingHide` fires for it. Turning the option off goes through `disablePlugin()` instead,
     * which hides the screen.
     */
    updatePlugin(): void;
    /**
     * Disable plugin for this Handsontable instance. The plugin stops requiring the Dialog plugin, and the
     * Dialog plugin turns off too unless the `dialog` option keeps it on.
     */
    disablePlugin(): void;
    /**
     * Check if loading dialog is currently visible. A dialog the application shows with its own content does
     * not count.
     *
     * @returns {boolean}
     */
    isVisible(): boolean;
    /**
     * Show loading dialog with optional custom options. A dialog the application shows at that moment is
     * hidden first, and the loading screen takes its place.
     *
     * @param {object} options Custom loading options.
     * @param {string} options.icon Custom loading icon.
     * @param {string} options.title Custom loading title.
     * @param {string} options.description Custom loading description.
     */
    show(options?: {}): void;
    /**
     * Hide loading dialog. A dialog the application shows with its own content stays on screen.
     */
    hide(): void;
    /**
     * Update loading description without hiding/showing the dialog. The new options are kept for the next
     * `show()` when the loading screen is not on screen, and a dialog the application shows is left alone.
     *
     * @param {object} options Custom loading options.
     * @param {string} options.icon Custom loading icon.
     * @param {string} options.title Custom loading title.
     * @param {string} options.description Custom loading description.
     */
    update(options?: unknown): void;
    /**
     * Destroy plugin instance. The plugin stops requiring the Dialog plugin, so a plugin destroyed ahead of
     * the grid does not keep Dialog required; the next settings update turns Dialog off unless the `dialog`
     * option keeps it on. Dialog is not turned off here: during the grid's own teardown its data source is
     * already gone, and a direct disable would hide the dialog against it.
     */
    destroy(): void;
}
