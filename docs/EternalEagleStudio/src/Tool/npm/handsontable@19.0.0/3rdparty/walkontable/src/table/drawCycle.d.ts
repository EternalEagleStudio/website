import type Table from './baseTable';
import type { ViewportBand } from '../viewport/calculatorFactory';
/**
 * Per-draw mutable scratch shared by the phase functions of a single draw. It also captures the
 * settings that must be read at their PRE-hook timing: `rowHeaders`/`columnHeaders` are read here,
 * before the `beforeDraw` hook fires, and the cell render below must use these captured values —
 * reading them fresh after the hook would pick up a hook mutation and change the rendered output.
 */
interface DrawContext {
    /** Starts at the `fastDraw` argument; only the master begin-layout phase can downgrade it. */
    runFastDraw: boolean;
    /** Default `true`; only the master `beforeDraw`/`skipRender` gate writes `false`. */
    performRedraw: boolean;
    /**
     * Whether this draw runs the frozen-column row sync. Decided once, before the master renders, and
     * read again when the frozen records are cleared and measured, so the two can never disagree.
     */
    syncFrozenRows: boolean;
    /**
     * The host's `renderEpoch` setting when this draw started — before pass 1 rendered anything. The
     * row-band refill compares the live value against it before taking a paint window, so a
     * structural change made from inside ANY render hook of this draw (pass 1's included) drops the
     * window. Snapshotting it later, per pass, would put such a change on both sides of the compare.
     */
    renderEpochAtDrawStart: number;
    rowHeaders: Function[];
    columnHeaders: Function[];
    rowHeadersCount: number;
    columnHeadersCount: number;
}
/**
 * Runs one draw of a Walkontable table. Dispatches to the master or the overlay-clone cycle by
 * instance role. Both cycles are free functions over the table's public surface + `get deps()`
 * (never `#deps`), exactly like the `cellAccess`/`domScaffold` mixins — so the draw orchestration
 * lives outside the `Table` class while the measurement/query methods it calls stay on it.
 *
 * Behavior is byte-identical to the previous single `Table.draw()`: the master cycle keeps every
 * step in its original order, and the clone cycle is the strict subset a clone executed (a clone
 * never has a begin-layout phase, never fires the view hooks, and never runs the fixed-position
 * pass).
 *
 * @param {Table} table The table instance (master or an overlay clone).
 * @param {boolean} fastDraw If `true`, try to only reposition rather than re-render cells.
 */
export declare function runDrawCycle(table: Table, fastDraw: boolean): void;
/**
 * Whether an overlay clone takes part in the row recycling. Only the inline-start and inline-end
 * clones do: their rows are the master's rows, so a vertical scroll moves its band the same way. The top and bottom
 * clones and their corners hold the frozen rows, which never scroll; the bottom clone's band offset
 * still moves in renderable space when rows are hidden or trimmed, and a rotation there would be a
 * move inside a band that never scrolls. Those clones keep the stationary elements and, with them,
 * the full band identity for `shouldPaintCell`.
 *
 * Exported for unit tests only (`test/unit/table/drawCycle.unit.js`).
 *
 * @param {string} cloneName The clone's overlay name (`Table#name`).
 * @returns {boolean}
 */
export declare function recyclesRowsOnClone(cloneName: string): boolean;
/**
 * What the previous refill pass (or pass 1) rendered, as far as the paint window needs to know.
 */
interface PreviousRenderedBand {
    /**
     * How many rows the previous pass rendered (`getRenderedRowsCount()`).
     */
    rowsCount: number;
    /**
     * The first rendered column of the previous pass' column band.
     */
    startColumn: number;
    /**
     * How many columns the previous pass rendered.
     */
    columnsCount: number;
    /**
     * The host's `renderEpoch` setting when this DRAW started (`DrawContext#renderEpochAtDrawStart`),
     * before pass 1 rendered — not when the previous pass did, or a structural change from one of
     * that pass' render hooks would already be on both sides of the compare.
     */
    renderEpoch: number;
}
/**
 * Decides how much of the band a refill pass has to repaint, as the visible row index the paint
 * starts from (`0` = the whole band). The band the pass renders is the union of the previous band
 * and the proposal, so the rows the previous pass rendered are already correct in the DOM — but the
 * TR and TD nodes are reused in place by visible index, so skipping them is only sound while each
 * node still holds the same source cell. Four things break that, and each falls back to a full
 * repaint: the band's START row moved (every TR now holds a different source row); the column band
 * moved or resized (`createCalculators(false)` recomputes both axes, and pass 1's columns overscan
 * is not re-applied — every TD would hold a different source column); the host's `renderEpoch`
 * advanced since the DRAW started (a structural change from inside any render hook of this draw,
 * pass 1's included, that kept the column count and start — e.g. a reorder or a hide); or the band
 * renders a merged cell (see {@link rendersMergedCells}).
 *
 * `previousStartRow` is the render calculator's start row (the first rendered row of the band, in
 * Walkontable's gapless row space), not a Handsontable source or visual index.
 *
 * Exported for unit tests only (`test/unit/table/drawCycle.unit.js`).
 *
 * @param {Table} table The master table, after the refill's recompute assigned the new band.
 * @param {number} previousStartRow The render calculator's start row of the band the previous pass rendered.
 * @param {PreviousRenderedBand} previousBand What the previous pass rendered.
 * @returns {number} The first visible row to repaint; `0` repaints the whole band.
 */
