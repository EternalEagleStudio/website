import type { SanitizerContext, TrustedHTMLLike } from '../../core/settings';
/**
 * Get the parent of the specified node in the DOM tree.
 *
 * @param {HTMLElement} element Element from which traversing is started.
 * @param {number} [level=0] Traversing deep level.
 * @returns {HTMLElement|null}
 */
export declare function getParent(element: HTMLElement | Node, level?: number): HTMLElement | null;
/**
 * Check if the provided element is a child of the provided Handsontable container.
 *
 * @param {HTMLElement} element Element to be analyzed.
 * @param {HTMLElement} thisHotContainer The Handsontable container.
 * @returns {boolean}
 */
export declare function isInternalElement(element: HTMLElement, thisHotContainer: HTMLElement): boolean;
/**
 * Gets the event target element cast to the specified HTML element type.
 * Centralizes the `event.target as HTMLElement` cast pattern.
 *
 * @param {Event} event The event.
 * @returns {T|null} The target element or null.
 */
export declare function eventTargetEl<T extends HTMLElement = HTMLElement>(event: Event): T | null;
/**
 * Gets the element the event was raised on, looking through the shadow boundaries the browser
 * retargets across.
 *
 * An event raised inside a shadow root is retargeted for every listener bound above that root,
 * so `event.target` reports the shadow host instead of the node that was focused or clicked.
 * `composedPath()` still carries the real node - but a sandboxed host (e.g. Salesforce Lightning
 * Web Security) collapses that path to the shadow host chain, so the composed node is trusted
 * only when it is rendered within the retargeted target's own shadow tree. In every other case
 * the retargeted `event.target` is returned unchanged.
 *
 * @param {Event} event The event.
 * @returns {HTMLElement|null} The element the event was raised on, or null.
 */
export declare function getComposedEventTargetEl(event: Event): HTMLElement | null;
/**
 * Gets `frameElement` of the specified frame. Returns null if it is a top frame or if script has no access to read property.
 *
 * @param {Window} frame Frame from which should be get frameElement in safe way.
 * @returns {HTMLIFrameElement|null}
 */
export declare function getFrameElement(frame: Window): HTMLIFrameElement | null;
/**
 * Gets parent frame of the specified frame. Returns null if it is a top frame or if script has no access to read property.
 *
 * @param {Window} frame Frame from which should get frameElement in a safe way.
 * @returns {Window|null}
 */
export declare function getParentWindow(frame: Window): Window | null;
/**
 * Checks if script has access to read from parent frame of specified frame.
 *
 * @param {Window} frame Frame from which should get frameElement in a safe way.
 * @returns {boolean}
 */
export declare function hasAccessToParentWindow(frame: Window): boolean;
/**
 * Goes up the DOM tree (including given element) until it finds an parent element that matches the nodes or nodes name.
 * This method goes up through web components.
 *
 * @param {Node} element Element from which traversing is started.
 * @param {Array<string|Node>} [nodes] Array of elements or Array of elements name (in uppercase form).
 * @param {Node} [until] The element until the traversing ends.
 * @returns {Node|null}
 */
export declare function closest(element: HTMLElement, nodes?: Array<string | HTMLElement>, until?: Node): HTMLElement | null;
/**
 * Goes "down" the DOM tree (including given element) until it finds an element that matches the nodes or nodes name.
 *
 * @param {HTMLElement} element Element from which traversing is started.
 * @param {Array} nodes Array of elements or Array of elements name.
 * @param {HTMLElement} [until] The list of elements until the traversing ends.
 * @returns {HTMLElement|null}
 */
export declare function closestDown(element: HTMLElement | Node | Element | null, nodes: Array<string | HTMLElement>, until?: HTMLElement): HTMLElement | null;
/**
 * Traverses up the DOM tree from the given element and finds parent elements that have a specified class name
 * or match a provided class name regular expression.
 *
 * @param {HTMLElement} element - The element from which to start traversing.
 * @param {string|RegExp} className - The class name or class name regular expression to check.
 * @returns {{element: HTMLElement, classNames: string[]}} - Returns an object containing the matched parent element and an array of matched class names.
 */
export declare function findFirstParentWithClass(element: HTMLElement, className: string | RegExp): {
    element: HTMLElement | undefined;
    classNames: string[];
};
/**
 * Goes up the DOM tree and checks if element is child of another element.
 *
 * @param {HTMLElement} child Child element An element to check.
 * @param {object|string} parent Parent element OR selector of the parent element.
 *                               If string provided, function returns `true` for the first occurrence of element with that class.
 * @returns {boolean}
 */
