/**
 * Checks whether a value has the format of a theme class name (`ht-theme-<theme-name>`), the only
 * format `StylesHandler#useTheme()` accepts.
 *
 * @param {unknown} themeName The value to check.
 * @returns {boolean}
 */
export declare function isValidThemeName(themeName: unknown): themeName is string;
/**
 * Handles the theme-related style operations.
 */
export declare class StylesHandler {
    #private;
    /**
     * Initializes a new instance of the `StylesHandler` class.
     *
     * @param {object} options The options for the `StylesHandler` instance.
     * @param {Core} options.hot The instance of the Handsontable.
     * @param {HTMLElement} options.rootElement The root element of the instance.
     * @param {Document} options.rootDocument The root document of the instance.
     * @param {function(string)} options.onThemeChange The callback function to be called when the theme changes.
     * @param {boolean} options.injectCoreCss Whether to inject the core styles into the document head.
     */
    constructor({ hot, rootElement, rootDocument, onThemeChange, injectCoreCss }: {
        hot: unknown;
        rootElement: HTMLElement;
        rootDocument: Document;
        onThemeChange?: Function;
        injectCoreCss?: boolean;
    });
    /**
     * Tells whether this instance was told to inject the core styles when it was created. A grid that renders into
     * another document (a menu in a `uiContainer` of an iframe's parent) passes this value on, so the core styles reach
     * that document exactly when the grid that owns it injects them.
     *
     * @returns {boolean}
     */
    isCoreCssInjectionEnabled(): boolean;
    /**
     * Retrieves the value of a specified CSS variable.
     *
     * @param {string} variableName - The name of the CSS variable to retrieve.
     * @returns {number|null|undefined} The value of the specified CSS variable, or `undefined` if not found.
     */
    getCSSVariableValue(variableName: string): unknown;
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
     */
    getResolvedLength(expression: string): number | null;
    /**
     * Retrieves the computed style value for a specified CSS property of a `td` element.
     *
     * @param {string} cssProperty - The CSS property to retrieve the value for.
     * @returns {number|string|undefined} The value of the specified CSS property, or `undefined` if not found.
     */
    getStyleForTD(cssProperty: string): string;
    /**
     * Calculates the row height based on the current theme and CSS variables.
     *
     * @param {number} [visualRowIndex] The visual row index.
     * @returns {number} The calculated row height.
     */
    getDefaultRowHeight(visualRowIndex?: number): number | null;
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
     */
    firstRenderedRowDrawsTopBorder(): boolean;
    /**
     * Checks if the cells are using the `border-box` box-sizing model.
     *
     * @returns {boolean}
     */
    areCellsBorderBox(): boolean;
    /**
     * Applies the specified theme to the instance.
     *
     * @param {string|undefined|boolean} [themeName] - The name of the theme to apply.
     */
    useTheme(themeName: string | undefined | boolean): void;
    /**
     * Gets the name of the theme.
     *
     * @returns {string|undefined}
     */
    getThemeName(): string | undefined;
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
     */
    getMaxDefaultRowOvergrowth(): number;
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
     */
    recacheValuesMeasuredWithoutStyles(): boolean;
    /**
     * Clears all cached CSS variable values and computed styles.
     * This should be called when theme CSS variables are dynamically updated.
     */
    clearCache(): void;
}
