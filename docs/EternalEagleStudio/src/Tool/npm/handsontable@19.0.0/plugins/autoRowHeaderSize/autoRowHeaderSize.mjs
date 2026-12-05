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
import GhostTable from '../../utils/ghostTable.mjs';
import SamplesGenerator from '../../utils/samplesGenerator.mjs';
import { DEFAULT_COLUMN_WIDTH } from '../../3rdparty/walkontable/src/index.mjs';
import { cancelIdleTask, requestIdleTask } from '../../helpers/feature.mjs';
import { isPercentValue } from '../../helpers/string.mjs';
import { valueAccordingPercent } from '../../helpers/number.mjs';
import { FONT_REMEASURE_ORDER_INDEX } from '../../core/fontLoad.mjs';
import { LICENSE } from './feature.generated.mjs';
export const PLUGIN_KEY = 'autoRowHeaderSize';
export const PLUGIN_PRIORITY = 45;
var /**
   * Instance of {@link GhostTable} used to measure the row headers off-screen. Private: how the
   * measuring is done is not part of what this plugin offers.
   *
   * @type {GhostTable}
   */ _ghostTable = /*#__PURE__*/ new WeakMap(), /**
   * Instance of {@link SamplesGenerator} used to reduce the row headers down to the few labels
   * worth rendering. It buckets them by label length and keeps a handful per bucket, so the DOM
   * work stays flat however many rows there are.
   *
   * @type {SamplesGenerator}
   */ _samplesGenerator = /*#__PURE__*/ new WeakMap(), /**
   * Reads the label of the level currently being sampled. Swapped per level while sweeping,
   * because each row header draws its own text and has to be bucketed by its own lengths.
   *
   * @type {Function}
   */ _readLabel = /*#__PURE__*/ new WeakMap(), /**
   * The one cell the label reads borrow. Reusing it keeps a sweep from creating an element per row.
   *
   * @type {HTMLTableCellElement|null}
   */ _labelProbe = /*#__PURE__*/ new WeakMap(), /**
   * The width of each row header level as currently reported to the grid, or `null` before the
   * first measurement.
   *
   * @type {number[]|null}
   */ _cachedWidths = /*#__PURE__*/ new WeakMap(), /**
   * The same widths with the default column width applied as a floor - what the hook hands back.
   *
   * Kept alongside rather than computed per call: the hook runs for the master table and every
   * overlay clone on every draw, and the answer only moves when the measurement does.
   *
   * @type {number[]|null}
   */ _flooredWidths = /*#__PURE__*/ new WeakMap(), /**
   * What the reported widths belong to, as `visible,rendered,levels`.
   *
   * All three are needed. The visible count catches rows being added, removed or trimmed. The
   * rendered count catches rows being hidden and shown again, which leaves the visible count
   * untouched - so without it a label that was hidden during the first measurement would stay
   * unmeasured after it reappears, and its header would keep clipping. The level count catches a
   * renderer being added or dropped by the hook: measuring fewer levels than the draw renders makes
   * this answer a plain number, which `ColumnUtils` then writes to every level. A change to any of
   * them mid-sweep restarts the sweep, so hiding a row while one is running heals itself.
   *
   * @type {string}
   */ _cachedRowCounts = /*#__PURE__*/ new WeakMap(), /**
   * `true` while rows are still being read in the browser's idle time.
   *
   * @type {boolean}
   */ _inProgress = /*#__PURE__*/ new WeakMap(), /**
   * The label buckets the sweep in progress has filled so far, one map per level.
   *
   * @type {Map[]|null}
   */ _sweepSamples = /*#__PURE__*/ new WeakMap(), /**
   * The renderers the sweep in progress is reading through, captured when it started.
   *
   * @type {Function[]}
   */ _sweepRenderers = /*#__PURE__*/ new WeakMap(), /**
   * Which of the sweep's renderers is the grid's own, if any - held by reference, not by position.
   *
   * @type {Function|null}
   */ _sweepGridRenderer = /*#__PURE__*/ new WeakMap(), /**
   * The next row the sweep in progress will read.
   *
   * @type {number}
   */ _sweepCursor = /*#__PURE__*/ new WeakMap(), /**
   * How many labels each level had bucketed when it was last measured. A level whose buckets have
   * not taken anything new cannot have changed width, so it does not have to be measured again.
   *
   * @type {number[]}
   */ _sweepMeasuredFrom = /*#__PURE__*/ new WeakMap(), /**
   * What the sweep last measured for each level, kept so an unchanged level can be reported again
   * without touching the DOM.
   *
   * @type {number[]}
   */ _sweepWidths = /*#__PURE__*/ new WeakMap(), /**
   * The scheduled idle chunk, or `null` when nothing is scheduled.
   *
   * @type {number|null}
   */ _idleTaskId = /*#__PURE__*/ new WeakMap(), /**
   * Guards the measurement against being re-entered by a draw it triggers itself.
   *
   * @type {boolean}
   */ _measuring = /*#__PURE__*/ new WeakMap(), /**
   * Rows whose labels have changed and still have to be measured, or `null` when there are none.
   *
   * @type {Set|null}
   */ _pendingRows = /*#__PURE__*/ new WeakMap(), /**
   * The scheduled task that measures the pending rows, or `null` when nothing is scheduled.
   *
   * @type {number|null}
   */ _pendingTaskId = /*#__PURE__*/ new WeakMap(), /**
   * Returns the width of every row header level, starting a measurement when one is due.
   *
   * @returns {number[]}
   */ _getMeasuredWidths = /*#__PURE__*/ new WeakSet(), /**
   * Records the measured widths, and the floored copy the hook answers with.
   *
   * @param {number[]|null} widths The measured width of every level, or `null` to forget them.
   */ _setWidths = /*#__PURE__*/ new WeakSet(), /**
   * Returns the row counts the reported widths are keyed on.
   *
   * @returns {string}
   */ _getRowCountsKey = /*#__PURE__*/ new WeakSet(), /**
   * Starts reading the row headers again from the top.
   *
   * The rows up to `syncLimit` are read straight away, so the first paint has a width to use. The
   * rest are left to {@link AutoRowHeaderSize#CALCULATION_STEP}-sized chunks in idle time.
   */ _startSweep = /*#__PURE__*/ new WeakSet(), /**
   * Lets go of what a finished sweep was carrying.
   */ _releaseSweep = /*#__PURE__*/ new WeakSet(), /**
   * Stops the sweep in progress and forgets what it had collected.
   */ _cancelSweep = /*#__PURE__*/ new WeakSet(), /**
   * Queues the next chunk of rows.
   */ _scheduleChunk = /*#__PURE__*/ new WeakSet(), /**
   * Reads the labels of every level for the rows from the sweep's cursor up to `lastRow`.
   *
   * @param {number} lastRow The last row to read, inclusive.
   */ _readRows = /*#__PURE__*/ new WeakSet(), /**
   * Buckets the labels one level draws for the given rows, adding to what is already bucketed.
   *
   * @param {Map} samples The buckets to add to.
   * @param {Function} renderer The renderer that fills a header cell of this level.
   * @param {object|Array} range The rows to read - a `from`/`to` range, or a list of row indexes.
   * @param {boolean} isGridRenderer Whether that renderer is the grid's own.
   */ _collectSamples = /*#__PURE__*/ new WeakSet(), /**
   * Measures whatever the sweep has bucketed so far and reports it.
   *
   * While the sweep runs a level can only widen. Reading more rows can only turn up a longer label,
   * so widening converges on the answer without the width jumping back and forth. The final call
   * is the one allowed to report a narrower width, because by then every row has been read - which
   * is what lets a header shrink again after its longest label is deleted.
   *
   * @param {boolean} isFinal Whether every row has now been read.
   * @returns {boolean} Whether the reported widths moved.
   */ _commitWidths = /*#__PURE__*/ new WeakSet(), /**
   * Counts the labels a level has kept, across all of its length buckets.
   *
   * @param {Map} samples The buckets to count.
   * @returns {number}
   */ _countBucketed = /*#__PURE__*/ new WeakSet(), /**
   * Collects the renderers that fill the row headers, one per level.
   *
   * Built the same way `TableView` builds them for the draw: the grid's own renderer first, then
   * whatever the `afterGetRowHeaderRenderers` hook appends. Collecting them here is what lets every
   * level be measured with the markup it actually renders, rather than assuming the first level's.
   *
   * @returns {Function[]}
   */ _collectRenderers = /*#__PURE__*/ new WeakSet(), /**
   * Reads the text one renderer draws for one row, without laying anything out.
   *
   * The cell is never inserted into the document, so this costs a renderer call and no reflow - the
   * same trade the first level gets for free from `getRowHeader`. One cell is reused for the whole
   * sweep: creating one per row was the single biggest cost of reading a level added through the
   * hook. It is emptied first, so a renderer that appends children does not pile them up.
   *
   * @param {Function} renderer The renderer that fills a header cell of this level.
   * @param {number} visualRow The row to read.
   * @returns {string}
   */ _readRenderedLabel = /*#__PURE__*/ new WeakSet(), /**
   * Translates a visual row into the renderable index the row header renderers are called with.
   *
   * @param {number} visualRow The row to translate.
   * @returns {number}
   */ _toRenderableRow = /*#__PURE__*/ new WeakSet(), /**
   * Renders one row header level off-screen and returns the width of its widest cell.
   *
   * @param {Map} samples The sampled rows to render.
   * @param {Function} renderer The renderer that fills a header cell of this level.
   * @param {number} headerLevel The level being measured, counting from the grid's edge.
   * @returns {number} The measured width in pixels.
   */ _measureLevel = /*#__PURE__*/ new WeakSet(), /**
   * Answers with the measured width of every row header level.
   *
   * The hook runs on every draw, so everything it does beyond reading the cache has to stay out of
   * this path.
   *
   * A single level is answered with a plain number, and several with one width per level. Both
   * shapes are understood by the two places that consume this: `ColumnUtils` indexes an array per
   * level, and `Viewport` adds the entries up to get the width of the whole row header block.
   *
   * The width the grid resolved on its own is deliberately discarded: the plugin is the one that
   * was asked to decide this width, so a `rowHeaderWidth` left over in the settings does not fight
   * it. The default column width is still the floor of every level, so a grid of short labels keeps
   * the header it has today rather than collapsing around a one-character label - the same floor
   * {@link AutoColumnSize#getColumnWidth} keeps for a data column.
   *
   * @param {number|number[]} rowHeaderWidth The width Walkontable resolved on its own.
   * @returns {number|number[]} The width to use.
   */ _onModifyRowHeaderWidth = /*#__PURE__*/ new WeakMap(), /**
   * Measures again after a change that can alter the row header labels.
   *
   * The widths already on screen are kept as the floor while the fresh sweep runs, and only its
   * final commit may report a narrower one. Throwing them away here instead would snap every header
   * back to what the first `syncLimit` rows measure and then grow it again as the chunks land -
   * exactly the jumping about that both the JSDoc and the guide promise cannot happen.
   */ _invalidate = /*#__PURE__*/ new WeakSet(), /**
   * Measures again after a change that can alter the row header labels.
   */ _onInvalidate = /*#__PURE__*/ new WeakMap(), /**
   * Widens the row headers, if the cells that just changed carry longer labels than before.
   *
   * A row header label usually has nothing to do with the cell values, but it can be built from
   * them - a data column used as the label, for instance - so a change still has to be looked at.
   * Only the rows named in the change are read, which is what keeps the cost of an edit away from
   * the size of the grid.
   *
   * The width can only grow here. Working out that it should *shrink* means finding the new longest
   * label, which no shortcut avoids, so that is left to the next full sweep.
   *
   * @param {Array} changes The `[row, prop, oldValue, newValue]` entries that were applied.
   */ _onCellsChange = /*#__PURE__*/ new WeakMap(), /**
   * Widens the row headers after a write straight to the source data.
   *
   * The same job as {@link AutoRowHeaderSize#onCellsChange}, with one difference that matters: this
   * hook reports PHYSICAL rows while `afterSetDataAtCell` reports visual ones. Feeding a physical
   * row to the label readers would measure a different row as soon as anything is sorted or moved.
   *
   * @param {Array} changes The `[row, prop, oldValue, newValue]` entries that were applied.
   */ _onSourceCellsChange = /*#__PURE__*/ new WeakMap(), /**
   * Queues the measurement of the rows whose labels have changed.
   *
   * The measuring deliberately does NOT happen in the hook. The hook runs inside the edit, with a
   * draw either under way or about to be, and a ghost table measured at that moment comes back too
   * small - so a header that should have grown silently stayed as it was. One task drains whatever
   * has collected by the time it runs, so a burst of edits costs one measurement.
   */ _schedulePendingRows = /*#__PURE__*/ new WeakSet(), /**
   * Drops a queued measurement of changed rows.
   */ _cancelPendingRows = /*#__PURE__*/ new WeakSet(), /**
   * Grows any level whose label on one of the given rows is now wider than the level itself.
   *
   * @param {number[]} rows The rows to read.
   * @returns {boolean} Whether any level grew.
   */ _widenFor = /*#__PURE__*/ new WeakSet();
