import { BasePlugin } from '../base';
import type { SelectionState } from '../../selection/types';
export declare const PLUGIN_KEY = "dialog";
export declare const PLUGIN_PRIORITY = 360;
/**
 * @plugin Dialog
 * @class Dialog
 *
 * @description
 * The dialog plugin provides a modal dialog system for Handsontable DataGrid. It allows you to display custom content in modal dialogs
 * that overlay the table, providing a way to show notifications, error messages, loading indicators, or any other interactive content.
 *
 * In order to enable the dialog mechanism, {@link Options#dialog} option must be set to `true`.
 *
 * The plugin provides several configuration options to customize the dialog behavior and appearance:
 * - `template`: The template to use for the dialog (default: `null`). The error will be thrown when
 * the template is provided together with the `content` option.
 *   - `type`: The type of the template ('confirm')
 *   - `title`: The title of the dialog
 *   - `description`: The description of the dialog (default: '')
 *   - `buttons`: The buttons to display in the dialog (default: [])
 *     - `text`: The text of the button
 *     - `type`: The type of the button ('primary' | 'secondary')
 *     - `callback`: The callback to trigger when the button is clicked
 * - `content`: The string or HTMLElement content to display in the dialog (default: '')
 * - `customClassName`: Custom class name to apply to the dialog (default: '')
 * - `background`: Dialog background variant 'solid' | 'semi-transparent' (default: 'solid')
 * - `contentBackground`: Whether to show content background (default: false)
 * - `animation`: Whether to enable animations (default: true)
 * - `closable`: Whether the dialog can be closed (default: false)
 * - `a11y`: Object with accessibility options (default object below)
 *   - `role`: The role of the dialog ('dialog' | 'alertdialog') (default: 'dialog')
 *   - `ariaLabel`: The label of the dialog (default: 'Dialog')
 *   - `ariaLabelledby`: The ID of the element that labels the dialog (default: '')
 *   - `ariaDescribedby`: The ID of the element that describes the dialog (default: ''),
 *
 * The options above, set through the `dialog` option, apply to every dialog. The options you pass to `show()`
 * and `update()` apply on top of them. A `show()` without options shows the last dialog again, while a `show()`
 * that passes `content` or `template` describes a new dialog and takes nothing else from the last one. Calling
 * `updateSettings()` with new `dialog` options updates a visible dialog in place, without hiding it.
 *
 * @example
 *
 * ::: only-for javascript
 * ```js
 * // Enable dialog plugin with default options
 * dialog: true,
 *
 * // Enable dialog plugin with custom configuration
 * dialog: {
 *   content: 'Dialog content',
 *   customClassName: 'custom-dialog',
 *   background: 'semi-transparent',
 *   contentBackground: false,
 *   animation: false,
 *   closable: true,
 *   a11y: {
 *     role: 'dialog',
 *     ariaLabel: 'Dialog',
 *     ariaLabelledby: 'titleID',
 *     ariaDescribedby: 'descriptionID',
 *   }
 * }
 *
 * // Enable dialog plugin using prebuild templates
 * dialog: {
 *   template: {
 *     type: 'confirm',
 *     title: 'Confirm',
 *     description: 'This is a confirm',
 *     buttons: [
 *       {
 *         text: 'Ok',
 *         type: 'primary',
 *         callback: () => {
 *           console.log('Ok');
 *         }
 *       },
 *       {
 *         text: 'Cancel',
 *         type: 'secondary',
 *         callback: () => {
 *           console.log('Cancel');
 *         }
 *       },
 *     ],
 *   },
 * }
 *
 * // Access to dialog plugin instance:
 * const dialogPlugin = hot.getPlugin('dialog');
 *
 * // Show a dialog programmatically:
 * dialogPlugin.show({
 *    content: '<h2>Custom Dialog</h2><p>This is a custom dialog content.</p>',
 *    closable: true,
 * });
 *
 * // Hide the dialog programmatically:
 * dialogPlugin.hide();
 *
 * // Check if dialog is visible:
 * const isVisible = dialogPlugin.isVisible();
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
 *     const dialogPlugin = hot.getPlugin('dialog');
 *
 *     dialogPlugin.show({
 *       content: <div>
 *         <h2>React Dialog</h2>
 *         <p>Dialog content rendered with React</p>
 *       </div>,
 *       closable: true
 *     });
 *   }, []);
 *
 *   return (
 *     <HotTable
 *       ref={hotRef}
 *       settings={{
 *         data: data,
 *         dialog: {
 *           customClassName: 'react-dialog',
 *           closable: true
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
 *   dialog: {
 *     customClassName: 'angular-dialog',
 *     closable: true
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
export declare class Dialog extends BasePlugin {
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
        template: object | null;
        content: string;
        customClassName: string;
        background: string;
        contentBackground: boolean;
        animation: boolean;
        closable: boolean;
        a11y: {
            role: string;
            ariaLabel: string;
            ariaLabelledby: string;
            ariaDescribedby: string;
        };
    };
    /**
     * Returns validator functions for each plugin setting to verify their values are valid before applying them.
     */
    static get SETTINGS_VALIDATORS(): {
        template: (value: unknown) => boolean;
        content: (value: unknown) => value is string | HTMLElement | DocumentFragment;
        customClassName: (value: unknown) => value is string;
        background: (value: unknown) => boolean;
        contentBackground: (value: unknown) => value is boolean;
        animation: (value: unknown) => value is boolean;
        closable: (value: unknown) => value is boolean;
        a11y: (value: unknown) => boolean;
    };
    /**
     * Check if the plugin is enabled in the handsontable settings.
     *
     * The dialog renders into the `ht-overlay` element and registers a modal focus scope, and both
     * belong to the main Handsontable instance. In a nested grid (the one the `handsontable`,
     * `autocomplete`, and `dropdown` cell types create) neither exists, so the plugin stays disabled
     * there.
     *
     * The plugin is also enabled while another plugin requires it (the Loading plugin does, while it is
     * enabled), even when the `dialog` option is off.
     *
     * @returns {boolean}
     */
    isEnabled(): boolean;
    /**
     * Enable plugin for this Handsontable instance.
     */
    enablePlugin(): void;
    /**
     * Update plugin state after Handsontable settings update. The plugin stays enabled, so a dialog on
     * screen stays there and shows the new `dialog` options under the options it was shown with, and no
     * `beforeDialogHide` or `afterDialogHide` fires for it. A dialog whose description did not change is
     * not rendered again, and one that did keeps the focus on the same control. Turning the option off goes
     * through `disablePlugin()` instead, which hides the dialog.
     */
    updatePlugin(): void;
    /**
     * Updates the options the `dialog` setting configured. A plain object merges into the options
     * configured before, any other value resets them to the defaults. The options of a dialog on screen
     * stay applied on top of them.
     *
     * @private
     * @param {*} newSettings The value of the `dialog` setting.
     * @returns {*} The plugin settings now in force.
     */
    updatePluginSettings(newSettings: unknown): unknown;
    /**
     * Disable plugin for this Handsontable instance.
     */
    disablePlugin(): void;
    /**
     * Check if the dialog is currently visible.
     *
     * @returns {boolean} True if the dialog is visible, false otherwise.
     */
    isVisible(): boolean;
    /**
     * Show dialog with given configuration.
     * Displays the dialog with the specified content and options.
     *
     * A dialog visible already is updated with the options, or, when they name `content` or `template`, replaced by the
     * dialog they describe. A call made after the dialog hid shows a new dialog. When its options name `content` or
     * `template`, it starts from the {@link Options#dialog} options alone. Otherwise, it shows the last dialog again
     * with the options applied on top.
     *
     * @param {object} options Dialog configuration object containing content and display options.
     * @param {object} options.template The template to use for the dialog (default: `null`). An error is thrown when one
     * call (together with the `update()` calls for the same dialog), or the {@link Options#dialog} option alone, sets both
     * `template` and `content`. A `content` passed to this call replaces a `template` set in {@link Options#dialog}, and
     * the other way around.
     * @param {'confirm'} options.template.type The type of the template ('confirm').
     * @param {string} options.template.title The title of the dialog.
     * @param {string} options.template.description The description of the dialog. Default: ''.
     * @param {object[]} options.template.buttons The buttons to display in the dialog. Default: [].
     * @param {string} options.template.buttons.text The text of the button.
     * @param {'primary' | 'secondary'} options.template.buttons.type The type of the button.
     * @param {function(MouseEvent)} options.template.buttons.callback The callback to trigger when the button is clicked.
     * @param {string|HTMLElement|DocumentFragment} options.content The content to display in the dialog. Can be a string, HTMLElement, or DocumentFragment. Default: ''
     * @param {string} options.customClassName Custom CSS class name to apply to the dialog container. Default: ''
     * @param {'solid'|'semi-transparent'} options.background Dialog background variant. Default: 'solid'.
     * @param {boolean} options.contentBackground Whether to show content background. Default: false.
     * @param {boolean} options.animation Whether to enable animations when showing/hiding the dialog. Default: true.
     * @param {boolean} options.closable Whether the dialog can be closed by user interaction. Default: false.
     * @param {object} options.a11y Object with accessibility options.
     * @param {string} options.a11y.role The role of the dialog. Default: 'dialog'.
     * @param {string} options.a11y.ariaLabel The label of the dialog. Default: 'Dialog'.
     * @param {string} options.a11y.ariaLabelledby The ID of the element that labels the dialog. Default: ''.
     * @param {string} options.a11y.ariaDescribedby The ID of the element that describes the dialog. Default: ''.
     */
    show(options?: Record<string, unknown>): void;
    /**
     * Shows a dialog described by `options` alone over the configured options. Nothing of the last dialog
     * reaches it, including options an `update()` prepared for another dialog. A dialog on screen is
     * replaced. Loading shows its screen through it.
     *
     * @private
     * @param {object} options The complete description of the dialog.
     */
    _showDialog(options: Record<string, unknown>): void;
    /**
     * Registers a listener called after the dialog on screen got other content: a `show()` or an `update()`
     * that names `content` or `template` while a dialog is visible, or `_showDialog()`. Loading uses it to
     * learn that its screen was replaced.
     *
     * @private
     * @param {Function} listener The listener.
     */
    _addReplacedListener(listener: () => void): void;
    /**
     * Removes a listener `_addReplacedListener()` registered.
     *
     * @private
     * @param {Function} listener The listener.
     */
    _removeReplacedListener(listener: () => void): void;
    /**
     * Returns a copy of the selection the open dialog stashed and restores when it hides, or `null` when no
     * dialog is open or nothing was selected. A caller that switches the grid between data sets reads it when
     * the user leaves one under an open dialog: the grid shows no selection then, so its own capture records none.
     *
     * @private
     * @returns {object|null}
     */
    _getStashedSelection(): SelectionState | null;
    /**
     * Takes the selection the grid shows now as the one to restore when the dialog hides, and clears it
     * from the grid while the dialog stays open. The sheets bar calls it after a switch made under an
     * open dialog: the selection stashed when the dialog opened belongs to the sheet that was left, and
     * restoring it put that sheet's cells onto the arriving one.
     *
     * @private
     */
    _adoptViewSelection(): void;
    /**
     * Hide the currently open dialog.
     * Closes the dialog and restores the focus to the table.
     */
    hide(): void;
    /**
     * Update the dialog configuration.
     *
     * The first call after the dialog hid prepares a new dialog: when its options name `content` or `template`, it
     * starts from the {@link Options#dialog} options alone. Later calls add to that dialog.
     *
     * @param {object} options Dialog configuration object containing content and display options.
     * @param {object} options.template The template to use for the dialog (default: `null`). An error is thrown when one
     * dialog's own options (its `show()` and `update()` calls), or the {@link Options#dialog} option alone, set both
     * `template` and `content`. A `content` passed here replaces a `template` set in {@link Options#dialog}, and the
     * other way around.
     * @param {'confirm'} options.template.type The type of the template ('confirm').
     * @param {string} options.template.title The title of the dialog.
     * @param {string} options.template.description The description of the dialog. Default: ''.
     * @param {object[]} options.template.buttons The buttons to display in the dialog. Default: [].
     * @param {string} options.template.buttons.text The text of the button.
     * @param {'primary' | 'secondary'} options.template.buttons.type The type of the button.
     * @param {function(MouseEvent)} options.template.buttons.callback The callback to trigger when the button is clicked.
     * @param {string|HTMLElement|DocumentFragment} options.content The content to display in the dialog. Can be a string, HTMLElement, or DocumentFragment. Default: ''
     * @param {string} options.customClassName Custom CSS class name to apply to the dialog container. Default: ''
     * @param {'solid'|'semi-transparent'} options.background Dialog background variant. Default: 'solid'.
     * @param {boolean} options.contentBackground Whether to show content background. Default: false.
     * @param {boolean} options.animation Whether to enable animations when showing/hiding the dialog. Default: true.
     * @param {boolean} options.closable Whether the dialog can be closed by user interaction. Default: false.
     * @param {object} options.a11y Object with accessibility options.
     * @param {string} options.a11y.role The role of the dialog. Default: 'dialog'.
     * @param {string} options.a11y.ariaLabel The label of the dialog. Default: 'Dialog'.
     * @param {string} options.a11y.ariaLabelledby The ID of the element that labels the dialog. Default: ''.
     * @param {string} options.a11y.ariaDescribedby The ID of the element that describes the dialog. Default: ''.
     */
    update(options: Record<string, unknown>): void;
    /**
     * Re-renders the dialog on screen with `options` alone over the configured options, without telling the
     * replaced listeners. Loading updates its own screen through it, so its updates are not read as another
     * dialog taking the screen's place.
     *
     * @private
     * @param {object} options The complete description of the dialog.
     */
    _updateDialog(options: Record<string, unknown>): void;
    /**
     * Displays the alert dialog with the specified content.
     *
     * @param {string | { title: string, description: string }} message The message to display in the dialog.
     * Can be a string or an object with `title` and `description` properties.
     * @param {function(MouseEvent): void} [callback] The callback to trigger when the button is clicked. The dialog stays
     * open until you call {@link Dialog#hide}, usually from this callback.
     */
    showAlert(message?: string | Record<string, unknown>, callback?: (...args: unknown[]) => void): void;
    /**
     * Displays the confirm dialog with the specified content and options.
     *
     * @param {string | { title: string, description: string }} message The message to display in the dialog.
     * Can be a string or an object with `title` and `description` properties.
     * @param {function(MouseEvent): void} [onOk] The callback to trigger when the OK button is clicked.
     * @param {function(MouseEvent): void} [onCancel] The callback to trigger when the Cancel button is clicked.
     * The dialog stays open until you call {@link Dialog#hide}, usually from these callbacks.
     */
    showConfirm(message?: string | Record<string, unknown>, onOk?: (...args: unknown[]) => void, onCancel?: (...args: unknown[]) => void): void;
    /**
     * Focus the dialog.
     */
    focus(): void;
    /**
     * Destroy dialog and reset plugin state.
     */
    destroy(): void;
}
