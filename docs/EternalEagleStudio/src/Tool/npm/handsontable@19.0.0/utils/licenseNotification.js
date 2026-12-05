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
    get LICENSE_INFO_CLASS () {
        return LICENSE_INFO_CLASS;
    },
    get MISSING_FEATURES_CLASS () {
        return MISSING_FEATURES_CLASS;
    },
    get assertLicensedCall () {
        return assertLicensedCall;
    },
    get flushMissingCapabilities () {
        return flushMissingCapabilities;
    },
    get initLicenseNotification () {
        return initLicenseNotification;
    },
    get isLicensedUse () {
        return isLicensedUse;
    },
    get mountBottomLicenseBar () {
        return mountBottomLicenseBar;
    }
});
const _mixed = require("../helpers/mixed");
const _errors = require("../helpers/errors");
const _console = require("../helpers/console");
const _element = require("../helpers/dom/element");
const _constants = require("../core/layout/constants");
const _layoutManager = require("../core/layout/layoutManager");
const _rootInstance = require("./rootInstance");
const _poweredByBar = require("./licenseBranding/poweredByBar");
const _licenseCapabilities = require("./licenseCapabilities");
const SCOPE_ID = 'licenseNotification';
const SHORTCUTS_CONTEXT_NAME = `plugin:${SCOPE_ID}`;
const LICENSE_INFO_CLASS = 'hot-display-license-info';
const MISSING_FEATURES_CLASS = `${LICENSE_INFO_CLASS}_missing-features`;
/**
 * The order index of the `afterUpdateSettings` listener that writes the message: after every plugin's
 * own listener (default order), so one `updateSettings()` call writes one message for all the features
 * it turned off.
 */ const FLUSH_ORDER_INDEX = 1000;
/**
 * The console messages already printed, per key and set of missing features. Page-wide, like the
 * other license console messages: two grids with the same key and the same missing features print once.
 */ const printedMissingFeatures = new Set();
/**
 * The license bar each grid built for the missing-features message, kept while it is out of the page.
 */ const ownBars = new WeakMap();
/**
 * The root grids that reached the `init` hook, where every plugin has had its init turn and its ready step. A
 * flush waits for it, for two reasons. A gated call made while the grid is still being built (an
 * `afterLoadData` listener) would otherwise mount a bar and register its focus scope before the lifecycle
 * bar, which registers the same scope id again and throws. And a flush before it (a settings pass or a gated
 * call made from a hook that runs first) would print a short list, and the `init` write a second, longer one.
 */ const readyGrids = new WeakSet();
