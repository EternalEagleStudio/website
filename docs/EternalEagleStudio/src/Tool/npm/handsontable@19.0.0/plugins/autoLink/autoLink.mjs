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
import { LINK_SCHEMES, normalizeSchemes } from '../../utils/cellLinks/index.mjs';
import { linkifyCell, unlinkifyCell } from './linkifyCell.mjs';
import { resolveAutoLinkSettingsCached } from './resolveSettings.mjs';
import { LICENSE } from './feature.generated.mjs';
export const PLUGIN_KEY = 'autoLink';
export const PLUGIN_PRIORITY = 270;
var /**
   * The grid-level settings, resolved once per enable so the render pass pays no lookup per cell.
   */ _settings = /*#__PURE__*/ new WeakMap(), /**
   * The document's base URL, cached so `#onAfterRenderer` never reads `baseURI` itself. Refreshed on
   * every `beforeRender` - `#onBeforeRender` - rather than only once on enable, in case the document
   * gains or loses a `<base>` element mid-session.
   */ _baseUrl = /*#__PURE__*/ new WeakMap(), /**
   * Merged column- or cell-level `autoLink` overrides, keyed on the override object itself. A cell's
   * override object is read again on every render pass it is painted, so without this cache the
   * merge-and-validate work in `resolveAutoLinkSettings` would repeat on every render for a cell whose
   * override never changed.
   */ _overrideCache = /*#__PURE__*/ new WeakMap(), /**
   * The full `LinkifyOptions` built for one resolved settings object (grid-level or a cached
   * override), keyed on that object. Avoids allocating a fresh options object - `{ ...resolved,
   * baseUrl }` - on every cell of every render pass; rebuilt only when `#baseUrl` actually changed
   * since the cached entry was built.
   */ _optionsCache = /*#__PURE__*/ new WeakMap(), /**
   * `beforeRender` hook callback. Refreshes the cached `baseUrl` so `#onAfterRenderer` never reads
   * `document.baseURI` itself - cheap to call on every render, unlike reading a live DOM property once
   * per cell.
   */ _onBeforeRender = /*#__PURE__*/ new WeakMap(), /**
   * Resolves the settings for one cell: the grid-level settings, with a cell-level object merged over
   * them. Every key is validated again here, because a cell-level object never passes the plugin's
   * `SETTINGS_VALIDATORS`.
   *
   * @param {unknown} cellSetting The cell's own `autoLink` meta value.
   * @returns {ResolvedAutoLinkSettings} The resolved settings.
   */ _resolveSettings = /*#__PURE__*/ new WeakSet(), /**
   * Builds the `LinkifyOptions` for one resolved settings object, memoized in `#optionsCache` so the
   * `{ ...resolved, baseUrl }` copy runs at most once per resolved settings object per `baseUrl` -
   * not once per cell of every render pass.
   *
   * @param {ResolvedAutoLinkSettings} resolved The resolved settings to add `baseUrl` to.
   * @returns {LinkifyOptions} The options ready for `linkifyCell`.
   */ _toLinkifyOptions = /*#__PURE__*/ new WeakSet(), /**
   * `afterRenderer` hook callback. Links the URLs in the rendered cell.
   *
   * @param {HTMLTableCellElement} TD The rendered cell element.
   * @param {number} row Visual row index.
   * @param {number} column Visual column index.
   * @param {string|number} prop The column property.
   * @param {*} value The cell value.
   * @param {object} cellProperties The cell meta object.
   */ _onAfterRenderer = /*#__PURE__*/ new WeakMap();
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
 */ export class AutoLink extends BasePlugin {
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
            target: '_blank',
            schemes: [
                ...LINK_SCHEMES
            ],
            inline: true,
            strict: true,
            className: ''
        };
    }
    /**
   * Returns an object of validator functions used to type-check each settings property at runtime.
   */ static get SETTINGS_VALIDATORS() {
        return {
            target: (value)=>value === '_blank' || value === '_self',
            schemes: (value)=>Array.isArray(value) && value.every((scheme)=>LINK_SCHEMES.includes(scheme)),
            inline: (value)=>typeof value === 'boolean',
            strict: (value)=>typeof value === 'boolean',
            className: (value)=>typeof value === 'string'
        };
    }
    /**
   * Checks if the plugin is enabled in the Handsontable settings.
   *
   * @returns {boolean}
   */ isEnabled() {
        return !!this.hot.getSettings()[PLUGIN_KEY];
    }
    /**
   * Enables the plugin functionality for this Handsontable instance.
   */ enablePlugin() {
        if (this.enabled) {
            return;
        }
        _class_private_field_set(this, _settings, _class_private_method_get(this, _resolveSettings, resolveSettings).call(this, undefined));
        _class_private_field_set(this, _baseUrl, this.hot.rootDocument.baseURI);
        this.addHook('beforeRender', _class_private_field_get(this, _onBeforeRender));
        this.addHook('afterRenderer', _class_private_field_get(this, _onAfterRenderer));
        // The anchors are written by `afterRenderer`, so a bare enable paints nothing on its own. Under
        // `renderMode: 'onChange'` a render right after this call would skip every cell unless the epoch
        // advances here too - mirrors the same call in `disablePlugin()`.
        this.hot.markAllCellsChanged();
        super.enablePlugin();
    }
    /**
   * Updates the plugin's state. This method is executed when `updateSettings()` is invoked with any
   * of the plugin's settings.
   */ updatePlugin() {
        this.disablePlugin();
        this.enablePlugin();
        super.updatePlugin();
    }
    /**
   * Disables the plugin functionality for this Handsontable instance.
   */ disablePlugin() {
        if (this.hot.rootElement) {
            unlinkifyCell(this.hot.rootElement);
        }
        // The anchors are written by `afterRenderer` from the rendered text. Once the hook is gone only a
        // paint removes them, so under `renderMode: 'onChange'` every cell must paint.
        this.hot.markAllCellsChanged();
        _class_private_field_set(this, _settings, null);
        // `WeakMap` has no `clear()`; a fresh instance is the only way to drop every entry. A later
        // `enablePlugin()` re-derives both caches from scratch, so nothing here needs to survive.
        _class_private_field_set(this, _overrideCache, new WeakMap());
        _class_private_field_set(this, _optionsCache, new WeakMap());
        super.disablePlugin();
    }
    /**
   * Destroys the plugin instance.
   */ destroy() {
        _class_private_field_set(this, _settings, null);
        super.destroy();
    }
    constructor(...args){
        super(...args), _class_private_method_init(this, _resolveSettings), _class_private_method_init(this, _toLinkifyOptions), _class_private_field_init(this, _settings, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _baseUrl, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _overrideCache, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _optionsCache, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeRender, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterRenderer, {
            writable: true,
            value: void 0
        }), _class_private_field_set(this, _settings, null), _class_private_field_set(this, _baseUrl, ''), _class_private_field_set(this, _overrideCache, new WeakMap()), _class_private_field_set(this, _optionsCache, new WeakMap()), _class_private_field_set(this, _onBeforeRender, ()=>{
            _class_private_field_set(this, _baseUrl, this.hot.rootDocument.baseURI);
        }), _class_private_field_set(this, _onAfterRenderer, (TD, row, column, prop, value, cellProperties)=>{
            const cellSetting = cellProperties.autoLink;
            if (cellSetting === false) {
                unlinkifyCell(TD);
                return;
            }
            linkifyCell(TD, _class_private_method_get(this, _toLinkifyOptions, toLinkifyOptions).call(this, _class_private_method_get(this, _resolveSettings, resolveSettings).call(this, cellSetting)));
        });
    }
}
function resolveSettings(cellSetting) {
    const base = _class_private_field_get(this, _settings) ?? {
        target: this.getSetting('target'),
        schemes: normalizeSchemes(this.getSetting('schemes')),
        inline: this.getSetting('inline'),
        strict: this.getSetting('strict'),
        classNames: this.getSetting('className').split(/\s+/).filter((name)=>name !== '')
    };
    if (typeof cellSetting !== 'object' || cellSetting === null || cellSetting === this.hot.getSettings()[PLUGIN_KEY]) {
        return base;
    }
    return resolveAutoLinkSettingsCached(_class_private_field_get(this, _overrideCache), base, cellSetting);
}
function toLinkifyOptions(resolved) {
    const cached = _class_private_field_get(this, _optionsCache).get(resolved);
    if (cached !== undefined && cached.baseUrl === _class_private_field_get(this, _baseUrl)) {
        return cached;
    }
    const options = {
        ...resolved,
        baseUrl: _class_private_field_get(this, _baseUrl)
    };
    _class_private_field_get(this, _optionsCache).set(resolved, options);
    return options;
}
