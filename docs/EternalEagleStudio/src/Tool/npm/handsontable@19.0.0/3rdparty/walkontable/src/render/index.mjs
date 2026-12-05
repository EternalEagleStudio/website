import { RowHeadersRenderer } from './rowHeaders.mjs';
import { ColumnHeaderRowsRenderer } from './columnHeaderRows.mjs';
import { ColumnHeadersRenderer } from './columnHeaders.mjs';
import { ColGroupRenderer } from './colGroup.mjs';
import { RowsRenderer } from './rows.mjs';
import { CellsRenderer } from './cells.mjs';
import { TableRenderer } from './tableRenderer.mjs';
/**
 * Content renderer.
 *
 * @class Renderer
 */ class Renderer {
    /**
   * Sets the overlay that is currently rendered. If `null` is provided, the master overlay is set.
   *
   * @param {'inline_start'|'inline_end'|'top'|'top_inline_start_corner'|'top_inline_end_corner'|'bottom'|'bottom_inline_start_corner'|'bottom_inline_end_corner'|'master'} overlayName The overlay name.
   * @returns {Renderer}
   */ setActiveOverlayName(overlayName) {
        this.renderer.setActiveOverlayName(overlayName);
        return this;
    }
    /**
   * Sets filter calculators for newly calculated row and column position. The filters are used to transform visual
   * indexes (0 to N) to source indexes provided by Handsontable.
   *
   * @param {RowFilter} rowFilter The row filter instance.
   * @param {ColumnFilter} columnFilter The column filter instance.
   * @returns {Renderer}
   */ setFilters(rowFilter, columnFilter) {
        this.renderer.setFilters(rowFilter, columnFilter);
        return this;
    }
    /**
   * Sets the viewport size of the rendered table.
   *
   * @param {number} rowsCount An amount of rows to render.
   * @param {number} columnsCount An amount of columns to render.
   * @returns {Renderer}
   */ setViewportSize(rowsCount, columnsCount) {
        this.renderer.setViewportSize(rowsCount, columnsCount);
        return this;
    }
    /**
   * Sets row and column header functions.
   *
   * @param {Function[]} rowHeaders Row header functions. Factories for creating content for row headers.
   * @param {Function[]} columnHeaders Column header functions. Factories for creating content for column headers.
   * @returns {Renderer}
   */ setHeaderContentRenderers(rowHeaders, columnHeaders) {
        this.renderer.setHeaderContentRenderers(rowHeaders, columnHeaders);
        return this;
    }
    /**
   * Restricts the next render's cell and row-header repaint to the rows at and after
   * `fromVisibleRow` (see `TableRenderer#setPaintWindow`).
   *
   * @param {number} fromVisibleRow The first visible row index to repaint; `0` repaints the whole band.
   * @returns {Renderer}
   */ setPaintWindow(fromVisibleRow) {
        this.renderer.setPaintWindow(fromVisibleRow);
        return this;
    }
    /**
   * Marks this draw as one where the column-header (THEAD) pass may be skipped when the column render
   * window is unchanged (a pure vertical scroll).
   *
   * @param {boolean} skippable Whether the column-header pass may be skipped for this draw.
   * @returns {Renderer}
   */ setColumnHeadersRenderSkippable(skippable) {
        this.renderer.setColumnHeadersRenderSkippable(skippable);
        return this;
    }
    /**
   * Sets whether this draw was entered as a scroll draw.
   *
   * @param {boolean} scrollDriven Whether the draw is scroll-driven.
   * @returns {Renderer}
   */ setScrollDrivenDraw(scrollDriven) {
        this.renderer.setScrollDrivenDraw(scrollDriven);
        return this;
    }
    /**
   * Records the host's render epoch this draw started from (see `TableRenderer#renderEpoch`).
   *
   * @param {number} epoch The `renderEpoch` setting at draw start.
   * @returns {Renderer}
   */ setRenderEpoch(epoch) {
        this.renderer.setRenderEpoch(epoch);
        return this;
    }
    /**
   * Sets whether the viewport allows row recycling on this draw.
   *
   * @param {boolean} allowed Whether row recycling is allowed.
   * @returns {Renderer}
   */ setRowRecyclingAllowed(allowed) {
        this.renderer.setRowRecyclingAllowed(allowed);
        return this;
    }
    /**
   * Renders the table.
   */ render() {
        this.renderer.render();
    }
    /**
   * Creates a new Renderer instance.
   *
   * @param {RendererOptions} options The renderer configuration options.
   */ constructor({ TABLE, THEAD, COLGROUP, TBODY, rowUtils, columnUtils, cellRenderer, shouldPaintCell, stylesHandler } = {}){
        /**
     * General renderer class used to render Walkontable content on screen.
     *
     * @type {TableRenderer}
     */ this.renderer = new TableRenderer(TABLE, {
            cellRenderer,
            shouldPaintCell,
            stylesHandler
        });
        this.renderer.setRenderers({
            rowHeaders: new RowHeadersRenderer(),
            columnHeaderRows: new ColumnHeaderRowsRenderer(THEAD),
            columnHeaders: new ColumnHeadersRenderer(),
            colGroup: new ColGroupRenderer(COLGROUP),
            rows: new RowsRenderer(TBODY),
            cells: new CellsRenderer()
        });
        this.renderer.setAxisUtils(rowUtils, columnUtils);
    }
}
export { RowHeadersRenderer, ColumnHeaderRowsRenderer, ColumnHeadersRenderer, ColGroupRenderer, RowsRenderer, CellsRenderer, TableRenderer, Renderer };