export declare function resolveRefillPaintWindow(table: Table, previousStartRow: number, previousBand: PreviousRenderedBand): number;
/**
 * Whether a refill pass would render with a frozen-column sync decision different from the one this
 * draw already acted on. `ctx.syncFrozenRows` is a function of the master's first rendered column
 * (`shouldSyncOversizedRowsWithFrozenOverlays`), captured from THIS draw's pass-1 column band —
 * the one `createCalculators` assigned before the first `renderCellBand`, columns overscan
 * included. That timing is what this guard relies on, so do not move the capture: pass 1's band
 * got the columns overscan, which the refill's `createCalculators(false)` (no `stationaryBands`)
 * does not re-apply, so the recomputed band can start past column 0 where the captured one
 * started at 0. Rendering with that mismatch is destructive when the flag was captured
 * `false`: `releaseFrozenOversizedRows()` already ran, so the refill's `resetOversizedRows` would
 * wipe frozen-tall records with no exemption left, on a master that no longer renders the frozen
 * columns and therefore can never re-measure them. The refill declines the pass on any disagreement
 * (the opposite direction merely leaves the records one draw staler, but a declined pass is the
 * pre-fix behavior either way and settles on the next draw).
 *
 * The column proposal here is prediction, not assignment: `createColumnsCalculator` builds the same
 * band `createCalculators(false)` would assign, without touching the viewport's calculators. For
 * the prediction to match, it must read the same row-header width the assignment will: on the
 * legacy measured path the column band's width is `getViewportWidth()` minus `getRowHeaderWidth()`,
 * and `createCalculators(false)` resets that memo (inside `createRowsCalculator`) and re-measures the
 * TH, while a propose-only build deliberately does not. A row-header width that moved during this
 * render would therefore land the predicted `startColumn` on the other side of 0 from the assigned
 * one — the very mismatch this guard exists to stop. So the guard resets the memo itself before
 * predicting. The memo re-measures lazily on the next read, so the accept path pays one extra TH
 * measure and a declined pass pays it on the next `getRowHeaderWidth()` read; both only with
 * `fixedColumnsStart` set. (On the snapshot path the width comes from the per-draw `LayoutSnapshot`,
 * which neither build re-derives, so prediction and assignment agree there regardless.)
 * `externalRowCalculator` needs no re-check — the refill only runs when `markOversizedRows`
 * reported a change, which it never does with that setting on.
 *
 * Exported for unit tests only (`test/unit/table/drawCycle.unit.js`); nothing outside this module
 * calls it.
 *
 * The disagreeing branch is untested by design, not by omission: staging it needs a SCROLL-driven
 * draw whose columns overscan lands the pass-1 band at column 0 (natural `startColumn` 1..8, moving
 * toward the inline start, uniform widths, 'auto' offset) on the same draw a row shrinks, and the
 * Jasmine harness cannot force that alignment deterministically. The agreeing path is covered by
 * the `fixedColumnsStart` refill spec in `test/spec/table.spec.js`.
 *
 * @param {Table} table The master table.
 * @param {DrawContext} ctx The per-draw scratch (supplies the captured `syncFrozenRows` flag).
 * @param {ViewportBand} renderBand The viewport band the refill's proposals read.
 * @returns {boolean} `true` when the pass must be declined.
 */
export declare function refillDisagreesWithFrozenColumnSync(table: Table, ctx: DrawContext, renderBand: ViewportBand): boolean;
export {};