export declare function isChildOf(child: HTMLElement | Document, parent: HTMLElement | Document | string): boolean;
/**
 * Counts index of element within its parent.
 * WARNING: for performance reasons, assumes there are only element nodes (no text nodes). This is true
 * for Walkotnable, otherwise would need to check for nodeType or use previousElementSibling.
 *
 * @see http://jsperf.com/sibling-index/10
 * @param {Element} element The element to check.
 * @returns {number}
 */
export declare function index(element: Element): number;
/**
 * Check if the provided overlay contains the provided element.
 *
 * @param {string} overlayType The type of the overlay.
 * @param {HTMLElement} element An element to check.
 * @param {HTMLElement} root The root element.
 * @returns {boolean}
 */
export declare function overlayContainsElement(overlayType: string, element: HTMLElement, root: HTMLElement): boolean;
/**
 * Checks whether the provided TH belongs to the bottom-most visual layer of column headers.
 * The function treats headers that use `rowspan` and reach the last header row as bottom-most.
 *
 * @param {HTMLTableCellElement} TH The TH element to check.
 * @returns {boolean}
 */
export declare function isBottomMostColumnHeader(TH: HTMLTableCellElement): boolean;
/**
 * Normalizes a `className` value to a flat array of non-empty class names.
 * Accepts a space-separated string, an array of strings, or a nullish value.
 *
 * Filtering is truthiness-based and shared with `addClass` through `filterEmptyClassNames`, so the
 * cell meta path and the DOM path always agree on what counts as a class. A truthy non-string
 * therefore survives, which makes the declared `string[]` slightly optimistic for out-of-contract
 * input - that is deliberate. Do not "fix" the type by adding a second, stricter filter here.
 *
 * @param {string|string[]|null|undefined} className The `className` value to normalize.
 * @returns {string[]}
 */
export declare function normalizeClassNames(className: string | string[] | null | undefined): string[];
/**
 * Checks if element has class name.
 *
 * @param {HTMLElement} element An element to check.
 * @param {string} className Class name to check.
 * @returns {boolean}
 */
export declare function hasClass(element: HTMLElement, className: string): boolean;
/**
 * Add class name to an element.
 *
 * @param {HTMLElement} element An element to process.
 * @param {string|Array} className Class name as string or array of strings.
 */
export declare function addClass(element: HTMLElement, className: string | string[]): void;
/**
 * Remove class name from an element.
 *
 * @param {HTMLElement} element An element to process.
 * @param {string|RegExp|Array<string|RegExp>} className Class name as string or array of strings.
 */
export declare function removeClass(element: HTMLElement, className: string | string[] | RegExp | (string | RegExp)[]): void;
/**
 * Set a single attribute or multiple attributes at once.
 *
 * @param {HTMLElement} domElement The HTML element to be modified.
 * @param {Array[]|string} attributes If setting multiple attributes at once, `attributes` holds an array containing the
 * attributes to be added. Each element of the array should be an array in a form of `[attributeName,
 * attributeValue]`. If setting a single attribute, `attributes` holds the name of the attribute.
 * @param {string|number|undefined} [attributeValue] If setting a single attribute, `attributeValue` holds the attribute
 * value.
 */
export declare function setAttribute(domElement: HTMLElement, attributes?: [string, string | number | boolean][] | string, attributeValue?: string | number | boolean): void;
/**
 * Remove a single attribute or multiple attributes from the provided element at once.
 *
 * @param {HTMLElement} domElement The HTML element to be processed.
 * @param {Array<string|RegExp>|string} attributesToRemove If removing multiple attributes, `attributesToRemove`
 * holds an array of attribute names to be removed from the provided element. If removing a single attribute, it
 * holds the attribute name.
 */
export declare function removeAttribute(domElement: HTMLElement, attributesToRemove?: (string | RegExp)[] | string | RegExp): void;
/**
 * @param {Node} element An element from the text is removed.
 */
export declare function removeTextNodes(element: Node): void;
/**
 * Remove children function
 * WARNING - this doesn't unload events and data attached by jQuery
 * http://jsperf.com/jquery-html-vs-empty-vs-innerhtml/9
 * http://jsperf.com/jquery-html-vs-empty-vs-innerhtml/11 - no siginificant improvement with Chrome remove() method.
 *
 * Prefer this over `innerHTML = ''` for the UI containers the grid clears - dialogs, the
 * pagination bar, a cell. That assignment reads as "assign nothing", but `innerHTML` is a Trusted
 * Types sink whatever the value, so under `require-trusted-types-for 'script'` an empty string
 * throws exactly like markup would. Removing the children touches no sink and behaves identically
 * on browsers that do not implement Trusted Types.
 *
 * Scoped to small child counts on purpose. Measured in Chromium, this is a couple of microseconds
 * faster up to about three children and around 1.4x slower attached (2.5x detached) at ten
 * thousand, with the crossover near thirty. Every call site in the grid is well under that; a
 * wholesale grid-body clear is the shape that loses, and wants `replaceChildren()` instead - which
 * is not a sink either.
 *
 * Typed as `Element` rather than `HTMLElement` because that is all the function needs -
 * it reads `lastChild` and calls `removeChild`, both of which come from `Node`. The
 * narrower type forced a cast on callers holding a plain `Element`.
 *
 * @param {Element} element An element to clear.
 */
