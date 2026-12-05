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
import { formatCellValue, renderCell } from '../../renderers/renderCell.mjs';
import { colToPropOrIndex } from '../../helpers/columnProp.mjs';
import { deleteCellPaintStamp, isSameCellPaint, readCellPaintStamp, writeCellPaintStamp } from './cellPaintStamps.mjs';
import { getCellRenderVersion, RENDER_MODE_ON_CHANGE } from './renderChangeTracker.mjs';
var /**
   * The Handsontable instance.
   */ _hot = /*#__PURE__*/ new WeakMap(), /**
   * The tracker holding the render epoch.
   */ _tracker = /*#__PURE__*/ new WeakMap(), /**
   * Translates renderable indexes into visual ones.
   */ _toVisual = /*#__PURE__*/ new WeakMap(), /**
   * The resolution of the cell `shouldPaint()` last examined.
   */ _pending = /*#__PURE__*/ new WeakMap(), /**
   * Picks the band identity the stamp carries. The stable identity (the overlay name alone) lets a
   * cell that kept its element across a scroll read as unchanged; a cell whose paint depends on where
   * the band starts or ends cannot take it. That is a merged block's cell: MergeCells clamps the
   * block's span to the rendered band and marks the origin's meta `spanned`, which the covered cells
   * resolve to as well. The flag is the plugin's own meta key, read here through the meta's index
   * signature: it is not a setting, so it stays off the published `CellMeta` and out of the options
   * reference (`src/plugins/mergeCells/AGENTS.md` records that it is load-bearing).
   *
   * @param {CellProperties} cellProperties The resolved cell meta.
   * @param {string} band The full identity of the rendered band.
   * @param {string|null} stableBand The stable identity, or `null` where none is offered.
   * @returns {string}
   */ _bandIdentity = /*#__PURE__*/ new WeakSet(), /**
   * Returns the resolution `shouldPaint()` kept for this cell, if it is the same cell, and clears it.
   *
   * @param {number} renderedRow The renderable row index.
   * @param {number} renderedColumn The renderable column index.
   * @returns {PendingPaint|null}
   */ _takePending = /*#__PURE__*/ new WeakSet(), /**
   * Resolves the inputs of a cell paint: the meta (through `modifyGetCellCoords`, which MergeCells
   * uses to point a covered cell at its origin), the value (through `beforeValueRender`), the
   * renderer, and the formatted value.
   *
   * @param {number} renderedRow The renderable row index.
   * @param {number} renderedColumn The renderable column index.
   * @returns {ResolvedCell}
   */ _resolve = /*#__PURE__*/ new WeakSet();