/**
 * Returns the license notification DOM element when present.
 *
 * @param {HotInstance} hotInstance The Handsontable instance.
 * @returns {HTMLElement | null} The notification element or `null` when absent.
 */ function getNotificationElement(hotInstance) {
    return hotInstance.rootSlotBottomElement?.querySelector(`.${LICENSE_INFO_CLASS}`) ?? null;
}
/**
 * Returns focusable elements (links) within the license notification.
 *
 * @param {HotInstance} hotInstance The Handsontable instance.
 * @returns {HTMLElement[]} The focusable elements within the notification.
 */ function getFocusableElements(hotInstance) {
    const notification = getNotificationElement(hotInstance);
    if (!notification) {
        return [];
    }
    return Array.from(notification.querySelectorAll('a[href]'));
}
/**
 * Puts a license bar last in the bottom slot, in front of the "Powered by" bar when the grid has one
 * (`POWERED_BY_CLASS`), so the branding stays the last line. It carries the shared slot-item class, so
 * it gets the same separator styling as registered slot items. Because it is a foreign (unregistered)
 * node, `DomSlot` always inserts registered items before it, keeping it last as other contributors (for
 * example pagination) register or reorder. The bar bypasses `DomSlot`, so the wrapper's slot-filled
 * state class (kept in sync by the `LayoutManager` for registered items) is refreshed here.
 *
 * @param {HTMLElement} container The bottom slot.
 * @param {HTMLElement} barElement The license bar.
 */ function appendBarLast(container, barElement) {
    const poweredByBar = Array.from(container.children).find((child)=>child.classList.contains(_poweredByBar.POWERED_BY_CLASS)) ?? null;
    barElement.classList.add(_constants.SLOT_ITEM_CLASS);
    container.insertBefore(barElement, poweredByBar);
    (0, _layoutManager.refreshSlotFilledState)(_constants.LAYOUT_SLOTS.BOTTOM, container);
}
function mountBottomLicenseBar(hotInstance, barElement) {
    const container = hotInstance.rootSlotBottomElement;
    if (!container) {
        return;
    }
    appendBarLast(container, barElement);
    // The scope is intentionally never unregistered: the license bar is created once during init,
    // cannot be disabled, and lives for the whole instance lifetime. It is cleaned up when
    // `getFocusScopeManager().destroy()` runs on `hot.destroy()`.
    hotInstance.getFocusScopeManager().registerScope(SCOPE_ID, barElement, {
        shortcutsContextName: SHORTCUTS_CONTEXT_NAME,
        runOnlyIf: ()=>getNotificationElement(hotInstance) !== null,
        onActivate: (focusSource)=>{
            const focusableElements = getFocusableElements(hotInstance);
            if (focusableElements.length > 0) {
                if (focusSource === 'tab_from_above') {
                    focusableElements[0]?.focus();
                } else if (focusSource === 'tab_from_below') {
                    focusableElements[focusableElements.length - 1]?.focus();
                }
            }
        }
    });
}
function initLicenseNotification(hotInstance) {
    const container = hotInstance.rootSlotBottomElement;
    if (!container) {
        return;
    }
    const licenseKey = hotInstance.getSettings().licenseKey;
    // DO NOT wrap this in a `typeof process` guard (or any `process` existence check). The bundler
    // replaces the whole `"26/11/2026"` expression with a string literal at build time,
    // so the bare read never touches a runtime `process` object and cannot crash. A guard is NOT
    // inlined - it survives as `typeof process !== 'undefined' && "..."`, which is `false` in every
    // browser bundle, blanks the release date, and silently kills expired-key detection. That was the
    // 18.0.0 regression this read restores; re-adding the guard reintroduces it.
    const releaseDate = "26/11/2026" || '';
    const notificationElement = (0, _mixed._injectProductInfo)({
        className: LICENSE_INFO_CLASS,
        key: licenseKey,
        element: container,
        releaseDate
    });
    if (notificationElement) {
        // `_injectProductInfo` already appended this element into the bottom slot and returned it;
        // `mountBottomLicenseBar` re-appends it as the last child and wires the focus scope.
        mountBottomLicenseBar(hotInstance, notificationElement);
    }
    // The first write waits for the `init` hook: every plugin has had its init turn and its ready step by then
    // (CheckboxHeader checks its columns there), so one message names them all, and the bar is in the page
    // before the first render sizes the grid. Every write asked for before it (`readyGrids`) is left to this
    // one. Later passes (`updateSettings()`) write theirs once every plugin has handled the pass.
    hotInstance.addHookOnce('init', ()=>{
        readyGrids.add(hotInstance);
        flushMissingCapabilities(hotInstance);
    });
    hotInstance.addHook('afterUpdateSettings', ()=>flushMissingCapabilities(hotInstance), FLUSH_ORDER_INDEX);
}
function flushMissingCapabilities(hotInstance) {
    if (hotInstance.isDestroyed || !(0, _rootInstance.isRootInstance)(hotInstance) || !readyGrids.has(hotInstance)) {
        return;
    }
    (0, _licenseCapabilities.pruneMissingCapabilities)(hotInstance);
    // A key passed later that leaves nothing out, or options turned off until nothing is missing, takes
    // the message away.
    if (!(0, _licenseCapabilities.hasMissingCapabilities)(hotInstance)) {
        (0, _licenseCapabilities.forgetMissingCapabilities)(hotInstance);
        hideMissingFeaturesInBar(hotInstance);
        return;
    }
    const missing = (0, _licenseCapabilities.takeChangedMissingCapabilities)(hotInstance);
    if (missing === null) {
        return;
    }
    const { channels } = (0, _mixed._getLicenseState)(missing.key);
    const { text, parts } = (0, _mixed._buildMissingFeaturesMessage)(missing.features);
    const printedKey = `${missing.key}\n${missing.features.map(({ capability })=>capability).join(',')}`;
    // A list that only got shorter updates the bar: nothing new is missing, so the console stays quiet.
    if (channels.console && missing.added && !printedMissingFeatures.has(printedKey)) {
        printedMissingFeatures.add(printedKey);
        (0, _console.error)(text);
    }
    if (channels.ui) {
        showMissingFeaturesInBar(hotInstance, parts);
    } else {
        hideMissingFeaturesInBar(hotInstance);
    }
}
function assertLicensedCall(hotInstance, license) {
    if (!(0, _licenseCapabilities.isPluginLicense)(license) || (0, _licenseCapabilities.hasLicenseCapability)(hotInstance, license.capability)) {
        return;
    }
    (0, _licenseCapabilities.reportMissingCapability)(hotInstance, license);
    flushMissingCapabilities(hotInstance);
    (0, _errors.throwWithCause)((0, _mixed._buildMissingFeaturesMessage)([
        license
    ]).text);
}
function isLicensedUse(hotInstance, license) {
    if (!(0, _licenseCapabilities.isPluginLicense)(license) || (0, _licenseCapabilities.hasLicenseCapability)(hotInstance, license.capability)) {
        return true;
    }
    if ((0, _licenseCapabilities.reportMissingCapability)(hotInstance, license)) {
        hotInstance._registerMicrotask(()=>flushMissingCapabilities(hotInstance));
    }
    return false;
}
/**
 * Shows the missing features in the license bar of a grid. A grid has one license bar: a bar that
 * already carries a lifecycle message gets the text as a second block, and a grid with no bar gets one.
 * A later call replaces the block's text. The bar made here is kept for the grid's life (`ownBars`):
 * its focus scope is registered once, and registering the same scope again throws, so a bar taken out
 * by `hideMissingFeaturesInBar()` is put back rather than built again.
 *
 * @param {HotInstance} hotInstance The root Handsontable instance.
 * @param {Array} parts The message parts.
 */ function showMissingFeaturesInBar(hotInstance, parts) {
    const container = hotInstance.rootSlotBottomElement;
    if (!container) {
        return;
    }
    const ownerDocument = container.ownerDocument;
    let bar = getNotificationElement(hotInstance);
    if (!bar) {
        bar = ownBars.get(hotInstance) ?? null;
        if (bar) {
            appendBarLast(container, bar);
        } else {
            bar = (0, _mixed._createLicenseBar)(ownerDocument, LICENSE_INFO_CLASS);
            mountBottomLicenseBar(hotInstance, bar);
            ownBars.set(hotInstance, bar);
        }
    }
    const block = bar.querySelector(`.${MISSING_FEATURES_CLASS}`);
    if (block) {
        (0, _element.empty)(block);
        (0, _mixed._renderMessageParts)(block, parts, ownerDocument);
    } else {
        bar.appendChild((0, _mixed._createLicenseBarBlock)(ownerDocument, LICENSE_INFO_CLASS, parts, MISSING_FEATURES_CLASS));
    }
}
/**
 * Takes the missing-features message out of a grid's license bar, when the key passed last leaves nothing
 * out or keeps the bar shut (`no-ui-warns`). A bar that holds no lifecycle message then leaves the page; it
 * stays in `ownBars`, so its focus scope, which reads whether the bar is in the page, simply stands aside.
 *
 * @param {HotInstance} hotInstance The root Handsontable instance.
 */ function hideMissingFeaturesInBar(hotInstance) {
    const bar = getNotificationElement(hotInstance);
    const block = bar?.querySelector(`.${MISSING_FEATURES_CLASS}`);
    if (!bar || !block) {
        return;
    }
    block.remove();
    if (bar.querySelector(`.${LICENSE_INFO_CLASS}_inner`) === null) {
        const container = bar.parentElement;
        bar.remove();
        if (container) {
            (0, _layoutManager.refreshSlotFilledState)(_constants.LAYOUT_SLOTS.BOTTOM, container);
        }
    }
}