export declare function empty(element: Element): void;
/**
 * Decides whether a string is written through `innerHTML` (markup, so it has to reach the
 * sanitizer) or `textContent` (plain text, which cannot inject anything).
 *
 * Every alternative is deliberately shaped to require something that could actually be parsed as
 * markup, and must stay that way. A looser test - matching any `<` with a later `>`, or any `&`
 * with a later `;` - routes ordinary prose such as `Smith & Sons, Ltd.; est. 1920` or
 * `Score < 50 > threshold` to `innerHTML`. Under a Trusted Types policy that write throws, and
 * because `fastInnerHTML` has no `catch` the error propagates out of header rendering and takes
 * the whole grid down, from a `colHeaders` string containing no markup at all.
 *
 * The four alternatives are, in order: a tag, a markup declaration or processing instruction, a
 * named character reference (`&amp;`, `&frac12;`), and a numeric one (`&#169;`, `&#x1F600;`).
 *
 * The tag alternative requires a tag-like shape - `<`, an optional `/`, then an ASCII letter - and
 * excludes `<` from the run that follows, which is what keeps it linear. With `[^>]*` there, a
 * label of `'<a'.repeat(40000)` backtracks for over a second on the main thread; `[^<>]*` answers
 * the same in a fraction of a millisecond. The one input the two disagree on is a `<` inside an
 * attribute value with no other tag in the string (`<a x="<">`), which lands on the text path - the
 * inert side. This matters beyond rendering: `sanitizeHTML` runs this test over a whole `text/html`
 * clipboard payload on paste.
 *
 * The declaration alternative is why a comment, a doctype, `<![CDATA[`, or `<?xml?>` still takes
 * the HTML path. None of them can build an element, so nothing here is a sink concern; they are
 * kept on it because the `html` cell type and `allowHtml` sources render markup deliberately, and
 * dropping declarations to the text path would print them literally where they used to disappear
 * into the parser. It deliberately does not require a closing `>`: an unterminated declaration is
 * still not prose, and leaving the `>` out keeps this alternative free of a quantifier.
 *
 * The alternatives sit side by side rather than nested inside one group, which is what keeps the
 * pattern inside the complexity budget the `typescript:S5843` quality gate enforces - nesting an
 * alternation inside another one prices every quantifier under it a level higher. They are all
 * non-capturing: this value is public, and capture groups on it were a shape consumers could read
 * (`match[1]` used to equal `match[0]`) while nothing in the grid ever did. Exposing no groups is
 * honest about that, where renumbering them silently would not be.
 *
 * The numeric alternative writes the `x` as optional rather than splitting decimal from
 * hexadecimal, so it also admits `&#abc;` - `#` with hexadecimal digits but no `x`. That is not a
 * reference, so this errs toward treating a handful of unrealistic strings as markup. The
 * sanitizer seeing slightly too much is the safe direction to be imprecise in.
 *
 * Two residuals, both deliberate. The semicolon-less legacy named form (`&copy 2024`, which a
 * parser still decodes, with a parse error) is out of scope, so such content now renders literally;
 * the old pattern only decoded it when an unrelated `;` happened to appear later in the same
 * string, which made the behavior depend on the rest of the value. And the tag alternative still
 * matches prose shaped like a tag, `Type <Enter> to continue` or `<none>`, because the only way to
 * exclude it is a tag-name allowlist, which would drop custom elements from headers. Such a label
 * still reaches `innerHTML`, and so still throws under a Trusted Types policy - the accidental
 * crash this pattern narrows is reduced, not eliminated.
 *
 * The named form requires at least two characters on purpose. HTML defines no single-letter named
 * reference - the shortest are two, such as `&lt;` and `&ni;` - so the floor costs nothing and it
 * is what keeps `R&D; notes` out of the sink. Matching by shape cannot be exact: `&Dx;` is not a
 * reference either, yet it is spelled like one. Testing the ~2200 real names would mean a table
 * lookup on a path that runs for every rendered header, and a browser renders an unknown
 * reference literally anyway, so shape is where this stops.
 *
 * It stays unanchored, so a string mixing prose with a real reference (`Smith & Sons; &amp; more`)
 * still matches on the reference and still reaches the sanitizer.
 *
 * The `i` flag carries the case-insensitivity that tag names and hexadecimal digits need anyway
 * (`<IMG SRC=x>`, `&#X41;`), which is what lets the character classes stay this short. There is
 * deliberately no `g` flag: it would make `.test()` stateful through `lastIndex`, so consecutive
 * calls on the same pattern would disagree about identical content.
 */
