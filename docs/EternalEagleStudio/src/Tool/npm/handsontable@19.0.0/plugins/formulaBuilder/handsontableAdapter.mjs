// Only the `#` fields use the package's types (they emit as `#private`); every signature uses the
// local mirror in `gridContract.ts`, because no emitted declaration may name the package.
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
function _class_apply_descriptor_set(receiver, descriptor, value1) {
    if (descriptor.set) {
        descriptor.set.call(receiver, value1);
    } else {
        if (!descriptor.writable) {
            throw new TypeError("attempted to set read only private field");
        }
        descriptor.value = value1;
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
function _class_private_field_init(obj, privateMap, value1) {
    _check_private_redeclaration(obj, privateMap);
    privateMap.set(obj, value1);
}
function _class_private_field_set(receiver, privateMap, value1) {
    var descriptor = _class_extract_field_descriptor(receiver, privateMap, "set");
    _class_apply_descriptor_set(receiver, descriptor, value1);
    return value1;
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
import { warn } from '../../helpers/console.mjs';
import { getCellCoordsFromMousePosition } from '../../helpers/dom/cellCoords.mjs';
import { isHTMLElement } from '../../helpers/dom/element.mjs';
/**
 * The widest HyperFormula span (in indexes) the adapter maps index by index into visual runs.
 * A wider span (a whole-column reference such as `A:A`) maps only its two ends, as one run, so
 * a sheet-wide reference never walks every row of the sheet on each keystroke.
 */ const MAX_HF_INDEX_SCAN = 2000;
/**
 * The most custom selections one highlight may produce. Under a sort or a move, one reference range
 * maps to one selection per contiguous visual run, and a 2D range multiplies the row runs by the
 * column runs; past this many, the highlight falls back to its visual bounding box, drawn as a border
 * only (a fill would tint cells the reference does not cover).
 */ const MAX_SELECTIONS_PER_HIGHLIGHT = 50;
/**
 * The fallback border width (px) of a reference highlight, used when the
 * `--hfe-reference-border-width` theme variable does not resolve to a positive number.
 */ const DEFAULT_BORDER_WIDTH = 2;
/**
 * The class-name prefix of the generated per-color reference highlight classes.
 * The `-fill-N` variant also paints the translucent cell background; the
 * `-line-N` variant styles the selection border only.
 */ const REF_CLASS_PREFIX = 'ht-formula-ref';
/**
 * Mask that renders the selection border strips as dashed lines, matching the
 * dashed look of the previous absolute-rect highlight layer. The 45-degree
 * repeat produces the dash pattern on both horizontal and vertical strips.
 */ const BORDER_DASH_MASK = 'repeating-linear-gradient(45deg, #000 0 2px, transparent 2px 4px)';
/**
 * Character allowlist for highlight color strings before they reach the generated
 * stylesheet. Blocks every character able to break out of a CSS declaration
 * (braces, semicolons, quotes, angle brackets) while keeping the color syntaxes
 * the palette uses expressible: `var(--x)`, `hsl(210 80% 55% / 0.9)`, hex,
 * `color-mix(in srgb, ...)`.
 */ const SAFE_COLOR_PATTERN = /^[\w#%(),./*+\s-]+$/;
/**
 * Grows the box, in place, over a merge it overlaps without covering it.
 *
 * @param {VisualBox} box The box to grow.
 * @param {MergeArea} merge The merged cell.
 * @returns {boolean} Whether the box grew.
 */ function growBoxOverMerge(box, { row, col, rowspan, colspan }) {
    const bottom = row + rowspan - 1;
    const right = col + colspan - 1;
    const overlaps = row <= box.bottom && bottom >= box.top && col <= box.right && right >= box.left;
    const covered = row >= box.top && col >= box.left && bottom <= box.bottom && right <= box.right;
    if (!overlaps || covered) {
        return false;
    }
    box.top = Math.min(box.top, row);
    box.left = Math.min(box.left, col);
    box.bottom = Math.max(box.bottom, bottom);
    box.right = Math.max(box.right, right);
    return true;
}
/**
 * Grows the box, in place, until it covers every merged cell it touches. A merge the box grows over
 * can reach another one, so it repeats until nothing grows.
 *
 * @param {VisualBox} box The box to grow.
 * @param {MergeArea[]} merges The merged cells.
 * @returns {boolean} Whether the box grew at all.
 */ function growBoxOverMerges(box, merges) {
    let grewAtAll = false;
    for(let grown = true; grown;){
        grown = merges.reduce((grew, merge)=>growBoxOverMerge(box, merge) || grew, false);
        grewAtAll ||= grown;
    }
    return grewAtAll;
}
/**
 * The adapter of each enabled plugin instance, keyed by the plugin. The adapter is not a public
 * member of the plugin: its methods take `hyperformula-ui` types, and a public declaration that
 * named the package would not resolve where it is not installed (see `types.ts`).
 */ const adaptersByPlugin = new WeakMap();
/**
 * Records (or clears, with `null`) the adapter of a plugin instance.
 *
 * @param {object} plugin The plugin instance.
 * @param {HandsontableAdapter | null} adapter The adapter, or `null` on teardown.
 */ export function setFormulaBuilderAdapter(plugin, adapter) {
    if (adapter === null) {
        adaptersByPlugin.delete(plugin);
    } else {
        adaptersByPlugin.set(plugin, adapter);
    }
}
/**
 * Returns the adapter of an enabled plugin instance, or `null` while it is disabled.
 *
 * @param {object} plugin The plugin instance.
 * @returns {HandsontableAdapter | null}
 */ export function getFormulaBuilderAdapter(plugin) {
    return adaptersByPlugin.get(plugin) ?? null;
}
var _hot = /*#__PURE__*/ new WeakMap(), _overlayHost = /*#__PURE__*/ new WeakMap(), _sheetName = /*#__PURE__*/ new WeakMap(), _mapping = /*#__PURE__*/ new WeakMap(), _plugin = /*#__PURE__*/ new WeakMap(), _core = /*#__PURE__*/ new WeakMap(), _getSheetDimensions = /*#__PURE__*/ new WeakMap(), _readCellText = /*#__PURE__*/ new WeakMap(), _emitter = /*#__PURE__*/ new WeakMap(), /**
   * The persistent reference highlights last passed to `setHighlights()`,
   * kept for header tinting and change detection.
   */ _persistentItems = /*#__PURE__*/ new WeakMap(), /**
   * The custom-selection specs the persistent highlights currently render as.
   */ _persistentSpecs = /*#__PURE__*/ new WeakMap(), _persistentSelections = /*#__PURE__*/ new WeakMap(), /**
   * The custom-selection specs the ephemeral highlight currently renders as.
   */ _ephemeralSpecs = /*#__PURE__*/ new WeakMap(), _ephemeralSelections = /*#__PURE__*/ new WeakMap(), _styledHeaderEls = /*#__PURE__*/ new WeakMap(), _refClassByKey = /*#__PURE__*/ new WeakMap(), /**
   * The adapter-owned style element holding the generated per-color fill rules.
   */ _fillStyleEl = /*#__PURE__*/ new WeakMap(), /**
   * The consumer theming class applied through `setOverlayClassName()`.
   */ _overlayClassName = /*#__PURE__*/ new WeakMap(), /**
   * Whether the adapter added `#overlayClassName` to the overlay host itself. A host that already
   * carried it (core keeps the grid theme class on the root wrapper) keeps it on removal.
   */ _addedOverlayClassName = /*#__PURE__*/ new WeakMap(), /**
   * The resolved reference-highlight border width, probed lazily from the
   * `--hfe-reference-border-width` theme variable.
   */ _borderWidth = /*#__PURE__*/ new WeakMap(), _colHeaderEls = /*#__PURE__*/ new WeakMap(), /**
   * The header level the tracked column headers belong to (the lowest one rendered).
   */ _colHeaderLevel = /*#__PURE__*/ new WeakMap(), _rowHeaderEls = /*#__PURE__*/ new WeakMap(), _trackedHeaderIndex = /*#__PURE__*/ new WeakMap(), _colHeaderHook = /*#__PURE__*/ new WeakMap(), _rowHeaderHook = /*#__PURE__*/ new WeakMap(), _pruneHeaderElsHook = /*#__PURE__*/ new WeakMap(), _onIndexCacheUpdated = /*#__PURE__*/ new WeakMap(), _beforeViewRenderHook = /*#__PURE__*/ new WeakMap(), /**
   * Whether an index change happened since the highlights were last derived.
   */ _persistentItemsStale = /*#__PURE__*/ new WeakMap(), /**
   * Guards double destruction.
   */ _destroyed = /*#__PURE__*/ new WeakMap(), /**
   * Returns a stand-in for the window's viewport. It cannot be the document's scrolling element itself:
   * its rectangle is the whole page, so a pointer below the window would still sit inside it and the
   * page would never scroll. The stand-in reports the viewport's box and steps the page.
   *
   * @returns {AutoScrollTarget | null}
   */ _viewportScrollTarget = /*#__PURE__*/ new WeakSet(), /**
   * Decides what the editor is opened with. `BaseEditor#beginEditing()` treats a string seed as typed
   * text, so its unchanged-value guard never arms and an untouched commit would write the string
   * form of the cell (`5` becomes `"5"`, `null` becomes `""`) and record an undo step. A seed equal
   * to the active cell's raw text is therefore replaced with `null`, which makes the editor read
   * the cell itself and arms that guard.
   *
   * @param {string} [seed] The text the formula bar holds.
   * @returns {string | null} The seed to open the editor with, or `null` to seed from the cell.
   */ _editorSeed = /*#__PURE__*/ new WeakSet(), /**
   * Turns the direction of an arrow key into a direction in visual column order. The package reports
   * the key (`left` for ArrowLeft); in a right-to-left grid the columns run from right to left, so
   * ArrowLeft points at the next visual column, the way the grid's own selection moves.
   *
   * @param {Direction} direction The arrow key's direction.
   * @returns {Direction}
   */ _toVisualDirection = /*#__PURE__*/ new WeakSet(), /**
   * Whether the given visual cell is renderable (not hidden on either axis).
   *
   * @param {number} row The visual row index.
   * @param {number} col The visual column index.
   * @returns {boolean}
   */ _isVisualCellRenderable = /*#__PURE__*/ new WeakSet(), /**
   * Walks a cell back toward a start cell, one step at a time on the axis it moved along, until it is
   * rendered. Returns the start cell when every cell in between is hidden.
   *
   * @param {CellAddress} cell The cell in visual coordinates.
   * @param {CellAddress} start The start cell in visual coordinates.
   * @returns {CellAddress}
   */ _nearestRenderableToward = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether the grid shows at least one visual index between two corners of a range, both
   * included. Both corners must exist (`maxRows` and `maxCols` cap the count); either may sit on a
   * hidden index.
   *
   * @param {number} first One corner's visual index, `-1` for none.
   * @param {number} last The other corner's visual index, `-1` for none.
   * @param {'row' | 'col'} axis The axis.
   * @returns {boolean}
   */ _hasShownIndexBetween = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether a visual index is one the grid draws and can select: it exists (`maxRows` and
   * `maxCols` cap the count), and no HiddenRows, HiddenColumns, or Pagination hiding map hides it.
   *
   * @param {number} visualIndex The visual index, `-1` for none.
   * @param {'row' | 'col'} axis The axis.
   * @returns {boolean}
   */ _isShownIndex = /*#__PURE__*/ new WeakSet(), /**
   * Returns the visual index of a HyperFormula index, or of the nearest index that has one (the
   * following one first), searching the grid's indexes; `-1` when the axis shows nothing.
   *
   * @param {number} hfIndex The HyperFormula index.
   * @param {'row' | 'col'} axis The axis.
   * @returns {number}
   */ _nearestVisual = /*#__PURE__*/ new WeakSet(), /**
   * Returns the visual index of the first HyperFormula index from `from` toward `to` (inclusive) that
   * has one, or `-1`.
   *
   * @param {number} from The HyperFormula index to start at.
   * @param {number} to The HyperFormula index to stop at.
   * @param {Function} hfToVisual The axis translation.
   * @returns {number}
   */ _firstVisualIn = /*#__PURE__*/ new WeakSet(), /**
   * Whether a visual row is in the top or bottom frozen band.
   *
   * @param {number} visualRow The visual row index.
   * @returns {boolean}
   */ _isInFrozenRowBand = /*#__PURE__*/ new WeakSet(), /**
   * Whether a visual column is in the start or end frozen band.
   *
   * @param {number} visualCol The visual column index.
   * @returns {boolean}
   */ _isInFrozenColumnBand = /*#__PURE__*/ new WeakSet(), /**
   * Returns the column header level whose headers are tracked: the bottom one the grid renders
   * (the levels are counted on every draw, so the level follows a `nestedHeaders` change). A view
   * that does not count them falls back to the deepest level seen so far.
   */ _bottomColHeaderLevel = /*#__PURE__*/ new WeakSet(), /**
   * Records a rendered header element under its visual index.
   *
   * @param {Map<number, Set<HTMLElement>>} headerEls The tracked headers of one axis.
   * @param {number} visualIndex The visual index.
   * @param {HTMLElement} headerEl The header element.
   */ _trackHeader = /*#__PURE__*/ new WeakSet(), /**
   * Drops header elements that Handsontable discarded on its last render pass;
   * headers render only for the visible window, so stale entries would pin
   * detached `<th>` subtrees for every index ever scrolled past.
   */ _pruneDetachedHeaderEls = /*#__PURE__*/ new WeakSet(), /**
   * Re-renders the grid so the custom-selection changes reach the DOM. A fast
   * (reposition-only) draw is enough: the Walkontable selection manager re-scans
   * every selection on each draw, fast or full, on the master table and every
   * overlay clone. During grid initialization the view does not exist yet (the
   * `hyperformula-ui` builder resets highlights while the plugin enables), and the
   * initial draw renders the registered selections anyway.
   */ _redraw = /*#__PURE__*/ new WeakSet(), /**
   * Derives specs from the stored persistent highlights and syncs the grid's
   * custom selections and header tints to them, redrawing only when the derived
   * specs actually changed. Shared by `setHighlights()` and the structural
   * change listener (sort/move/hide can remap visual coordinates while the
   * source highlights stay the same).
   */ _applyPersistentItems = /*#__PURE__*/ new WeakSet(), /**
   * Whether two highlight sets are identical in HyperFormula space. Checked
   * before any spec derivation, so an unchanged set (the common case for
   * keystrokes and caret moves inside one token) costs no index translation.
   *
   * @param {RangeHighlight[]} previous The currently stored highlights.
   * @param {RangeHighlight[]} next The incoming highlights.
   * @returns {boolean}
   */ _sameItems = /*#__PURE__*/ new WeakSet(), /**
   * Whether two custom-selection spec sets describe the same visual result.
   *
   * @param {SelectionSpec[]} previous The currently rendered specs.
   * @param {SelectionSpec[]} next The freshly derived specs.
   * @returns {boolean}
   */ _sameSpecs = /*#__PURE__*/ new WeakSet(), /**
   * Moves the ephemeral (drag preview) selections to the tail of the grid's
   * custom-selection collection so the preview keeps painting above freshly
   * re-registered persistent highlights (border DOM is created in collection
   * order; the previous highlight layer always drew the ephemeral on top).
   */ _moveEphemeralToTail = /*#__PURE__*/ new WeakSet(), /**
   * Derives the custom-selection specs for a highlight set, splitting each range
   * given in HyperFormula coordinates into visually contiguous runs per axis
   * (sorting/moving/hiding can fragment a source range in visual space).
   *
   * @param {RangeHighlight[]} items The highlights in HyperFormula coordinates.
   * @param {boolean} fillDefault The fill flag applied when an item does not set one.
   * @returns {SelectionSpec[]}
   */ _selectionSpecs = /*#__PURE__*/ new WeakSet(), /**
   * Syncs one owned custom-selection group to the given specs. When only ranges
   * changed (same count, same per-position color and fill - the common case while
   * typing extends one reference), the existing selections are updated in place,
   * avoiding border DOM teardown on the master table and every overlay clone.
   * Otherwise the previous instances are destroyed and removed from the grid's
   * custom-selection collection (foreign custom selections, e.g. the CustomBorders
   * plugin's, are left untouched) and one new selection is registered per spec.
   *
   * @param {VisualSelection[]} owned The owned selection group, mutated in place.
   * @param {SelectionSpec[]} specs The selections to create.
   * @param {SelectionSpec[]} [previousSpecs] The specs the group currently renders,
   * enabling the in-place fast path.
   */ _replaceSelections = /*#__PURE__*/ new WeakSet(), /**
   * Returns (creating on first sight of a color/fill pair) the generated class
   * name that styles one reference highlight. The class lands on both the
   * highlighted cells and the selection's border strips: the border rule masks
   * the strips into dashes, and the fill variant additionally layers the
   * translucent tint over the cell background (as a background image, so row
   * striping stays visible underneath, like the previous overlay rects). The
   * rules live in one adapter-owned style element, so arbitrary palette colors
   * (CSS variables included) stay expressible while the grid applies plain
   * class names.
   *
   * @param {string} color The highlight border color.
   * @param {boolean} fill Whether the cells also get the translucent tint.
   * @returns {string}
   */ _refClassFor = /*#__PURE__*/ new WeakSet(), /**
   * Whether a highlight color string is safe to interpolate into the generated
   * stylesheet. A strict `var()` reference is always accepted; anything else must
   * pass the character allowlist (no way to break out of a declaration) and, where
   * the environment implements it, `CSS.supports('color', ...)`.
   *
   * @param {string} color The color string to validate.
   * @returns {boolean}
   */ _isSafeColor = /*#__PURE__*/ new WeakSet(), /**
   * Resolves (and caches) the reference-highlight border width from the
   * `--hfe-reference-border-width` theme variable, falling back to
   * `DEFAULT_BORDER_WIDTH` when it does not resolve to a positive number.
   *
   * @returns {number}
   */ _resolveBorderWidth = /*#__PURE__*/ new WeakSet(), /**
   * Repaints the header tint of whole-row/whole-column persistent highlights on the
   * tracked header elements, clearing the previously tinted ones first. Runs after
   * every view render (headers are recreated per render pass) and after every
   * persistent highlight change.
   */ _renderHeaderTints = /*#__PURE__*/ new WeakSet(), /**
   * Tints the tracked (rendered) header elements of one axis against the given
   * whole-axis highlight spans. Iterates the tracked headers - bounded by the
   * viewport - rather than the HyperFormula spans, which a whole-column reference
   * makes as large as the sheet. The last matching span wins, mirroring the
   * source highlight order.
   *
   * @param {Map<number, Set<HTMLElement>>} headerEls Tracked header elements keyed by visual index.
   * @param {TintSpan[]} spans The whole-axis highlight spans in HyperFormula space.
   * @param {Function} visualToHf Visual-to-HyperFormula index translation for the axis.
   */ _tintTrackedHeaders = /*#__PURE__*/ new WeakSet(), /**
   * Collapses runs into the one run that spans them all.
   *
   * @param {VisualRun[]} runs The runs, sorted.
   * @returns {VisualRun[]}
   */ _boundingRun = /*#__PURE__*/ new WeakSet(), /**
   * Maps an inclusive HyperFormula index span to sorted contiguous visual runs. A span that covers
   * every index of the axis (a whole-column or whole-row reference) is the whole visual axis,
   * whatever the order. Other spans wider than `MAX_HF_INDEX_SCAN` map only their endpoints as one run.
   *
   * @param {number} startHf The first HyperFormula index.
   * @param {number} endHf The last HyperFormula index.
   * @param {Function} hfToVisual Per-axis HyperFormula-to-visual translation.
   * @param {'row' | 'col'} axis The axis the span is on.
   * @returns {VisualRun[]}
   */ _visualRuns = /*#__PURE__*/ new WeakSet(), /**
   * Translates visual coordinates to a HyperFormula-space cell address, or `null`
   * when the mapping cannot resolve them - a `-1` component reaching `formatRef`
   * would produce a malformed reference.
   *
   * @param {number} visualRow The visual row index.
   * @param {number} visualCol The visual column index.
   * @returns {CellAddress | null}
   */ _toHfAddress = /*#__PURE__*/ new WeakSet(), /**
   * Returns the grid size in visual (rendered-data) space, for the adapter-internal
   * navigation helpers that walk visual cells.
   *
   * @returns {GridSize}
   */ _visualGridSize = /*#__PURE__*/ new WeakSet();
/**
 * Implements the `hyperformula-ui` `IGridAdapter` contract against a live Handsontable
 * instance: geometry and highlight rendering, visual/HyperFormula index translation,
 * pick event brokering, and editor lifecycle delegation back to the plugin.
 */ export class HandsontableAdapter {
    /**
   * Returns the element that scrolls the grid: the master holder, or a scrolling ancestor of the
   * grid. The element that scrolls the rows wins; with the window scrolling the rows, the element
   * that scrolls the columns. Returns `null` when the window owns both axes, because a page scroll
   * needs no element to follow: the editor moves with the page. The reference drag scrolls the
   * page through `getAutoScrollTarget()`.
   *
   * @returns {HTMLElement | null}
   */ getScrollHolder() {
        const overlays = _class_private_field_get(this, _hot).view?._wt?.wtOverlays;
        // The vertical owner first. With no `height` and a pixel `width` the window scrolls the rows
        // while the holder still scrolls the columns, so the horizontal owner is asked too.
        const scrollable = [
            overlays?.topOverlay?.mainTableScrollableElement,
            overlays?.inlineStartOverlay?.mainTableScrollableElement
        ].find((element)=>isHTMLElement(element));
        // `isHTMLElement()` rather than `instanceof HTMLElement`: a grid in an iframe driven from the
        // parent page has elements of the iframe's realm.
        return isHTMLElement(scrollable) ? scrollable : null;
    }
    /**
   * Returns what the reference drag's edge auto-scroller scrolls, per axis: the element that owns the
   * axis, or a stand-in for the window's viewport when the window owns it. With one owner for both
   * axes that owner is returned; with a pixel `width` and no `height` the window scrolls the rows and
   * the holder the columns, so the target takes its vertical members from the viewport and its
   * horizontal ones from the holder. The holder alone spans every row there, so a pointer below the
   * window still sat inside it and the page never scrolled.
   *
   * @returns {AutoScrollTarget | null}
   */ getAutoScrollTarget() {
        const overlays = _class_private_field_get(this, _hot).view?._wt?.wtOverlays;
        const verticalOwner = overlays?.topOverlay?.mainTableScrollableElement;
        const horizontalOwner = overlays?.inlineStartOverlay?.mainTableScrollableElement;
        const viewport = _class_private_method_get(this, _viewportScrollTarget, viewportScrollTarget).call(this);
        const vertical = isHTMLElement(verticalOwner) ? verticalOwner : viewport;
        const horizontal = isHTMLElement(horizontalOwner) ? horizontalOwner : viewport;
        if (vertical === null || horizontal === null) {
            return vertical ?? horizontal;
        }
        if (vertical === horizontal) {
            return vertical;
        }
        return {
            getBoundingClientRect: ()=>{
                const verticalBox = vertical.getBoundingClientRect();
                const horizontalBox = horizontal.getBoundingClientRect();
                return {
                    left: horizontalBox.left,
                    right: horizontalBox.right,
                    top: verticalBox.top,
                    bottom: verticalBox.bottom
                };
            },
            get scrollLeft () {
                return horizontal.scrollLeft;
            },
            set scrollLeft (value){
                horizontal.scrollLeft = value;
            },
            get scrollTop () {
                return vertical.scrollTop;
            },
            set scrollTop (value){
                vertical.scrollTop = value;
            },
            get clientLeft () {
                return horizontal.clientLeft;
            },
            get clientTop () {
                return vertical.clientTop;
            },
            get clientWidth () {
                return horizontal.clientWidth;
            },
            get clientHeight () {
                return vertical.clientHeight;
            }
        };
    }
    /**
   * Resolves the cell address at the given viewport coordinates. The reference drag calls this
   * while it auto-scrolls, with the pointer held past the viewport edge, so the position is
   * resolved with `getCellCoordsFromMousePosition()`, which clamps to the nearest rendered cell -
   * `elementFromPoint()` finds the scrollbar or the page out there, and the range would stop
   * growing at the last rendered cell.
   *
   * @param {number} x The horizontal viewport coordinate.
   * @param {number} y The vertical viewport coordinate.
   * @returns {CellAddress | null}
   */ getCellAddressAt(x, y) {
        if (!_class_private_field_get(this, _hot).view) {
            return null;
        }
        const coords = getCellCoordsFromMousePosition(_class_private_field_get(this, _hot), x, y);
        if (!coords || coords.row === null || coords.col === null || coords.row < 0 || coords.col < 0) {
            return null;
        }
        const hfRow = _class_private_field_get(this, _mapping).visualToHfRow(coords.row);
        const hfCol = _class_private_field_get(this, _mapping).visualToHfCol(coords.col);
        if (hfRow < 0 || hfCol < 0) {
            return null;
        }
        return {
            sheet: _class_private_field_get(this, _sheetName),
            col: hfCol,
            row: hfRow
        };
    }
    /**
   * Formats a cell address or range as an A1-style reference string.
   *
   * @param {CellAddress | CellRange} ref The reference to format.
   * @returns {string}
   */ formatRef(ref) {
        return _class_private_field_get(this, _core).formatRef(ref);
    }
    /**
   * Replaces the persistent reference highlights, rendered as the grid's own custom
   * selections. This runs on every keystroke and caret move while editing, so an
   * unchanged highlight set is detected and skipped without touching the grid, and a
   * changed one triggers only a fast (reposition-only) view render.
   *
   * @param {RangeHighlight[]} items The highlights to render.
   */ setHighlights(items) {
        const unchanged = _class_private_method_get(this, _sameItems, sameItems).call(this, _class_private_field_get(this, _persistentItems), items);
        _class_private_field_set(this, _persistentItems, items);
        if (unchanged) {
            return;
        }
        _class_private_method_get(this, _applyPersistentItems, applyPersistentItems).call(this);
    }
    /**
   * Grows a picked range to cover every merged cell it touches, the way the grid's own selection
   * grows over a merge (MergeCells expands it in `beforeSelectionHighlightSet`). Without it a drag
   * from A3 onto a merged A1:B2 inserted `A1:A3`, a range that cuts the merge. The range is read in
   * HyperFormula space and returned in it; a corner that has no visual index leaves it as it is.
   *
   * @param {CellRange} range The picked range, in HyperFormula coordinates.
   * @returns {CellRange} The range covering every merge it touches.
   */ expandRangeOverMerges(range) {
        const mergeCells = _class_private_field_get(this, _hot).getPlugin('mergeCells');
        // The same read ExportFile makes: the plugin keeps its merges, in visual coordinates, there.
        const merges = mergeCells?.enabled ? mergeCells.mergedCellsCollection?.mergedCells ?? [] : [];
        if (merges.length === 0) {
            return range;
        }
        const rows = [
            range.start.row,
            range.end.row
        ].map((row)=>_class_private_field_get(this, _mapping).hfToVisualRow(row));
        const cols = [
            range.start.col,
            range.end.col
        ].map((col)=>_class_private_field_get(this, _mapping).hfToVisualCol(col));
        if (rows.some((row)=>row < 0) || cols.some((col)=>col < 0)) {
            return range;
        }
        const box = {
            top: Math.min(...rows),
            bottom: Math.max(...rows),
            left: Math.min(...cols),
            right: Math.max(...cols)
        };
        if (!growBoxOverMerges(box, merges)) {
            return range;
        }
        const start = _class_private_method_get(this, _toHfAddress, toHfAddress).call(this, box.top, box.left);
        const end = _class_private_method_get(this, _toHfAddress, toHfAddress).call(this, box.bottom, box.right);
        return start && end ? {
            start: {
                ...start,
                sheet: range.start.sheet
            },
            end: {
                ...end,
                sheet: range.end.sheet
            }
        } : range;
    }
    /**
   * Renders the ephemeral (drag preview) highlight.
   *
   * @param {CellRange} range The range to highlight.
   * @param {string} color The highlight color.
   */ highlightRange(range, color) {
        const specs = _class_private_method_get(this, _selectionSpecs, selectionSpecs).call(this, [
            {
                range,
                color,
                fill: true
            }
        ], true);
        _class_private_method_get(this, _replaceSelections, replaceSelections).call(this, _class_private_field_get(this, _ephemeralSelections), specs, _class_private_field_get(this, _ephemeralSpecs));
        _class_private_field_set(this, _ephemeralSpecs, specs);
        _class_private_method_get(this, _redraw, redraw).call(this);
    }
    /**
   * Clears the ephemeral (drag preview) highlight.
   */ clearEphemeralHighlight() {
        if (_class_private_field_get(this, _ephemeralSelections).length === 0) {
            return;
        }
        _class_private_method_get(this, _replaceSelections, replaceSelections).call(this, _class_private_field_get(this, _ephemeralSelections), []);
        _class_private_field_set(this, _ephemeralSpecs, []);
        _class_private_method_get(this, _redraw, redraw).call(this);
    }
    /**
   * Clears every highlight.
   */ clearHighlights() {
        _class_private_field_set(this, _persistentItems, []);
        _class_private_field_set(this, _persistentSpecs, []);
        _class_private_field_set(this, _ephemeralSpecs, []);
        _class_private_method_get(this, _replaceSelections, replaceSelections).call(this, _class_private_field_get(this, _persistentSelections), []);
        _class_private_method_get(this, _replaceSelections, replaceSelections).call(this, _class_private_field_get(this, _ephemeralSelections), []);
        _class_private_method_get(this, _renderHeaderTints, renderHeaderTints).call(this);
        _class_private_method_get(this, _redraw, redraw).call(this);
    }
    /**
   * Applies the consumer's theming class to the overlay host (the grid's root wrapper) so CSS
   * variables scoped under it (e.g. reference palette overrides) cascade to the highlighted cells
   * and their selection borders. A class the host already carries is left alone, and only a class
   * the adapter added is removed: the plugin passes the grid theme class, which core owns on the
   * wrapper and swaps on a theme change.
   *
   * @param {string | null} className The class name, or `null` to remove it.
   */ setOverlayClassName(className) {
        if (_class_private_field_get(this, _overlayClassName) === className) {
            return;
        }
        const { classList } = _class_private_field_get(this, _overlayHost);
        if (_class_private_field_get(this, _overlayClassName) !== null && _class_private_field_get(this, _addedOverlayClassName)) {
            classList.remove(_class_private_field_get(this, _overlayClassName));
        }
        const addsClass = className !== null && !classList.contains(className);
        if (addsClass) {
            classList.add(className);
        }
        _class_private_field_set(this, _addedOverlayClassName, addsClass);
        _class_private_field_set(this, _overlayClassName, className);
    }
    /**
   * Subscribes to single-cell picks.
   *
   * @param {Function} callback The pick listener.
   * @returns {Function} Unsubscribe function.
   */ onCellPick(callback) {
        return _class_private_field_get(this, _emitter).onCellPick(callback);
    }
    /**
   * Subscribes to range picks.
   *
   * @param {Function} callback The pick listener.
   * @returns {Function} Unsubscribe function.
   */ onRangePick(callback) {
        return _class_private_field_get(this, _emitter).onRangePick(callback);
    }
    /**
   * Emits a single-cell pick (called by the plugin's pick controller).
   *
   * @param {CellPick} pick The pick payload.
   */ emitCellPick(pick) {
        _class_private_field_get(this, _emitter).emitCell(pick);
    }
    /**
   * Emits a range pick (called by the plugin's pick controller).
   *
   * @param {RangePick} pick The pick payload.
   */ emitRangePick(pick) {
        _class_private_field_get(this, _emitter).emitRange(pick);
    }
    /**
   * Subscribes to header picks.
   *
   * @param {Function} callback The pick listener.
   * @returns {Function} Unsubscribe function.
   */ onHeaderPick(callback) {
        return _class_private_field_get(this, _emitter).onHeaderPick(callback);
    }
    /**
   * Emits a header pick (called by the plugin's pick controller).
   *
   * @param {HeaderPick} pick The pick payload.
   */ emitHeaderPick(pick) {
        _class_private_field_get(this, _emitter).emitHeader(pick);
    }
    /**
   * No-op: outside clicks commit natively (see `outsideClickCommitMode`).
   *
   * @returns {Function} Unsubscribe function.
   */ onOutsideCellClick() {
        return ()=>{};
    }
    /**
   * No-op: reference selection needs no adapter-side arming.
   */ enterRefSelectionMode() {}
    /**
   * Clears the drag preview when reference selection mode ends.
   */ exitRefSelectionMode() {
        this.clearEphemeralHighlight();
    }
    /**
   * Returns the grid size in HyperFormula (sheet) space - the space of every address
   * the core consumes it against (`FormulaBar` navigation bounds, `expandHeaderSpan`
   * whole-axis refs). Falls back to the visual counts when the engine dimensions are
   * unavailable; with trimmed rows the two spaces differ.
   *
   * @returns {GridSize}
   */ getGridSize() {
        var _this, _this1, _ref;
        // The engine's sheet dimensions are its OCCUPIED extent, not the grid: a 100-row grid whose
        // data stops at row 3 reports 3 rows, and the formula bar refuses to navigate past an index
        // at or beyond this size. Every grid row has a HyperFormula index (trimmed rows included), so
        // the physical index count is the size, and the engine extent only widens it when the sheet
        // holds more than the grid shows.
        const sheetSize = (_this = _class_private_field_get(_ref = _this1 = this, _getSheetDimensions)) === null || _this === void 0 ? void 0 : _this.call(_this1);
        const rows = _class_private_field_get(this, _hot).rowIndexMapper.getNumberOfIndexes();
        const cols = _class_private_field_get(this, _hot).columnIndexMapper.getNumberOfIndexes();
        return {
            rows: Math.max(rows, sheetSize?.rows ?? 0),
            cols: Math.max(cols, sheetSize?.cols ?? 0)
        };
    }
    /**
   * Returns the address of the data edge from a start cell in a direction (Ctrl+Arrow semantics).
   *
   * @param {CellAddress} from The start address in HyperFormula coordinates.
   * @param {string} direction The step direction.
   * @returns {CellAddress}
   */ getDataEdge(from, direction) {
        const size = _class_private_method_get(this, _visualGridSize, visualGridSize).call(this);
        const startRow = _class_private_field_get(this, _mapping).hfToVisualRow(from.row);
        const startCol = _class_private_field_get(this, _mapping).hfToVisualCol(from.col);
        if (startRow < 0 || startCol < 0) {
            return from;
        }
        const visualFrom = {
            sheet: from.sheet,
            row: startRow,
            col: startCol
        };
        // A hidden cell counts as empty, so the jump stops at the edge of the data the user can see.
        const found = _class_private_field_get(this, _core).findDataEdge(visualFrom, _class_private_method_get(this, _toVisualDirection, toVisualDirection).call(this, direction), size, (row, col)=>{
            if (!_class_private_method_get(this, _isVisualCellRenderable, isVisualCellRenderable).call(this, row, col)) {
                return false;
            }
            const value1 = _class_private_field_get(this, _hot).getDataAtCell(row, col);
            return value1 !== null && value1 !== '' && value1 !== undefined;
        });
        const edge = _class_private_method_get(this, _nearestRenderableToward, nearestRenderableToward).call(this, found, visualFrom);
        const hfRow = _class_private_field_get(this, _mapping).visualToHfRow(edge.row);
        const hfCol = _class_private_field_get(this, _mapping).visualToHfCol(edge.col);
        return {
            sheet: from.sheet,
            col: hfCol,
            row: hfRow
        };
    }
    /**
   * Returns the address one step away from a start cell in a direction, clamped to the grid.
   *
   * @param {CellAddress} from The start address in HyperFormula coordinates.
   * @param {string} direction The step direction.
   * @returns {CellAddress}
   */ stepCell(from, direction) {
        const startRow = _class_private_field_get(this, _mapping).hfToVisualRow(from.row);
        const startCol = _class_private_field_get(this, _mapping).hfToVisualCol(from.col);
        if (startRow < 0 || startCol < 0) {
            return from;
        }
        const size = _class_private_method_get(this, _visualGridSize, visualGridSize).call(this);
        const visualDirection = _class_private_method_get(this, _toVisualDirection, toVisualDirection).call(this, direction);
        let stepped = _class_private_field_get(this, _core).stepCell({
            sheet: from.sheet,
            col: startCol,
            row: startRow
        }, visualDirection, size);
        while(!_class_private_method_get(this, _isVisualCellRenderable, isVisualCellRenderable).call(this, stepped.row, stepped.col)){
            const next = _class_private_field_get(this, _core).stepCell(stepped, visualDirection, size);
            if (next.row === stepped.row && next.col === stepped.col) {
                return from;
            }
            stepped = next;
        }
        const hfRow = _class_private_field_get(this, _mapping).visualToHfRow(stepped.row);
        const hfCol = _class_private_field_get(this, _mapping).visualToHfCol(stepped.col);
        return {
            sheet: from.sheet,
            col: hfCol,
            row: hfRow
        };
    }
    /**
   * Scrolls the viewport the minimal distance needed to reveal the given cell.
   *
   * @param {CellAddress} address The cell address in HyperFormula coordinates.
   */ scrollCellIntoView(address) {
        const visualRow = _class_private_field_get(this, _mapping).hfToVisualRow(address.row);
        const visualCol = _class_private_field_get(this, _mapping).hfToVisualCol(address.col);
        if (visualRow < 0 || visualCol < 0) {
            return;
        }
        const firstRow = _class_private_field_get(this, _hot).getFirstFullyVisibleRow();
        const lastRow = _class_private_field_get(this, _hot).getLastFullyVisibleRow();
        const firstCol = _class_private_field_get(this, _hot).getFirstFullyVisibleColumn();
        const lastCol = _class_private_field_get(this, _hot).getLastFullyVisibleColumn();
        // The getters answer `null` (not `-1`) when no row or column is fully visible, for example a row
        // taller than the viewport, and `null >= 0` is `true`.
        const isIndex = (value1)=>Number.isInteger(value1) && value1 >= 0;
        const hasBounds = isIndex(firstRow) && isIndex(lastRow) && isIndex(firstCol) && isIndex(lastCol);
        if (!hasBounds) {
            _class_private_field_get(this, _hot).scrollViewportTo({
                row: visualRow,
                col: visualCol
            });
            return;
        }
        const target = {};
        // A cell in a frozen band is always in view. Forcing a snap there bypasses Walkontable's
        // frozen-band guard and scrolls the master viewport to its first (or last) track.
        if (!_class_private_method_get(this, _isInFrozenRowBand, isInFrozenRowBand).call(this, visualRow)) {
            if (visualRow > lastRow) {
                target.row = visualRow;
                target.verticalSnap = 'bottom';
            } else if (visualRow < firstRow) {
                target.row = visualRow;
                target.verticalSnap = 'top';
            }
        }
        if (!_class_private_method_get(this, _isInFrozenColumnBand, isInFrozenColumnBand).call(this, visualCol)) {
            if (visualCol > lastCol) {
                target.col = visualCol;
                target.horizontalSnap = 'end';
            } else if (visualCol < firstCol) {
                target.col = visualCol;
                target.horizontalSnap = 'start';
            }
        }
        if (target.row !== undefined || target.col !== undefined) {
            _class_private_field_get(this, _hot).scrollViewportTo(target);
        }
    }
    /**
   * Returns the active cell address, or `null` when nothing is selected.
   *
   * @returns {CellAddress | null}
   */ getActiveCell() {
        const selected = _class_private_field_get(this, _plugin).getActiveFormulaCell();
        if (!selected) {
            return null;
        }
        return _class_private_method_get(this, _toHfAddress, toHfAddress).call(this, selected.row, selected.col);
    }
    /**
   * Subscribes to selection changes, reported in HyperFormula coordinates.
   *
   * @param {Function} callback Receives the normalized selection or `null`.
   * @returns {Function} Unsubscribe function.
   */ onSelectionChange(callback) {
        return _class_private_field_get(this, _plugin).onFormulaCellSelection((selected)=>{
            if (!selected) {
                callback(null);
                return;
            }
            const active = _class_private_method_get(this, _toHfAddress, toHfAddress).call(this, selected.active.row, selected.active.col);
            const cornerA = _class_private_method_get(this, _toHfAddress, toHfAddress).call(this, selected.range.startRow, selected.range.startCol);
            const cornerB = _class_private_method_get(this, _toHfAddress, toHfAddress).call(this, selected.range.endRow, selected.range.endCol);
            if (!active || !cornerA || !cornerB) {
                callback(null);
                return;
            }
            callback({
                active,
                range: _class_private_field_get(this, _core).normalizeRange(cornerA, cornerB)
            });
        });
    }
    /**
   * Returns the raw formula text of a cell.
   *
   * @param {CellAddress} address The cell address in HyperFormula coordinates.
   * @returns {string}
   */ getCellFormula(address) {
        return _class_private_field_get(this, _readCellText).call(this, address.row, address.col);
    }
    /**
   * Opens the inline editor on the active cell, optionally seeding it, through Handsontable's editor
   * manager, the way a key or a double-click opens it: the `beforeBeginEditing` veto, the read-only,
   * header, and hidden-cell checks, and a fresh prepare after `loadData()`/`updateData()` all apply.
   * Returns whether an editor actually opened, so the formula bar never believes an edit session
   * started on a cell that cannot be edited.
   *
   * @param {CellAddress} _address Unused; Handsontable always edits the active cell.
   * @param {string} [seed] Initial editor content.
   * @returns {boolean} Whether the editor opened.
   */ beginEdit(_address, seed) {
        // `openEditor()` passes the event that opened the editor to `beforeBeginEditing`, whose
        // listeners read it. The formula bar opens it from its own focus or click, which the grid never
        // saw, so it gets a synthetic `focus` event from the grid's window. Not a `MouseEvent`:
        // `openEditor()` refuses a mouse-opened edit over a range or a second layer, and the bar edits
        // the active cell of any selection.
        const FocusEventClass = _class_private_field_get(this, _hot).rootWindow.FocusEvent;
        _class_private_field_get(this, _hot)._getEditorManager().openEditor(_class_private_method_get(this, _editorSeed, editorSeed).call(this, seed), new FocusEventClass('focus'), true);
        const editor = _class_private_field_get(this, _hot).getActiveEditor();
        return editor?.isOpened?.() === true;
    }
    /**
   * Selects the first formula cell of the grid (the `IGridAdapter` `selectFirstCell` contract).
   */ selectFirstCell() {
        _class_private_field_get(this, _plugin).selectFirstFormulaCell();
    }
    /**
   * Moves the grid selection to a single cell.
   *
   * @param {CellAddress} address The target address in HyperFormula coordinates.
   * @returns {boolean | void} `false` when the grid shows no row or column to move to, hides it
   * (HiddenRows, HiddenColumns, another Pagination page), caps it away (`maxRows`), or does not select
   * it, which the address box announces as unavailable.
   */ setActiveCell(address) {
        // A trimmed row (Filters, TrimRows) has no visual index. The address box already accepted the
        // address, so the selection moves to the nearest row or column the grid shows instead of staying
        // put while the box names a cell that is not selected.
        const visualRow = _class_private_method_get(this, _nearestVisual, nearestVisual).call(this, address.row, 'row');
        const visualCol = _class_private_method_get(this, _nearestVisual, nearestVisual).call(this, address.col, 'col');
        if (!_class_private_method_get(this, _isShownIndex, isShownIndex).call(this, visualRow, 'row') || !_class_private_method_get(this, _isShownIndex, isShownIndex).call(this, visualCol, 'col')) {
            return false;
        }
        return _class_private_field_get(this, _plugin).selectFormulaCell(visualRow, visualCol);
    }
    /**
   * Moves the grid selection to a range.
   *
   * @param {CellRange} range The target range in HyperFormula coordinates.
   * @returns {boolean | void} `false` when the range holds no index the grid shows, which the
   * address box announces as unavailable.
   */ setSelection(range) {
        // A corner on a trimmed index moves inward to the nearest index the grid shows, so `A2:A5` with
        // row 2 trimmed selects `A3:A5`. A range that holds no shown index selects nothing.
        const rowToVisual = (index)=>_class_private_field_get(this, _mapping).hfToVisualRow(index);
        const colToVisual = (index)=>_class_private_field_get(this, _mapping).hfToVisualCol(index);
        const startRow = _class_private_method_get(this, _firstVisualIn, firstVisualIn).call(this, range.start.row, range.end.row, rowToVisual);
        const startCol = _class_private_method_get(this, _firstVisualIn, firstVisualIn).call(this, range.start.col, range.end.col, colToVisual);
        const endRow = _class_private_method_get(this, _firstVisualIn, firstVisualIn).call(this, range.end.row, range.start.row, rowToVisual);
        const endCol = _class_private_method_get(this, _firstVisualIn, firstVisualIn).call(this, range.end.col, range.start.col, colToVisual);
        // A corner on a hidden index is kept, as `selectCells()` keeps it; only a range with no shown index
        // between its corners on an axis is refused.
        if (!_class_private_method_get(this, _hasShownIndexBetween, hasShownIndexBetween).call(this, startRow, endRow, 'row') || !_class_private_method_get(this, _hasShownIndexBetween, hasShownIndexBetween).call(this, startCol, endCol, 'col')) {
            return false;
        }
        return _class_private_field_get(this, _plugin).selectFormulaCells(startRow, startCol, endRow, endCol);
    }
    /**
   * Subscribes to inline edit session starts.
   *
   * @param {Function} callback Receives the editor mount element and the typed seed.
   * @returns {Function} Unsubscribe function.
   */ onInlineEditStart(callback) {
        return _class_private_field_get(this, _plugin).onInlineEditStart(({ mount, seed })=>callback(mount, seed));
    }
    /**
   * Subscribes to inline editor close events.
   *
   * @param {Function} callback Invoked when the inline editor closes.
   * @returns {Function} Unsubscribe function.
   */ onInlineEditClose(callback) {
        return _class_private_field_get(this, _plugin).onEditorClose(callback);
    }
    /**
   * Subscribes to bar-to-inline handoff requests.
   *
   * @param {Function} callback Invoked when editing should switch to the inline editor.
   * @returns {Function} Unsubscribe function.
   */ onSwitchToInline(callback) {
        return _class_private_field_get(this, _plugin).onSwitchToInline(callback);
    }
    /**
   * Commits the current edit with the given value.
   *
   * @param {string} value The value to save.
   * @param {string} [direction] Optional post-commit selection step direction.
   */ commit(value1, direction) {
        _class_private_field_get(this, _plugin).commitInlineEdit(value1, direction);
    }
    /**
   * Commits the current edit into every selected cell (Ctrl/Cmd+Enter).
   *
   * @param {string} value The value to save.
   */ commitFill(value1) {
        _class_private_field_get(this, _plugin).commitInlineEditToSelection(value1);
    }
    /**
   * Cancels the current edit.
   */ cancel() {
        _class_private_field_get(this, _plugin).cancelInlineEdit();
    }
    /**
   * Shows or hides the inline editor overlay.
   *
   * @param {boolean} visible Whether the editor should be visible.
   */ setInlineEditorVisible(visible) {
        _class_private_field_get(this, _plugin).setInlineEditorVisible(visible);
    }
    /**
   * Releases hooks, owned custom selections, header tints, and generated styles.
   */ destroy() {
        if (_class_private_field_get(this, _destroyed)) {
            return;
        }
        _class_private_field_set(this, _destroyed, true);
        _class_private_field_get(this, _hot).removeHook('afterGetColHeader', _class_private_field_get(this, _colHeaderHook));
        _class_private_field_get(this, _hot).removeHook('afterGetRowHeader', _class_private_field_get(this, _rowHeaderHook));
        _class_private_field_get(this, _hot).removeHook('afterViewRender', _class_private_field_get(this, _pruneHeaderElsHook));
        _class_private_field_get(this, _hot).removeHook('beforeViewRender', _class_private_field_get(this, _beforeViewRenderHook));
        _class_private_field_get(this, _hot).rowIndexMapper.removeLocalHook('cacheUpdated', _class_private_field_get(this, _onIndexCacheUpdated));
        _class_private_field_get(this, _hot).columnIndexMapper.removeLocalHook('cacheUpdated', _class_private_field_get(this, _onIndexCacheUpdated));
        this.clearHighlights();
        this.setOverlayClassName(null);
        _class_private_field_get(this, _fillStyleEl)?.remove();
        _class_private_field_set(this, _fillStyleEl, null);
        _class_private_field_get(this, _refClassByKey).clear();
        _class_private_field_get(this, _emitter).clear();
    }
    /**
   * Drops the cached reference-highlight border width, so the next highlight reads it from the
   * theme again. Called on a theme change, which keeps this adapter.
   */ resetBorderWidth() {
        _class_private_field_set(this, _borderWidth, null);
    }
    /**
   * @param {HandsontableAdapterOptions} options Construction options.
   * @param {FormulaBuilderPluginLike} plugin The owning plugin surface.
   */ constructor(options, plugin){
        _class_private_method_init(this, _viewportScrollTarget);
        _class_private_method_init(this, _editorSeed);
        _class_private_method_init(this, _toVisualDirection);
        _class_private_method_init(this, _isVisualCellRenderable);
        _class_private_method_init(this, _nearestRenderableToward);
        _class_private_method_init(this, _hasShownIndexBetween);
        _class_private_method_init(this, _isShownIndex);
        _class_private_method_init(this, _nearestVisual);
        _class_private_method_init(this, _firstVisualIn);
        _class_private_method_init(this, _isInFrozenRowBand);
        _class_private_method_init(this, _isInFrozenColumnBand);
        _class_private_method_init(this, _bottomColHeaderLevel);
        _class_private_method_init(this, _trackHeader);
        _class_private_method_init(this, _pruneDetachedHeaderEls);
        _class_private_method_init(this, _redraw);
        _class_private_method_init(this, _applyPersistentItems);
        _class_private_method_init(this, _sameItems);
        _class_private_method_init(this, _sameSpecs);
        _class_private_method_init(this, _moveEphemeralToTail);
        _class_private_method_init(this, _selectionSpecs);
        _class_private_method_init(this, _replaceSelections);
        _class_private_method_init(this, _refClassFor);
        _class_private_method_init(this, _isSafeColor);
        _class_private_method_init(this, _resolveBorderWidth);
        _class_private_method_init(this, _renderHeaderTints);
        _class_private_method_init(this, _tintTrackedHeaders);
        _class_private_method_init(this, _boundingRun);
        _class_private_method_init(this, _visualRuns);
        _class_private_method_init(this, _toHfAddress);
        _class_private_method_init(this, _visualGridSize);
        /**
   * The Handsontable instance.
   */ _class_private_field_init(this, _hot, {
            writable: true,
            value: void 0
        });
        /**
   * Host element for highlight overlays.
   */ _class_private_field_init(this, _overlayHost, {
            writable: true,
            value: void 0
        });
        /**
   * Engine sheet name used in produced cell addresses.
   */ _class_private_field_init(this, _sheetName, {
            writable: true,
            value: void 0
        });
        /**
   * Visual/HyperFormula index translation.
   */ _class_private_field_init(this, _mapping, {
            writable: true,
            value: void 0
        });
        /**
   * The plugin surface the adapter delegates editing and selection to.
   */ _class_private_field_init(this, _plugin, {
            writable: true,
            value: void 0
        });
        /**
   * The injected `hyperformula-ui` module namespace.
   */ _class_private_field_init(this, _core, {
            writable: true,
            value: void 0
        });
        /**
   * Returns the engine sheet dimensions in HyperFormula space, or `null` when unknown.
   */ _class_private_field_init(this, _getSheetDimensions, {
            writable: true,
            value: void 0
        });
        /**
   * Reads the raw cell text at HyperFormula coordinates.
   */ _class_private_field_init(this, _readCellText, {
            writable: true,
            value: void 0
        });
        /**
   * Pick event fan-out.
   */ _class_private_field_init(this, _emitter, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _persistentItems, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _persistentSpecs, {
            writable: true,
            value: void 0
        });
        /**
   * The grid custom-selection instances owned by the persistent highlights.
   */ _class_private_field_init(this, _persistentSelections, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _ephemeralSpecs, {
            writable: true,
            value: void 0
        });
        /**
   * The grid custom-selection instances owned by the ephemeral (drag preview) highlight.
   */ _class_private_field_init(this, _ephemeralSelections, {
            writable: true,
            value: void 0
        });
        /**
   * Header elements currently tinted by whole-row/whole-column highlights.
   */ _class_private_field_init(this, _styledHeaderEls, {
            writable: true,
            value: void 0
        });
        /**
   * Generated highlight class names keyed by `<fill|line>|<color>`.
   */ _class_private_field_init(this, _refClassByKey, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _fillStyleEl, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _overlayClassName, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _addedOverlayClassName, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _borderWidth, {
            writable: true,
            value: void 0
        });
        /**
   * Column header elements tracked via the `afterGetColHeader` hook, keyed by visual index. A column
   * renders its header in the master table and in every overlay clone, so each index keeps all of its
   * copies. With nested headers only the bottom level is kept: an upper level spans a group of
   * columns, and a reference to one of them must not tint the whole group.
   */ _class_private_field_init(this, _colHeaderEls, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _colHeaderLevel, {
            writable: true,
            value: void 0
        });
        /**
   * Row header elements tracked via the `afterGetRowHeader` hook, keyed by visual index, every copy.
   */ _class_private_field_init(this, _rowHeaderEls, {
            writable: true,
            value: void 0
        });
        /**
   * The visual index each tracked header element was last rendered for. Walkontable reuses its `<th>`
   * elements in place on scroll, so an element tracked again under another index has to leave the set
   * of its old one, or the old index's tint lands on it.
   */ _class_private_field_init(this, _trackedHeaderIndex, {
            writable: true,
            value: void 0
        });
        /**
   * Bound `afterGetColHeader` listener (removed in `destroy`).
   */ _class_private_field_init(this, _colHeaderHook, {
            writable: true,
            value: void 0
        });
        /**
   * Bound `afterGetRowHeader` listener (removed in `destroy`).
   */ _class_private_field_init(this, _rowHeaderHook, {
            writable: true,
            value: void 0
        });
        /**
   * Bound `afterViewRender` listener: prunes detached header elements, then
   * re-applies the header tint ONCE per render pass. The per-header hooks only
   * record elements - repainting there would run the full header pass once per
   * header cell per render (O(headers x highlights) instead of O(highlights)).
   */ _class_private_field_init(this, _pruneHeaderElsHook, {
            writable: true,
            value: void 0
        });
        /**
   * Marks the highlights stale when an index mapper rebuilt its cache: a sort, a move, hiding,
   * trimming (Filters, TrimRows, a NestedRows collapse), a row or column insert or removal, a page
   * change, or a data load can each remap the visual coordinates the highlights were derived with.
   * The cache update can run in the middle of a batch, so the highlights are re-derived before the
   * next draw (`beforeViewRender`), not here.
   */ _class_private_field_init(this, _onIndexCacheUpdated, {
            writable: true,
            value: void 0
        });
        /**
   * Re-derives stale highlights right before a draw, so the draw paints them on their new cells.
   */ _class_private_field_init(this, _beforeViewRenderHook, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _persistentItemsStale, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _destroyed, {
            writable: true,
            value: void 0
        });
        /**
   * Outside-click commits are handled natively by Handsontable's editor manager.
   */ this.outsideClickCommitMode = 'native';
        _class_private_field_set(this, _persistentItems, []);
        _class_private_field_set(this, _persistentSpecs, []);
        _class_private_field_set(this, _persistentSelections, []);
        _class_private_field_set(this, _ephemeralSpecs, []);
        _class_private_field_set(this, _ephemeralSelections, []);
        _class_private_field_set(this, _styledHeaderEls, new Set());
        _class_private_field_set(this, _refClassByKey, new Map());
        _class_private_field_set(this, _fillStyleEl, null);
        _class_private_field_set(this, _overlayClassName, null);
        _class_private_field_set(this, _addedOverlayClassName, false);
        _class_private_field_set(this, _borderWidth, null);
        _class_private_field_set(this, _colHeaderEls, new Map());
        _class_private_field_set(this, _colHeaderLevel, -1);
        _class_private_field_set(this, _rowHeaderEls, new Map());
        _class_private_field_set(this, _trackedHeaderIndex, new WeakMap());
        _class_private_field_set(this, _onIndexCacheUpdated, ()=>{
            if (_class_private_field_get(this, _persistentItems).length > 0) {
                _class_private_field_set(this, _persistentItemsStale, true);
            }
        });
        _class_private_field_set(this, _beforeViewRenderHook, ()=>{
            if (_class_private_field_get(this, _persistentItemsStale)) {
                _class_private_field_set(this, _persistentItemsStale, false);
                _class_private_method_get(this, _applyPersistentItems, applyPersistentItems).call(this, false);
            }
        });
        _class_private_field_set(this, _persistentItemsStale, false);
        _class_private_field_set(this, _destroyed, false);
        _class_private_field_set(this, _hot, options.hot);
        _class_private_field_set(this, _overlayHost, options.overlayHost);
        _class_private_field_set(this, _sheetName, options.sheetName ?? '');
        _class_private_field_set(this, _mapping, options.indexMapping);
        _class_private_field_set(this, _core, options.core);
        _class_private_field_set(this, _getSheetDimensions, options.getSheetDimensions ?? null);
        _class_private_field_set(this, _readCellText, options.readCellText);
        _class_private_field_set(this, _plugin, plugin);
        _class_private_field_set(this, _emitter, new (_class_private_field_get(this, _core)).PickEmitter());
        _class_private_field_set(this, _colHeaderHook, (col, th, headerLevel = 0)=>{
            const bottomLevel = _class_private_method_get(this, _bottomColHeaderLevel, bottomColHeaderLevel).call(this, headerLevel);
            if (bottomLevel !== _class_private_field_get(this, _colHeaderLevel)) {
                _class_private_field_set(this, _colHeaderLevel, bottomLevel);
                _class_private_field_get(this, _colHeaderEls).clear();
            }
            if (headerLevel === bottomLevel) {
                _class_private_method_get(this, _trackHeader, trackHeader).call(this, _class_private_field_get(this, _colHeaderEls), col, th);
            }
        });
        _class_private_field_set(this, _rowHeaderHook, (row, th)=>{
            _class_private_method_get(this, _trackHeader, trackHeader).call(this, _class_private_field_get(this, _rowHeaderEls), row, th);
        });
        _class_private_field_set(this, _pruneHeaderElsHook, ()=>{
            _class_private_method_get(this, _pruneDetachedHeaderEls, pruneDetachedHeaderEls).call(this);
            _class_private_method_get(this, _renderHeaderTints, renderHeaderTints).call(this);
        });
        _class_private_field_get(this, _hot).addHook('afterGetColHeader', _class_private_field_get(this, _colHeaderHook));
        _class_private_field_get(this, _hot).addHook('afterGetRowHeader', _class_private_field_get(this, _rowHeaderHook));
        _class_private_field_get(this, _hot).addHook('afterViewRender', _class_private_field_get(this, _pruneHeaderElsHook));
        _class_private_field_get(this, _hot).addHook('beforeViewRender', _class_private_field_get(this, _beforeViewRenderHook));
        _class_private_field_get(this, _hot).rowIndexMapper.addLocalHook('cacheUpdated', _class_private_field_get(this, _onIndexCacheUpdated));
        _class_private_field_get(this, _hot).columnIndexMapper.addLocalHook('cacheUpdated', _class_private_field_get(this, _onIndexCacheUpdated));
    }
}
function viewportScrollTarget() {
    const rootDocument = _class_private_field_get(this, _hot).rootDocument;
    const viewport = rootDocument.documentElement;
    // The root element in standards mode; an environment without `scrollingElement` scrolls it too.
    const scroller = rootDocument.scrollingElement ?? viewport;
    if (!scroller || !viewport) {
        return null;
    }
    return {
        getBoundingClientRect: ()=>({
                left: 0,
                top: 0,
                right: viewport.clientWidth,
                bottom: viewport.clientHeight
            }),
        get scrollLeft () {
            return scroller.scrollLeft;
        },
        set scrollLeft (value){
            scroller.scrollLeft = value;
        },
        get scrollTop () {
            return scroller.scrollTop;
        },
        set scrollTop (value){
            scroller.scrollTop = value;
        },
        clientLeft: 0,
        clientTop: 0,
        get clientWidth () {
            return viewport.clientWidth;
        },
        get clientHeight () {
            return viewport.clientHeight;
        }
    };
}
function editorSeed(seed) {
    if (seed === undefined) {
        return null;
    }
    const active = this.getActiveCell();
    return active && this.getCellFormula(active) === seed ? null : seed;
}
function toVisualDirection(direction) {
    if (!_class_private_field_get(this, _hot).isRtl()) {
        return direction;
    }
    if (direction === 'left') {
        return 'right';
    }
    return direction === 'right' ? 'left' : direction;
}
function isVisualCellRenderable(row, col) {
    return _class_private_field_get(this, _hot).rowIndexMapper.getRenderableFromVisualIndex(row) !== null && _class_private_field_get(this, _hot).columnIndexMapper.getRenderableFromVisualIndex(col) !== null;
}
function nearestRenderableToward(cell, start) {
    const rowStep = Math.sign(start.row - cell.row);
    const colStep = Math.sign(start.col - cell.col);
    let { row, col } = cell;
    while(!_class_private_method_get(this, _isVisualCellRenderable, isVisualCellRenderable).call(this, row, col)){
        if (row === start.row && col === start.col) {
            return start;
        }
        row += rowStep;
        col += colStep;
    }
    return {
        ...cell,
        row,
        col
    };
}
function hasShownIndexBetween(first, last, axis) {
    const low = Math.min(first, last);
    const high = Math.max(first, last);
    const count = axis === 'row' ? _class_private_field_get(this, _hot).countRows() : _class_private_field_get(this, _hot).countCols();
    if (low < 0 || high >= count) {
        return false;
    }
    const indexMapper = axis === 'row' ? _class_private_field_get(this, _hot).rowIndexMapper : _class_private_field_get(this, _hot).columnIndexMapper;
    const nearest = indexMapper.getNearestNotHiddenIndex(low, 1);
    return nearest !== null && nearest <= high;
}
function isShownIndex(visualIndex, axis) {
    if (visualIndex < 0) {
        return false;
    }
    if (axis === 'row') {
        return visualIndex < _class_private_field_get(this, _hot).countRows() && !_class_private_field_get(this, _hot).rowIndexMapper.isHidden(_class_private_field_get(this, _hot).toPhysicalRow(visualIndex));
    }
    return visualIndex < _class_private_field_get(this, _hot).countCols() && !_class_private_field_get(this, _hot).columnIndexMapper.isHidden(_class_private_field_get(this, _hot).toPhysicalColumn(visualIndex));
}
function nearestVisual(hfIndex, axis) {
    const hfToVisual = axis === 'row' ? (index)=>_class_private_field_get(this, _mapping).hfToVisualRow(index) : (index)=>_class_private_field_get(this, _mapping).hfToVisualCol(index);
    const lastIndex = (axis === 'row' ? _class_private_field_get(this, _hot).rowIndexMapper : _class_private_field_get(this, _hot).columnIndexMapper).getNumberOfIndexes() - 1;
    const exact = hfToVisual(hfIndex);
    if (exact >= 0 || hfIndex < 0 || hfIndex > lastIndex) {
        return exact;
    }
    for(let distance = 1; hfIndex + distance <= lastIndex || hfIndex - distance >= 0; distance++){
        const after = hfIndex + distance <= lastIndex ? hfToVisual(hfIndex + distance) : -1;
        if (after >= 0) {
            return after;
        }
        const before = hfIndex - distance >= 0 ? hfToVisual(hfIndex - distance) : -1;
        if (before >= 0) {
            return before;
        }
    }
    return -1;
}
function firstVisualIn(from, to, hfToVisual) {
    const step = from <= to ? 1 : -1;
    for(let index = from; step > 0 ? index <= to : index >= to; index += step){
        const visual = hfToVisual(index);
        if (visual >= 0) {
            return visual;
        }
    }
    return -1;
}
function isInFrozenRowBand(visualRow) {
    const view = _class_private_field_get(this, _hot).view;
    const bottomCount = view.countFixedRowsBottom();
    return visualRow < view.countFixedRowsTop() || bottomCount > 0 && visualRow >= _class_private_field_get(this, _hot).countRows() - bottomCount;
}
function isInFrozenColumnBand(visualCol) {
    const view = _class_private_field_get(this, _hot).view;
    const endCount = view.countFixedColumnsEnd();
    return visualCol < view.countFixedColumnsStart() || endCount > 0 && visualCol >= _class_private_field_get(this, _hot).countCols() - endCount;
}
function bottomColHeaderLevel(headerLevel) {
    const levels = _class_private_field_get(this, _hot).view?.getColumnHeadersCount?.();
    if (typeof levels === 'number' && levels > 0) {
        return levels - 1;
    }
    return Math.max(headerLevel, _class_private_field_get(this, _colHeaderLevel));
}
function trackHeader(headerEls, visualIndex, headerEl) {
    const previousIndex = _class_private_field_get(this, _trackedHeaderIndex).get(headerEl);
    if (previousIndex !== undefined && previousIndex !== visualIndex) {
        const previousCopies = headerEls.get(previousIndex);
        previousCopies?.delete(headerEl);
        if (previousCopies?.size === 0) {
            headerEls.delete(previousIndex);
        }
    }
    _class_private_field_get(this, _trackedHeaderIndex).set(headerEl, visualIndex);
    let copies = headerEls.get(visualIndex);
    if (copies === undefined) {
        copies = new Set();
        headerEls.set(visualIndex, copies);
    }
    copies.add(headerEl);
}
function pruneDetachedHeaderEls() {
    [
        _class_private_field_get(this, _colHeaderEls),
        _class_private_field_get(this, _rowHeaderEls)
    ].forEach((headerEls)=>{
        headerEls.forEach((copies, visualIndex)=>{
            copies.forEach((headerEl)=>{
                if (!headerEl.isConnected) {
                    copies.delete(headerEl);
                }
            });
            if (copies.size === 0) {
                headerEls.delete(visualIndex);
            }
        });
    });
}
function redraw() {
    _class_private_field_get(this, _hot).view?.render();
}
function applyPersistentItems(redraw1 = true) {
    _class_private_field_set(this, _persistentItemsStale, false);
    const specs = _class_private_method_get(this, _selectionSpecs, selectionSpecs).call(this, _class_private_field_get(this, _persistentItems), false);
    if (_class_private_method_get(this, _sameSpecs, sameSpecs).call(this, _class_private_field_get(this, _persistentSpecs), specs)) {
        _class_private_method_get(this, _renderHeaderTints, renderHeaderTints).call(this);
        return;
    }
    const previousSpecs = _class_private_field_get(this, _persistentSpecs);
    _class_private_field_set(this, _persistentSpecs, specs);
    _class_private_method_get(this, _replaceSelections, replaceSelections).call(this, _class_private_field_get(this, _persistentSelections), specs, previousSpecs);
    _class_private_method_get(this, _moveEphemeralToTail, moveEphemeralToTail).call(this);
    _class_private_method_get(this, _renderHeaderTints, renderHeaderTints).call(this);
    if (redraw1) {
        _class_private_method_get(this, _redraw, redraw).call(this);
    }
}
function sameItems(previous, next) {
    if (previous.length !== next.length) {
        return false;
    }
    return previous.every((prev, index)=>{
        const item = next[index];
        return prev.color === item.color && (prev.fill ?? false) === (item.fill ?? false) && (prev.whole ?? null) === (item.whole ?? null) && prev.range.start.row === item.range.start.row && prev.range.start.col === item.range.start.col && prev.range.end.row === item.range.end.row && prev.range.end.col === item.range.end.col;
    });
}
function sameSpecs(previous, next) {
    if (previous.length !== next.length) {
        return false;
    }
    return previous.every((prev, index)=>{
        const spec = next[index];
        return prev.color === spec.color && prev.fill === spec.fill && prev.range.isEqual(spec.range);
    });
}
function moveEphemeralToTail() {
    if (_class_private_field_get(this, _ephemeralSelections).length === 0) {
        return;
    }
    const { customSelections } = _class_private_field_get(this, _hot).selection.highlight;
    const ephemeralSet = new Set(_class_private_field_get(this, _ephemeralSelections));
    // Compacts the collection in place (a spread `push` overflows the stack on a large collection,
    // and CustomBorders keeps one entry per bordered cell range there).
    let kept = 0;
    for(let index = 0; index < customSelections.length; index++){
        if (!ephemeralSet.has(customSelections[index])) {
            customSelections[kept] = customSelections[index];
            kept += 1;
        }
    }
    if (kept === customSelections.length) {
        return;
    }
    customSelections.length = kept;
    _class_private_field_get(this, _ephemeralSelections).forEach((selection)=>{
        customSelections.push(selection);
    });
}
function selectionSpecs(items, fillDefault) {
    const hfToVisualRow = (row)=>_class_private_field_get(this, _mapping).hfToVisualRow(row);
    const hfToVisualCol = (col)=>_class_private_field_get(this, _mapping).hfToVisualCol(col);
    const specs = [];
    for (const item of items){
        if (!_class_private_method_get(this, _isSafeColor, isSafeColor).call(this, item.color)) {
            warn(`FormulaBuilder: ignored a highlight with the unsupported color "${item.color}".`);
            continue;
        }
        // The lexer keeps a range as typed, so `=SUM(B5:A1)` arrives reversed.
        const { start, end } = item.range;
        let rowRuns = _class_private_method_get(this, _visualRuns, visualRuns).call(this, Math.min(start.row, end.row), Math.max(start.row, end.row), hfToVisualRow, 'row');
        let colRuns = _class_private_method_get(this, _visualRuns, visualRuns).call(this, Math.min(start.col, end.col), Math.max(start.col, end.col), hfToVisualCol, 'col');
        let fill = (item.fill ?? fillDefault) && ![
            ...rowRuns,
            ...colRuns
        ].some((run)=>run.approximate);
        if (rowRuns.length * colRuns.length > MAX_SELECTIONS_PER_HIGHLIGHT) {
            rowRuns = _class_private_method_get(this, _boundingRun, boundingRun).call(this, rowRuns);
            colRuns = _class_private_method_get(this, _boundingRun, boundingRun).call(this, colRuns);
            fill = false;
        }
        for (const rowRun of rowRuns){
            for (const colRun of colRuns){
                const from = _class_private_field_get(this, _hot)._createCellCoords(rowRun.start, colRun.start);
                const to = _class_private_field_get(this, _hot)._createCellCoords(rowRun.end, colRun.end);
                specs.push({
                    range: _class_private_field_get(this, _hot)._createCellRange(from, from, to),
                    color: item.color,
                    fill
                });
            }
        }
    }
    return specs;
}
function replaceSelections(owned, specs, previousSpecs = []) {
    if (owned.length === 0 && specs.length === 0) {
        return;
    }
    if (owned.length === specs.length && previousSpecs.length === specs.length && specs.every((spec, index)=>spec.color === previousSpecs[index].color && spec.fill === previousSpecs[index].fill)) {
        specs.forEach((spec, index)=>{
            if (!spec.range.isEqual(previousSpecs[index].range)) {
                owned[index].visualCellRange = spec.range;
                owned[index].commit();
            }
        });
        return;
    }
    const { highlight } = _class_private_field_get(this, _hot).selection;
    const { customSelections } = highlight;
    const ownedSet = new Set(owned);
    let kept = 0;
    // One pass that compacts the collection in place, instead of a `splice` per owned entry.
    for(let index = 0; index < customSelections.length; index++){
        const selection = customSelections[index];
        if (ownedSet.has(selection)) {
            selection.destroy();
        } else {
            customSelections[kept] = selection;
            kept += 1;
        }
    }
    customSelections.length = kept;
    owned.length = 0;
    for (const spec of specs){
        highlight.addCustomSelection({
            // The custom-selection factory spreads the `border` param's own keys into
            // the selection settings, while the Border renderer reads its config from
            // `settings.border` - so the actual border config sits one level deeper
            // (the CustomBorders plugin's border model carries the same nested key).
            border: {
                border: {
                    width: _class_private_method_get(this, _resolveBorderWidth, resolveBorderWidth).call(this),
                    color: spec.color,
                    cornerVisible: false
                }
            },
            className: _class_private_method_get(this, _refClassFor, refClassFor).call(this, spec.color, spec.fill),
            visualCellRange: spec.range
        });
        owned.push(customSelections[customSelections.length - 1]);
    }
}
function refClassFor(color, fill) {
    const key = `${fill ? 'fill' : 'line'}|${color}`;
    const existing = _class_private_field_get(this, _refClassByKey).get(key);
    if (existing !== undefined) {
        return existing;
    }
    const index = _class_private_field_get(this, _refClassByKey).size + 1;
    // The grid GUID scopes the class name per instance: the rules are document
    // level, so two grids minting the same counter value must not share a class
    // bound to different colors.
    const className = `${REF_CLASS_PREFIX}-${fill ? 'fill' : 'line'}-${_class_private_field_get(this, _hot).guid}-${index}`;
    if (_class_private_field_get(this, _fillStyleEl) === null) {
        _class_private_field_set(this, _fillStyleEl, _class_private_field_get(this, _hot).rootDocument.createElement('style'));
        _class_private_field_get(this, _fillStyleEl).setAttribute('data-hot-formula-ref-fills', '');
        // In the grid's own wrapper, not the document head: a grid inside a shadow root reads no
        // document stylesheet, and the rules here draw its highlights (as `importFile` mounts its own).
        _class_private_field_get(this, _hot).rootWrapperElement.appendChild(_class_private_field_get(this, _fillStyleEl));
    }
    // Written as text, not through `insertRule()`: rules added to the CSSOM are lost when the element
    // leaves the document and comes back (a framework moving the grid between tabs or portals), while
    // the text is parsed again on every insertion.
    _class_private_field_get(this, _fillStyleEl).appendChild(_class_private_field_get(this, _hot).rootDocument.createTextNode(`.handsontable .wtBorder.${className}{` + `-webkit-mask-image:${BORDER_DASH_MASK};mask-image:${BORDER_DASH_MASK};}\n`));
    if (fill) {
        const tint = _class_private_field_get(this, _core).fillColor(color);
        _class_private_field_get(this, _fillStyleEl).appendChild(_class_private_field_get(this, _hot).rootDocument.createTextNode(`.handsontable td.${className}{background-image:linear-gradient(${tint},${tint});}\n`));
    }
    _class_private_field_get(this, _refClassByKey).set(key, className);
    return className;
}
function isSafeColor(color) {
    if (/^var\(--[\w-]+\)$/.test(color)) {
        return true;
    }
    // `/` and `*` stay allowed for `hsl(... / 0.9)` and `calc()`, but together they open a comment:
    // `CSS.supports()` drops the comment before it parses the value and accepts it, while in the
    // generated stylesheet it swallows the rest of the rule and every rule added after it.
    if (!SAFE_COLOR_PATTERN.test(color) || color.includes('/*')) {
        return false;
    }
    const cssApi = _class_private_field_get(this, _hot).rootWindow.CSS;
    if (typeof cssApi?.supports === 'function') {
        return cssApi.supports('color', color);
    }
    return true;
}
function resolveBorderWidth() {
    if (_class_private_field_get(this, _borderWidth) !== null) {
        return _class_private_field_get(this, _borderWidth);
    }
    // The root element, not the overlay host: the host is the root wrapper, the root element's parent,
    // so a value an application declares on `.handsontable` (as the guide says) never reaches it. The
    // root element still inherits the theme's own value from the wrapper.
    const rawWidth = _class_private_field_get(this, _hot).rootWindow.getComputedStyle(_class_private_field_get(this, _hot).rootElement).getPropertyValue('--hfe-reference-border-width');
    const parsedWidth = Number.parseFloat(rawWidth);
    if (Number.isFinite(parsedWidth) && parsedWidth > 0) {
        _class_private_field_set(this, _borderWidth, parsedWidth);
        return parsedWidth;
    }
    // Not cached: an unresolved variable usually means the theme stylesheet has
    // not loaded yet, so the next highlight re-probes instead of locking in the
    // fallback for the adapter's lifetime.
    return DEFAULT_BORDER_WIDTH;
}
function renderHeaderTints() {
    for (const headerEl of _class_private_field_get(this, _styledHeaderEls)){
        headerEl.style.backgroundColor = '';
    }
    _class_private_field_get(this, _styledHeaderEls).clear();
    const columnSpans = [];
    const rowSpans = [];
    for (const item of _class_private_field_get(this, _persistentItems)){
        if (item.whole === 'column') {
            columnSpans.push({
                start: item.range.start.col,
                end: item.range.end.col,
                backgroundColor: _class_private_field_get(this, _core).fillColor(item.color)
            });
        } else if (item.whole === 'row') {
            rowSpans.push({
                start: item.range.start.row,
                end: item.range.end.row,
                backgroundColor: _class_private_field_get(this, _core).fillColor(item.color)
            });
        }
    }
    _class_private_method_get(this, _tintTrackedHeaders, tintTrackedHeaders).call(this, _class_private_field_get(this, _colHeaderEls), columnSpans, (visualIndex)=>_class_private_field_get(this, _mapping).visualToHfCol(visualIndex));
    _class_private_method_get(this, _tintTrackedHeaders, tintTrackedHeaders).call(this, _class_private_field_get(this, _rowHeaderEls), rowSpans, (visualIndex)=>_class_private_field_get(this, _mapping).visualToHfRow(visualIndex));
}
function tintTrackedHeaders(headerEls, spans, visualToHf) {
    if (spans.length === 0) {
        return;
    }
    for (const [visualIndex, copies] of headerEls){
        const hfIndex = visualToHf(visualIndex);
        if (hfIndex < 0) {
            continue;
        }
        let backgroundColor = null;
        for (const span of spans){
            if (hfIndex >= span.start && hfIndex <= span.end) {
                backgroundColor = span.backgroundColor;
            }
        }
        if (backgroundColor !== null) {
            const color = backgroundColor;
            copies.forEach((headerEl)=>{
                headerEl.style.backgroundColor = color;
                _class_private_field_get(this, _styledHeaderEls).add(headerEl);
            });
        }
    }
}
function boundingRun(runs) {
    if (runs.length <= 1) {
        return runs;
    }
    return [
        {
            start: runs[0].start,
            end: runs[runs.length - 1].end
        }
    ];
}
function visualRuns(startHf, endHf, hfToVisual, axis) {
    if (endHf - startHf > MAX_HF_INDEX_SCAN) {
        // Every grid index has a HyperFormula index (trimmed ones included), so a span over all of them
        // covers every visual index, in any order.
        const hfCount = axis === 'row' ? _class_private_field_get(this, _hot).rowIndexMapper.getNumberOfIndexes() : _class_private_field_get(this, _hot).columnIndexMapper.getNumberOfIndexes();
        const visualCount = axis === 'row' ? _class_private_field_get(this, _hot).countRows() : _class_private_field_get(this, _hot).countCols();
        if (startHf <= 0 && endHf >= hfCount - 1 && visualCount > 0) {
            return [
                {
                    start: 0,
                    end: visualCount - 1
                }
            ];
        }
    }
    if (endHf - startHf > MAX_HF_INDEX_SCAN) {
        // Walk inward past trimmed ends: a whole-column reference ends on the last sheet row,
        // which a filter may have trimmed, and dropping the whole run would highlight nothing.
        let first = startHf;
        let last = endHf;
        while(first <= last && hfToVisual(first) < 0){
            first += 1;
        }
        while(last >= first && hfToVisual(last) < 0){
            last -= 1;
        }
        if (first > last) {
            return [];
        }
        const startVisual = hfToVisual(first);
        const endVisual = hfToVisual(last);
        // The Formulas plugin hands every sort and move to the engine, so its order follows the grid and
        // the span maps onto the band between the endpoints. Reversed endpoints prove it does not here.
        return [
            {
                start: Math.min(startVisual, endVisual),
                end: Math.max(startVisual, endVisual),
                ...startVisual > endVisual && {
                    approximate: true
                }
            }
        ];
    }
    const visuals = [];
    for(let hfIndex = startHf; hfIndex <= endHf; hfIndex++){
        const visual = hfToVisual(hfIndex);
        if (visual >= 0) {
            visuals.push(visual);
        }
    }
    visuals.sort((first, second)=>first - second);
    const runs = [];
    for (const visual of visuals){
        const lastRun = runs[runs.length - 1];
        if (lastRun && visual <= lastRun.end + 1) {
            lastRun.end = Math.max(lastRun.end, visual);
        } else {
            runs.push({
                start: visual,
                end: visual
            });
        }
    }
    return runs;
}
function toHfAddress(visualRow, visualCol) {
    const hfRow = _class_private_field_get(this, _mapping).visualToHfRow(visualRow);
    const hfCol = _class_private_field_get(this, _mapping).visualToHfCol(visualCol);
    if (hfRow < 0 || hfCol < 0) {
        return null;
    }
    return {
        sheet: _class_private_field_get(this, _sheetName),
        col: hfCol,
        row: hfRow
    };
}
function visualGridSize() {
    return {
        rows: _class_private_field_get(this, _hot).countRows(),
        cols: _class_private_field_get(this, _hot).countCols()
    };
}
