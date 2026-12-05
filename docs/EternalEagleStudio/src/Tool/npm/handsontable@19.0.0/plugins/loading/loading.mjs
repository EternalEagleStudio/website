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
import { BasePlugin } from '../base/index.mjs';
import { loadingContent } from './content.mjs';
import { getSanitizer } from '../../utils/sanitizer.mjs';
import * as C from '../../i18n/constants.mjs';
import { isRootInstance } from '../../utils/rootInstance.mjs';
import { LOADING_CLASS_NAME } from '../../helpers/constants.mjs';
import { LICENSE, PLUGIN_DEPS } from './feature.generated.mjs';
/**
 * The built-in spinner, as markup.
 *
 * Hoisted out of `DEFAULT_SETTINGS` so `content.ts` can tell the default from a caller-supplied
 * icon and build the default as DOM nodes instead of parsing it. The string itself is unchanged and
 * still the option's documented default value, because `icon` is public API.
 */ // eslint-disable-next-line max-len
export const DEFAULT_ICON = `<svg class="${LOADING_CLASS_NAME}__icon-svg" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 16 16"><path stroke="currentColor" stroke-width="2" d="M15 8a7 7 0 1 1-3.5-6.062"></path></svg>`;
export const PLUGIN_KEY = 'loading';
export const PLUGIN_PRIORITY = 350;
export { LOADING_CLASS_NAME };
var /**
   * Dialog instance reference.
   *
   * @type {Dialog|null}
   */ _dialogPlugin = /*#__PURE__*/ new WeakMap(), /**
   * Whether the dialog on screen is the loading screen this plugin showed. The dialog is a surface an
   * application uses too, so its visibility alone says nothing about the loading screen.
   *
   * @type {boolean}
   */ _ownsDialog = /*#__PURE__*/ new WeakMap(), /**
   * The content element the last description used, with the values it was built from. The Dialog plugin
   * compares content elements by identity, so a new element for the same values would re-render the shown
   * screen (and restart the spinner) on every settings re-send.
   *
   * @type {{ element: HTMLElement, inputs: unknown[] } | null}
   */ _content = /*#__PURE__*/ new WeakMap(), /**
   * Builds the complete description of the loading screen the Dialog plugin shows: its content, class
   * name, background and accessibility options.
   *
   * @returns {LoadingDialogOptions}
   */ _describeDialog = /*#__PURE__*/ new WeakSet(), /**
   * Handle dialog focus event.
   *
   * The hook fires for every dialog on the grid, so it acts only while the dialog is the loading screen
   * this plugin showed. A loading screen always renders through the `content` option, so it reports no
   * focusable elements and nothing inside it can take the focus - putting it on the container is what
   * lets a screen reader announce the dialog. Any other dialog keeps the focus the Dialog plugin gave it:
   * a `template` dialog has just focused its first button, and pulling the focus back onto the container
   * would leave the buttons unannounced. The ownership flag is set before the dialog shows, because the
   * hook fires from inside `show()`.
   */ _onAfterDialogFocus = /*#__PURE__*/ new WeakMap(), /**
   * Handle a dialog that replaced the loading screen while it was on screen: the application showed its own
   * dialog (`dialog.show()` with `content` or `template`, `showAlert()`, `showConfirm()`, the ExportFile
   * progress dialog). The loading screen is gone, so the plugin gives the dialog up and fires
   * `afterLoadingHide`, and its `hide()` and `update()` then leave the new dialog alone.
   */ _onDialogReplaced = /*#__PURE__*/ new WeakMap(), /**
   * Handle dialog hide event. A loading screen that something other than this plugin hid (`dialog.hide()`,
   * Escape on a closable dialog, the Dialog plugin turned off) is over, so the plugin gives the dialog up
   * and fires `afterLoadingHide` for it. `beforeLoadingHide` does not fire there, because such a hide cannot
   * be vetoed. `hide()` gives the dialog up before it hides it, so its own hide fires the hook once.
   */ _onAfterDialogHide = /*#__PURE__*/ new WeakMap();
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
 */ export class Loading extends BasePlugin {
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
   * Returns the default settings applied when the plugin is enabled without explicit configuration.
   */ static get DEFAULT_SETTINGS() {
        return {
            icon: DEFAULT_ICON,
            title: undefined,
            description: ''
        };
    }
    /**
   * Returns an object of validator functions used to type-check each settings property at runtime.
   */ static get SETTINGS_VALIDATORS() {
        return {
            icon: (value)=>typeof value === 'string',
            title: (value)=>typeof value === 'string' || value === undefined,
            description: (value)=>typeof value === 'string'
        };
    }
    /**
   * Returns the list of plugin dependencies required before this plugin can be initialized.
   */ static get PLUGIN_DEPS() {
        return [
            ...PLUGIN_DEPS
        ];
    }
    /**
   * Returns the license token of the plugin, its display name, where it is checked, and the tokens it
   * requires.
   */ static get LICENSE() {
        return LICENSE;
    }
    /**
   * Check if the plugin is enabled in the handsontable settings.
   *
   * The loading indicator renders through the Dialog plugin, which is available on the main
   * Handsontable instance only. In a nested grid (the one the `handsontable`, `autocomplete`, and
   * `dropdown` cell types create) there is nothing to render into, so the plugin stays disabled
   * there.
   *
   * @returns {boolean}
   */ isEnabled() {
        return isRootInstance(this.hot) && !!this.hot.getSettings()[PLUGIN_KEY];
    }
    /**
   * Enable plugin for this Handsontable instance.
   */ enablePlugin() {
        if (this.enabled) {
            return;
        }
        if (_class_private_field_get(this, _dialogPlugin) === null) {
            _class_private_field_set(this, _dialogPlugin, this.hot.getPlugin('dialog'));
        }
        this.hot._requirePlugin('dialog', this);
        if (_class_private_field_get(this, _dialogPlugin) && !_class_private_field_get(this, _dialogPlugin).enabled) {
            const dialogSetting = this.hot.getSettings().dialog;
            if (!dialogSetting) {
                _class_private_field_get(this, _dialogPlugin).updatePluginSettings(dialogSetting);
            }
            _class_private_field_get(this, _dialogPlugin).enablePlugin();
        }
        // Registered on every enable, not only on the first: disabling the plugin removes its hooks
        // while the dialog reference above survives, so a hook inside that branch would be gone
        // after the first updateSettings.
        this.addHook('afterDialogFocus', _class_private_field_get(this, _onAfterDialogFocus));
        this.addHook('afterDialogHide', _class_private_field_get(this, _onAfterDialogHide));
        _class_private_field_get(this, _dialogPlugin)?._addReplacedListener(_class_private_field_get(this, _onDialogReplaced));
        super.enablePlugin();
    }
    /**
   * Update plugin state after Handsontable settings update. The plugin stays enabled, so a loading
   * screen on screen stays there and shows the new options, and no `beforeLoadingHide` or
   * `afterLoadingHide` fires for it. Turning the option off goes through `disablePlugin()` instead,
   * which hides the screen.
   */ updatePlugin() {
        if (this.isVisible()) {
            this.update({});
        }
        super.updatePlugin();
    }
    /**
   * Disable plugin for this Handsontable instance. The plugin stops requiring the Dialog plugin, and the
   * Dialog plugin turns off too unless the `dialog` option keeps it on.
   */ disablePlugin() {
        this.hide();
        _class_private_field_get(this, _dialogPlugin)?._removeReplacedListener(_class_private_field_get(this, _onDialogReplaced));
        this.hot?._releasePlugin('dialog', this);
        if (_class_private_field_get(this, _dialogPlugin)?.enabled && !_class_private_field_get(this, _dialogPlugin).isEnabled()) {
            _class_private_field_get(this, _dialogPlugin).disablePlugin();
        }
        super.disablePlugin();
    }
    /**
   * Check if loading dialog is currently visible. A dialog the application shows with its own content does
   * not count.
   *
   * @returns {boolean}
   */ isVisible() {
        return _class_private_field_get(this, _ownsDialog) && (_class_private_field_get(this, _dialogPlugin)?.isVisible() ?? false);
    }
    /**
   * Show loading dialog with optional custom options. A dialog the application shows at that moment is
   * hidden first, and the loading screen takes its place.
   *
   * @param {object} options Custom loading options.
   * @param {string} options.icon Custom loading icon.
   * @param {string} options.title Custom loading title.
   * @param {string} options.description Custom loading description.
   */ show(options = {}) {
        if (!this.isEnabled() || !_class_private_field_get(this, _dialogPlugin)?.enabled) {
            return;
        }
        if (this.isVisible()) {
            this.update(options);
            return;
        }
        const shouldProceed = this.hot.runHooks('beforeLoadingShow');
        if (shouldProceed === false) {
            return;
        }
        this.updatePluginSettings(options);
        _class_private_field_get(this, _dialogPlugin).hide();
        _class_private_field_set(this, _ownsDialog, true);
        try {
            _class_private_field_get(this, _dialogPlugin)._showDialog(_class_private_method_get(this, _describeDialog, describeDialog).call(this));
        } catch (error) {
            _class_private_field_set(this, _ownsDialog, false);
            throw error;
        }
        this.hot.runHooks('afterLoadingShow');
    }
    /**
   * Hide loading dialog. A dialog the application shows with its own content stays on screen.
   */ hide() {
        if (!_class_private_field_get(this, _dialogPlugin)?.enabled || !this.isVisible()) {
            return;
        }
        const shouldProceed = this.hot.runHooks('beforeLoadingHide');
        if (shouldProceed === false) {
            return;
        }
        _class_private_field_set(this, _ownsDialog, false);
        _class_private_field_get(this, _dialogPlugin).hide();
        this.hot.runHooks('afterLoadingHide');
    }
    /**
   * Update loading description without hiding/showing the dialog. The new options are kept for the next
   * `show()` when the loading screen is not on screen, and a dialog the application shows is left alone.
   *
   * @param {object} options Custom loading options.
   * @param {string} options.icon Custom loading icon.
   * @param {string} options.title Custom loading title.
   * @param {string} options.description Custom loading description.
   */ update(options) {
        if (!this.isEnabled() || !_class_private_field_get(this, _dialogPlugin)?.enabled) {
            return;
        }
        this.updatePluginSettings(options);
        if (this.isVisible()) {
            _class_private_field_get(this, _dialogPlugin)._updateDialog(_class_private_method_get(this, _describeDialog, describeDialog).call(this));
        }
    }
    /**
   * Destroy plugin instance. The plugin stops requiring the Dialog plugin, so a plugin destroyed ahead of
   * the grid does not keep Dialog required; the next settings update turns Dialog off unless the `dialog`
   * option keeps it on. Dialog is not turned off here: during the grid's own teardown its data source is
   * already gone, and a direct disable would hide the dialog against it.
   */ destroy() {
        this.hot?._releasePlugin('dialog', this);
        _class_private_field_set(this, _dialogPlugin, null);
        _class_private_field_set(this, _ownsDialog, false);
        super.destroy();
    }
    constructor(...args){
        super(...args), _class_private_method_init(this, _describeDialog), _class_private_field_init(this, _dialogPlugin, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _ownsDialog, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _content, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterDialogFocus, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onDialogReplaced, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterDialogHide, {
            writable: true,
            value: void 0
        }), _class_private_field_set(this, _dialogPlugin, null), _class_private_field_set(this, _ownsDialog, false), _class_private_field_set(this, _content, null), _class_private_field_set(this, _onAfterDialogFocus, ()=>{
            if (!_class_private_field_get(this, _ownsDialog)) {
                return;
            }
            _class_private_field_get(this, _dialogPlugin).focus();
        }), _class_private_field_set(this, _onDialogReplaced, ()=>{
            if (!_class_private_field_get(this, _ownsDialog)) {
                return;
            }
            _class_private_field_set(this, _ownsDialog, false);
            this.hot.runHooks('afterLoadingHide');
        }), _class_private_field_set(this, _onAfterDialogHide, ()=>{
            if (!_class_private_field_get(this, _ownsDialog)) {
                return;
            }
            _class_private_field_set(this, _ownsDialog, false);
            this.hot.runHooks('afterLoadingHide');
        });
    }
}
function describeDialog() {
    const id = this.hot.guid;
    const icon = this.getSetting('icon');
    const title = this.getSetting('title') ?? this.hot.getTranslatedPhrase(C.LOADING_TITLE);
    const description = this.getSetting('description');
    const sanitizer = getSanitizer(this.hot);
    const inputs = [
        id,
        icon,
        title,
        description,
        sanitizer
    ];
    if (_class_private_field_get(this, _content) === null || inputs.some((value, index)=>value !== _class_private_field_get(this, _content).inputs[index])) {
        _class_private_field_set(this, _content, {
            element: loadingContent({
                id,
                icon,
                title,
                description,
                sanitizer,
                warnScope: this.hot.rootElement
            }, this.hot.rootDocument),
            inputs
        });
    }
    const content = _class_private_field_get(this, _content).element;
    return {
        content,
        customClassName: LOADING_CLASS_NAME,
        background: this.hot.countSourceRows() === 0 ? 'solid' : 'semi-transparent',
        a11y: {
            role: 'alertdialog',
            ariaLabelledby: `${id}-${PLUGIN_KEY}-title`,
            ariaDescribedby: description ? `${id}-${PLUGIN_KEY}-description` : undefined
        }
    };
}
