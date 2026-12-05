/**
 * Post-render row / column-header measurement for `Table` and every subclass.
 *
 * These read the rendered DOM back after a draw to discover content-driven sizes that exceed the
 * provided ones: `markOversizedRows` records rows taller than their configured height into
 * `wtViewport.oversizedRows`, `adjustColumnHeaderHeights` applies the provided header heights to the
 * THEAD rows, and `syncOversizedColumnHeadersWithFrozenOverlays` keeps the frozen-overlay headers
 * pixel-aligned with the master. They are universal — every table type participates in the draw —
 * so they are free functions over a `Table` instance (the same pattern as the draw-cycle phase
 * helpers in `table/drawCycle.ts`), reading the table's public fields (`THEAD`/`TBODY`/`rowFilter`/
 * `wtSettings`/`isMaster`) and the geometry-read port + the overlays/viewport owners via the `deps`
 * getter. They belong to the `axisSizing` slice: together with `positionCache/` and
 * `sizeGetters.ts` they own the "how tall is a row really" answer.
 */ "use strict";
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
    get adjustColumnHeaderHeights () {
        return adjustColumnHeaderHeights;
    },
    get isFrozenColumnBandOutsideMasterBand () {
        return isFrozenColumnBandOutsideMasterBand;
    },
    get markOversizedRows () {
        return markOversizedRows;
    },
    get resetFrozenOversizedRows () {
        return resetFrozenOversizedRows;
    },
    get resetOversizedRows () {
        return resetOversizedRows;
    },
    get shouldSyncOversizedRowsWithFrozenOverlays () {
        return shouldSyncOversizedRowsWithFrozenOverlays;
    },
    get syncOversizedColumnHeadersWithFrozenOverlays () {
        return syncOversizedColumnHeadersWithFrozenOverlays;
    },
    get syncOversizedRowsWithFrozenOverlays () {
        return syncOversizedRowsWithFrozenOverlays;
    }
});
const _element = require("../../../../helpers/dom/element");
const _layoutUnit = require("../../../../helpers/dom/layoutUnit");
const _overlay = require("../overlay");
const _exactRowHeight = require("../render/exactRowHeight");
const _boxModel = require("./boxModel");
function adjustColumnHeaderHeights(table) {
    const { wtSettings } = table;
    const children = table.THEAD.childNodes;
    const defaultRowHeight = wtSettings.getSetting('stylesHandler').getDefaultRowHeight();
    const columnHeaders = wtSettings.getSetting('columnHeaders');
    for(let i = 0, len = columnHeaders.length; i < len; i++){
        const headerHeight = table.getColumnHeaderHeight(i);
        const isRaised = headerHeight > defaultRowHeight;
        if (!children[i] || children[i].childNodes.length === 0) {
            continue;
        }
        const firstChild = children[i].childNodes[0];
        if (!(0, _element.isHTMLElement)(firstChild)) {
            continue;
        }
        if (isRaised) {
            firstChild.style.height = `${headerHeight}px`;
        } else if (firstChild.style.height !== '') {
            firstChild.style.height = '';
        }
    }
}
function syncOversizedColumnHeadersWithFrozenOverlays(table) {
    const wtOverlays = table.deps.getWtOverlays();
    // Cheapest possible bail-out first: with no frozen columns the corner overlays are not cloned,
    // so the overwhelmingly common (non-frozen) grids pay only a couple of property reads per draw.
    const startCornerThead = wtOverlays.topInlineStartCornerOverlay?.clone?.wtTable?.THEAD;
    const endCornerThead = wtOverlays.topInlineEndCornerOverlay?.needFullRender ? wtOverlays.topInlineEndCornerOverlay.clone?.wtTable?.THEAD : undefined;
    if (!startCornerThead && !endCornerThead) {
        return;
    }
    const columnHeaders = table.wtSettings.getSetting('columnHeaders');
    if (!columnHeaders.length) {
        return;
    }
    const cornerTheads = [
        startCornerThead,
        endCornerThead
    ];
    // The master and the top overlay never render the frozen columns' headers.
    const targetTheads = [
        table.THEAD,
        wtOverlays.topOverlay?.clone?.wtTable?.THEAD
    ];
    if (endCornerThead && startCornerThead && wtOverlays.topInlineStartCornerOverlay.needFullRender) {
        // Two frozen sides: the shorter side is brought up to the taller one as well - both its corner and
        // the clone beside it, which render the same headers and so have the same natural height.
        targetTheads.push(startCornerThead, wtOverlays.inlineStartOverlay?.clone?.wtTable?.THEAD, endCornerThead, wtOverlays.inlineEndOverlay?.clone?.wtTable?.THEAD);
    }
    const { geometryReader } = table.deps;
    // Sub-pixel tolerance to avoid rewriting heights on floating-point jitter while still
    // catching the fractional gaps (e.g. ~0.33px at 75% zoom) that read as a 1px shift.
    const epsilon = 0.1;
    for(let i = 0, len = columnHeaders.length; i < len; i++){
        const cornerRowHeight = cornerTheads.reduce((tallest, thead)=>{
            const cornerChild = thead?.childNodes[i];
            return (0, _element.isHTMLElement)(cornerChild) ? Math.max(tallest, geometryReader.getBoundingClientRect(cornerChild).height) : tallest;
        }, 0);
        if (cornerRowHeight === 0) {
            continue;
        }
        targetTheads.forEach((thead)=>{
            const targetRow = thead?.childNodes[i];
            if (!(0, _element.isHTMLElement)(targetRow) || targetRow.childNodes.length === 0) {
                return;
            }
            const firstChild = targetRow.childNodes[0];
            if (!(0, _element.isHTMLElement)(firstChild)) {
                return;
            }
            const targetRowHeight = geometryReader.getBoundingClientRect(targetRow).height;
            if (Math.abs(targetRowHeight - cornerRowHeight) > epsilon) {
                firstChild.style.height = `${cornerRowHeight}px`;
            }
        });
    }
}
/**
 * Re-applies the effective row heights to one table's already-rendered rows.
 *
 * Mirrors the final pass of `TableRenderer#render` (`render/tableRenderer.ts`), which writes the same
 * value onto the row's first cell while rendering. This is the out-of-render path, for a height that
 * became known only after this table had rendered.
 *
 * @param {Table} table The table (master or clone) whose rendered rows are re-sized.
 */ function applyRowHeightsToRenderedRows(table) {
    const { TBODY, rowFilter } = table;
    if (!TBODY || !rowFilter) {
        return;
    }
    const borderBoxSizing = table.wtSettings.getSetting('stylesHandler').areCellsBorderBox();
    const firstRowTopBorder = (0, _boxModel.firstRowDrawsTopBorder)(table.THEAD);
    const renderedRows = TBODY.childNodes;
    // Once per call rather than once per row (see `RowUtils#mayHaveExactRows`).
    const mayHaveExactRows = table.rowUtils.mayHaveExactRows();
    for(let renderedRowIndex = 0; renderedRowIndex < renderedRows.length; renderedRowIndex++){
        const TR = renderedRows[renderedRowIndex];
        if (!(0, _element.isHTMLElement)(TR)) {
            continue;
        }
        const sourceRowIndex = rowFilter.renderedToSource(renderedRowIndex);
        const isExact = mayHaveExactRows && table.rowUtils.isExact(sourceRowIndex);
        (0, _exactRowHeight.applyRowHeight)(TR, table.rowUtils.getHeightByOverlayName(sourceRowIndex, table.name, isExact), isExact, borderBoxSizing, table.rowUtils, sourceRowIndex, renderedRowIndex === 0 && firstRowTopBorder);
    }
}
function shouldSyncOversizedRowsWithFrozenOverlays(table) {
    const { wtSettings } = table;
    return !wtSettings.getSetting('externalRowCalculator') && isFrozenColumnBandOutsideMasterBand(wtSettings, table.getFirstRenderedColumn(), table.getLastRenderedColumn());
}
function isFrozenColumnBandOutsideMasterBand(wtSettings, firstRenderedColumn, lastRenderedColumn) {
    if (wtSettings.getSetting('fixedColumnsStart') && firstRenderedColumn > 0) {
        return true;
    }
    return !!wtSettings.getSetting('fixedColumnsEnd') && lastRenderedColumn < wtSettings.getSetting('totalColumns') - 1;
}
function syncOversizedRowsWithFrozenOverlays(table, wipedFrozenRows) {
    const wtOverlays = table.deps.getWtOverlays();
    // Cheapest question first — three settings reads — so a grid with no frozen columns never pays
    // for the overlay lookups and the list build below.
    const shouldSync = shouldSyncOversizedRowsWithFrozenOverlays(table);
    // Only overlays that actually rendered their band in THIS draw may be measured. `Overlay#refresh`
    // is a no-op when `needFullRender` is false, and a skipped clone still owns the DOM of whatever it
    // rendered last — measuring that would record a previous draw's heights and mark them
    // frozen-derived. The master's own pass has this guarantee structurally (`renderCellBand` measures
    // only the table it just rendered); here it has to be asked for.
    const frozenTables = shouldSync ? [
        wtOverlays.inlineStartOverlay,
        wtOverlays.topInlineStartCornerOverlay,
        wtOverlays.bottomInlineStartCornerOverlay,
        wtOverlays.inlineEndOverlay,
        wtOverlays.topInlineEndCornerOverlay,
        wtOverlays.bottomInlineEndCornerOverlay
    ].filter((overlay)=>overlay?.needFullRender).map((overlay)=>overlay?.clone?.wtTable).filter((frozenTable)=>!!frozenTable?.TBODY) : [];
    const settleWipedRows = ()=>{
        // Rows nothing re-detected shrank back to their provided height.
        if (wipedFrozenRows !== undefined && wipedFrozenRows.size > 0) {
            table.deps.getWtViewport().invalidateRowHeightCache();
            return true;
        }
        return false;
    };
    // Drops a row-height cache that was built while the frozen-derived records were cleared, i.e.
    // missing every one of their heights. The bottom clone reaches this: it renders and measures
    // inside `wtOverlays.refresh()`, so an invalidation of its own lands mid-window and the next
    // read rebuilds from an `oversizedRows` the frozen rows are not in yet. Nothing else would ever
    // correct it — the records come back unchanged, so no invalidation follows them — and the result
    // is a scrollbar too short to reach the end of the grid with every rendered row still correct.
    //
    // Must run AFTER the records are back, so whatever rebuilds next sees them.
    const dropStaleRowCacheBuild = ()=>{
        const wtViewport = table.deps.getWtViewport();
        if (wipedFrozenRows === undefined || wtViewport.rowHeightCache.buildSeq === wtViewport.frozenClearRowCacheBuildSeq) {
            return false;
        }
        wtViewport.invalidateRowHeightCache();
        return true;
    };
    if (!shouldSync || frozenTables.length === 0) {
        // `settleWipedRows` first: it invalidates too, and both must be evaluated.
        const settled = settleWipedRows();
        if (dropStaleRowCacheBuild() || settled) {
            // The heights changed after `wtOverlays.refresh()` sized the elements for this draw.
            wtOverlays.adjustElementsSize();
            return true;
        }
        return false;
    }
    // Exactly the rows these tables measured taller than what was already known — i.e. the heights
    // that came from a frozen column. A row that is tall for a reason the master renders is NOT in
    // here, and must not be: the frozen overlays could never re-detect it, so marking it
    // frozen-derived would make the next draw read it as shrunk and drop it.
    const recordedRows = new Set();
    let heightsChanged = false;
    frozenTables.forEach((frozenTable)=>{
        // `deferShrinkDetection`: each table sees only its own slice of the band, so a record it cannot
        // re-detect may simply belong to one of the others. `settleWipedRows` concludes once, below.
        heightsChanged = markOversizedRows(frozenTable, wipedFrozenRows, {
            deferShrinkDetection: true,
            recordedRows
        }) || heightsChanged;
    });
    const { frozenOversizedRows } = table.deps.getWtViewport();
    recordedRows.forEach((sourceRow)=>frozenOversizedRows.add(sourceRow));
    heightsChanged = settleWipedRows() || heightsChanged;
    // The records are back, so a rebuild from here on is complete. Evaluated on its own line rather
    // than folded into `heightsChanged`: a stale build needs the elements re-sized, but none of the
    // per-row height re-writes that a genuine height change needs.
    const hadStaleRowCacheBuild = dropStaleRowCacheBuild();
    // The top and bottom clones render inside `wtOverlays.refresh()` — AFTER
    // `resetFrozenOversizedRows` cleared the records — so they need the correction on every draw that
    // has one. (With no frozen rows configured these clones carry no body rows, so this costs nothing
    // on an ordinary frozen-columns grid.)
    //
    // In steady state the master is deliberately NOT here: it rendered BEFORE the clear, so it already
    // has the right heights, and re-writing every row each draw would be a per-row DOM write for
    // nothing.
    // The frozen tables are here for the same reason: they rendered AFTER the clear, so at their
    // natural height — which is not the recorded height for a row sitting at the band boundary, where
    // the first <tr> adds 1px of border on top of its content. The master rendered before the clear,
    // with the record, so it does not have that pixel; leaving the two as rendered puts them 1px apart
    // and every row below with them, intermittently, as the boundary moves. Writing to them cannot
    // ratchet — the next draw clears the records and re-renders them before measuring again.
    const reapplyTargets = [
        wtOverlays.topOverlay?.clone?.wtTable,
        wtOverlays.bottomOverlay?.clone?.wtTable,
        ...frozenTables
    ];
    if (heightsChanged) {
        // A frozen height appeared or disappeared. Release the master first: one that just went away is
        // still forced onto its rows. Then re-measure it — the row may STILL be tall for a reason the
        // master renders, which its own pass earlier in this draw could not see because at that point it
        // was measuring the frozen height. Without this the row collapses to the frozen overlays' short
        // natural height while the master keeps its own tall content, i.e. the very misalignment this
        // whole sync exists to prevent.
        applyRowHeightsToRenderedRows(table);
        const masterRecordedRows = new Set();
        markOversizedRows(table, undefined, {
            recordedRows: masterRecordedRows
        });
        // Whatever the master just recorded, it out-measured the frozen height — its own content is the
        // taller one, so the record is the master's to own and hand back. Leaving it marked
        // frozen-derived costs nothing visible and never settles: the next draw's
        // `resetFrozenOversizedRows` clears a height only the master can recreate, the frozen pass
        // re-records its own shorter one, the master out-measures it again, and both invalidate the
        // row-height cache on every draw for as long as both cells stay oversized.
        masterRecordedRows.forEach((sourceRow)=>frozenOversizedRows.delete(sourceRow));
        // The master joins the re-apply only if that re-measure actually recorded something; otherwise
        // the release above already left it at the right height, and a second full pass over its rows
        // would write every one of them for nothing.
        if (masterRecordedRows.size > 0) {
            reapplyTargets.push(table);
        }
    }
    if (recordedRows.size > 0 || heightsChanged) {
        // The master joins on any draw that has a frozen record, not only a changed one. The record is
        // whatever the frozen overlay just measured, and at the band boundary that is 1px more than the
        // master rendered with — a difference the cache-invalidation tolerance deliberately ignores, so
        // nothing else would bring the two together. Re-applying cannot ratchet: it writes the record,
        // it does not measure.
        if (!reapplyTargets.includes(table)) {
            reapplyTargets.push(table);
        }
        reapplyTargets.forEach((target)=>{
            if (target) {
                applyRowHeightsToRenderedRows(target);
            }
        });
    }
    if (heightsChanged || hadStaleRowCacheBuild) {
        // The summed row heights behind the scrollbar changed after `wtOverlays.refresh()` sized the
        // elements for this draw, so that sizing is stale. Gated on a real change: `adjustElementsSize`
        // walks every column (`sumCellSizes` must stay a live walk) and resizes three overlays.
        wtOverlays.adjustElementsSize();
        return true;
    }
    return false;
}
function resetOversizedRows(table, fromVisibleRow = 0) {
    const { wtSettings } = table;
    const wtViewport = table.deps.getWtViewport();
    if (!table.isMaster && !table.is(_overlay.CLONE_BOTTOM)) {
        return undefined;
    }
    if (wtSettings.getSetting('externalRowCalculator')) {
        return undefined;
    }
    const rowsToRender = table.getRenderedRowsCount();
    const wipedOversizedRows = new Map();
    // Reset the oversized row cache for rendered rows (only from `fromVisibleRow` on when a refill
    // pass repaints and re-measures just the rows it appended — the rows before it keep the records
    // the previous pass just verified).
    for(let visibleRowIndex = fromVisibleRow; visibleRowIndex < rowsToRender; visibleRowIndex++){
        const sourceRow = table.rowFilter.renderedToSource(visibleRowIndex);
        const previousHeight = wtViewport.oversizedRows?.[sourceRow];
        // A frozen-derived record is exempt: this table does not render the column the height came from,
        // so it could not put the record back, and the row-height cache and the viewport calculators are
        // both built from this map before the frozen overlays have even rendered.
        // `resetFrozenOversizedRows` clears these later in the draw instead.
        if (previousHeight && !wtViewport.frozenOversizedRows.has(sourceRow)) {
            wipedOversizedRows.set(sourceRow, previousHeight);
            delete wtViewport.oversizedRows[sourceRow];
        }
    }
    return wipedOversizedRows;
}
function resetFrozenOversizedRows(table) {
    const wtViewport = table.deps.getWtViewport();
    const { frozenOversizedRows } = wtViewport;
    if (frozenOversizedRows.size === 0) {
        return undefined;
    }
    // The window where `oversizedRows` is short of every frozen-derived height opens here. Anything
    // that builds the row-height cache before the sync closes it gets a prefix sum missing them all.
    wtViewport.frozenClearRowCacheBuildSeq = wtViewport.rowHeightCache.buildSeq;
    const { wtSettings } = table;
    const wipedRows = new Map();
    const clear = (sourceRow)=>{
        if (!frozenOversizedRows.has(sourceRow)) {
            return;
        }
        const previousHeight = wtViewport.oversizedRows[sourceRow];
        if (previousHeight !== undefined) {
            wipedRows.set(sourceRow, previousHeight);
        }
        delete wtViewport.oversizedRows[sourceRow];
        frozenOversizedRows.delete(sourceRow);
    };
    const rowsToRender = table.getRenderedRowsCount();
    for(let renderedRowIndex = 0; renderedRowIndex < rowsToRender; renderedRowIndex++){
        clear(table.rowFilter.renderedToSource(renderedRowIndex));
    }
    const totalRows = wtSettings.getSetting('totalRows');
    const fixedRowsTop = wtSettings.getSetting('fixedRowsTop');
    const fixedRowsBottom = wtSettings.getSetting('fixedRowsBottom');
    for(let row = 0; row < fixedRowsTop; row++){
        clear(row);
    }
    for(let row = Math.max(0, totalRows - fixedRowsBottom); row < totalRows; row++){
        clear(row);
    }
    return wipedRows;
}
/**
 * Reads the height a row was laid out at, from its computed style, on the layout grid.
 *
 * @param {Table} table The table the row belongs to.
 * @param {HTMLElement} element The row header cell, or the row when it has none.
 * @param {number} roundedHeight The whole-pixel height read from the same element.
 * @returns {number}
 */ function readUsedRowHeight(table, element, roundedHeight) {
    return (0, _layoutUnit.resolveFractionalHeight)(table.deps.geometryReader.getComputedStyle(element).height, roundedHeight, // Reported by the engine, and `1` where an engine does not report it. It is not a layout read.
    element.currentCSSZoom ?? 1);
}
function markOversizedRows(table, wipedOversizedRows, { deferShrinkDetection = false, recordedRows, fromVisibleRow = 0 } = {}) {
    if (table.wtSettings.getSetting('externalRowCalculator')) {
        return false;
    }
    // Bound by what is IN the DOM, not by `getRenderedRowsCount()`: this loop reads a TR per row, and
    // the two counts can differ mid-draw — a bottom clone measured from `syncScrollPositions` has
    // fewer TRs than its calculator reports, and a calculator-bound loop threw on the missing TR
    // (`Cannot read properties of undefined (reading 'querySelector')`, the full E2E suite). The wipe in
    // `resetOversizedRows` runs BEFORE the render, so it can only use the calculator count; after a
    // normal render the TBODY holds exactly that many TRs and the two agree, and a windowed call comes
    // only from the refill, right after such a render. A row wiped but not visited here reads as a
    // shrink and drops the row-height cache — a wasted rebuild, never a wrong height.
    let rowCount = table.TBODY.childNodes.length;
    // A windowed measure never takes the whole-band fast path below: that path reads the TBODY's
    // height, and the rows before the window are not this call's to judge.
    const measuresWholeBand = fromVisibleRow === 0;
    const stylesHandler = table.wtSettings.getSetting('stylesHandler');
    const { rowUtils } = table;
    // A uniform exact band has nothing to measure: every row is pinned at its provided height and its
    // content is clipped, so the DOM can never be taller than the records. Decided before the
    // geometry read so the band pays no reflow, and needed on its own: the uniform fast path below
    // compares the band against the DEFAULT height, which an exact band never matches. One row can
    // stand for the band only when BOTH the sizes and the mode are uniform — `isUniform()` describes
    // the size source alone, and a per-row mode could leave a floor row in the band unmeasured.
    // Asked once for the whole band rather than once per row: `false` means no row can be exact, so
    // the per-row probe in the walk below is skipped entirely — the default configuration.
    const mayHaveExactRows = rowUtils.mayHaveExactRows();
    const isExactBand = mayHaveExactRows && rowCount > 0 && table.deps.rowSizeSource.isUniform() && table.deps.rowSizeSource.isModeUniform() && rowUtils.isExact(table.rowFilter.renderedToSource(0));
    // Whether THIS table's first rendered `<tr>` draws its own 1px `border-top` (see `firstRowDrawsTopBorder`).
    const drawsFirstRowTopBorder = (0, _boxModel.firstRowDrawsTopBorder)(table.THEAD);
    const expectedTableHeight = rowCount * stylesHandler.getDefaultRowHeight();
    const borderBoxSizing = stylesHandler.areCellsBorderBox();
    const rowHeightFn = borderBoxSizing ? (element)=>table.deps.geometryReader.outerHeight(element) : (element)=>table.deps.geometryReader.innerHeight(element);
    const borderCompensation = borderBoxSizing ? 0 : 1;
    const firstRowBorderCompensation = borderBoxSizing && drawsFirstRowTopBorder ? 1 : 0;
    let previousRowHeight;
    let rowCurrentHeight;
    let sourceRowIndex;
    let currentTr;
    let rowHeader;
    let usedHeight;
    // Compared with a sub-pixel tolerance, not `===`. The default row height is fractional below 100%
    // zoom (`StylesHandler#getDefaultRowHeight`, issue #6280) while `actualTableHeight` comes from an
    // integer `clientHeight`, so an exact match is unreachable there and this fast path would be dead
    // for every user below 100% — walking every rendered row on every draw, however uniform the grid.
    // Strictly-less-than-1 keeps a genuinely oversized row (>= 1px) falling through to the walk. One
    // expression decides the fast path: a windowed measure never takes it (the TBODY height describes
    // rows this call does not judge), an exact band always does, and everything else reads the TBODY
    // — inside the branch, so a windowed call pays no layout read.
    const isUniformHeight = measuresWholeBand && (isExactBand || Math.abs(expectedTableHeight - (table.deps.geometryReader.innerHeight(table.TBODY) - (drawsFirstRowTopBorder ? 1 : 0))) < 1);
    if (isUniformHeight && !table.wtSettings.getSetting('fixedRowsBottom')) {
        // If the actual table height equals rowCount * default single row height, no row is oversized -> no need to iterate over them.
        // Rows that WERE oversized before this render shrank back to the default height, so their
        // cached heights are stale and the row-height cache must still be dropped.
        if (!deferShrinkDetection && wipedOversizedRows !== undefined && wipedOversizedRows.size > 0) {
            table.deps.getWtViewport().invalidateRowHeightCache();
            return true;
        }
        return false;
    }
    const wtViewport = table.deps.getWtViewport();
    let hasChanges = false;
    while(rowCount > fromVisibleRow){
        rowCount -= 1;
        sourceRowIndex = table.rowFilter.renderedToSource(rowCount);
        // An exact row is never raised by what it renders — its content is clipped to the provided
        // height. A record it may still hold (from before it became exact) stays wiped, so the
        // shrink detection below reports the change.
        if (mayHaveExactRows && rowUtils.isExact(sourceRowIndex)) {
            continue; // eslint-disable-line no-continue
        }
        previousRowHeight = table.getRowHeight(sourceRowIndex);
        currentTr = table.getTrForRow(sourceRowIndex);
        rowHeader = currentTr.querySelector('th');
        // Use the rendered row index (rowCount === 0 is always the first <tr> in this tbody),
        // not the source row index (which would be wrong for clones whose first rendered row
        // has a different source index). The tr:first-child CSS rule gives a tbody's first <tr>
        // border-top: 1px whatever its source identity — but only in a table that renders no head
        // row, which `firstRowBorderCompensation` already accounts for.
        const topBorderCompensation = rowCount === 0 ? firstRowBorderCompensation : 0;
        if (rowHeader) {
            rowCurrentHeight = rowHeightFn(rowHeader);
        } else {
            rowCurrentHeight = rowHeightFn(currentTr) - borderCompensation;
        }
        // `rowCurrentHeight` is a whole pixel, and the height it is compared with and the height that is
        // recorded are not: a row that is `118.27px` tall reads `118`, and a record of `118` written on the
        // row-header clone leaves that row `0.27px` short, with the error stacking per row. A row that
        // already has a height to compare with (a floor, a surviving frozen-derived record) is therefore
        // judged on the height the browser laid it out at, read from the computed style. A row is read only
        // when the whole pixel cannot decide it: a height a pixel or more above the row is no floor for it.
        usedHeight = undefined;
        if (borderBoxSizing && previousRowHeight !== undefined && previousRowHeight < rowCurrentHeight + 1) {
            usedHeight = readUsedRowHeight(table, rowHeader ?? currentTr, rowCurrentHeight);
        }
        if (!previousRowHeight && stylesHandler.getDefaultRowHeight() < rowCurrentHeight - topBorderCompensation || previousRowHeight !== undefined && (borderBoxSizing ? (0, _layoutUnit.isHeightBelow)(previousRowHeight, usedHeight ?? rowCurrentHeight) : previousRowHeight < rowCurrentHeight)) {
            if (!borderBoxSizing) {
                rowCurrentHeight += 1;
            } else {
                // Content-box cells keep the whole pixel: their `clientHeight` read and the `+ 1` above have no
                // computed-style twin. A border-box row takes the height read above, or reads it now when it
                // had no height to compare with.
                rowCurrentHeight = usedHeight ?? readUsedRowHeight(table, rowHeader ?? currentTr, rowCurrentHeight);
            }
            wtViewport.oversizedRows[sourceRowIndex] = rowCurrentHeight;
            recordedRows?.add(sourceRowIndex);
            const wipedHeight = wipedOversizedRows?.get(sourceRowIndex);
            // Re-detecting the height that was already recorded before this render is not a change —
            // the row-height cache still holds the correct value. A ±1px difference is the
            // first-rendered-row border compensation flipping as the band boundary moves (the same
            // row measures 1px taller while it is the band's first <tr>, see the `tr:first-child`
            // compensation above); `Viewport#sumRowHeights` re-reads the boundary rows live for
            // exactly this reason, so it is measurement noise, not a content change.
            //
            // This tolerance is load-bearing for PERFORMANCE and must not be tightened: at the boundary
            // the measured value alternates between the two, so counting 1px as a change invalidates the
            // row-height cache on every single draw for as long as the row sits there. The DOM side of the
            // flip is handled separately, by re-applying the current record to every table below.
            //
            // Since DEV-2786 the flip only happens on a table with NO head row of its own: there the
            // border is the grid's top frame and still moves with the band. A table that renders a
            // column header hands that gridline to the header at every scroll position, so its first
            // row's height no longer depends on where the band starts and this tolerance costs it
            // nothing. Narrowing it to that case would still be wrong - it is per table, and the
            // headerless one has to keep it.
            if (wipedHeight === undefined || Math.abs(rowCurrentHeight - wipedHeight) > 1) {
                hasChanges = true;
            }
            wipedOversizedRows?.delete(sourceRowIndex);
        }
    }
    // Any wiped record not re-detected above belongs to a row that shrank back to its provided
    // height — a height change, even though no new record was written. Unless the caller deferred:
    // then the leftovers may simply be rows this table does not render, and it settles them.
    if (!deferShrinkDetection && wipedOversizedRows !== undefined && wipedOversizedRows.size > 0) {
        hasChanges = true;
    }
    if (hasChanges) {
        // Go through the Viewport method (not `rowHeightCache.invalidate()` directly) so the per-draw
        // layout snapshot is dropped too — otherwise later snapshot readers in the same draw would use
        // the pre-measurement scrollbar state after the content height changed.
        wtViewport.invalidateRowHeightCache();
    }
    return hasChanges;
}
