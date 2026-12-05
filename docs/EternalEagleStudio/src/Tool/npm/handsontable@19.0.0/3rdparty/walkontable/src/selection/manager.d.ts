import type { WalkontableInstance } from '../types';
import type Selection from './selection';
/**
 * Minimal interface for the selections container passed to SelectionManager.
 * The full implementation is in src/selection/highlight/highlight.ts.
 */
interface SelectionsContainer {
    getFocus(): Selection | null;
    createLayeredArea(): Selection | null;
    options?: {
        cellAttributes?: Array<[string, string | number | boolean]>;
        headerAttributes?: Array<[string, string | number | boolean]>;
    };
    [Symbol.iterator](): Iterator<Selection>;
}
import Border from './border/border';
/**
 * Module responsible for rendering selections (CSS classes) and borders based on the
 * collection of the Selection instances provided throughout the `selections` Walkontable
 * setting.
 *
 * @private
 */
export declare class SelectionManager {
    #private;
    /**
     * Creates a new SelectionManager instance.
     *
     * @param {SelectionsContainer | null} selections The Highlight instance that holds Selection instances.
     */
    constructor(selections: SelectionsContainer | null);
    /**
     * Sets the active Walkontable instance.
     *
     * @param {Walkontable} activeWot The overlays or master Walkontable instance.
     * @returns {SelectionManager}
     */
    setActiveOverlay(activeWot: WalkontableInstance): this;
    /**
     * Gets the Selection instance of the "focus" type.
     *
     * @returns {Selection|null}
     */
    getFocusSelection(): Selection | null;
    /**
     * Gets the Selection instance of the "area" type.
     *
     * @returns {Selection|null}
     */
    getAreaSelection(): Selection | null;
    /**
     * Gets the Border instance associated with Selection instance.
     *
     * @param {Selection} selection The selection instance.
     * @returns {Border|null} Returns the Border instance (new for each overlay Walkontable instance).
     */
    getBorderInstance(selection: Selection): Border | null | undefined;
    /**
     * Gets all Border instances associated with Selection instance for all overlays.
     *
     * @param {Selection} selection The selection instance.
     * @returns {Border[]}
     */
    getBorderInstances(selection: Selection): Border[];
    /**
     * Destroys the Border instance associated with Selection instance.
     *
     * @param {Selection} selection The selection instance.
     */
    destroyBorders(selection: Selection): void;
    /**
     * Refreshes the multiple selector handle styles on all border instances after a theme change.
     */
    refreshAllBorderHandleStyles(): void;
    /**
     * Renders all the selections (add CSS classes to cells and draw borders).
     *
     * The pass first collects, per element, the class names and attributes every layer wants on it,
     * then applies that collection as a diff against what each element carried after the previous
     * pass (`appliedSelection.ts`). An element whose selection state is unchanged is not touched, and
     * the cell and header renderers clear the record of every element they wipe, so a repainted
     * element is written again. This is what keeps a draw from toggling the classes of every selected
     * cell, which the browser would otherwise turn into a style recalculation over the whole table.
     */
    render(): void;
}
export {};
