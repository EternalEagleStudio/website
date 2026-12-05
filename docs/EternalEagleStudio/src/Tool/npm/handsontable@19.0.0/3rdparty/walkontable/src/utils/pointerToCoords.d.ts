import type { WalkontableInstance } from '../types';
import type { default as Settings } from '../settings';
import type { GeometryReader } from '../domMeasure/geometryReader';
import type { default as Table } from '../table/baseTable';
/**
 * The client rectangle a pointer is mapped inside.
 */
export interface TableViewportBounds {
    left: number;
    top: number;
    right: number;
    bottom: number;
}
interface MousePositionDeps {
    wtSettings: Settings;
    geometryReader: GeometryReader;
    wtTable: Table;
    rootWindow: Window;
    facadeGetter: Function;
}
/**
 * Finds which of the frozen end columns the mouse is over.
 *
 * The end band lies past the scrollable columns, so a pointer that is not before its first column
 * belongs to it - past the last one it maps to the last column. A pointer before the band is left to
 * the scrollable columns (`null`).
 *
 * @param {Walkontable} wotInstance The Walkontable instance.
 * @param {number} row Row to use for measuring cell widths.
 * @param {number} firstEndColumn First column of the end band.
 * @param {number} lastEndColumn Last column of the end band (inclusive).
 * @param {number} mouseX Client X coordinate of the mouse, clamped to the table.
 * @param {boolean} isRtl Whether the grid is right-to-left.
 * @returns {number | null} Column index, or null if the mouse is before the end band.
 */
export declare function findEndColumnAtX(wotInstance: WalkontableInstance, row: number, firstEndColumn: number, lastEndColumn: number, mouseX: number, isRtl: boolean): number | null;
/**
 * Returns the client rectangle the pointer is mapped inside. A pointer past it is outside the table.
 *
 * @param {MousePositionDeps} deps The layout/settings/geometry dependencies.
 * @returns {TableViewportBounds}
 */
export declare function getTableViewportBounds(deps: MousePositionDeps): TableViewportBounds;
/**
 * Tells whether the pointer is past the bounds of the table's visible viewport.
 *
 * @param {TableViewportBounds} bounds The bounds from `getTableViewportBounds`.
 * @param {number} mouseX Client X coordinate of the mouse.
 * @param {number} mouseY Client Y coordinate of the mouse.
 * @returns {boolean}
 */
export declare function isPointerOutsideBounds(bounds: TableViewportBounds, mouseX: number, mouseY: number): boolean;
/**
 * Returns the cell coordinates for the given mouse position. When the pointer is outside the visible viewport,
 * the nearest edge cell is returned.
 *
 * @param {MousePositionDeps} deps The layout/settings/geometry dependencies (satisfied by `Event`'s deps).
 * @param {number} mouseX Client X coordinate of the mouse.
 * @param {number} mouseY Client Y coordinate of the mouse.
 * @param {TableViewportBounds} [bounds] The bounds of the viewport, when the caller has read them already.
 * @returns {CellCoords}
 */
export declare function getCellCoordsFromMousePosition(deps: MousePositionDeps, mouseX: number, mouseY: number, bounds?: TableViewportBounds): any;
export {};
