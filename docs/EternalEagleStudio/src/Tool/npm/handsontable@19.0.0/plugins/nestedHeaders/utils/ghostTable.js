"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "default", {
    enumerable: true,
    get: function() {
        return _default;
    }
});
const _element = require("../../../helpers/dom/element");
const _sanitizer = require("../../../utils/sanitizer");
const _icons = require("../../../themes/engine/icons");
function _check_private_redeclaration(obj, privateCollection) {
    if (privateCollection.has(obj)) {
        throw new TypeError("Cannot initialize the same private elements twice on an object");
    }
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
var /**
   * Pre-compute the set of physical column indexes that have any collapsed ancestor.
   * This avoids repeated walkUp() calls per column during measurement.
   *
   * @returns {Set<number>} Set of physical column indexes under collapsed ancestors.
   */ _getCollapsedPhysicalColumns = /*#__PURE__*/ new WeakSet(), /**
   * Build a temporary table for measuring minimal column widths. The table mirrors
   * the main table structure (colspans, only visible roots).
   *
   * @param {HTMLElement} container The element where the DOM nodes are injected.
   */ _buildGhostTable = /*#__PURE__*/ new WeakSet(), /**
   * Build the header cell content, mirroring what the main table renders into a header.
   *
   * @param {object} headerSettings Header settings (label, colspan, etc).
   * @param {boolean} isDropdownEnabled Whether dropdown menu is enabled.
   * @param {boolean} isCollapsibleEnabled Whether collapsible columns are enabled.
   * @returns {HTMLElement} The header label element.
   */ _buildHeaderLabel = /*#__PURE__*/ new WeakSet();
/**
 * The class generates the nested headers structure in the DOM and reads the column width for
 * each column.
 *
 * @private
 */ class GhostTable {
    /**
   * Sets the number of nested headers layers count.
   *
   * @param {number} layersCount Total number of headers levels.
   * @returns {GhostTable}
   */ setLayersCount(layersCount) {
        this.layersCount = layersCount;
        return this;
    }
    /**
   * Gets the column width based on the visual column index (as rendered in the main table).
   *
   * @param {number} visualColumn Visual column index.
   * @returns {number|null}
   */ getWidth(visualColumn) {
        return this.widthsMap.getValueAtIndex(this.hot.toPhysicalColumn(visualColumn));
    }
    /**
   * Build cache of the headers widths.
   */ buildWidthsMap() {
        const collapsedPhysicalColumns = _class_private_method_get(this, _getCollapsedPhysicalColumns, getCollapsedPhysicalColumns).call(this);
        const hasCollapsedGroups = collapsedPhysicalColumns.size > 0;
        const currentThemeName = this.hot.getCurrentThemeName();
        // Snapshot widths of collapsed columns before clearing the map. The rendered
        // ghost table correctly reflects the pre-collapse effective column width (e.g.
        // when a hidden column causes an intermediate header to render at colspan=1 with
        // a collapsible indicator). Reading the full-uncollapsed table would use
        // origColspan and miss that effect, so we preserve the previous measured value.
        const previousWidthsByPhysical = new Map();
        if (hasCollapsedGroups) {
            collapsedPhysicalColumns.forEach((physCol)=>{
                const prevWidth = this.widthsMap.getValueAtIndex(physCol);
                if (prevWidth !== null && prevWidth !== undefined) {
                    previousWidthsByPhysical.set(physCol, prevWidth);
                }
            });
        }
        this.container = this.hot.rootDocument.createElement('div');
        this.container.classList.add('handsontable', 'htGhostTable', 'htAutoSize', 'htNestedHeaders');
        if (currentThemeName) {
            this.container.classList.add(currentThemeName);
        }
        _class_private_method_get(this, _buildGhostTable, buildGhostTable).call(this, this.container);
        this.hot.rootDocument.body.appendChild(this.container);
        const renderedTable = this.container.querySelector('[data-ghost-table="rendered"]');
        if (!renderedTable) {
            this.container.remove();
            this.container = null;
            return;
        }
        const allColumns = renderedTable.querySelectorAll('th[data-column]');
        // Build a map of visual column → last TH element with colspan=1. When rowspan is
        // used, a column's TH may appear only in an upper row, so "tr:last-of-type th"
        // would miss it. By iterating all THs and keeping the last colspan=1 entry per
        // column, we ensure every individual column is measured at its own width.
        const columnElementByVisual = new Map();
        for(let i = 0; i < allColumns.length; i++){
            const th = allColumns[i];
            if (th.colSpan > 1) {
                continue; // eslint-disable-line no-continue
            }
            if (th.dataset.column === undefined) {
                continue; // eslint-disable-line no-continue
            }
            const visCol = Number.parseInt(th.dataset.column, 10);
            columnElementByVisual.set(visCol, th);
        }
        this.widthsMap.clear();
        columnElementByVisual.forEach((thElement, visualColumnIndex)=>{
            const physicalColumnIndex = this.hot.toPhysicalColumn(visualColumnIndex);
            if (this.hot.columnIndexMapper.isHidden(physicalColumnIndex)) {
                return;
            }
            let width;
            if (hasCollapsedGroups && collapsedPhysicalColumns.has(physicalColumnIndex)) {
                width = previousWidthsByPhysical.get(physicalColumnIndex);
            }
            if (width === undefined || width === null) {
                width = thElement.getBoundingClientRect().width;
            }
            this.widthsMap.setValueAtIndex(physicalColumnIndex, width);
        });
        this.container.remove();
        this.container = null;
        // The widths map feeds `modifyColWidth`. The engine's column width cache compares only the
        // column count, so a width-only change stays invisible to it unless it is dropped here.
        this.hot.view?.invalidateColumnWidthCache();
    }
    /**
   * Clear the widths cache.
   */ clear() {
        this.widthsMap.clear();
        this.container = null;
        this.hot.view?.invalidateColumnWidthCache();
    }
    /**
   * Initializes the ghost table with the Handsontable instance and headers state manager, and registers the widths index map.
   */ constructor({ hot, headersStateManager }){
        _class_private_method_init(this, _getCollapsedPhysicalColumns);
        _class_private_method_init(this, _buildGhostTable);
        _class_private_method_init(this, _buildHeaderLabel);
        /**
   * The value that holds information about the number of the nested header layers (header rows).
   *
   * @private
   * @type {number}
   */ this.layersCount = 0;
        this.hot = hot;
        this.headersStateManager = headersStateManager;
        this.widthsMap = this.hot.columnIndexMapper.createAndRegisterIndexMap('nestedHeaders.widthsMap', 'physicalIndexToValue');
    }
}
function getCollapsedPhysicalColumns() {
    const collapsedPhysicals = new Set();
    const maxColumnsCount = this.hot.countCols();
    for(let col = 0; col < maxColumnsCount; col++){
        const treeNode = this.headersStateManager.getHeaderTreeNode(-1, col);
        if (!treeNode) {
            continue;
        }
        let found = false;
        treeNode.walkUp((node)=>{
            if (node.data.isCollapsed === true) {
                found = true;
                return false;
            }
        });
        if (found) {
            collapsedPhysicals.add(this.hot.toPhysicalColumn(col));
        }
    }
    return collapsedPhysicals;
}
function buildGhostTable(container) {
    const settings = this.hot.getSettings();
    const isDropdownEnabled = !!settings.dropdownMenu;
    const isCollapsibleEnabled = !!settings.collapsibleColumns;
    const maxColumnsCount = this.hot.countCols();
    const { rootDocument } = this.hot;
    // Built as DOM rather than assembled as an HTML string and assigned to `innerHTML`.
    // `innerHTML` is a Trusted Types sink, so the string form made a grid with
    // `nestedHeaders` fail to construct at all under `require-trusted-types-for 'script'`
    // - this table is built during initialization, so it was the first thing to throw.
    // `createElement` and `setAttribute` are not sinks, and behave identically on browsers
    // that do not implement Trusted Types.
    const table = rootDocument.createElement('table');
    const thead = rootDocument.createElement('thead');
    table.setAttribute('data-ghost-table', 'rendered');
    for(let row = 0; row < this.layersCount; row++){
        const tr = rootDocument.createElement('tr');
        for(let col = 0; col < maxColumnsCount; col++){
            const headerSettings = this.headersStateManager.getHeaderSettings(row, col);
            if (headerSettings && !headerSettings.isPlaceholder && !headerSettings.isHidden && !headerSettings.isRowspanPlaceholder) {
                const th = rootDocument.createElement('th');
                th.setAttribute('data-column', String(col));
                th.setAttribute('colspan', String(headerSettings.colspan));
                if ((headerSettings.rowspan ?? 0) > 1) {
                    th.setAttribute('rowspan', String(headerSettings.rowspan));
                }
                th.appendChild(_class_private_method_get(this, _buildHeaderLabel, buildHeaderLabel).call(this, headerSettings, isDropdownEnabled, isCollapsibleEnabled));
                tr.appendChild(th);
            }
        }
        thead.appendChild(tr);
    }
    table.appendChild(thead);
    container.appendChild(table);
}
function buildHeaderLabel(headerSettings, isDropdownEnabled, isCollapsibleEnabled) {
    const { rootDocument } = this.hot;
    const relative = rootDocument.createElement('div');
    const colHeader = rootDocument.createElement('span');
    relative.className = 'relative';
    colHeader.className = 'colHeader';
    // The label is written through the very function the main table uses in
    // `updateCellHeader()`, with the same `'header'` context, sanitizer, and warning scope.
    // That parity used to be reproduced by hand here - the `HTML_CHARACTERS` gate and the
    // context both had to be mirrored, or the measured label and the rendered one could
    // differ and the column would be sized against a string the user never sees. Calling
    // `fastInnerHTML` makes the parity structural instead, so the two cannot drift.
    //
    // It also keeps a `TrustedHTML` intact. A sanitizer that returns one hands it straight
    // to the sink; the previous version concatenated the sanitized label into the
    // surrounding markup, which collapses a `TrustedHTML` back to a plain string and throws.
    //
    // `String()` mirrors `updateCellHeader()` too: `label` is typed `string`, but it comes
    // from user configuration, so `nestedHeaders: [[2024]]` puts a number there.
    (0, _element.fastInnerHTML)(colHeader, String(headerSettings.label), (0, _sanitizer.getSanitizer)(this.hot), 'header', this.hot.rootElement);
    relative.appendChild(colHeader);
    if (isDropdownEnabled) {
        const button = rootDocument.createElement('button');
        button.className = 'changeType';
        relative.appendChild(button);
    }
    const hasCollapsibleControl = isCollapsibleEnabled && (headerSettings.origColspan > 1 || headerSettings.colspan > 1);
    if (hasCollapsibleControl) {
        const indicator = rootDocument.createElement('div');
        indicator.className = 'collapsibleIndicator expanded';
        indicator.textContent = '-';
        // Mirrors `CollapsibleColumns#onAfterGetColHeader`: the real indicator always
        // carries a `.ht-icon` child, appended after the text is set (`textContent =` wipes children
        // the same way `fastInnerText` does). `.collapsibleIndicator`'s own box is sized by the
        // `--ht-icon-button-hit-area-size` custom property, not by its content, so this element does
        // not change the measured column width - it is added for DOM parity with the real header,
        // the same reason every other node here (`.relative`, `.colHeader`, `.changeType`) mirrors
        // the real table instead of only approximating it.
        indicator.appendChild((0, _icons.createIcon)(this.hot, 'collapseOff'));
        relative.appendChild(indicator);
    }
    return relative;
}
const _default = GhostTable;
