/**
 * The state of each instance. Kept here rather than on the focus manager, so it never becomes part
 * of the public type of `hot.getFocusManager()`.
 */ const states = new WeakMap();
/**
 * Returns the state of an instance, creating it on first use.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @returns {TabReentryState} The instance's state.
 */ function stateOf(hot) {
    let state = states.get(hot);
    if (state === undefined) {
        state = {
            coords: undefined,
            leftByTab: false
        };
        states.set(hot, state);
    }
    return state;
}
/**
 * Returns the cell a <kbd>Tab</kbd> back into the grid lands on.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @returns {object|undefined} The cell's `row` and `col`, or `undefined` when there is none.
 */ export function getTabReentryCoords(hot) {
    return stateOf(hot).coords;
}
/**
 * Sets the cell a <kbd>Tab</kbd> back into the grid lands on.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @param {object|undefined} coords The cell's `row` and `col`, or `undefined` to forget it.
 */ export function setTabReentryCoords(hot, coords) {
    stateOf(hot).coords = coords;
}
/**
 * Tells whether the grid's current lack of a selection comes from a <kbd>Tab</kbd> out of the grid.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @returns {boolean} `true` when a <kbd>Tab</kbd> out of the grid removed the selection last.
 */ export function wasLeftByTab(hot) {
    return stateOf(hot).leftByTab;
}
/**
 * Records what removed the grid's selection, or that a selection exists again.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @param {boolean} leftByTab `true` when a <kbd>Tab</kbd> out of the grid removed it.
 */ export function setLeftByTab(hot, leftByTab) {
    stateOf(hot).leftByTab = leftByTab;
}
