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
    get createIcon () {
        return createIcon;
    },
    get createTrackedIconSync () {
        return createTrackedIconSync;
    },
    get linkIconSource () {
        return linkIconSource;
    },
    get syncIcon () {
        return syncIcon;
    }
});
const _icons = require("./utils/icons");
/**
 * Nested Handsontable instances that draw their icons with another instance's theme, keyed by
 * the nested instance. Only a root instance gets a `ThemeManager` (`core.ts`), so a nested grid
 * such as the Filters by-value list would otherwise always take the plain-glyph fallback and
 * ignore the root's class-list or renderer mapping. Weak, so the link never keeps a destroyed
 * instance alive.
 */ const iconSources = new WeakMap();
function linkIconSource(hot, source) {
    iconSources.set(hot, source);
}
/**
 * Returns the theme manager an instance draws its icons with: its own, or the one of the
 * instance it was linked to through `linkIconSource()`.
 *
 * @param {object} hot The Handsontable instance.
 * @returns {object|null}
 */ function resolveThemeManager(hot) {
    return hot.themeManager ?? iconSources.get(hot)?.themeManager ?? null;
}
function createIcon(hot, name, options = {}) {
    const themeManager = resolveThemeManager(hot);
    if (themeManager) {
        return themeManager.createIcon(name, options);
    }
    const element = hot.rootDocument.createElement('i');
    const classes = [
        _icons.ICON_CLASS,
        (0, _icons.getIconClassName)(name)
    ];
    if (options.flipInRtl) {
        classes.push(_icons.ICON_FLIP_RTL_CLASS);
    }
    if (options.className) {
        classes.push(options.className);
    }
    element.className = classes.join(' ');
    element.setAttribute('aria-hidden', 'true');
    return element;
}
function syncIcon(hot, container, slotClass, name, options = {}) {
    const existing = container.querySelector(`.${slotClass}`);
    if (name === null) {
        existing?.remove();
        return null;
    }
    if (existing?.classList.contains((0, _icons.getIconClassName)(name))) {
        // A kept slot's classes are right, but the theme's mapping for this name (glyph vs. class
        // list vs. renderer) can still have changed since this element was built - a runtime `icons`
        // config change or theme switch. Re-applying on every draw would turn this cheap class check
        // into a full className rewrite per icon per draw (this runs on every header draw), so the
        // revision stamp lets a kept element skip the reapply until the mapping actually moved.
        const themeManager = resolveThemeManager(hot);
        const slotOptions = {
            ...options,
            className: [
                options.className,
                slotClass
            ].filter(Boolean).join(' ')
        };
        if (!themeManager) {
            // The grid moved from a theme object to a class-name theme, which destroys its manager. An
            // element a manager built still carries that manager's class list or renderer markup under
            // `ht-icon--external`, which turns the mask off, so it would paint nothing (or stale
            // markup). Rebuild it through the plain-glyph fallback; an element that never had a
            // manager has neither the stamp nor the class and is kept as is.
            if (existing.dataset.htIconsRevision !== undefined || existing.classList.contains(_icons.ICON_EXTERNAL_CLASS)) {
                const fallback = createIcon(hot, name, slotOptions);
                existing.replaceWith(fallback);
                return fallback;
            }
            return existing;
        }
        const revision = String(themeManager.getIconsRevision());
        if (existing.dataset.htIconsRevision !== revision) {
            themeManager.applyIcon(existing, name, slotOptions);
            existing.dataset.htIconsRevision = revision;
        }
        return existing;
    }
    const icon = createIcon(hot, name, {
        ...options,
        className: [
            options.className,
            slotClass
        ].filter(Boolean).join(' ')
    });
    const themeManager = resolveThemeManager(hot);
    if (themeManager) {
        icon.dataset.htIconsRevision = String(themeManager.getIconsRevision());
    }
    if (existing) {
        existing.replaceWith(icon);
    } else {
        container.appendChild(icon);
    }
    return icon;
}
function createTrackedIconSync() {
    const filledContainers = new WeakSet();
    return (hot, container, slotClass, name, options = {})=>{
        if (name === null && !filledContainers.has(container)) {
            return null;
        }
        if (name !== null) {
            filledContainers.add(container);
        }
        return syncIcon(hot, container, slotClass, name, options);
    };
}
