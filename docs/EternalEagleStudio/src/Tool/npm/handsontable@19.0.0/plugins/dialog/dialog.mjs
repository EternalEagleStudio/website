function _check_private_redeclaration(obj, privateCollection) {
    if (privateCollection.has(obj)) {
        throw new TypeError("Cannot initialize the same private elements twice on an object");
    }
}
function _class_apply_descriptor_get(receiver, descriptor) {
    if (descriptor.get) {
        return descriptor.get.call(receiver);
    }
    return descriptor.value;
}
function _class_apply_descriptor_set(receiver, descriptor, value) {
    if (descriptor.set) {
        descriptor.set.call(receiver, value);
    } else {
        if (!descriptor.writable) {
            throw new TypeError("attempted to set read only private field");
        }
        descriptor.value = value;
    }
}
function _class_extract_field_descriptor(receiver, privateMap, action) {
    if (!privateMap.has(receiver)) {
        throw new TypeError("attempted to " + action + " private field on non-instance");
    }
    return privateMap.get(receiver);
}
function _class_private_field_get(receiver, privateMap) {
    var descriptor = _class_extract_field_descriptor(receiver, privateMap, "get");
    return _class_apply_descriptor_get(receiver, descriptor);
}
function _class_private_field_init(obj, privateMap, value) {
    _check_private_redeclaration(obj, privateMap);
    privateMap.set(obj, value);
}
function _class_private_field_set(receiver, privateMap, value) {
    var descriptor = _class_extract_field_descriptor(receiver, privateMap, "set");
    _class_apply_descriptor_set(receiver, descriptor, value);
    return value;
}
function _class_private_method_get(receiver, privateSet, fn) {
    if (!privateSet.has(receiver)) {
        throw new TypeError("attempted to get private field on non-instance");
    }
    return fn;
}
function _class_private_method_init(obj, privateSet) {
    _check_private_redeclaration(obj, privateSet);
    privateSet.add(obj);
}
function _get(target, property, receiver) {
    if (typeof Reflect !== "undefined" && Reflect.get) {
        _get = Reflect.get;
    } else {
        _get = function get(target, property, receiver) {
            var base = _super_prop_base(target, property);
            if (!base) return;
            var desc = Object.getOwnPropertyDescriptor(base, property);
            if (desc.get) {
                return desc.get.call(receiver || target);
            }
            return desc.value;
        };
    }
    return _get(target, property, receiver || target);
}
function _get_prototype_of(o) {
    _get_prototype_of = Object.setPrototypeOf ? Object.getPrototypeOf : function getPrototypeOf(o) {
        return o.__proto__ || Object.getPrototypeOf(o);
    };
    return _get_prototype_of(o);
}
function _super_prop_base(object, property) {
    while(!Object.prototype.hasOwnProperty.call(object, property)){
        object = _get_prototype_of(object);
        if (object === null) break;
    }
    return object;
}
import { BasePlugin } from '../base/index.mjs';
import { throwWithCause } from '../../helpers/errors.mjs';
import { warn } from '../../helpers/console.mjs';
import { DialogUI } from './ui.mjs';
import { isObject, isPlainObject } from '../../helpers/object.mjs';
import { isHTMLElement, isDocumentFragment, getDeepActiveElement } from '../../helpers/dom/element.mjs';
import { isButtonType } from '../../helpers/uiButton.mjs';
import { getSanitizer } from '../../utils/sanitizer.mjs';
import { isRootInstance } from '../../utils/rootInstance.mjs';
import * as C from '../../i18n/constants.mjs';
import { fitSelectionToGrid } from './selectionFit.mjs';
import { isSameDialogDescription } from './description.mjs';
import { LICENSE } from './feature.generated.mjs';
export const PLUGIN_KEY = 'dialog';
export const PLUGIN_PRIORITY = 360;
const SHORTCUTS_GROUP = PLUGIN_KEY;
const SHORTCUTS_CONTEXT_NAME = `plugin:${PLUGIN_KEY}`;
var /**
   * UI instance of the dialog plugin.
   *
   * @type {DialogUI}
   */ _ui = /*#__PURE__*/ new WeakMap(), /**
   * Flag indicating if dialog is currently visible.
   *
   * @type {boolean}
   */ _isVisible = /*#__PURE__*/ new WeakMap(), /**
   * Keeps the selection state that will be restored after the dialog is closed.
   *
   * @type {SelectionState | null}
   */ _selectionState = /*#__PURE__*/ new WeakMap(), /**
   * The valid options the `dialog` setting configured, merged across settings updates. Every dialog
   * starts from them.
   *
   * @type {object}
   */ _configuredOptions = /*#__PURE__*/ new WeakMap(), /**
   * The valid options of the last dialog: the options of its `show()` merged with every `update()` made
   * for it. They stay after the dialog hides, so `getSetting()` still reads them and a `show()` without
   * options shows the same dialog again.
   *
   * @type {object}
   */ _dialogOptions = /*#__PURE__*/ new WeakMap(), /**
   * Whether the next `show()` or `update()` begins a new dialog. It does after every hide. A call that
   * begins a new dialog and names `content` or `template` describes that dialog from scratch, so none of
   * the last dialog's options reach it.
   *
   * @type {boolean}
   */ _beginsNewDialog = /*#__PURE__*/ new WeakMap(), /**
   * The description the dialog UI was last rendered from, `null` before the first render.
   *
   * @type {object|null}
   */ _renderedDescription = /*#__PURE__*/ new WeakMap(), /**
   * The listeners `_addReplacedListener()` registered.
   *
   * @type {Set<Function>}
   */ _replacedListeners = /*#__PURE__*/ new WeakMap(), /**
   * Register shortcuts responsible for closing the dialog and navigating through the dialog.
   */ _registerShortcuts = /*#__PURE__*/ new WeakSet(), /**
   * Unregister shortcuts responsible for closing the dialog and navigating through the dialog.
   */ _unregisterShortcuts = /*#__PURE__*/ new WeakSet(), /**
   * Registers the focus scope for the dialog plugin.
   */ _registerFocusScope = /*#__PURE__*/ new WeakSet(), /**
   * Unregisters the focus scope for the dialog plugin.
   *
   * Nothing was registered on a non-root instance, where the plugin never enables and the
   * `FocusScopeManager` does not exist, so a direct `disablePlugin()` call there must not reach it.
   */ _unregisterFocusScope = /*#__PURE__*/ new WeakSet(), /**
   * Opens the dialog the options describe: shows its UI, takes the keyboard and stashes the selection.
   */ _openDialog = /*#__PURE__*/ new WeakSet(), /**
   * Replaces the dialog on screen with the one `options` describe from scratch, and tells the listeners
   * `_addReplacedListener()` registered. The dialog stays open, so no hide or show hook fires, and the
   * selection stashed when it opened is kept.
   *
   * @param {object} options The options of the new dialog.
   */ _replaceDialog = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether the dialog now renders other `content` or another `template` than the description it
   * rendered before. An option the call named but that changed nothing (an ignored value, or the same one)
   * does not count.
   *
   * @param {object} previous The description rendered before the call.
   * @returns {boolean}
   */ _showsOtherContent = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether the options name `content` or `template`, the two options that say what a dialog shows.
   *
   * @param {*} options The options to read.
   * @returns {boolean}
   */ _namesContentOrTemplate = /*#__PURE__*/ new WeakSet(), /**
   * Describes the dialog with `options` over `baseOptions` and the configured options, and renders it. Every
   * check that can throw runs before anything is stored, so a rejected call leaves the plugin as it was.
   * The UI is rendered again only when the description changed, and a dialog that held the focus keeps it
   * on the same control.
   *
   * @param {object} options The options of this call.
   * @param {object} baseOptions The dialog options the call adds to.
   */ _applyOptions = /*#__PURE__*/ new WeakSet(), /**
   * Hands the template to the dialog UI, or the default template when there is none. The UI rejects an
   * unknown template type by throwing before it changes anything.
   *
   * @param {*} templateValue The template option.
   */ _useTemplate = /*#__PURE__*/ new WeakSet(), /**
   * Returns where the focus sits inside the visible dialog: the index of the focused control among the
   * focusable elements, `-1` for any other element inside the dialog, and `null` when the dialog does not
   * hold the focus. Read before a render, which replaces the controls.
   *
   * @returns {number|null}
   */ _getFocusIndex = /*#__PURE__*/ new WeakSet(), /**
   * Puts the focus back after a render replaced the controls: on the control at the same index, else on the
   * first control, else on the dialog itself.
   *
   * @param {number} focusIndex The index `#getFocusIndex()` read before the render.
   */ _restoreFocus = /*#__PURE__*/ new WeakSet(), /**
   * Returns the keys of `options` that pass `SETTINGS_VALIDATORS`, and warns about each key that does not.
   *
   * @param {*} options The options to read.
   * @returns {object}
   */ _pickValidOptions = /*#__PURE__*/ new WeakSet(), /**
   * Stores the options of the dialog being described now over the configured ones as the plugin settings,
   * starting from the defaults, so an option neither of them names reads its default value.
   *
   * @returns {*} The plugin settings now in force.
   */ _composeSettings = /*#__PURE__*/ new WeakSet(), /**
   * Returns the options of one dialog: its own options over the configured ones. A dialog that names
   * `content` and no `template` is a content dialog, so a configured `template` does not reach it, and a
   * dialog that names `template` and no `content` does not get a configured `content`. A dialog that names
   * both, or a setting that configures both, keeps both, and `update()` throws for it.
   *
   * @param {object} dialogOptions The dialog's own options.
   * @returns {object}
   */ _describeDialog = /*#__PURE__*/ new WeakSet(), /**
   * Called after the rendering of the table is completed. It updates the width and
   * height of the dialog container to the same size as the table.
   */ _onAfterViewRender = /*#__PURE__*/ new WeakSet();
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
 */ export class Dialog extends BasePlugin {
    /**
   * Returns the plugin key used to identify this plugin in Handsontable settings.
   */ static get PLUGIN_KEY() {
        return PLUGIN_KEY;
    }
    /**
   * Returns the priority order used to determine the order in which plugins are initialized.
   */ static get PLUGIN_PRIORITY() {
        return PLUGIN_PRIORITY;
    }
    /**
   * Returns the license token of the plugin, its display name, where it is checked, and the tokens it
   * requires.
   */ static get LICENSE() {
        return LICENSE;
    }
    /**
   * Returns the default settings applied when the plugin is enabled without explicit configuration.
   */ static get DEFAULT_SETTINGS() {
        return {
            template: null,
            content: '',
            customClassName: '',
            background: 'solid',
            contentBackground: false,
            animation: true,
            closable: false,
            a11y: {
                role: 'dialog',
                ariaLabel: 'Dialog',
                ariaLabelledby: '',
                ariaDescribedby: ''
            }
        };
    }
    /**
   * Returns validator functions for each plugin setting to verify their values are valid before applying them.
   */ static get SETTINGS_VALIDATORS() {
        return {
            template: (value)=>value === null || isPlainObject(value) && typeof [
                    'alert',
                    'confirm'
                ].includes(String(value.type)) && typeof value.title === 'string' && (typeof value?.description === 'undefined' || typeof value?.description === 'string') && (typeof value?.buttons === 'undefined' || Array.isArray(value?.buttons) && value.buttons.every((item)=>isPlainObject(item) && typeof item.text === 'string' && isButtonType(item.type) && (typeof item.callback === 'undefined' || typeof item.callback === 'function'))),
            content: (value)=>typeof value === 'string' || isHTMLElement(value) || // Realm-safe: a grid inside an iframe builds its nodes from the iframe's document.
                isDocumentFragment(value),
            customClassName: (value)=>typeof value === 'string',
            background: (value)=>typeof value === 'string' && [
                    'solid',
                    'semi-transparent'
                ].includes(value),
            contentBackground: (value)=>typeof value === 'boolean',
            animation: (value)=>typeof value === 'boolean',
            closable: (value)=>typeof value === 'boolean',
            a11y: (value)=>isPlainObject(value) && (typeof value?.role === 'undefined' || typeof value?.role === 'string' && [
                    'dialog',
                    'alertdialog'
                ].includes(value.role)) && (typeof value?.ariaLabel === 'undefined' || typeof value?.ariaLabel === 'string') && (typeof value?.ariaLabelledby === 'undefined' || typeof value?.ariaLabelledby === 'string') && (typeof value?.ariaDescribedby === 'undefined' || typeof value?.ariaDescribedby === 'string')
        };
    }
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
   */ isEnabled() {
        return isRootInstance(this.hot) && (!!this.hot.getSettings()[PLUGIN_KEY] || this.hot._isPluginRequired(PLUGIN_KEY));
    }
    /**
   * Enable plugin for this Handsontable instance.
   */ enablePlugin() {
        if (this.enabled) {
            return;
        }
        if (!_class_private_field_get(this, _ui)) {
            _class_private_field_set(this, _ui, new DialogUI({
                overlayContainer: this.hot.rootOverlaysElement,
                sanitizer: getSanitizer(this.hot),
                warnScope: this.hot.rootElement,
                isRtl: this.hot.isRtl()
            }));
        }
        _class_private_method_get(this, _registerShortcuts, registerShortcuts).call(this);
        _class_private_method_get(this, _registerFocusScope, registerFocusScope).call(this);
        // The dialog renders in the overlays layer (`ht-overlay`), a fixed internal element like the
        // grid — not a layout slot. The UI's `install` already appended its container into that element,
        // so there is nothing to register with the layout manager.
        this.addHook('afterViewRender', ()=>_class_private_method_get(this, _onAfterViewRender, onAfterViewRender).call(this));
        super.enablePlugin();
    }
    /**
   * Update plugin state after Handsontable settings update. The plugin stays enabled, so a dialog on
   * screen stays there and shows the new `dialog` options under the options it was shown with, and no
   * `beforeDialogHide` or `afterDialogHide` fires for it. A dialog whose description did not change is
   * not rendered again, and one that did keeps the focus on the same control. Turning the option off goes
   * through `disablePlugin()` instead, which hides the dialog.
   */ updatePlugin() {
        if (this.isVisible()) {
            this.update({});
        }
        super.updatePlugin();
    }
    /**
   * Updates the options the `dialog` setting configured. A plain object merges into the options
   * configured before, any other value resets them to the defaults. The options of a dialog on screen
   * stay applied on top of them.
   *
   * @private
   * @param {*} newSettings The value of the `dialog` setting.
   * @returns {*} The plugin settings now in force.
   */ updatePluginSettings(newSettings) {
        _class_private_field_set(this, _configuredOptions, isPlainObject(newSettings) ? {
            ..._class_private_field_get(this, _configuredOptions),
            ..._class_private_method_get(this, _pickValidOptions, pickValidOptions).call(this, newSettings)
        } : {});
        return _class_private_method_get(this, _composeSettings, composeSettings).call(this);
    }
    /**
   * Disable plugin for this Handsontable instance.
   */ disablePlugin() {
        this.hide();
        _class_private_method_get(this, _unregisterShortcuts, unregisterShortcuts).call(this);
        _class_private_method_get(this, _unregisterFocusScope, unregisterFocusScope).call(this);
        // The dialog owns its element in the overlays layer (no layout slot to remove from), so detach
        // it here and drop the UI; `enablePlugin` rebuilds it when the plugin is re-enabled.
        _class_private_field_get(this, _ui)?.destroyDialog();
        _class_private_field_set(this, _ui, null);
        _class_private_field_set(this, _renderedDescription, null);
        super.disablePlugin();
    }
    /**
   * Check if the dialog is currently visible.
   *
   * @returns {boolean} True if the dialog is visible, false otherwise.
   */ isVisible() {
        return _class_private_field_get(this, _isVisible);
    }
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
   */ show(options = {}) {
        if (!this.enabled) {
            return;
        }
        if (this.isVisible()) {
            if (_class_private_method_get(this, _namesContentOrTemplate, namesContentOrTemplate).call(this, options)) {
                _class_private_method_get(this, _replaceDialog, replaceDialog).call(this, options);
            } else {
                this.update(options);
            }
            return;
        }
        this.hot.runHooks('beforeDialogShow');
        this.update(options);
        _class_private_method_get(this, _openDialog, openDialog).call(this);
    }
    /**
   * Shows a dialog described by `options` alone over the configured options. Nothing of the last dialog
   * reaches it, including options an `update()` prepared for another dialog. A dialog on screen is
   * replaced. Loading shows its screen through it.
   *
   * @private
   * @param {object} options The complete description of the dialog.
   */ _showDialog(options) {
        if (!this.enabled) {
            return;
        }
        if (this.isVisible()) {
            _class_private_method_get(this, _replaceDialog, replaceDialog).call(this, options);
            return;
        }
        this.hot.runHooks('beforeDialogShow');
        _class_private_method_get(this, _applyOptions, applyOptions).call(this, options, {});
        _class_private_method_get(this, _openDialog, openDialog).call(this);
    }
    /**
   * Registers a listener called after the dialog on screen got other content: a `show()` or an `update()`
   * that names `content` or `template` while a dialog is visible, or `_showDialog()`. Loading uses it to
   * learn that its screen was replaced.
   *
   * @private
   * @param {Function} listener The listener.
   */ _addReplacedListener(listener) {
        _class_private_field_get(this, _replacedListeners).add(listener);
    }
    /**
   * Removes a listener `_addReplacedListener()` registered.
   *
   * @private
   * @param {Function} listener The listener.
   */ _removeReplacedListener(listener) {
        _class_private_field_get(this, _replacedListeners).delete(listener);
    }
    /**
   * Returns a copy of the selection the open dialog stashed and restores when it hides, or `null` when no
   * dialog is open or nothing was selected. A caller that switches the grid between data sets reads it when
   * the user leaves one under an open dialog: the grid shows no selection then, so its own capture records none.
   *
   * @private
   * @returns {object|null}
   */ _getStashedSelection() {
        const state = _class_private_field_get(this, _selectionState);
        if (!this.isVisible() || !state || state.ranges.length === 0 || !state.activeRange) {
            return null;
        }
        return {
            ...state,
            ranges: state.ranges.map((range)=>range.clone()),
            activeRange: state.activeRange.clone()
        };
    }
    /**
   * Takes the selection the grid shows now as the one to restore when the dialog hides, and clears it
   * from the grid while the dialog stays open. The sheets bar calls it after a switch made under an
   * open dialog: the selection stashed when the dialog opened belongs to the sheet that was left, and
   * restoring it put that sheet's cells onto the arriving one.
   *
   * @private
   */ _adoptViewSelection() {
        if (!this.isVisible()) {
            return;
        }
        _class_private_field_set(this, _selectionState, this.hot.selection.exportSelection());
        this.hot.deselectCell();
    }
    /**
   * Hide the currently open dialog.
   * Closes the dialog and restores the focus to the table.
   */ hide() {
        if (!this.isVisible()) {
            return;
        }
        this.hot.runHooks('beforeDialogHide');
        _class_private_field_get(this, _ui).hideDialog(this.getSetting('animation'));
        _class_private_field_set(this, _isVisible, false);
        this.hot.getFocusScopeManager().deactivateScope(PLUGIN_KEY);
        _class_private_field_set(this, _beginsNewDialog, true);
        const state = _class_private_field_get(this, _selectionState) && _class_private_field_get(this, _selectionState).ranges.length > 0 ? fitSelectionToGrid(_class_private_field_get(this, _selectionState), this.hot.countRows(), this.hot.countCols()) : null;
        if (state) {
            this.hot.selection.importSelection(state);
        }
        this.hot.view.render();
        _class_private_field_set(this, _selectionState, null);
        this.hot.runHooks('afterDialogHide');
    }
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
   */ update(options) {
        if (!this.enabled) {
            return;
        }
        const startsFromScratch = _class_private_field_get(this, _beginsNewDialog) && _class_private_method_get(this, _namesContentOrTemplate, namesContentOrTemplate).call(this, options);
        const shown = this.isVisible() ? _class_private_field_get(this, _renderedDescription) : null;
        _class_private_method_get(this, _applyOptions, applyOptions).call(this, options, startsFromScratch ? {} : _class_private_field_get(this, _dialogOptions));
        if (shown !== null && _class_private_method_get(this, _showsOtherContent, showsOtherContent).call(this, shown)) {
            _class_private_field_get(this, _replacedListeners).forEach((listener)=>listener());
        }
    }
    /**
   * Re-renders the dialog on screen with `options` alone over the configured options, without telling the
   * replaced listeners. Loading updates its own screen through it, so its updates are not read as another
   * dialog taking the screen's place.
   *
   * @private
   * @param {object} options The complete description of the dialog.
   */ _updateDialog(options) {
        if (!this.enabled || !this.isVisible()) {
            return;
        }
        _class_private_method_get(this, _applyOptions, applyOptions).call(this, options, {});
    }
    /**
   * Displays the alert dialog with the specified content.
   *
   * @param {string | { title: string, description: string }} message The message to display in the dialog.
   * Can be a string or an object with `title` and `description` properties.
   * @param {function(MouseEvent): void} [callback] The callback to trigger when the button is clicked. The dialog stays
   * open until you call {@link Dialog#hide}, usually from this callback.
   */ showAlert(message, callback) {
        const { title = 'Alert', description } = isObject(message) ? message : {
            title: message
        };
        this.show({
            template: {
                type: 'confirm',
                title,
                description,
                buttons: [
                    {
                        text: this.hot.getTranslatedPhrase(C.OK),
                        type: 'primary',
                        callback: (...args)=>callback?.(...args)
                    }
                ]
            },
            contentBackground: false,
            background: 'solid',
            animation: true,
            closable: false
        });
    }
    /**
   * Displays the confirm dialog with the specified content and options.
   *
   * @param {string | { title: string, description: string }} message The message to display in the dialog.
   * Can be a string or an object with `title` and `description` properties.
   * @param {function(MouseEvent): void} [onOk] The callback to trigger when the OK button is clicked.
   * @param {function(MouseEvent): void} [onCancel] The callback to trigger when the Cancel button is clicked.
   * The dialog stays open until you call {@link Dialog#hide}, usually from these callbacks.
   */ showConfirm(message, onOk, onCancel) {
        const { title = 'Confirm', description } = isObject(message) ? message : {
            title: message
        };
        this.show({
            template: {
                type: 'confirm',
                title,
                description,
                buttons: [
                    {
                        text: this.hot.getTranslatedPhrase(C.CANCEL),
                        type: 'secondary',
                        callback: (...args)=>onCancel?.(...args)
                    },
                    {
                        text: this.hot.getTranslatedPhrase(C.OK),
                        type: 'primary',
                        callback: (...args)=>onOk?.(...args)
                    }
                ]
            },
            contentBackground: true,
            background: 'semi-transparent',
            animation: true,
            closable: false
        });
    }
    /**
   * Focus the dialog.
   */ focus() {
        _class_private_field_get(this, _ui).focusDialog();
    }
    /**
   * Destroy dialog and reset plugin state.
   */ destroy() {
        _class_private_field_get(this, _ui)?.destroyDialog();
        _class_private_field_set(this, _ui, null);
        _class_private_field_set(this, _isVisible, false);
        _class_private_field_set(this, _selectionState, null);
        _class_private_field_set(this, _configuredOptions, {});
        _class_private_field_set(this, _dialogOptions, {});
        _class_private_field_set(this, _renderedDescription, null);
        _class_private_field_get(this, _replacedListeners).clear();
        super.destroy();
    }
    constructor(...args){
        super(...args), _class_private_method_init(this, _registerShortcuts), _class_private_method_init(this, _unregisterShortcuts), _class_private_method_init(this, _registerFocusScope), _class_private_method_init(this, _unregisterFocusScope), _class_private_method_init(this, _openDialog), _class_private_method_init(this, _replaceDialog), _class_private_method_init(this, _showsOtherContent), _class_private_method_init(this, _namesContentOrTemplate), _class_private_method_init(this, _applyOptions), _class_private_method_init(this, _useTemplate), _class_private_method_init(this, _getFocusIndex), _class_private_method_init(this, _restoreFocus), _class_private_method_init(this, _pickValidOptions), _class_private_method_init(this, _composeSettings), _class_private_method_init(this, _describeDialog), _class_private_method_init(this, _onAfterViewRender), _class_private_field_init(this, _ui, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _isVisible, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _selectionState, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _configuredOptions, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _dialogOptions, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _beginsNewDialog, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _renderedDescription, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _replacedListeners, {
            writable: true,
            value: void 0
        }), _class_private_field_set(this, _ui, null), _class_private_field_set(this, _isVisible, false), _class_private_field_set(this, _selectionState, null), _class_private_field_set(this, _configuredOptions, {}), _class_private_field_set(this, _dialogOptions, {}), _class_private_field_set(this, _beginsNewDialog, true), _class_private_field_set(this, _renderedDescription, null), _class_private_field_set(this, _replacedListeners, new Set());
    }
}
function registerShortcuts() {
    const manager = this.hot.getShortcutManager();
    const pluginContext = manager.getContext(SHORTCUTS_CONTEXT_NAME) ?? manager.addContext(SHORTCUTS_CONTEXT_NAME);
    pluginContext.addShortcut({
        keys: [
            [
                'Escape'
            ]
        ],
        callback: ()=>{
            this.hide();
        },
        runOnlyIf: ()=>_class_private_field_get(this, _isVisible) && Boolean(this.getSetting('closable')),
        group: SHORTCUTS_GROUP
    });
    pluginContext.addShortcut({
        keys: [
            [
                'Shift',
                'Tab'
            ],
            [
                'Tab'
            ]
        ],
        preventDefault: false,
        callback: (event)=>{
            this.hot._registerTimeout(()=>{
                if (event.shiftKey) {
                    this.hot.runHooks('dialogFocusPreviousElement');
                } else {
                    this.hot.runHooks('dialogFocusNextElement');
                }
            });
        },
        group: SHORTCUTS_GROUP
    });
}
function unregisterShortcuts() {
    const shortcutManager = this.hot.getShortcutManager();
    const pluginContext = shortcutManager.getContext(SHORTCUTS_CONTEXT_NAME);
    pluginContext?.removeShortcutsByGroup(SHORTCUTS_GROUP);
}
function registerFocusScope() {
    this.hot.getFocusScopeManager().registerScope(PLUGIN_KEY, _class_private_field_get(this, _ui).getContainer(), {
        shortcutsContextName: SHORTCUTS_CONTEXT_NAME,
        type: 'modal',
        runOnlyIf: ()=>this.isVisible(),
        onActivate: (focusSource)=>{
            const isListening = this.hot.isListening();
            const focusableElements = _class_private_field_get(this, _ui).getFocusableElements();
            if (focusableElements.length > 0) {
                if (focusSource === 'tab_from_above') {
                    focusableElements[0]?.focus();
                } else if (focusSource === 'tab_from_below') {
                    focusableElements[focusableElements.length - 1]?.focus();
                } else if (focusSource === 'unknown' && isListening) {
                    // `show()` activates the scope without a source, so it arrives as `unknown`. Without
                    // this branch a template that reports focusable elements (`confirm`) left the focus
                    // on the grid behind the open modal - the fallback below is unreachable here.
                    //
                    // Matched on `unknown` rather than written as a bare `else`, which would also catch
                    // `click`. A click on a NON-focusable part of the dialog (its title, say) sends no
                    // focus event of its own, so with the scope deactivated - the user clicked outside
                    // the open modal first - it reaches here as `click` and would move the focus the user
                    // did not ask to move. A click on a focusable element never gets this far: its own
                    // focus event activates the scope first, and `activateScope` then returns early.
                    focusableElements[0]?.focus();
                }
            } else if (focusSource !== 'tab_from_above' && focusSource !== 'tab_from_below' && isListening && !_class_private_field_get(this, _ui).getContainer().contains(this.hot.rootDocument.activeElement)) {
                _class_private_field_get(this, _ui).getContainer().focus();
            }
            if (isListening) {
                this.hot.runHooks('afterDialogFocus', focusSource === 'unknown' ? 'show' : focusSource);
            }
        }
    });
}
function unregisterFocusScope() {
    if (!isRootInstance(this.hot)) {
        return;
    }
    this.hot.getFocusScopeManager().unregisterScope(PLUGIN_KEY);
}
function openDialog() {
    _class_private_field_get(this, _ui).showDialog(this.getSetting('animation'));
    _class_private_field_set(this, _isVisible, true);
    this.hot.getFocusScopeManager().activateScope(PLUGIN_KEY);
    _class_private_field_set(this, _selectionState, this.hot.selection.exportSelection());
    this.hot.deselectCell();
    this.hot.runHooks('afterDialogShow');
}
function replaceDialog(options) {
    _class_private_method_get(this, _applyOptions, applyOptions).call(this, options, {});
    _class_private_field_get(this, _replacedListeners).forEach((listener)=>listener());
}
function showsOtherContent(previous) {
    const current = _class_private_field_get(this, _renderedDescription);
    return current !== null && (!isSameDialogDescription(previous.content, current.content) || !isSameDialogDescription(previous.template, current.template));
}
function namesContentOrTemplate(options) {
    return isPlainObject(options) && ('content' in options || 'template' in options);
}
function applyOptions(options, baseOptions) {
    const dialogOptions = {
        ...baseOptions,
        ..._class_private_method_get(this, _pickValidOptions, pickValidOptions).call(this, options)
    };
    const described = {
        ...Dialog.DEFAULT_SETTINGS,
        ..._class_private_method_get(this, _describeDialog, describeDialog).call(this, dialogOptions)
    };
    if (described.template !== Dialog.DEFAULT_SETTINGS.template && described.content !== Dialog.DEFAULT_SETTINGS.content) {
        throwWithCause('The `template` option cannot be used together with the `content` option.');
    }
    const isChanged = _class_private_field_get(this, _renderedDescription) === null || !isSameDialogDescription(described, _class_private_field_get(this, _renderedDescription));
    const focusIndex = isChanged ? _class_private_method_get(this, _getFocusIndex, getFocusIndex).call(this) : null;
    if (isChanged) {
        _class_private_method_get(this, _useTemplate, useTemplate).call(this, described.template);
    }
    _class_private_field_set(this, _dialogOptions, dialogOptions);
    _class_private_field_set(this, _beginsNewDialog, false);
    _class_private_method_get(this, _composeSettings, composeSettings).call(this);
    if (!isChanged) {
        return;
    }
    _class_private_field_get(this, _ui).updateDialog({
        isVisible: this.isVisible(),
        content: this.getSetting('content'),
        customClassName: this.getSetting('customClassName'),
        background: this.getSetting('background'),
        contentBackground: this.getSetting('contentBackground'),
        animation: this.getSetting('animation'),
        a11y: this.getSetting('a11y')
    });
    _class_private_field_set(this, _renderedDescription, described);
    if (focusIndex !== null) {
        _class_private_method_get(this, _restoreFocus, restoreFocus).call(this, focusIndex);
    }
}
function useTemplate(templateValue) {
    if (templateValue) {
        const template = templateValue;
        // `id` is assigned AFTER the spread on purpose. The template interpolates it into the `id`
        // attribute of its title and description elements, so a caller-supplied `template.id`
        // carrying a quote used to break out of that attribute. A benign custom value was no good
        // either: two grids configured with the same one emitted duplicate element ids into a single
        // document. The grid's own GUID always wins, and it cannot collide.
        _class_private_field_get(this, _ui).useTemplate(template.type, {
            ...template,
            id: this.hot.guid
        });
    } else {
        _class_private_field_get(this, _ui).useDefaultTemplate();
    }
}
function getFocusIndex() {
    if (!this.isVisible()) {
        return null;
    }
    const activeElement = getDeepActiveElement(this.hot.rootDocument);
    if (activeElement === null || !_class_private_field_get(this, _ui).getContainer().contains(activeElement)) {
        return null;
    }
    return _class_private_field_get(this, _ui).getFocusableElements().indexOf(activeElement);
}
function restoreFocus(focusIndex) {
    const focusableElements = _class_private_field_get(this, _ui).getFocusableElements();
    const target = focusableElements[focusIndex] ?? focusableElements[0] ?? _class_private_field_get(this, _ui).getContainer();
    target.focus();
}
function pickValidOptions(options) {
    const validOptions = {};
    if (!isPlainObject(options)) {
        return validOptions;
    }
    const validators = Dialog.SETTINGS_VALIDATORS;
    Object.keys(validators).forEach((key)=>{
        if (!(key in options)) {
            return;
        }
        if (validators[key](options[key]) === false) {
            warn(`${this.pluginName} Plugin: "${key}" option is not valid and it will be ignored.`);
            return;
        }
        validOptions[key] = options[key];
    });
    return validOptions;
}
function composeSettings() {
    _get(_get_prototype_of(Dialog.prototype), "updatePluginSettings", this).call(this, null);
    return _get(_get_prototype_of(Dialog.prototype), "updatePluginSettings", this).call(this, _class_private_method_get(this, _describeDialog, describeDialog).call(this, _class_private_field_get(this, _dialogOptions)));
}
function describeDialog(dialogOptions) {
    const configuredOptions = {
        ..._class_private_field_get(this, _configuredOptions)
    };
    const namesContent = 'content' in dialogOptions;
    const namesTemplate = 'template' in dialogOptions;
    if (namesContent && !namesTemplate) {
        delete configuredOptions.template;
    }
    if (namesTemplate && !namesContent) {
        delete configuredOptions.content;
    }
    return {
        ...configuredOptions,
        ...dialogOptions
    };
}
function onAfterViewRender() {
    const { view } = this.hot;
    const width = view.isHorizontallyScrollableByWindow() ? view.getTotalTableWidth() : view.getWorkspaceWidth();
    _class_private_field_get(this, _ui).updateWidth(width);
}
