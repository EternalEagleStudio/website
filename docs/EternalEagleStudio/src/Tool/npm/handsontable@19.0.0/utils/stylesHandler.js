"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
function _export(target, all) {
    for(var name in all)Object.defineProperty(target, name, {
        enumerable: true,
        get: Object.getOwnPropertyDescriptor(all, name).get
    });
}
_export(exports, {
    get StylesHandler () {
        return StylesHandler;
    },
    get isValidThemeName () {
        return isValidThemeName;
    }
});
const _console = require("../helpers/console");
const _handsontableStyles = /*#__PURE__*/ _interop_require_default(require("../styles/handsontableStyles"));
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
function _interop_require_default(obj) {
    return obj && obj.__esModule ? obj : {
        default: obj
    };
}
/**
 * The id of the core styles element injected into the document head.
 *
 * @type {string}
 */ const CORE_STYLES_ID = 'handsontable-core-styles';
function isValidThemeName(themeName) {
    return typeof themeName === 'string' && /ht-theme-.*/.test(themeName);
}
var _hot = /*#__PURE__*/ new WeakMap(), /**
   * The name of the theme.
   *
   * @type {string|undefined}
   */ _themeName = /*#__PURE__*/ new WeakMap(), _rootElement = /*#__PURE__*/ new WeakMap(), /**
   * The computed style of the root element.
   *
   * @type {CSSStyleDeclaration}
   * @private
   */ _rootComputedStyle = /*#__PURE__*/ new WeakMap(), /**
   * Whether the last caching pass ran while the root element resolved no computed styles, so every
   * value it cached describes nothing.
   *
   * @type {boolean}
   * @private
   */ _cachedWithoutResolvedStyles = /*#__PURE__*/ new WeakMap(), _rootDocument = /*#__PURE__*/ new WeakMap(), _injectCoreCss = /*#__PURE__*/ new WeakMap(), /**
   * An object to store CSS variable values.
   *
   * @type {object}
   */ _cssVars = /*#__PURE__*/ new WeakMap(), /**
   * Lengths resolved by `getResolvedLength()`, in pixels, by the expression they were resolved from.
   *
   * @type {object}
   */ _resolvedLengths = /*#__PURE__*/ new WeakMap(), /**
   * Stores the computed styles for various elements.
   *
   * @type {object} - An object containing the computed styles if a nested structure of `element: { [element type]: {property: value} }`.
   */ _computedStyles = /*#__PURE__*/ new WeakMap(), /**
   * The last measured height of a populated cell, together with the two inputs that decide it. Kept
   * apart from `#computedStyles` because that snapshot can predate the theme stylesheet.
   *
   * @type {object|null}
   */ _renderedCellHeight = /*#__PURE__*/ new WeakMap(), _onThemeChange = /*#__PURE__*/ new WeakMap(), /**
   * Injects the core Handsontable stylesheet into the document head, skipping injection if it is already present.
   */ _injectCoreStyles = /*#__PURE__*/ new WeakSet(), /**
   * Calculates the row height based on the current theme and CSS variables.
   *
   * @returns {number|null} The calculated row height, or `null` if any required CSS variable is not found.
   */ _calculateRowHeight = /*#__PURE__*/ new WeakSet(), /**
   * Replaces the theme's declared row height with the height the browser actually renders, once the
   * inflated border has been established as the reason they differ.
   *
   * The rendered height is measured rather than derived, because it also carries the browser's
   * sub-pixel snapping of the cell box, which no arithmetic here can reproduce: at 90% the arithmetic
   * answer is 29.111px against a rendered 29.097px, and that 0.014px lands on every row.
   *
   * The measurement is only reached when the border resolved wider than the theme's whole-pixel value,
   * which is what makes reading the probe's absolute height safe here. The cells' height rule is
   * `calc(<vertical padding> * 2 + <line height> + 1px)` — a **literal** 1px — so a surface that
   * carries a different border renders a different height than the probe reports, and the caller keeps
   * those on the declared height instead.
   *
   * @param {number} declaredRowHeight The row height derived from the theme's CSS variables.
   * @returns {number} The row height to size the grid from.
   */ _resolveRenderedRowHeight = /*#__PURE__*/ new WeakSet(), /**
   * The largest overgrowth still explained by the device-pixel border inflation.
   *
   * @returns {number} The bound, in pixels.
   */ _maxCellOvergrowth = /*#__PURE__*/ new WeakSet(), /**
   * The device pixel ratio the grid's own window renders at.
   *
   * @returns {number} The ratio, or `1` when the window is unavailable.
   */ _devicePixelRatio = /*#__PURE__*/ new WeakSet(), /**
   * Measures the height a populated cell renders at, reusing the last measurement while the inputs
   * that decide it are unchanged.
   *
   * The measurement cannot join the `#cacheStylesheetValues()` snapshot: that pass can run before the
   * theme stylesheet applies, and unlike `#rootComputedStyle` — a live declaration, so the CSS
   * variables read through it are always current — a snapshotted string stays frozen at whatever the
   * unthemed cell measured. Keying the cache on the declared height and the device pixel ratio
   * re-measures once either moves, which covers a late-arriving theme, and a zoom change on a grid
   * that was ALREADY below 100% when it was built. It does not cover a grid built at 100% and zoomed
   * out afterwards: the gate in front of this reads the border from the `#computedStyles` snapshot,
   * so the caller never gets here — see the note there.
   *
   * Only a usable measurement is stored. A probe that resolves no layout — a grid built inside a
   * `display: none` tab, accordion or modal — must not be cached: neither key moves when the container
   * is revealed, so the grid would keep the unusable answer for the rest of its life and this fix
   * would never reach the most common way a grid is built off-screen.
   *
   * @param {number} declaredRowHeight The row height derived from the theme's CSS variables.
   * @returns {number} The measured cell height, or `NaN` when the probe resolves no layout.
   */ _measureRenderedRowHeight = /*#__PURE__*/ new WeakSet(), /**
   * Caches the computed style values for the root element and `td` element.
   */ _cacheStylesheetValues = /*#__PURE__*/ new WeakSet(), /**
   * Retrieves and processes the computed styles for a `td` element.
   *
   * This method creates a temporary table structure, appends it to the root element,
   * retrieves the computed styles for the `td` element, and then removes the table
   * from the DOM. The computed styles are passed to the provided callback function.
   *
   * It no longer runs only at init: `#measureRenderedRowHeight()` calls it lazily, and
   * `getDefaultRowHeight()` runs inside the Walkontable draw. So this mutates the root element's
   * child list and forces a synchronous layout mid-render. That is why the measurement is cached on
   * the inputs that decide it — one probe per theme per zoom level, not one per call — and why the
   * caller must keep `NaN` out of those keys, since a key that never matches turns this into a
   * forced layout per row per draw.
   *
   * @param {Array} cssProps - An array of CSS properties to retrieve.
   * @returns {object} An object containing the requested computed styles for the `td` element.
   * @private
   */ _getStylesForTD = /*#__PURE__*/ new WeakSet(), /**
   * Parses the numeric value of a specified CSS property from the root element's computed style.
   *
   * @param {string} property - The CSS property to retrieve and parse.
   * @returns {number|null} The parsed value of the CSS property or `null` if non-existent.
   */ _getParsedNumericCSSValue = /*#__PURE__*/ new WeakSet(), /**
   * Retrieves the non-numeric value of a specified CSS property from the root element's computed style.
   *
   * @param {string} property - The CSS property to retrieve.
   * @returns {string|null} The value of the specified CSS property or `null` if non-existent.
   */ _getCSSValue = /*#__PURE__*/ new WeakSet(), /**
   * Clears the cached values.
   */ _clearCachedValues = /*#__PURE__*/ new WeakSet(), /**
   * Checks whether the root element resolves computed styles, so that a value read from them
   * describes how the grid is rendered.
   *
   * An element outside the flat tree resolves against nothing – `getComputedStyle()` yields an empty
   * declaration, or a full property list of empty strings, depending on the engine. Reading `display`
   * separates that from an element that merely generates no boxes, which reads its styles fine.
   *
   * @returns {boolean} `true` when the root element's computed styles resolve.
   * @private
   */ _stylesResolve = /*#__PURE__*/ new WeakSet();
