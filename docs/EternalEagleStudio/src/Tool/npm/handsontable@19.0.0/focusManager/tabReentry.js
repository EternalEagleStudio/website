"use strict";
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
    get getTabReentryCoords () {
        return getTabReentryCoords;
    },
    get setLeftByTab () {
        return setLeftByTab;
    },
    get setTabReentryCoords () {
        return setTabReentryCoords;
    },
    get wasLeftByTab () {
        return wasLeftByTab;
    }
});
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
function getTabReentryCoords(hot) {
    return stateOf(hot).coords;
}
function setTabReentryCoords(hot, coords) {
    stateOf(hot).coords = coords;
}
function wasLeftByTab(hot) {
    return stateOf(hot).leftByTab;
}
function setLeftByTab(hot, leftByTab) {
    stateOf(hot).leftByTab = leftByTab;
}