/**
 * Paints cells for the rendering engine, and decides per cell whether the paint is needed.
 *
 * The engine asks `shouldPaint()` before it resets a cell element and `paint()` right after. Both
 * need the same resolution (meta, value, renderer), so the first keeps it for the second and a
 * cell is resolved once per draw whichever way the decision goes. A cell whose `renderMode` is
 * `'always'` is always painted; a cell in `'onChange'` mode is painted only when its stamp – what
 * the element showed after its last paint – differs from what this draw would paint.
 */ export class CellPainter {
    /**
   * Tells the engine whether the cell element has to be reset and painted on this draw.
   *
   * @param {number} renderedRow The renderable row index.
   * @param {number} renderedColumn The renderable column index.
   * @param {HTMLTableCellElement} TD The cell element that holds the cell on this draw.
   * @param {string} band The identity of the rendered band the element belongs to (the overlay with
   *   its offsets and sizes).
   * @param {string|null} [stableBand=null] The stable identity the engine offers (the overlay name
   *   alone) where the rows keep their elements across a scroll, or `null` where they do not.
   * @returns {boolean}
   */ shouldPaint(renderedRow, renderedColumn, TD, band, stableBand = null) {
        const resolved = _class_private_method_get(this, _resolve, resolve).call(this, renderedRow, renderedColumn);
        const pending = {
            renderedRow,
            renderedColumn,
            resolved,
            stamp: null
        };
        if (resolved.cellProperties.renderMode !== RENDER_MODE_ON_CHANGE) {
            _class_private_field_set(this, _pending, pending);
            return true;
        }
        pending.stamp = {
            renderedRow,
            renderedColumn,
            visualRow: resolved.visualRow,
            visualColumn: resolved.visualColumn,
            band: _class_private_method_get(this, _bandIdentity, bandIdentity).call(this, resolved.cellProperties, band, stableBand),
            epoch: _class_private_field_get(this, _tracker).epoch,
            version: getCellRenderVersion(resolved.cellProperties),
            value: resolved.formattedValue,
            renderer: resolved.renderer
        };
        const paintNeeded = !isSameCellPaint(readCellPaintStamp(TD), pending.stamp);
        // A skipped cell leaves nothing behind: a later `paint()` for the same coordinates that comes
        // without its own `shouldPaint()` (validation paints a cell directly) resolves the cell afresh.
        _class_private_field_set(this, _pending, paintNeeded ? pending : null);
        return paintNeeded;
    }
    /**
   * Paints the cell into the element: runs the renderer hooks and the renderer, then records the
   * stamp when the cell is in `'onChange'` mode.
   *
   * @param {number} renderedRow The renderable row index.
   * @param {number} renderedColumn The renderable column index.
   * @param {HTMLTableCellElement} TD The cell element to paint into.
   */ paint(renderedRow, renderedColumn, TD) {
        const pending = _class_private_method_get(this, _takePending, takePending).call(this, renderedRow, renderedColumn);
        const { visualRow, visualColumn, cellProperties, prop, value, renderer, formattedValue } = pending?.resolved ?? _class_private_method_get(this, _resolve, resolve).call(this, renderedRow, renderedColumn);
        _class_private_field_get(this, _hot).runHooks('beforeRenderer', TD, visualRow, visualColumn, prop, value, cellProperties);
        renderCell(renderer, [
            _class_private_field_get(this, _hot),
            TD,
            visualRow,
            visualColumn,
            prop,
            formattedValue,
            cellProperties
        ]);
        _class_private_field_get(this, _hot).runHooks('afterRenderer', TD, visualRow, visualColumn, prop, value, cellProperties);
        if (pending?.stamp) {
            writeCellPaintStamp(TD, pending.stamp);
        } else {
            // The element now shows a cell painted outside `'onChange'`, or a direct paint that came with
            // no decision. A stamp left from an earlier `'onChange'` paint would describe content the
            // element no longer holds, and a row rotation can bring that cell back to this element: the
            // stale stamp would match and the element would keep showing the other cell.
            deleteCellPaintStamp(TD);
        }
    }
    /**
   * Creates a painter for one Handsontable instance.
   *
   * @param {HotInstance} hot The Handsontable instance.
   * @param {RenderChangeTracker} tracker The instance's render tracker.
   * @param {Function} toVisual Translates renderable indexes into visual ones.
   */ constructor(hot, tracker, toVisual){
        _class_private_method_init(this, _bandIdentity);
        _class_private_method_init(this, _takePending);
        _class_private_method_init(this, _resolve);
        _class_private_field_init(this, _hot, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _tracker, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _toVisual, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _pending, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _pending, null);
        _class_private_field_set(this, _hot, hot);
        _class_private_field_set(this, _tracker, tracker);
        _class_private_field_set(this, _toVisual, toVisual);
    }
}
function bandIdentity(cellProperties, band, stableBand) {
    if (stableBand === null || cellProperties.spanned === true) {
        return band;
    }
    return stableBand;
}
function takePending(renderedRow, renderedColumn) {
    const pending = _class_private_field_get(this, _pending);
    _class_private_field_set(this, _pending, null);
    if (pending === null || pending.renderedRow !== renderedRow || pending.renderedColumn !== renderedColumn) {
        return null;
    }
    return pending;
}
function resolve(renderedRow, renderedColumn) {
    const hot = _class_private_field_get(this, _hot);
    const [visualRow, visualColumn] = _class_private_field_get(this, _toVisual).call(this, renderedRow, renderedColumn);
    const modifiedCellCoords = hot.runHooks('modifyGetCellCoords', visualRow, visualColumn, false, 'meta');
    let visualRowToCheck = visualRow;
    let visualColumnToCheck = visualColumn;
    if (Array.isArray(modifiedCellCoords)) {
        [visualRowToCheck, visualColumnToCheck] = modifiedCellCoords;
    }
    const cellProperties = hot.getCellMeta(visualRowToCheck, visualColumnToCheck);
    // Resolved the same way as in `GhostTable` and `EditorManager`, so one cell is not
    // addressed two different ways across the measuring and painting paths.
    const prop = colToPropOrIndex(hot, visualColumnToCheck);
    let value = hot.getDataAtRowProp(visualRowToCheck, prop);
    if (hot.hasHook('beforeValueRender')) {
        value = hot.runHooks('beforeValueRender', value, cellProperties);
    }
    const renderer = hot.getCellRenderer(cellProperties);
    const formattedValue = formatCellValue(value, cellProperties, renderer);
    return {
        visualRow,
        visualColumn,
        cellProperties,
        prop,
        value,
        renderer,
        formattedValue
    };
}
