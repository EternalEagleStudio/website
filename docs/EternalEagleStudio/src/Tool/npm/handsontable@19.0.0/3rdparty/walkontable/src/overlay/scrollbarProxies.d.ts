import type { EngineContext } from '../wire';
/**
 * A box in the master overlay's coordinates (the holder's offset parent), in pixels.
 */
export interface ProxyBox {
    left: number;
    top: number;
    width: number;
    height: number;
}
/**
 * What one axis needs: the proxy that shows the scrollbar, the length of its spacer, and the boxes that
 * cover the rest of the gutter.
 */
export interface AxisProxyLayout {
    proxy: ProxyBox;
    spacer: number;
    fillers: ProxyBox[];
}
/**
 * The layout of both axes. `null` leaves that axis to the holder's own scrollbar.
 */
export interface ScrollbarProxyLayout {
    vertical: AxisProxyLayout | null;
    horizontal: AxisProxyLayout | null;
}
/**
 * The measurements `resolveScrollbarProxyLayout` works from.
 */
export interface ScrollbarProxyInput {
    /**
     * The master holder, measured: its offset in its offset parent (`x`, `y`), its border box (`boxWidth`,
     * `boxHeight`), its client box (`viewX`, `viewWidth`, `viewHeight`), and its scroll size
     * (`contentWidth`, `contentHeight`). `viewX` is where the client box starts in the border box
     * (`clientLeft`; the holder has no border): the vertical scrollbar's width when the browser draws it
     * on the left, else 0. The side is measured, not taken from the layout direction, because a browser
     * may keep the bar on the right in a right-to-left grid (Safari follows the system's direction).
     */
    holder: {
        x: number;
        y: number;
        boxWidth: number;
        boxHeight: number;
        viewX: number;
        viewWidth: number;
        viewHeight: number;
        contentWidth: number;
        contentHeight: number;
    };
    /**
     * Whether the grid runs right to left, so its start insets are on the right.
     */
    rtl: boolean;
    /**
     * The non-scrolling bands along each edge of the holder's client box: the column headers plus the
     * frozen top rows, the frozen bottom rows, the row headers plus the frozen start columns, and the
     * frozen end columns.
     */
    insets: {
        top: number;
        bottom: number;
        start: number;
        end: number;
    };
    ownsVertical: boolean;
    ownsHorizontal: boolean;
}
/**
 * Places the scrollbar of each axis along the part of the holder's edge that scrolls.
 *
 * An axis gets a proxy only when the holder owns it, reserves a classic gutter for it (an overlay
 * scrollbar takes no space and keeps the clearance band of `scrollbarClearance.ts`), and a header or a
 * frozen band takes part of the edge. The proxy fills that part of the gutter, the fillers fill the rest,
 * so the holder's own scrollbar is covered along the whole edge. The gutter corner is covered apart, by
 * `resolveScrollbarCorner`.
 *
 * @param {ScrollbarProxyInput} input The measurements.
 * @returns {ScrollbarProxyLayout}
 */
export declare function resolveScrollbarProxyLayout(input: ScrollbarProxyInput): ScrollbarProxyLayout;
/**
 * Which axes could take a proxy, answered without reading the DOM: the holder scrolls the axis and a
 * header or a frozen band is rendered along it.
 */
export interface ScrollbarProxyCandidates {
    vertical: boolean;
    horizontal: boolean;
    /**
     * The holder scrolls at least one axis itself, so a classic gutter it reserves gets the frame drawn
     * over it - with or without a header or a frozen band.
     */
    framed: boolean;
}
/**
 * The area the grid's frame is redrawn over: the gutters of the holder's classic scrollbars, as a
 * `clip-path` polygon in the holder's own box. The browser paints a scroll container's scrollbars above
 * its own `box-shadow`, so the frame the theme draws as an inset shadow on the holder is hidden along
 * the bottom edge and the vertical scrollbar's side wherever a classic scrollbar runs. `null` when the
 * holder reserves no gutter.
 *
 * @param {ScrollbarProxyInput['holder']} holder The measured holder.
 * @returns {string | null}
 */