class StylesHandler {
    /**
   * Tells whether this instance was told to inject the core styles when it was created. A grid that renders into
   * another document (a menu in a `uiContainer` of an iframe's parent) passes this value on, so the core styles reach
   * that document exactly when the grid that owns it injects them.
   *
   * @returns {boolean}
   */ isCoreCssInjectionEnabled() {
        return _class_private_field_get(this, _injectCoreCss);
    }
    /**
   * Retrieves the value of a specified CSS variable.
   *
   * @param {string} variableName - The name of the CSS variable to retrieve.
   * @returns {number|null|undefined} The value of the specified CSS variable, or `undefined` if not found.
   */ getCSSVariableValue(variableName) {
        if (_class_private_field_get(this, _cssVars)[`--ht-${variableName}`]) {
            return _class_private_field_get(this, _cssVars)[`--ht-${variableName}`];
        }
        const acquiredValue = _class_private_method_get(this, _getParsedNumericCSSValue, getParsedNumericCSSValue).call(this, `--ht-${variableName}`) ?? _class_private_method_get(this, _getCSSValue, getCSSValue).call(this, `--ht-${variableName}`);
        if (acquiredValue !== null) {
            _class_private_field_get(this, _cssVars)[`--ht-${variableName}`] = acquiredValue;
            return acquiredValue;
        }
    }
    /**
   * Resolves a CSS length expression to pixels in the browser, so a theme token declared in `rem`, `em`
   * or `calc()` counts the same as one declared in `px` (`getCSSVariableValue()` reads such a token as a
   * bare number or a string).
   *
   * The expression is set as the width of a hidden element inside the root element, where the theme
   * tokens are defined, and read back as the rendered width. The answer is cached until the theme
   * changes. An unusable measurement is never cached and answers `null`: a grid built into a hidden tab
   * measures `0`, and so does an expression that names a token the theme does not declare. Neither key
   * would move once the grid is revealed or the theme arrives, so a cached zero would stick for good.
   *
   * @param {string} expression - The CSS length expression, such as `calc(var(--ht-icon-size) + 8px)`.
   * @returns {number|null} The length in pixels, or `null` when it can't be measured.
   */ getResolvedLength(expression) {
        if (expression in _class_private_field_get(this, _resolvedLengths)) {
            return _class_private_field_get(this, _resolvedLengths)[expression];
        }
        const probe = _class_private_field_get(this, _rootDocument).createElement('div');
        probe.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;box-sizing:content-box;' + 'height:0;margin:0;padding:0;border:0;';
        probe.style.width = expression;
        _class_private_field_get(this, _rootElement).appendChild(probe);
        // `offsetWidth`, not `getBoundingClientRect()`: CSS `zoom` on an ancestor scales the second one and
        // not the first, and a token is a length in the grid's own CSS pixels.
        const width = probe.offsetWidth;
        _class_private_field_get(this, _rootElement).removeChild(probe);
        if (!(width > 0)) {
            return null;
        }
        _class_private_field_get(this, _resolvedLengths)[expression] = width;
        return width;
    }
    /**
   * Retrieves the computed style value for a specified CSS property of a `td` element.
   *
   * @param {string} cssProperty - The CSS property to retrieve the value for.
   * @returns {number|string|undefined} The value of the specified CSS property, or `undefined` if not found.
   */ getStyleForTD(cssProperty) {
        return _class_private_field_get(this, _computedStyles)?.td?.[cssProperty];
    }
    /**
   * Calculates the row height based on the current theme and CSS variables.
   *
   * @param {number} [visualRowIndex] The visual row index.
   * @returns {number} The calculated row height.
   */ getDefaultRowHeight(visualRowIndex) {
        const rowHeight = _class_private_method_get(this, _calculateRowHeight, calculateRowHeight).call(this);
        if (visualRowIndex !== undefined && this.firstRenderedRowDrawsTopBorder() && visualRowIndex === _class_private_field_get(this, _hot).view.getFirstRenderedVisibleRow()) {
            // add 1px border-top-width compensation for the first rendered row
            return (rowHeight ?? 0) + 1;
        }
        return rowHeight;
    }
    /**
   * Whether the first rendered body row draws its own 1px `border-top`, which makes it render one
   * pixel taller than every other row.
   *
   * It does only when the grid has no column headers, where that border is the grid's own top frame.
   * With column headers the last head row's `th` owns the gridline below it at every scroll position
   * (DEV-2786, the row-axis twin of #6673), so the first body row renders at the same height as the
   * rest. The rule that produces this is `thead:not(:empty) + tbody > tr:first-child` in
   * `styles/base/_base.scss`.
   *
   * This is the GRID-level answer, which is what the master's row heights need. The rule itself is
   * per table: an overlay clone that renders no head row keeps the border on its own first row, and
   * `axisSizing/oversizedRows` resolves that from each table's `THEAD`.
   *
   * It asks how many header rows are actually RENDERED, not whether `colHeaders` is on, because the
   * two disagree: `afterGetColumnHeaderRenderers` lets a plugin add head rows to a grid that
   * declared none, and NestedHeaders does exactly that whenever it holds a layer, without consulting
   * `colHeaders`. Such a grid has a non-empty `thead`, so the CSS rule fires and its first body row
   * draws no top border, while `hasColHeaders()` still reports `false` - and every caller then
   * compensates for a pixel that is not there. The engine side asks the same question the same way -
   * `getHiderHeightCompensation` in `axisSizing/hiderCompensation.ts` takes the length of the
   * resolved `columnHeaders` array - which is what keeps the two in step.
   *
   * @returns {boolean}
   */ firstRenderedRowDrawsTopBorder() {
        // The view is absent until the first render; fall back to the setting, which is the only answer
        // available before the header renderers have been resolved.
        if (!_class_private_field_get(this, _hot).view) {
            return !_class_private_field_get(this, _hot).hasColHeaders();
        }
        return _class_private_field_get(this, _hot).view.getColumnHeadersCount() === 0;
    }
    /**
   * Checks if the cells are using the `border-box` box-sizing model.
   *
   * @returns {boolean}
   */ areCellsBorderBox() {
        return this.getStyleForTD('box-sizing') === 'border-box';
    }
    /**
   * Applies the specified theme to the instance.
   *
   * @param {string|undefined|boolean} [themeName] - The name of the theme to apply.
   */ useTheme(themeName) {
        if (!isValidThemeName(themeName)) {
            (0, _console.warn)(`${themeName} isn't a valid theme name. Please ensure it follows the format ht-theme-<theme-name>.`);
            return;
        }
        _class_private_method_get(this, _clearCachedValues, clearCachedValues).call(this);
        if (themeName !== _class_private_field_get(this, _themeName)) {
            _class_private_field_set(this, _themeName, themeName);
        }
        _class_private_field_get(this, _onThemeChange).call(this, _class_private_field_get(this, _themeName));
        _class_private_method_get(this, _cacheStylesheetValues, cacheStylesheetValues).call(this);
    }
    /**
   * Gets the name of the theme.
   *
   * @returns {string|undefined}
   */ getThemeName() {
        return _class_private_field_get(this, _themeName);
    }
    /**
   * How much taller than the default height a default row can render, because a cell border cannot
   * be painted thinner than one device pixel.
   *
   * It is read from the device pixel ratio the page renders at NOW, not from the default row height,
   * which follows the zoom only for a grid that was built below 100% (see `#calculateRowHeight()`): a
   * grid built at 100% and zoomed out afterwards keeps the declared height while its rows render
   * 0.1px taller at 90%.
   *
   * @returns {number} The overgrowth in pixels, `0` at or above 100%.
   */ getMaxDefaultRowOvergrowth() {
        const devicePixelRatio1 = _class_private_method_get(this, _devicePixelRatio, devicePixelRatio).call(this);
        return devicePixelRatio1 > 0 && devicePixelRatio1 < 1 ? 1 / devicePixelRatio1 - 1 : 0;
    }
    /**
   * Re-reads the cached values when the last pass cached them against unresolved styles and the root
   * element resolves them now.
   *
   * A grid built into an element outside the flat tree caches values that describe nothing, and every
   * size derived from them – the default row height above all – is wrong. Re-reading them is only
   * possible once the element resolves its styles, and it is only necessary if an earlier pass did
   * not, so both are checked here rather than by the caller.
   *
   * @returns {boolean} `true` when the values were re-read, so sizes derived from the old ones have
   *                    to be discarded too.
   */ recacheValuesMeasuredWithoutStyles() {
        if (!_class_private_field_get(this, _cachedWithoutResolvedStyles) || !_class_private_method_get(this, _stylesResolve, stylesResolve).call(this)) {
            return false;
        }
        this.clearCache();
        return true;
    }
    /**
   * Clears all cached CSS variable values and computed styles.
   * This should be called when theme CSS variables are dynamically updated.
   */ clearCache() {
        _class_private_method_get(this, _clearCachedValues, clearCachedValues).call(this);
        _class_private_method_get(this, _cacheStylesheetValues, cacheStylesheetValues).call(this);
    }
    /**
   * Initializes a new instance of the `StylesHandler` class.
   *
   * @param {object} options The options for the `StylesHandler` instance.
   * @param {Core} options.hot The instance of the Handsontable.
   * @param {HTMLElement} options.rootElement The root element of the instance.
   * @param {Document} options.rootDocument The root document of the instance.
   * @param {function(string)} options.onThemeChange The callback function to be called when the theme changes.
   * @param {boolean} options.injectCoreCss Whether to inject the core styles into the document head.
   */ constructor({ hot, rootElement, rootDocument, onThemeChange = (_)=>{}, injectCoreCss = true }){
        _class_private_method_init(this, _injectCoreStyles);
        _class_private_method_init(this, _calculateRowHeight);
        _class_private_method_init(this, _resolveRenderedRowHeight);
        _class_private_method_init(this, _maxCellOvergrowth);
        _class_private_method_init(this, _devicePixelRatio);
        _class_private_method_init(this, _measureRenderedRowHeight);
        _class_private_method_init(this, _cacheStylesheetValues);
        _class_private_method_init(this, _getStylesForTD);
        _class_private_method_init(this, _getParsedNumericCSSValue);
        _class_private_method_init(this, _getCSSValue);
        _class_private_method_init(this, _clearCachedValues);
        _class_private_method_init(this, _stylesResolve);
        /**
   * The instance of the Handsontable.
   *
   * @type {Core}
   */ _class_private_field_init(this, _hot, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _themeName, {
            writable: true,
            value: void 0
        });
        /**
   * The instance's root element.
   *
   * @type {HTMLElement}
   */ _class_private_field_init(this, _rootElement, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _rootComputedStyle, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _cachedWithoutResolvedStyles, {
            writable: true,
            value: void 0
        });
        /**
   * The root document of the instance.
   *
   * @type {Document}
   */ _class_private_field_init(this, _rootDocument, {
            writable: true,
            value: void 0
        });
        /**
   * Whether this instance was told to inject the core styles, decided once at construction.
   *
   * @type {boolean}
   */ _class_private_field_init(this, _injectCoreCss, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _cssVars, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _resolvedLengths, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _computedStyles, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _renderedCellHeight, {
            writable: true,
            value: void 0
        });
        /**
   * The callback function to be called when the theme changes.
   *
   * @type {function(string)}
   */ _class_private_field_init(this, _onThemeChange, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _rootComputedStyle, null);
        _class_private_field_set(this, _cachedWithoutResolvedStyles, false);
        _class_private_field_set(this, _cssVars, {});
        _class_private_field_set(this, _resolvedLengths, {});
        _class_private_field_set(this, _computedStyles, {});
        _class_private_field_set(this, _renderedCellHeight, null);
        _class_private_field_set(this, _hot, hot);
        _class_private_field_set(this, _rootElement, rootElement);
        _class_private_field_set(this, _rootDocument, rootDocument);
        _class_private_field_set(this, _onThemeChange, onThemeChange);
        _class_private_field_set(this, _injectCoreCss, injectCoreCss);
        if (injectCoreCss) {
            _class_private_method_get(this, _injectCoreStyles, injectCoreStyles).call(this);
        }
    }
}
function injectCoreStyles() {
    if (!_class_private_field_get(this, _hot) || !_class_private_field_get(this, _rootDocument) || !_class_private_field_get(this, _rootDocument).head) {
        return;
    }
    const existing = _class_private_field_get(this, _rootDocument).getElementById(CORE_STYLES_ID);
    if (existing && existing instanceof HTMLStyleElement) {
        return;
    }
    const baseStyles = _class_private_field_get(this, _rootDocument).createElement('style');
    baseStyles.id = CORE_STYLES_ID;
    baseStyles.textContent = _handsontableStyles.default;
    _class_private_field_get(this, _rootDocument).head.appendChild(baseStyles);
}
function calculateRowHeight() {
    const lineHeightVarValue = this.getCSSVariableValue('line-height');
    const verticalPaddingVarValue = this.getCSSVariableValue('cell-vertical-padding');
    const renderedBottomBorderWidth = Number.parseFloat(this.getStyleForTD('border-bottom-width') ?? '');
    // Math.round (not Math.ceil) so that fractional computed values from sub-100% browser zoom
    // (e.g. "1.111px" at 90%) round to the correct 1px rather than overshooting to 2px, which
    // would make the hider taller than the actual table content and leave a visible gap.
    const bottomBorderWidth = Math.round(renderedBottomBorderWidth);
    if (lineHeightVarValue === null || verticalPaddingVarValue === null || isNaN(bottomBorderWidth)) {
        return null;
    }
    // `NaN` when a theme variable resolved to nothing: `getCSSVariableValue()` returns `undefined`
    // there, not `null`, so the guard above does not catch it. That is deliberate and load-bearing —
    // every caller coalesces with `?? 0`, which passes `NaN` through but turns `null` into a row
    // height of ZERO, collapsing the grid until the theme lands. The stylesheet is usually just late
    // (a non-blocking `<link>`), and the next draw reads the variables live and recovers. So the
    // value is left exactly as it was; it only must not reach the measurement cache below, whose key
    // `NaN` would never match, re-probing on every call.
    const declaredRowHeight = lineHeightVarValue + 2 * verticalPaddingVarValue + bottomBorderWidth;
    // A border wider than the 1px the theme asks for is the whole defect: below 100% zoom the browser
    // cannot paint one thinner than a device pixel, so it reports 1.111px at 90%, 1.25px at 80%, and
    // the cell outgrows its declared box on every row (issue #6280). Every other case keeps the
    // declared height, which is what this method has always returned:
    //
    //   - exactly 1px — the page is at 100%, nothing to correct;
    //   - below 1px — above 100% the border shrinks to a fraction, but the cell's declared height
    //     governs and the row keeps it;
    //   - a whole number of pixels (2px at 50% zoom) — already rounded correctly, and adding a
    //     measured correction on top overshot by ~0.5px per row;
    //   - 0 — a surface that removes the border, such as the Filters by-value list.
    //
    // The border is read from the `#computedStyles` SNAPSHOT, so this decision is taken at init and
    // retaken only on a theme change or an explicit `clearCache()`. A grid loaded at 100% and then
    // zoomed out therefore keeps the declared height, and overflows exactly as it did before this
    // correction existed — the same amount, not a new defect. Following a runtime zoom needs more
    // than re-reading the border here: with the height corrected by hand, the grid still renders the
    // old sum until the row-height cache AND the hider sizing are invalidated too.
    //
    // `Number.isFinite` first: a `NaN` declared height must never reach the measurement, whose cache
    // key it would defeat (`NaN !== NaN`), turning one probe per theme into a probe — a DOM mutation
    // and a forced layout — on every call, per row, inside the draw.
    if (!Number.isFinite(declaredRowHeight) || !(renderedBottomBorderWidth > bottomBorderWidth)) {
        return declaredRowHeight;
    }
    return _class_private_method_get(this, _resolveRenderedRowHeight, resolveRenderedRowHeight).call(this, declaredRowHeight);
}
function resolveRenderedRowHeight(declaredRowHeight) {
    const renderedRowHeight = _class_private_method_get(this, _measureRenderedRowHeight, measureRenderedRowHeight).call(this, declaredRowHeight);
    const overgrowth = renderedRowHeight - declaredRowHeight;
    // `>` rather than `!==` also covers a probe that reports nothing usable (`NaN`): the root element
    // resolves no layout — a grid built into a detached or `display: none` container — or the engine
    // lays out nothing at all, jsdom above all.
    if (!(overgrowth > 0)) {
        return declaredRowHeight;
    }
    // What the browser adds cannot exceed the device pixel the border was rounded up to, so the bound
    // is derived from the ratio rather than picked: 0.25px at 80%, 3px at Chrome's 25% minimum zoom.
    // Anything past it is cell styling the probe cannot represent, so the declared height stays
    // authoritative. A fixed cap would be a cliff — a theme override that pushed the cell just past it
    // would silently reopen this defect while a slightly smaller one stayed corrected.
    return overgrowth > _class_private_method_get(this, _maxCellOvergrowth, maxCellOvergrowth).call(this) ? declaredRowHeight : renderedRowHeight;
}
function maxCellOvergrowth() {
    const devicePixelRatio1 = _class_private_method_get(this, _devicePixelRatio, devicePixelRatio).call(this);
    // A ratio at or above 1 inflates nothing, and this is only reached when something did grow, so
    // fall back to one whole pixel rather than to zero.
    return devicePixelRatio1 > 0 && devicePixelRatio1 < 1 ? 1 / devicePixelRatio1 - 1 : 1;
}
function devicePixelRatio() {
    return _class_private_field_get(this, _rootDocument).defaultView?.devicePixelRatio ?? 1;
}
function measureRenderedRowHeight(declaredRowHeight) {
    const devicePixelRatio1 = _class_private_method_get(this, _devicePixelRatio, devicePixelRatio).call(this);
    if (_class_private_field_get(this, _renderedCellHeight) !== null && _class_private_field_get(this, _renderedCellHeight).declaredRowHeight === declaredRowHeight && _class_private_field_get(this, _renderedCellHeight).devicePixelRatio === devicePixelRatio1) {
        return _class_private_field_get(this, _renderedCellHeight).cellHeight;
    }
    const cellHeight = Number.parseFloat(_class_private_method_get(this, _getStylesForTD, getStylesForTD).call(this, [
        'height'
    ]).height);
    if (cellHeight > 0) {
        _class_private_field_set(this, _renderedCellHeight, {
            declaredRowHeight,
            devicePixelRatio: devicePixelRatio1,
            cellHeight
        });
    }
    return cellHeight;
}
function cacheStylesheetValues() {
    _class_private_field_set(this, _cachedWithoutResolvedStyles, !_class_private_method_get(this, _stylesResolve, stylesResolve).call(this));
    _class_private_field_set(this, _rootComputedStyle, getComputedStyle(_class_private_field_get(this, _rootElement)));
    const stylesForTD = _class_private_method_get(this, _getStylesForTD, getStylesForTD).call(this, [
        'box-sizing',
        'border-bottom-width'
    ]);
    _class_private_field_get(this, _computedStyles).td = {
        ..._class_private_field_get(this, _computedStyles).td,
        ...{
            'box-sizing': stylesForTD['box-sizing'],
            'border-bottom-width': stylesForTD['border-bottom-width']
        }
    };
}
function getStylesForTD(cssProps) {
    const rootDocument = _class_private_field_get(this, _rootDocument);
    const rootElement = _class_private_field_get(this, _rootElement);
    const table = rootDocument.createElement('table');
    const tbody = rootDocument.createElement('tbody');
    const tr = rootDocument.createElement('tr');
    // This needs not to be the first row in order to get "regular" values.
    const tr2 = rootDocument.createElement('tr');
    const td = rootDocument.createElement('td');
    // The probe must carry the grid table's `htCore` class: cell styling (box-sizing,
    // border-bottom-width) is scoped to `table.htCore > … > td`, so a class-less probe reads the
    // browser defaults (content-box / 0px) and flips `areCellsBorderBox()`, corrupting row-height
    // measurement (issue #4363).
    table.className = 'htCore';
    // A non-breaking space gives the probe cell a line box. Without one the cell has no content to
    // lay out, so its used `height` collapses to the height the theme declares instead of the height
    // a populated row actually renders at — and the two differ below 100% zoom (issue #6280).
    td.textContent = '\u00A0';
    tr2.appendChild(td);
    tbody.appendChild(tr);
    tbody.appendChild(tr2);
    table.appendChild(tbody);
    rootElement.appendChild(table);
    const computedStyle = getComputedStyle(td);
    const returnObject = {};
    cssProps.forEach((prop)=>{
        returnObject[prop] = computedStyle.getPropertyValue(prop);
    });
    rootElement.removeChild(table);
    return returnObject;
}
function getParsedNumericCSSValue(property) {
    const parsedValue = Math.ceil(Number.parseFloat(_class_private_method_get(this, _getCSSValue, getCSSValue).call(this, property) ?? ''));
    return Number.isNaN(parsedValue) ? null : parsedValue;
}
function getCSSValue(property) {
    const acquiredValue = _class_private_field_get(this, _rootComputedStyle)?.getPropertyValue(property) ?? null;
    return acquiredValue === '' ? null : acquiredValue;
}
function clearCachedValues() {
    _class_private_field_set(this, _computedStyles, {});
    _class_private_field_set(this, _cssVars, {});
    _class_private_field_set(this, _resolvedLengths, {});
    _class_private_field_set(this, _renderedCellHeight, null);
}
function stylesResolve() {
    if (!_class_private_field_get(this, _rootElement).isConnected) {
        return false;
    }
    const elementWindow = _class_private_field_get(this, _rootElement).ownerDocument.defaultView;
    return elementWindow !== null && elementWindow.getComputedStyle(_class_private_field_get(this, _rootElement)).display !== '';
}
