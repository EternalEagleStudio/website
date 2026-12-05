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
    get entranceElapsedMs () {
        return entranceElapsedMs;
    },
    get parseCssTime () {
        return parseCssTime;
    },
    get pillDurationMs () {
        return pillDurationMs;
    },
    get resolveSwitchTransition () {
        return resolveSwitchTransition;
    },
    get tabSlideDurationMs () {
        return tabSlideDurationMs;
    }
});
/**
 * The CSS custom property that carries the theme's base transition duration.
 */ const TRANSITION_PROPERTY = '--ht-table-transition';
/**
 * Matches a CSS `<time>` value in seconds or milliseconds.
 */ const CSS_TIME_PATTERN = /^(\d*\.?\d+)(ms|s)$/i;
function parseCssTime(value) {
    const match = CSS_TIME_PATTERN.exec(value.trim());
    if (match === null) {
        return 0;
    }
    const amount = Number.parseFloat(match[1]);
    return match[2].toLowerCase() === 's' ? amount * 1000 : amount;
}
/**
 * The time the active tab marker takes to slide to the new tab, as a multiple of the transition.
 */ const PILL_FACTOR = 2.25;
/**
 * The time the tabs take to slide into their new places after a sheet moves, as a multiple of
 * the transition. It matches the marker slide, so a moved active tab carries its marker at the
 * pace a switch moves it.
 */ const TAB_SLIDE_FACTOR = PILL_FACTOR;
function pillDurationMs(transitionMs) {
    return transitionMs * PILL_FACTOR;
}
function tabSlideDurationMs(transitionMs) {
    return transitionMs * TAB_SLIDE_FACTOR;
}
function entranceElapsedMs(startMs, nowMs, durationMs) {
    const elapsed = Math.max(nowMs - startMs, 0);
    return elapsed < durationMs ? elapsed : null;
}
/**
 * Reads the theme's base transition duration from the grid's root element, in milliseconds.
 */ function resolveTransition(hot) {
    const value = hot.rootWindow.getComputedStyle(hot.rootElement).getPropertyValue(TRANSITION_PROPERTY);
    return parseCssTime(value);
}
/**
 * Tells whether the user asked the system to reduce motion. A window without `matchMedia`
 * answers `false`.
 */ function prefersReducedMotion(rootWindow) {
    if (typeof rootWindow.matchMedia !== 'function') {
        return false;
    }
    return rootWindow.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
function resolveSwitchTransition(hot) {
    if (!hot.view || prefersReducedMotion(hot.rootWindow)) {
        return 0;
    }
    return resolveTransition(hot);
}