export declare function resolveScrollbarFrameClip(holder: ScrollbarProxyInput['holder']): string | null;
/**
 * The square where the two gutters meet, or `null` unless the holder reserves both. The holder paints
 * that corner itself, and Safari paints it white once `scrollbar-color` applies (it then ignores
 * `::-webkit-scrollbar-corner`), so it is covered in the track color like the rest of the gutters.
 *
 * @param {ScrollbarProxyInput['holder']} holder The measured holder.
 * @returns {ProxyBox | null}
 */
export declare function resolveScrollbarCorner(holder: ScrollbarProxyInput['holder']): ProxyBox | null;
/**
 * Which corners of the holder's border box a box shares. A piece placed there takes the holder's
 * rounding on that corner, as the holder's own scrollbar is clipped to it, so no square corner sticks
 * out past the rounded frame.
 *
 * @param {ProxyBox} box The box.
 * @param {ScrollbarProxyInput['holder']} holder The measured holder.
 * @returns {{ topLeft: boolean, topRight: boolean, bottomRight: boolean, bottomLeft: boolean }}
 */
export declare function resolveOuterCorners(box: ProxyBox, holder: ScrollbarProxyInput['holder']): {
    topLeft: boolean;
    topRight: boolean;
    bottomRight: boolean;
    bottomLeft: boolean;
};
/**
 * The proxy's `scrollbar-color`: the holder's thumb on a transparent track, so the proxy's own
 * background shows the track. Firefox draws a classic track it colors itself with a line and a shadow
 * along its content side, which the fillers beside the proxy do not have. A value that is not two
 * colors (`auto`) is kept as it is.
 *
 * @param {string} holderScrollbarColor The holder's computed `scrollbar-color`.
 * @returns {string}
 */
export declare function resolveProxyScrollbarColor(holderScrollbarColor: string): string;
/**
 * Assembles the ScrollbarProxies dependencies from the engine composition context. The candidates and
 * the insets come from the owning Overlays instance, which knows its overlays.
 *
 * @param {EngineContext} ctx The engine composition context.
 * @param {Function} getCandidates Returns which axes could take a proxy, without a DOM read.
 * @param {Function} getInsets Returns the non-scrolling bands along each edge (reads the DOM).
 * @returns {object} The ScrollbarProxies dependency set.
 */
export declare function createScrollbarProxiesDeps(ctx: EngineContext, getCandidates: () => ScrollbarProxyCandidates, getInsets: () => ScrollbarProxyInput['insets']): {
    rootDocument: Document;
    geometryReader: import("../domMeasure/geometryReader").GeometryReader;
    wtSettings: import("../settings").default;
    eventManager: import("../../../../eventManager").default;
    getWtTable: () => import("../table/baseTable").default;
    getCandidates: () => ScrollbarProxyCandidates;
    getInsets: () => ScrollbarProxyInput["insets"];
};
/**
 * The ScrollbarProxies dependencies, inferred from `createScrollbarProxiesDeps`.
 */
export type ScrollbarProxiesDeps = ReturnType<typeof createScrollbarProxiesDeps>;
/**
 * Shows the grid's classic scrollbars along the scrolling part of each edge only.
 *
 * The master holder keeps scrolling the grid and keeps its gutters, so no size the viewport is computed
 * from changes. An empty scroll container per axis sits in that gutter, next to the holder, with a spacer
 * that gives it the holder's scroll range; its native scrollbar is what the user sees and drags. The two
 * offsets are copied both ways. A proxy offset is compared with the last one copied INTO it, never with
 * the holder's: while the proxy's range lags the holder's (rows added before the next layout), a write
 * the browser clamped would otherwise read as a user scroll and pull the grid back.
 *
 * @class ScrollbarProxies
 */
export declare class ScrollbarProxies {
    #private;
    /**
     * @param {ScrollbarProxiesDeps} deps The dependency set.
     */
    constructor(deps: ScrollbarProxiesDeps);
    /**
     * Measures the grid and places (or hides) the proxies and the frame. Call it after a draw that may
     * have changed a size: a full draw, or a resize of the overlays.
     */
    update(): void;
    /**
     * Whether the element is one of the proxies, so a press on it can count as a scrollbar press.
     *
     * @param {EventTarget | null} element The element to test.
     * @returns {boolean}
     */
    isProxy(element: EventTarget | null): boolean;
    /**
     * Removes the elements and the listeners.
     */
    destroy(): void;
}