export declare const HTML_CHARACTERS: RegExp;
/**
 * Shared "warn once" key for every missing-sanitizer warning, so that all DOM
 * write surfaces (headers, context menu, dialogs, notifications, editors)
 * collapse into a single warning per Handsontable instance.
 */
export declare const SANITIZER_WARN_KEY = "sanitizer";
/**
 * Builds the missing-sanitizer warning. Every surface that writes raw HTML uses this, whether it
 * goes through `fastInnerHTML` or sanitizes a string first (`utils/sanitizer.ts`), so the wording
 * cannot drift between them.
 *
 * It lives here rather than beside its second caller because `utils/sanitizer.ts` already imports
 * from this module, and the reverse direction would be a cycle. That makes it public through
 * `Handsontable.dom`, like `HTML_CHARACTERS` and `SANITIZER_WARN_KEY` above it - accepted
 * deliberately: it is a pure string builder, and it is useful to anyone writing their own sink.
 *
 * @param {string} context The write surface that is about to receive raw HTML.
 * @returns {string} The warning message.
 */
export declare function missingSanitizerMessage(context: string): string;
/**
 * Insert content into element trying to avoid innerHTML method.
 *
 * @param {HTMLElement} element An element to write into.
 * @param {string} content The text to write.
 * @param {boolean|function(string, SanitizerContext): (string|object)} [sanitizer] When a function, use it as the sanitizer; when `false`,
 * write the content as raw HTML on purpose (no warning); when `true` (the default), write the content as raw HTML and
 * warn once that no sanitizer is configured.
 * @param {SanitizerContext} [context] The sanitization context passed as the second argument to a custom sanitizer function, and
 * used in the missing-sanitizer warning to identify the write surface.
 * @param {object} [scope] Object the "warn once" state is bound to (`hot.rootElement` at every call site
 * inside the grid), so the warning is shown at most once per Handsontable instance.
 */
export declare function fastInnerHTML(element: HTMLElement, content: string, sanitizer?: boolean | ((html: string, context: SanitizerContext) => string | TrustedHTMLLike), context?: SanitizerContext, scope?: object): void;
/**
 * Insert text content into element.
 *
 * @param {HTMLElement} element An element to write into.
 * @param {string} content The text to write.
 */
export declare function fastInnerText(element: HTMLElement, content: string): void;
/**
 * The class of the clipping wrapper the rendering engine places inside a cell whose row has an
 * exact height. A table cell cannot be shorter than its content, so the engine moves the content
 * into this wrapper, which is taken out of flow and clipped to the cell's padding box.
 *
 * @type {string}
 */
export declare const CELL_CLIP_CLASS = "htCellClip";
/**
 * Returns the element a cell's content belongs in: the engine's clipping wrapper when the cell
 * holds one (and nothing else), otherwise the cell itself. Renderers write through this so the
 * wrapper survives a redraw instead of being wiped and rebuilt on every draw.
 *
 * @param {HTMLElement} element The cell element (or any element, which is then returned as-is).
 * @returns {HTMLElement}
 */
export declare function getCellContentRoot(element: HTMLElement): HTMLElement;
/**
 * Whether a body cell has a row header as its previous sibling, so the row header owns the gridline
 * in front of it and the inline-start overlay paints over that pixel.
 *
 * Read from the DOM because which cells stand behind a row header is not a fixed index: the first
 * rendered column of a scrolled grid does too. The mirror of `standsBelowColumnHeader` on the row axis.
 *
 * @param {HTMLElement} cell The `td` to check.
 * @returns {boolean}
 */
export declare function standsBehindRowHeader(cell: HTMLElement): boolean;
/**
 * Whether the gridline in front of a cell lies under an inline-start overlay, which paints over the
 * layer the cell's editor and selection edge live in. The gridline is the pixel just before the cell,
 * so it is covered when the overlay's table reaches the cell or goes past it. Half a pixel absorbs the
 * fractional sizes of a zoomed page.
 *
 * Works on rectangles, so each caller reads them through its own sanctioned path.
 *
 * @param {{ left: number, right: number }} cellRect The cell's bounding rectangle.
 * @param {{ left: number, right: number }} overlayRect The bounding rectangle of the overlay's table.
 * @param {boolean} isRtl `true` when the grid is laid out right to left.
 * @returns {boolean}
 */
