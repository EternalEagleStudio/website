/**
 * Navigator-shaped input for the browser/platform helpers.
 *
 * When the whole argument is omitted, `userAgent` and `platform` use the
 * {@link setBrowserMeta} / {@link setPlatformMeta} caches, and `maxTouchPoints`
 * is read from the live `navigator`. When an object is passed, only the fields
 * it provides are used: a missing `userAgent` or `platform` still uses the
 * cache, and a missing `maxTouchPoints` is `0`. A custom navigator is never
 * mixed with the process-wide cache for a field it actually provides.
 */
type NavigatorLike = {
    userAgent?: string;
    maxTouchPoints?: number;
    platform?: string;
};
/**
 *
 */
export declare function setBrowserMeta({ userAgent, vendor }?: {
    userAgent?: string;
    vendor?: string;
}): void;
/**
 *
 */
export declare function setPlatformMeta({ platform }?: {
    platform?: string;
}): void;
/**
 *
 */
export declare function isChrome(): boolean;
/**
 *
 */
export declare function isChromeWebKit(): boolean;
/**
 *
 */
export declare function isFirefox(): boolean;
/**
 *
 */
export declare function isFirefoxWebKit(): boolean;
/**
 *
 */
export declare function isSafari(): boolean;
/**
 *
 */
export declare function isSafariBefore261(): boolean;
/**
 *
 */
export declare function isEdge(): boolean;
/**
 *
 */
export declare function isEdgeWebKit(): boolean;
/**
 * Returns `true` when the user-agent matches a mobile device.
 *
 * With no argument, uses the UA cached by {@link setBrowserMeta} at module load (or the last
 * `setBrowserMeta` call). Passing `{ userAgent }` evaluates that string instead, so a custom
 * navigator is not mixed with the process-wide cache.
 *
 * @param {object} [navigatorLike] Navigator-like object. Omit to use the cached UA.
 * @param {string} [navigatorLike.userAgent] User-agent to test.
 * @returns {boolean}
 */
export declare function isMobileBrowser(navigatorLike?: NavigatorLike): boolean;
/**
 *
 */
export declare function isIOS(): boolean;
/**
 * Returns `true` on iPadOS 13+, which reports a desktop Macintosh UA (`MacIntel` +
 * `maxTouchPoints > 2`).
 *
 * `maxTouchPoints` is read from the argument, or from the live `navigator` when omitted.
 * `platform` is read from the argument when provided; otherwise it uses the value cached by
 * {@link setPlatformMeta}. The no-arg path keeps that cache authoritative.
 *
 * @param {object} [navigatorLike] Navigator-like object. Omit for live `maxTouchPoints` and the
 * cached platform.
 * @param {number} [navigatorLike.maxTouchPoints] Maximum simultaneous touch points.
 * @param {string} [navigatorLike.platform] Navigator platform string.
 * @returns {boolean}
 */
export declare function isIpadOS(navigatorLike?: NavigatorLike): boolean;
/**
 * Returns `true` on a mobile user-agent, or on iPadOS that reports a desktop Macintosh UA
 * (iPadOS 13+). Use this for touch-first UI such as mobile selection handles and the `.mobile`
 * CSS class. Do not use it to skip mouse listeners: Walkontable `event.ts` must keep
 * `isMobileBrowser()` so dual-listener devices still register both sets. Do not use
 * it to hide desktop mouse-driven affordances iPad should keep (`moveCells`).
 *
 * @param {object} [navigatorLike] Navigator-like object. Omit to use the cached UA, the live
 * `maxTouchPoints`, and the cached platform.
 * @param {string} [navigatorLike.userAgent] User-agent forwarded to {@link isMobileBrowser}.
 * @param {number} [navigatorLike.maxTouchPoints] Maximum simultaneous touch points.
 * @param {string} [navigatorLike.platform] Navigator platform string.
 * @returns {boolean}
 */
export declare function isMobileOrIpadOS(navigatorLike?: NavigatorLike): boolean;
/**
 *
 */
export declare function isWindowsOS(): boolean;
/**
 *
 */
export declare function isMacOS(): boolean;
/**
 *
 */
export declare function isLinuxOS(): boolean;
export {};