/**
 * @plugin AutoRowHeaderSize
 * @class AutoRowHeaderSize
 *
 * @description
 * The `AutoRowHeaderSize` plugin sizes the row header column to its widest label.
 *
 * It completes a set. {@link AutoColumnSize} sizes a data column to its widest cell, and
 * {@link AutoRowSize} sizes a row to its tallest cell *and* the column header to its tallest
 * label. The row header's width was the one dimension nothing measured - which is why a long
 * column header makes its column grow while a long row header is simply clipped.
 *
 * Turning the plugin on is the only thing you have to do. It takes over the row header's width, so
 * any [`rowHeaderWidth`](@/api/options.md#rowheaderwidth) already set is ignored while the plugin
 * is enabled - there is no second option to keep in step.
 *
 * A grid can render more than one row header, by pushing a renderer through the
 * {@link Hooks#afterGetRowHeaderRenderers} hook. Every one of them is measured on its own, so each
 * gets exactly the width its own labels need.
 *
 * Finding the longest label means reading every row header once, so on a large grid the work is
 * split the same way {@link AutoRowSize} splits its own: the first
 * [`syncLimit`](@/api/options.md#autorowheadersize) rows are read before the first paint, and the
 * rest are swept in the browser's idle time. A header can therefore widen a moment after the grid
 * appears. It only ever widens while the sweep runs, so the width never jumps back and forth.
 *
 * The plugin is off by default, because switching it on for everyone would change the width of
 * every grid that uses custom row labels.
 *
 * @example
 * ```js
 * const hot = new Handsontable(container, {
 *   data: getData(),
 *   rowHeaders: ['Revenue', 'Cost of goods sold', 'Gross profit'],
 *   // size the row header column to the longest label
 *   autoRowHeaderSize: true,
 * });
 * ```
 */ export class AutoRowHeaderSize extends BasePlugin {
    /**
   * The plugin's setting key.
   *
   * @returns {string}
   */ static get PLUGIN_KEY() {
        return PLUGIN_KEY;
    }
    /**
   * The plugin's initialization priority.
   *
   * @returns {number}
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
   * Returns `true` so the plugin updates on every `updateSettings` call, regardless of config object contents.
   */ static get SETTING_KEYS() {
        return true;
    }
    /**
   * Returns the number of rows read before the first paint, when `syncLimit` says nothing else.
   *
   * Every existing unit test runs on fewer rows than this, so they measure synchronously and never
   * have to drive the idle sweep.
   *
   * @returns {number}
   */ static get SYNC_CALCULATION_LIMIT() {
        return 500;
    }
    /**
   * Returns the number of rows read between two checks of the chunk's time budget.
   *
   * @returns {number}
   */ static get CALCULATION_STEP() {
        return 1000;
    }
    /**
   * Returns how long one idle chunk may spend reading labels, in milliseconds.
   *
   * A row count alone would be either wasteful or unsafe: reading a label costs well under a
   * microsecond for the first header level and several times that for each level added through the
   * hook, so the same number of rows is a rounding error in one grid and a dropped frame in
   * another. Going by time keeps a chunk inside a frame either way, which matters because
   * `requestIdleCallback` is missing on some supported browsers - there the chunk runs in an
   * animation frame instead.
   *
   * @returns {number}
   */ static get CALCULATION_BUDGET() {
        return 8;
    }
    /**
   * Returns the breathing space added to every measured level, in pixels.
   *
   * The ghost table measures the cell exactly as it renders, which is a problem when a row header
   * renderer writes its text straight into the `th`: the grid's own renderer wraps the label in a
   * padded element, but a renderer pushed through the hook has no padding at all, so an exact
   * measurement leaves the longest label flush against the cell border. Rather than require every
   * renderer to style itself, the width carries a small allowance.
   *
   * @returns {number}
   */ static get MEASUREMENT_PADDING() {
        return 8;
    }
    /**
   * Returns the default settings applied when the plugin is enabled without explicit configuration.
   *
   * `null` means "leave it to the sampler", matching how the sibling auto-size plugins express the
   * same idea. Only settings this plugin actually reads are declared here.
   */ static get DEFAULT_SETTINGS() {
        return {
            samplingRatio: null,
            allowSampleDuplicates: false,
            syncLimit: AutoRowHeaderSize.SYNC_CALCULATION_LIMIT
        };
    }
    /**
   * Checks if the plugin is enabled in the handsontable settings.
   *
   * @returns {boolean}
   */ isEnabled() {
        const settings = this.hot.getSettings()[PLUGIN_KEY];
        return settings === true || typeof settings === 'object' && settings !== null;
    }
    /**
   * Enables the plugin functionality for this Handsontable instance.
   */ enablePlugin() {
        if (this.enabled) {
            return;
        }
        // Shared with AutoRowSize and AutoColumnSize so the same option name resolves the same way on
        // all three - a raw `samplingRatio` used to be stored differently by each of them.
        _class_private_field_get(this, _samplesGenerator).applySamplingOptions({
            samplingRatio: this.getSetting('samplingRatio'),
            allowDuplicates: this.getSetting('allowSampleDuplicates')
        });
        // Pinned ahead of the default order, the way {@link AutoColumnSize} pins `modifyColWidth`. This
        // handler answers with its own measurement and drops the incoming width, so it has to run
        // BEFORE the handlers that raise that width - `NestedRows` applies the room its indented tree
        // needs. Without the pin the position depends on plugin init order, and re-registering on
        // `updateSettings` moves this handler to the tail, silently discarding the tree's minimum.
        this.addHook('modifyRowHeaderWidth', _class_private_field_get(this, _onModifyRowHeaderWidth), -10);
        this.addHook('afterLoadData', _class_private_field_get(this, _onInvalidate));
        this.addHook('afterUpdateData', _class_private_field_get(this, _onInvalidate));
        this.addHook('afterCreateRow', _class_private_field_get(this, _onInvalidate));
        this.addHook('afterRemoveRow', _class_private_field_get(this, _onInvalidate));
        this.addHook('afterColumnSort', _class_private_field_get(this, _onInvalidate));
        // A theme carries its own font and cell padding, so every measured width is wrong under a new
        // one. `useTheme()` does not go through `updateSettings`, so nothing else would notice.
        this.addHook('afterSetTheme', _class_private_field_get(this, _onInvalidate));
        // A web font that loads after the headers were measured changes the width of their labels the same way.
        this.addHook('afterFontsLoad', _class_private_field_get(this, _onInvalidate), FONT_REMEASURE_ORDER_INDEX);
        // Recalculated formulas can feed a label without any cell write being reported, and the payload
        // describes engine addresses rather than rows - so the whole thing is measured again.
        this.addHook('afterFormulasValuesUpdate', _class_private_field_get(this, _onInvalidate));
        this.addHook('afterSetDataAtCell', _class_private_field_get(this, _onCellsChange));
        this.addHook('afterSetSourceDataAtCell', _class_private_field_get(this, _onSourceCellsChange));
        super.enablePlugin();
    }
    /**
   * Updates the plugin's state.
   *
   * @param {object} [newSettings] The settings passed to `updateSettings`.
   */ updatePlugin(newSettings) {
        this.clearCache();
        this.disablePlugin();
        this.enablePlugin();
        super.updatePlugin();
    }
    /**
   * Disables the plugin functionality for this Handsontable instance.
   */ disablePlugin() {
        super.disablePlugin();
        this.clearCache();
    }
    /**
   * Returns how many rows are read before the first paint.
   *
   * A plain number is taken as it is, and a percent string is resolved against the row count, the
   * way {@link AutoColumnSize} resolves its own. Anything else keeps the default, so an object
   * config that only sets `samplingRatio` still gets a measured first paint.
   *
   * @returns {number}
   */ getSyncCalculationLimit() {
        const totalRows = this.hot.countRows();
        const setting = this.getSetting('syncLimit');
        let limit = AutoRowHeaderSize.SYNC_CALCULATION_LIMIT;
        if (typeof setting === 'string' && isPercentValue(setting)) {
            limit = valueAccordingPercent(totalRows, setting);
        } else {
            const numericLimit = Number(setting);
            if (Number.isFinite(numericLimit)) {
                limit = Math.trunc(numericLimit);
            }
        }
        // A count of rows, so `syncLimit: 0` really means none are read before the first paint. It used
        // to be treated as the index of the last row to read, which read one row too many at every
        // value - including one row at zero.
        return Math.max(0, Math.min(limit, totalRows));
    }
    /**
   * Returns the width one row header level needs in order to show its longest label in full.
   *
   * On a grid larger than `syncLimit` this can still be growing - the rows past that limit are read
   * in the browser's idle time, so a level can report a wider figure a moment later.
   *
   * @param {number} [headerLevel=0] Which row header to report on, counting from the grid's edge:
   *                                 `0` is the first one. The negative column index a row header
   *                                 sits at is accepted too, so `-1` is that same first header and
   *                                 `-2` the one after it.
   * @returns {number} The measured width in pixels, or `0` when there is nothing to measure.
   */ getRowHeaderWidth(headerLevel = 0) {
        const widths = _class_private_method_get(this, _getMeasuredWidths, getMeasuredWidths).call(this);
        // Row headers live at columns -1, -2, ... so a negative argument is read as one of those.
        const level = headerLevel < 0 ? -headerLevel - 1 : headerLevel;
        return widths[level] ?? 0;
    }
    /**
   * Returns the width every row header level needs, in order, starting with the one at the grid's edge.
   *
   * @returns {number[]} The measured widths in pixels.
   */ getRowHeaderWidths() {
        return _class_private_method_get(this, _getMeasuredWidths, getMeasuredWidths).call(this).slice();
    }
    /**
   * Throws the measured widths away, so the next read measures again.
   */ clearCache() {
        _class_private_method_get(this, _cancelSweep, cancelSweep).call(this);
        _class_private_method_get(this, _cancelPendingRows, cancelPendingRows).call(this);
        _class_private_method_get(this, _setWidths, setWidths).call(this, null);
        _class_private_field_set(this, _cachedRowCounts, '');
    }
    /**
   * Destroys the plugin instance.
   */ destroy() {
        _class_private_method_get(this, _cancelSweep, cancelSweep).call(this);
        _class_private_method_get(this, _cancelPendingRows, cancelPendingRows).call(this);
        _class_private_field_get(this, _ghostTable).clean();
        _class_private_field_set(this, _labelProbe, null);
        super.destroy();
    }
    constructor(...args){
        super(...args), _class_private_method_init(this, _getMeasuredWidths), _class_private_method_init(this, _setWidths), _class_private_method_init(this, _getRowCountsKey), _class_private_method_init(this, _startSweep), _class_private_method_init(this, _releaseSweep), _class_private_method_init(this, _cancelSweep), _class_private_method_init(this, _scheduleChunk), _class_private_method_init(this, _readRows), _class_private_method_init(this, _collectSamples), _class_private_method_init(this, _commitWidths), _class_private_method_init(this, _countBucketed), _class_private_method_init(this, _collectRenderers), _class_private_method_init(this, _readRenderedLabel), _class_private_method_init(this, _toRenderableRow), _class_private_method_init(this, _measureLevel), _class_private_method_init(this, _invalidate), _class_private_method_init(this, _schedulePendingRows), _class_private_method_init(this, _cancelPendingRows), _class_private_method_init(this, _widenFor), _class_private_field_init(this, _ghostTable, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _samplesGenerator, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _readLabel, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _labelProbe, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _cachedWidths, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _flooredWidths, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _cachedRowCounts, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _inProgress, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _sweepSamples, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _sweepRenderers, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _sweepGridRenderer, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _sweepCursor, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _sweepMeasuredFrom, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _sweepWidths, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _idleTaskId, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _measuring, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _pendingRows, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _pendingTaskId, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onModifyRowHeaderWidth, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onInvalidate, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onCellsChange, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onSourceCellsChange, {
            writable: true,
            value: void 0
        }), _class_private_field_set(this, _ghostTable, new GhostTable(this.hot)), _class_private_field_set(this, _samplesGenerator, new SamplesGenerator((row)=>{
            // A row with no renderable index is hidden, so no header of it is drawn and none is measured.
            if (this.hot.rowIndexMapper.getRenderableFromVisualIndex(row) === null) {
                return false;
            }
            return {
                value: _class_private_field_get(this, _readLabel).call(this, row)
            };
        })), _class_private_field_set(this, _readLabel, (visualRow)=>this.hot.getRowHeader(visualRow)), _class_private_field_set(this, _labelProbe, null), _class_private_field_set(this, _cachedWidths, null), _class_private_field_set(this, _flooredWidths, null), _class_private_field_set(this, _cachedRowCounts, ''), _class_private_field_set(this, _inProgress, false), _class_private_field_set(this, _sweepSamples, null), _class_private_field_set(this, _sweepRenderers, []), _class_private_field_set(this, _sweepGridRenderer, null), _class_private_field_set(this, _sweepCursor, 0), _class_private_field_set(this, _sweepMeasuredFrom, []), _class_private_field_set(this, _sweepWidths, []), _class_private_field_set(this, _idleTaskId, null), _class_private_field_set(this, _measuring, false), _class_private_field_set(this, _pendingRows, null), _class_private_field_set(this, _pendingTaskId, null), _class_private_field_set(this, _onModifyRowHeaderWidth, (rowHeaderWidth)=>{
            _class_private_method_get(this, _getMeasuredWidths, getMeasuredWidths).call(this);
            const flooredWidths = _class_private_field_get(this, _flooredWidths);
            if (flooredWidths === null || flooredWidths.length === 0) {
                return rowHeaderWidth;
            }
            // A copy: this is a public hook, and a handler that widens its argument in place would
            // otherwise be writing into the cache, where the change would survive every later draw.
            return flooredWidths.length === 1 ? flooredWidths[0] : flooredWidths.slice();
        }), _class_private_field_set(this, _onInvalidate, ()=>{
            _class_private_method_get(this, _invalidate, invalidate).call(this);
        }), _class_private_field_set(this, _onCellsChange, (changes)=>{
            if (!Array.isArray(changes) || changes.length === 0 || _class_private_field_get(this, _cachedWidths) === null) {
                return;
            }
            // A sweep in progress has already read some of these rows, and it holds their old labels. It is
            // cheaper to start it over than to work out which of them it still has to revisit.
            if (_class_private_field_get(this, _inProgress)) {
                _class_private_method_get(this, _invalidate, invalidate).call(this);
                return;
            }
            // A paste hits the same row once per column, so the rows are collected as a set - and onto
            // whatever is already waiting, since one task measures the lot.
            const rows = _class_private_field_get(this, _pendingRows) ?? new Set();
            changes.forEach((change)=>rows.add(change[0]));
            // Past a certain number of ROWS - not changes - reading them one by one costs more than
            // sweeping the grid again, and a sweep also lets the headers shrink. Counting changes instead
            // would send a paste that is merely wide, a few rows across many columns, down the expensive
            // path for no reason.
            if (rows.size > AutoRowHeaderSize.SYNC_CALCULATION_LIMIT) {
                _class_private_method_get(this, _invalidate, invalidate).call(this);
                return;
            }
            _class_private_field_set(this, _pendingRows, rows);
            _class_private_method_get(this, _schedulePendingRows, schedulePendingRows).call(this);
        }), _class_private_field_set(this, _onSourceCellsChange, (changes)=>{
            if (!Array.isArray(changes)) {
                return;
            }
            _class_private_field_get(this, _onCellsChange).call(this, changes.map(([physicalRow, ...rest])=>[
                    this.hot.toVisualRow(physicalRow),
                    ...rest
                ]));
        });
    }
}
function getMeasuredWidths() {
    // A row header renderer that draws through the grid could bring the draw back around to this
    // hook. Answering with what is already known keeps that from recursing.
    if (_class_private_field_get(this, _measuring)) {
        return _class_private_field_get(this, _cachedWidths) ?? [];
    }
    if (_class_private_field_get(this, _cachedWidths) === null || _class_private_field_get(this, _cachedRowCounts) !== _class_private_method_get(this, _getRowCountsKey, getRowCountsKey).call(this)) {
        _class_private_method_get(this, _startSweep, startSweep).call(this);
    }
    return _class_private_field_get(this, _cachedWidths) ?? [];
}
function setWidths(widths) {
    _class_private_field_set(this, _cachedWidths, widths);
    _class_private_field_set(this, _flooredWidths, widths === null ? null : widths.map((width)=>Math.max(width, DEFAULT_COLUMN_WIDTH)));
}
function getRowCountsKey() {
    return [
        this.hot.countRows(),
        this.hot.rowIndexMapper.getRenderableIndexesLength(),
        // Counted, not collected: this runs on every draw, and running the hook here to count the
        // renderers would put the hook's own work on that path.
        this.hot.countRowHeaders()
    ].join(',');
}
function startSweep() {
    _class_private_method_get(this, _cancelSweep, cancelSweep).call(this);
    _class_private_field_set(this, _cachedRowCounts, _class_private_method_get(this, _getRowCountsKey, getRowCountsKey).call(this));
    const totalRows = this.hot.countRows();
    if (totalRows < 1) {
        _class_private_method_get(this, _setWidths, setWidths).call(this, []);
        return;
    }
    const collected = _class_private_method_get(this, _collectRenderers, collectRenderers).call(this);
    _class_private_field_set(this, _sweepRenderers, collected.renderers);
    _class_private_field_set(this, _sweepGridRenderer, collected.gridRenderer);
    _class_private_field_set(this, _sweepSamples, _class_private_field_get(this, _sweepRenderers).map(()=>new Map()));
    _class_private_field_set(this, _sweepMeasuredFrom, _class_private_field_get(this, _sweepRenderers).map(()=>-1));
    _class_private_field_set(this, _sweepWidths, _class_private_field_get(this, _sweepRenderers).map(()=>0));
    _class_private_field_set(this, _sweepCursor, 0);
    _class_private_method_get(this, _readRows, readRows).call(this, Math.min(this.getSyncCalculationLimit(), totalRows) - 1);
    const finished = _class_private_field_get(this, _sweepCursor) >= totalRows;
    _class_private_method_get(this, _commitWidths, commitWidths).call(this, finished);
    if (finished) {
        // A grid smaller than the sync limit is done here. No draw is asked for: this runs inside one.
        _class_private_method_get(this, _releaseSweep, releaseSweep).call(this);
    } else {
        _class_private_field_set(this, _inProgress, true);
        _class_private_method_get(this, _scheduleChunk, scheduleChunk).call(this);
    }
}
function releaseSweep() {
    _class_private_field_set(this, _sweepSamples, null);
    _class_private_field_set(this, _sweepRenderers, []);
    _class_private_field_set(this, _sweepGridRenderer, null);
    _class_private_field_set(this, _inProgress, false);
}
function cancelSweep() {
    if (_class_private_field_get(this, _idleTaskId) !== null) {
        cancelIdleTask(_class_private_field_get(this, _idleTaskId));
        _class_private_field_set(this, _idleTaskId, null);
    }
    _class_private_field_set(this, _sweepSamples, null);
    _class_private_field_set(this, _sweepRenderers, []);
    _class_private_field_set(this, _sweepGridRenderer, null);
    _class_private_field_set(this, _sweepCursor, 0);
    _class_private_field_set(this, _inProgress, false);
}
function scheduleChunk() {
    _class_private_field_set(this, _idleTaskId, requestIdleTask(()=>{
        _class_private_field_set(this, _idleTaskId, null);
        // The instance can be gone by the time an idle task runs.
        if (!this.hot || !this.enabled || _class_private_field_get(this, _sweepSamples) === null) {
            _class_private_method_get(this, _cancelSweep, cancelSweep).call(this);
            return;
        }
        const totalRows = this.hot.countRows();
        const budgetEnd = performance.now() + AutoRowHeaderSize.CALCULATION_BUDGET;
        // Reading is cheap enough that a fixed row count would leave most of the frame unused, and
        // on a grid with several header levels it would overrun it. The budget settles both.
        do {
            _class_private_method_get(this, _readRows, readRows).call(this, Math.min(_class_private_field_get(this, _sweepCursor) + AutoRowHeaderSize.CALCULATION_STEP - 1, totalRows - 1));
        }while (_class_private_field_get(this, _sweepCursor) < totalRows && performance.now() < budgetEnd)
        const finished = _class_private_field_get(this, _sweepCursor) >= totalRows;
        const changed = _class_private_method_get(this, _commitWidths, commitWidths).call(this, finished);
        if (finished) {
            _class_private_method_get(this, _releaseSweep, releaseSweep).call(this);
        } else {
            _class_private_method_get(this, _scheduleChunk, scheduleChunk).call(this);
        }
        // Nothing else is going to draw: the chunk runs on its own, between draws. And a draw is what
        // it takes - the per-level widths are written to the `col` elements by `calculateWidths()`
        // during one, so resizing the overlays would not move them. Without this the label that made
        // the header wider stays clipped until some unrelated render happens to come along.
        if (changed) {
            this.hot.render();
        }
    }));
}
function readRows(lastRow) {
    if (_class_private_field_get(this, _sweepSamples) === null || lastRow < _class_private_field_get(this, _sweepCursor)) {
        return;
    }
    const range = {
        from: _class_private_field_get(this, _sweepCursor),
        to: lastRow
    };
    _class_private_field_get(this, _sweepRenderers).forEach((renderer, headerLevel)=>{
        _class_private_method_get(this, _collectSamples, collectSamples).call(this, _class_private_field_get(this, _sweepSamples)[headerLevel], renderer, range, renderer === _class_private_field_get(this, _sweepGridRenderer));
    });
    _class_private_field_set(this, _sweepCursor, lastRow + 1);
}
function collectSamples(samples, renderer, range, isGridRenderer) {
    // Each level is bucketed by the labels IT draws. Sampling every level by another's labels would
    // skip the row carrying this one's longest label, leaving the level narrow. The grid's own
    // renderer is recognized by reference: it is the only one whose text `getRowHeader` can be
    // trusted for, and it is not necessarily the first in the array.
    _class_private_field_set(this, _readLabel, isGridRenderer ? (visualRow)=>this.hot.getRowHeader(visualRow) : (visualRow)=>_class_private_method_get(this, _readRenderedLabel, readRenderedLabel).call(this, renderer, visualRow));
    // The row header sits at column -1, so the samples are generated for that column across the
    // rows. Passing the buckets back in is what lets a sweep run in slices: the per-bucket limits
    // and the duplicate detection keep working across all of them.
    _class_private_field_get(this, _samplesGenerator).generateSample('col', range, -1, samples);
}
function commitWidths(isFinal) {
    if (_class_private_field_get(this, _sweepSamples) === null) {
        return false;
    }
    const measured = _class_private_field_get(this, _sweepSamples).map((samples, headerLevel)=>{
        const bucketed = _class_private_method_get(this, _countBucketed, countBucketed).call(this, samples);
        // Laying the samples out is the expensive half. A chunk that turned up no label the sampler
        // wanted to keep cannot have changed this level, so the last measurement still stands.
        if (bucketed !== _class_private_field_get(this, _sweepMeasuredFrom)[headerLevel]) {
            _class_private_field_get(this, _sweepMeasuredFrom)[headerLevel] = bucketed;
            _class_private_field_get(this, _sweepWidths)[headerLevel] = bucketed === 0 ? 0 : _class_private_method_get(this, _measureLevel, measureLevel).call(this, samples, _class_private_field_get(this, _sweepRenderers)[headerLevel], headerLevel);
        }
        return _class_private_field_get(this, _sweepWidths)[headerLevel];
    });
    const previous = _class_private_field_get(this, _cachedWidths);
    // A renderer added or removed since the last sweep changes how many levels there are, so there
    // is no level to compare against - the fresh measurement stands on its own.
    const next = isFinal || previous === null || previous.length !== measured.length ? measured : measured.map((width, headerLevel)=>Math.max(width, previous[headerLevel]));
    _class_private_method_get(this, _setWidths, setWidths).call(this, next);
    return previous === null || previous.length !== next.length || next.some((width, headerLevel)=>width !== previous[headerLevel]);
}
function countBucketed(samples) {
    let total = 0;
    samples.forEach((bucket)=>{
        total += bucket.strings.length;
    });
    return total;
}
function collectRenderers() {
    const renderers = [];
    let gridRenderer = null;
    if (this.hot.hasRowHeaders()) {
        gridRenderer = (renderableRow, TH)=>{
            const visualRow = renderableRow >= 0 ? this.hot.rowIndexMapper.getVisualFromRenderableIndex(renderableRow) : renderableRow;
            this.hot.view.appendRowHeader(visualRow, TH);
        };
        renderers.push(gridRenderer);
    }
    this.hot.runHooks('afterGetRowHeaderRenderers', renderers);
    // The renderer is handed back by identity, not by position. A listener is free to unshift or
    // replace, so "level 0 is the grid's own" is not something to assume - reading a custom
    // renderer's level through `getRowHeader` would bucket it by the wrong text entirely.
    return {
        renderers,
        gridRenderer
    };
}
function readRenderedLabel(renderer, visualRow) {
    if (_class_private_field_get(this, _labelProbe) === null) {
        _class_private_field_set(this, _labelProbe, this.hot.rootDocument.createElement('th'));
    }
    const th = _class_private_field_get(this, _labelProbe);
    th.textContent = '';
    renderer(_class_private_method_get(this, _toRenderableRow, toRenderableRow).call(this, visualRow), th);
    return th.textContent ?? '';
}
function toRenderableRow(visualRow) {
    return this.hot.rowIndexMapper.getRenderableFromVisualIndex(visualRow) ?? visualRow;
}
function measureLevel(samples, renderer, headerLevel) {
    let width = 0;
    _class_private_field_set(this, _measuring, true);
    try {
        // The ghost table takes the map over, and its `clean()` clears whatever it was handed - so it
        // gets a copy, never the generator's own map.
        _class_private_field_get(this, _ghostTable).addRowHeadersColumn(new Map(samples), headerLevel, (visualRow, TH)=>{
            // The renderers are called by the draw with renderable indexes, so they get one here too.
            renderer(_class_private_method_get(this, _toRenderableRow, toRenderableRow).call(this, visualRow), TH);
        });
        _class_private_field_get(this, _ghostTable).getWidths((_column, measuredWidth)=>{
            width = Math.max(width, measuredWidth);
        });
    } finally{
        // A throwing row header renderer must not leave the measurement table attached to the DOM.
        _class_private_field_get(this, _ghostTable).clean();
        _class_private_field_set(this, _measuring, false);
    }
    // Nothing measured stays nothing, so an unrendered level is not padded into existence.
    return width === 0 ? 0 : width + AutoRowHeaderSize.MEASUREMENT_PADDING;
}
function invalidate() {
    _class_private_method_get(this, _cancelSweep, cancelSweep).call(this);
    _class_private_method_get(this, _cancelPendingRows, cancelPendingRows).call(this);
    _class_private_field_set(this, _cachedRowCounts, '');
}
function schedulePendingRows() {
    if (_class_private_field_get(this, _pendingTaskId) !== null) {
        return;
    }
    _class_private_field_set(this, _pendingTaskId, requestIdleTask(()=>{
        _class_private_field_set(this, _pendingTaskId, null);
        const rows = _class_private_field_get(this, _pendingRows) === null ? [] : Array.from(_class_private_field_get(this, _pendingRows));
        _class_private_field_set(this, _pendingRows, null);
        // The instance can be gone, or the cache dropped, by the time this runs.
        if (!this.hot || !this.enabled || _class_private_field_get(this, _cachedWidths) === null || rows.length === 0) {
            return;
        }
        if (_class_private_method_get(this, _widenFor, widenFor).call(this, rows)) {
            this.hot.render();
        }
    }));
}
function cancelPendingRows() {
    if (_class_private_field_get(this, _pendingTaskId) !== null) {
        cancelIdleTask(_class_private_field_get(this, _pendingTaskId));
        _class_private_field_set(this, _pendingTaskId, null);
    }
    _class_private_field_set(this, _pendingRows, null);
}
function widenFor(rows) {
    const { renderers, gridRenderer } = _class_private_method_get(this, _collectRenderers, collectRenderers).call(this);
    if (renderers.length !== _class_private_field_get(this, _cachedWidths).length) {
        _class_private_method_get(this, _invalidate, invalidate).call(this);
        return false;
    }
    const widths = [
        ..._class_private_field_get(this, _cachedWidths)
    ];
    let widened = false;
    renderers.forEach((renderer, headerLevel)=>{
        const samples = new Map();
        _class_private_method_get(this, _collectSamples, collectSamples).call(this, samples, renderer, rows, renderer === gridRenderer);
        if (samples.size === 0) {
            return;
        }
        const width = _class_private_method_get(this, _measureLevel, measureLevel).call(this, samples, renderer, headerLevel);
        if (width > widths[headerLevel]) {
            widths[headerLevel] = width;
            widened = true;
        }
    });
    if (widened) {
        _class_private_method_get(this, _setWidths, setWidths).call(this, widths);
    }
    return widened;
}