export declare function isStartGapCovered(cellRect: {
    left: number;
    right: number;
}, overlayRect: {
    left: number;
    right: number;
}, isRtl: boolean): boolean;
/**
 * Whether the gridline above a cell lies under a top overlay, which paints over the layer the cell's
 * selection edge lives in. The row axis twin of {@link isStartGapCovered}: the gridline is the pixel
 * just above the cell, so it is covered when the overlay's table reaches the cell or goes past it.
 *
 * @param {{ top: number, bottom: number }} cellRect The cell's bounding rectangle.
 * @param {{ top: number, bottom: number }} overlayRect The bounding rectangle of the overlay's table.
 * @returns {boolean}
 */
export declare function isTopGapCovered(cellRect: {
    top: number;
    bottom: number;
}, overlayRect: {
    top: number;
    bottom: number;
}): boolean;
/**
 * Returns true if element is attached to the DOM and visible, false otherwise.
 *
 * @param {HTMLElement} element An element to check.
 * @returns {boolean}
 */
export declare function isVisible(element: HTMLElement): boolean;
/**
 * Returns true if the element has the height set to `0` or `0px` and overflow to `hidden` (height deliberately set to be 0).
 *
 * @param {HTMLElement} element The element to check.
 * @returns {boolean} `true` if the element has height set to `0` or `0px` and overflow is set to `hidden`, `false` otherwise.
 */
export declare function hasZeroHeight(element: HTMLElement): boolean;
/**
 * Returns elements top and left offset relative to the document. Function is not compatible with jQuery offset.
 *
 * @param {HTMLElement} element An element to get the offset position from.
 * @returns {object} Returns object with `top` and `left` props.
 */
export declare function offset(element: HTMLElement): {
    left: number;
    top: number;
};
/**
 * Returns the document's scrollTop property.
 *
 * @param {Window} [rootWindow] The document window owner.
 * @returns {number}
 */
export declare function getWindowScrollTop(rootWindow?: Window): number;
/**
 * Returns the document's scrollLeft property.
 *
 * @param {Window} [rootWindow] The document window owner.
 * @returns {number}
 */
export declare function getWindowScrollLeft(rootWindow?: Window): number;
/**
 * Returns the provided element's scrollTop property.
 *
 * @param {HTMLElement} element An element to get the scroll top position from.
 * @param {Window} [rootWindow] The document window owner.
 * @returns {number}
 */
export declare function getScrollTop(element: HTMLElement | Window, rootWindow?: Window): number;
/**
 * Returns the provided element's scrollLeft property.
 *
 * @param {HTMLElement} element An element to get the scroll left position from.
 * @param {Window} [rootWindow] The document window owner.
 * @returns {number}
 */
export declare function getScrollLeft(element: HTMLElement | Window, rootWindow?: Window): number;
/**
 * Returns a DOM element responsible for scrolling of the provided element.
 *
 * @param {HTMLElement} element An element to get the scrollable element from.
 * @returns {HTMLElement} Element's scrollable parent.
 */
export declare function getScrollableElement(element: HTMLElement): HTMLElement | Window;
/**
 * Get the maximum available `scrollTop` value for the provided element.
 *
 * @param {HTMLElement} element The element to get the maximum scroll top value from.
 * @returns {number} The maximum scroll top value.
 */
export declare function getMaximumScrollTop(element: HTMLElement): number;
/**
 * Get the maximum available `scrollLeft` value for the provided element.
 *
 * @param {HTMLElement} element The element to get the maximum scroll left value from.
 * @returns {number} The maximum scroll left value.
 */
export declare function getMaximumScrollLeft(element: HTMLElement): number;
/**
 * One of the two overflow axes an element can trim on.
 */
export type OverflowAxis = 'x' | 'y';
/**
 * Returns the box a `position: fixed` descendant of `base` is actually laid out in, in viewport
 * coordinates.
 *
 * `position: fixed` resolves against the viewport only while no ancestor establishes a containing
 * block for it. The moment one does - and `transform` is the everyday case, because a centred
 * modal is written `transform: translate(-50%, -50%)` - `top` and `left` resolve against that
 * ancestor's PADDING box instead, and coordinates read from `getBoundingClientRect()` land the
 * element wherever that ancestor happens to sit. Measured on a centred modal, a list positioned
 * from raw viewport coordinates drifted 313px down and 384px right of its cell.
 *
 * The returned box answers all three questions such a caller has: subtract `top`/`left` to turn a
 * viewport coordinate into the value the element must be given, and use `width`/`height` as the
 * bounds the element has to stay inside.
 *
 * Falls back to the viewport, so a caller can use the result unconditionally. A root scrollbar
 * drawn on the left leaves a gutter the fixed box does not cover, so the fallback is measured with a
 * probe where one can exist (see `measureViewportFixedBox()`).
 * The viewport's own size is read from `documentElement.clientWidth`/`clientHeight`, which is
 * what a fixed box is laid out in - `innerWidth`/`innerHeight` include the classic scrollbar
 * gutters and, on mobile, the area under collapsible browser chrome.
 *
 * @param {HTMLElement} base The `position: fixed` element, or any element in its subtree.
 * @returns {{ top: number, left: number, width: number, height: number }}
 */
export declare function getFixedContainingBlockRect(base: HTMLElement): {
    top: number;
    left: number;
    width: number;
    height: number;
};
/**
 * Returns a DOM element responsible for trimming the provided element.
 *
 * Without `axis`, one container is named for both axes: the nearest ancestor that traps on either
 * axis, where a single-axis `clip` next to a `visible` axis does not count (see `overflowAxisTraps`).
 * This is the public `Handsontable.dom.getTrimmingContainer()` contract.
 *
 * With `axis`, the answer is per axis: the nearest ancestor whose `overflow-x` (or `overflow-y`) is
 * `scroll`, `hidden`, `auto`, or `clip`, regardless of the other axis. The two axes can resolve to
 * different containers — a root with `overflow-x: clip` and no vertical clip trims horizontally
 * while the window still owns the vertical axis. The rendering engine asks per axis.
 *
 * @param {HTMLElement} base Base element.
 * @param {OverflowAxis} [axis] The axis to resolve. Omit for the single-answer form.
 * @returns {HTMLElement} Base element's trimming parent.
 */
export declare function getTrimmingContainer(base: HTMLElement, axis?: OverflowAxis): HTMLElement | Window;
/**
 * Returns a style property for the provided element. (Be it an inline or external style).
 *
 * @param {HTMLElement} element An element to get the style from.
 * @param {string} prop Wanted property.
 * @param {Window} [rootWindow] The document window owner.
 * @returns {string|undefined} Element's style property.
 */
export declare function getStyle(element: HTMLElement | Window, prop: string, rootWindow?: Window): string | undefined;
/**
 * Verifies if element fit to provided CSSRule.
 *
 * @param {Element} element Element to verify with selector text.
 * @param {CSSRule} rule Selector text from CSSRule.
 * @returns {boolean}
 */
export declare function matchesCSSRules(element: Element, rule: CSSRule): boolean;
/**
 * Returns the element's outer width.
 *
 * @param {HTMLElement} element An element to get the width from.
 * @returns {number} Element's outer width.
 */
export declare function outerWidth(element: HTMLElement): number;
/**
 * Returns the element's outer height.
 *
 * @param {HTMLElement} element An element to get the height from.
 * @returns {number} Element's outer height.
 */
export declare function outerHeight(element: HTMLElement): number;
/**
 * Returns the element's inner height.
 *
 * @param {HTMLElement} element An element to get the height from.
 * @returns {number} Element's inner height.
 */
export declare function innerHeight(element: HTMLElement | Window): number;
/**
 * Returns the element's inner width.
 *
 * @param {HTMLElement} element An element to get the width from.
 * @returns {number} Element's inner width.
 */
export declare function innerWidth(element: HTMLElement | Window): number;
/**
 * @param {HTMLElement} element An element to which the event is added.
 * @param {string} event The event name.
 * @param {Function} callback The callback to add.
 */
export declare function addEvent(element: HTMLElement, event: string, callback: (event?: Event) => void): void;
/**
 * @param {HTMLElement} element An element from which the event is removed.
 * @param {string} event The event name.
 * @param {Function} callback The function reference to remove.
 */
export declare function removeEvent(element: HTMLElement, event: string, callback: () => void): void;
/**
 * Returns caret position in text input.
 *
 * @author https://stackoverflow.com/questions/263743/how-to-get-caret-position-in-textarea
 * @param {HTMLInputElement|HTMLTextAreaElement} el An element to check.
 * @returns {number}
 */
export declare function getCaretPosition(el: HTMLInputElement | HTMLTextAreaElement): number;
/**
 * Returns end of the selection in text input.
 *
 * @param {HTMLInputElement|HTMLTextAreaElement} el An element to check.
 * @returns {number}
 */
export declare function getSelectionEndPosition(el: HTMLInputElement | HTMLTextAreaElement): number;
/**
 * Returns text under selection.
 *
 * @param {Window} [rootWindow] The document window owner.
 * @returns {string}
 */
export declare function getSelectionText(rootWindow?: Window): string;
/**
 * Cross-platform helper to clear text selection.
 *
 * @param {Window} [rootWindow] The document window owner.
 */
export declare function clearTextSelection(rootWindow?: Window): void;
/**
 * Sets caret position in text input.
 *
 * For input types that do not support the selection API (for example, `date`, `time`,
 * `datetime-local`, or `number`), the element is focused and the caret position is left untouched,
 * because calling `setSelectionRange()` on them throws an `InvalidStateError`.
 *
 * @author http://blog.vishalon.net/index.php/javascript-getting-and-setting-caret-position-in-textarea/
 * @param {HTMLInputElement|HTMLTextAreaElement} element An element to process.
 * @param {number} pos The selection start position.
 * @param {number} endPos The selection end position.
 */
export declare function setCaretPosition(element: HTMLInputElement | HTMLTextAreaElement, pos: number, endPos: number | undefined): void;
/**
 * Returns the fractional scaling compensation for scrollbar width calculation.
 *
 * @param {Document} rootDocument The onwer of the document.
 * @returns {number} The compensation for the scrollbar width, when the device pixel ratio is not an integer.
 */
export declare function getFractionalScalingCompensation(rootDocument?: Document): number;
/**
 * Returns the computed width of the native browser scroll bar.
 *
 * @param {Document} [rootDocument] The owner of the document.
 * @returns {number} The computed width of the native browser scroll bar.
 */
export declare function getScrollbarWidth(rootDocument?: Document): number;
/**
 * Checks if the provided element has a vertical scrollbar.
 *
 * @param {HTMLElement|Window} element An element to check.
 * @returns {boolean}
 */
export declare function hasVerticalScrollbar(element: HTMLElement | Window): boolean;
/**
 * Checks if the provided element has a vertical scrollbar.
 *
 * @param {HTMLElement|Window} element An element to check.
 * @returns {boolean}
 */
export declare function hasHorizontalScrollbar(element: HTMLElement | Window): boolean;
/**
 * Sets overlay position depending on it's type and used browser.
 *
 * @param {HTMLElement} overlayElem An element to process.
 * @param {number|string} left The left position of the overlay.
 * @param {number|string} top The top position of the overlay.
 */
export declare function setOverlayPosition(overlayElem: HTMLElement, left: string | number, top: string | number): void;
/**
 * @param {HTMLElement} element An element to process.
 * @returns {number|Array}
 */
export declare function getCssTransform(element: HTMLElement): number | [string, string];
/**
 * @param {HTMLElement} element An element to process.
 */
export declare function resetCssTransform(element: HTMLElement): void;
/**
 * Determines if the given DOM element is an input field.
 * Notice: By 'input' we mean input, textarea and select nodes.
 *
 * @param {HTMLElement} element - DOM element.
 * @returns {boolean}
 */
export declare function isInput(element: HTMLElement): boolean;
/**
 * Determines if the given DOM element is an input field placed OUTSIDE of HOT.
 * Notice: By 'input' we mean input, textarea and select nodes which have defined 'data-hot-input' attribute.
 *
 * @param {HTMLElement} element - DOM element.
 * @returns {boolean}
 */
export declare function isOutsideInput(element: HTMLElement): boolean;
/**
 * Check if the given DOM element can be focused (by using "select" method).
 *
 * @param {HTMLElement} element - DOM element.
 */
export declare function selectElementIfAllowed(element: HTMLElement): void;
/**
 * Check if the provided element is detached from DOM.
 *
 * @param {HTMLElement} element HTML element to be checked.
 * @returns {boolean} `true` if the element is detached, `false` otherwise.
 */
export declare function isDetached(element: HTMLElement): boolean;
/**
 * Set up an observer to recognize when the provided element first becomes visible and trigger a callback when it
 * happens.
 *
 * The observer is returned so the caller can disconnect it earlier - a pending delivery carries the state from
 * the moment its snapshot was taken, so it can arrive after the observed element (or its owner) is gone.
 *
 * @param {HTMLElement} elementToBeObserved Element to be observed.
 * @param {Function} callback The callback function.
 * @returns {IntersectionObserver} The observer watching the element.
 */
export declare function observeVisibilityChangeOnce(elementToBeObserved: HTMLElement, callback: () => void): IntersectionObserver;
/**
 * Add a `contenteditable` attribute, select the contents and optionally add the `invisibleSelection`
 * class to the provided element.
 *
 * @param {HTMLElement} element Element to be processed.
 * @param {boolean} [invisibleSelection=true] `true` if the class should be added to the element.
 * @param {boolean} [ariaHidden=true] `true` if the `aria-hidden` attribute should be added to the processed element.
 */
export declare function makeElementContentEditableAndSelectItsContent(element: HTMLElement, invisibleSelection?: boolean, ariaHidden?: boolean): void;
/**
 * Remove the `contenteditable` attribute, deselect the contents and optionally remove the `invisibleSelection`
 * class from the provided element.
 *
 * @param {HTMLElement} selectedElement The element to be deselected.
 * @param {boolean} [removeInvisibleSelectionClass=true] `true` if the class should be removed from the element.
 */
export declare function removeContentEditableFromElementAndDeselect(selectedElement: HTMLElement, removeInvisibleSelectionClass?: boolean): void;
/**
 * Run the provided callback while the provided element is selected and modified to have the `contenteditable`
 * attribute added. Optionally, the selection can be configured to be invisible.
 *
 * @param {HTMLElement} element Element to be selected.
 * @param {Function} callback Callback to be called.
 * @param {boolean} [invisibleSelection=true] `true` if the selection should be invisible.
 */
export declare function runWithSelectedContendEditableElement(element: HTMLElement, callback: () => void, invisibleSelection?: boolean): void;
/**
 * Check if the element is HTMLElement.
 *
 * @param {*} element Element to check.
 * @returns {boolean} `true` if the element is HTMLElement.
 */
export declare function isHTMLElement(element: unknown): element is HTMLElement;
/**
 * Check if the value is a `DocumentFragment`. Cross-realm safe: a fragment built from an iframe's
 * document fails `instanceof DocumentFragment` against the top window's constructor, so it is also
 * tested against its own realm's constructor through `ownerDocument.defaultView`.
 *
 * @param {*} value Value to check.
 * @returns {boolean} `true` if the value is a `DocumentFragment` from any realm.
 */
export declare function isDocumentFragment(value: unknown): value is DocumentFragment;
/**
 * Check if the element is an HTMLTableCellElement (TD or TH). Cross-realm safe: uses the
 * element's own realm's constructor via `ownerDocument.defaultView`.
 *
 * @param {unknown} element Element to check.
 * @returns {boolean} `true` if the element is an HTMLTableCellElement.
 */
export declare function isHTMLTableCellElement(element: unknown): element is HTMLTableCellElement;
/**
 * Check if the element is an HTMLInputElement.
 *
 * @param {HTMLElement} element Element to check.
 * @returns {boolean} `true` if the element is an HTMLInputElement.
 */
export declare function isHTMLInputElement(element: HTMLElement): element is HTMLInputElement;
/**
 * Check if the node is a ShadowRoot (a document fragment attached to a host element).
 *
 * @param {Node|EventTarget} node Node to check.
 * @returns {boolean} `true` if the node is a ShadowRoot.
 */
export declare function isShadowRoot(node: Node | EventTarget): node is ShadowRoot;
/**
 * Gets the chain of shadow host elements the node is rendered within, ordered from the
 * closest host outward to the host attached to the document.
 *
 * @param {Node} node The node to read the host chain from.
 * @returns {HTMLElement[]} The shadow host elements; empty when the node is not in a Shadow DOM tree.
 */
export declare function getShadowHostChain(node: Node): HTMLElement[];
/**
 * Gets the deepest active (focused) element in the document. When the focus is inside
 * a Shadow DOM tree, `document.activeElement` points at the shadow host instead of the
 * focused element. This helper descends through the open shadow roots and returns
 * the element that actually holds the focus.
 *
 * @param {Document} rootDocument The document to read the active element from.
 * @returns {Element|null} The deepest focused element. The browser reports `document.body`
 * when no other element holds the focus; `null` appears only in edge cases such as
 * a document with no body.
 */
export declare function getDeepActiveElement(rootDocument: Document): Element | null;
/**
 * Gets a child node at the specified index cast to the specified HTML element type.
 *
 * @param {ParentNode} parent The parent node.
 * @param {number} index The child index.
 * @returns {T|null} The child element or null.
 */
export declare function getChildEl<T extends HTMLElement = HTMLElement>(parent: ParentNode, index: number): T | null;
/**
 * Removes the element's inline `style` attribute so that nothing of it remains. A bare
 * `removeAttribute('style')` is not enough in Chromium: the attribute is synchronized lazily from the
 * `element.style` declaration, and when the declaration was written and never read back, the removal
 * lands before the synchronization and an empty `style=""` attribute is left behind. Reading the
 * attribute first settles it, and the removal is then complete.
 *
 * The `hasAttribute` read IS the fix, not a shortcut: do not reduce the body to a bare
 * `removeAttribute('style')`. jsdom does not reproduce the lazy synchronization, so no unit test can
 * catch that; the `no-restricted-syntax` override for the Walkontable renderers in `.eslintrc.js`
 * bans the bare call there instead.
 *
 * @param {HTMLElement} element The element to clear.
 */
export declare function removeInlineStyle(element: HTMLElement): void;
