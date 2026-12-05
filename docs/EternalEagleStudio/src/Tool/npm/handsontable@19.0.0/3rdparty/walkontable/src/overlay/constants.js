/**
 * @typedef {'top'|'bottom'|'inline_start'|'inline_end'|'top_inline_start_corner'|'bottom_inline_start_corner'|
 * 'top_inline_end_corner'|'bottom_inline_end_corner'} CLONE_TYPES_ENUM
 */ "use strict";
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
    get CLONE_BOTTOM () {
        return CLONE_BOTTOM;
    },
    get CLONE_BOTTOM_INLINE_END_CORNER () {
        return CLONE_BOTTOM_INLINE_END_CORNER;
    },
    get CLONE_BOTTOM_INLINE_START_CORNER () {
        return CLONE_BOTTOM_INLINE_START_CORNER;
    },
    get CLONE_CLASS_NAMES () {
        return CLONE_CLASS_NAMES;
    },
    get CLONE_INLINE_END () {
        return CLONE_INLINE_END;
    },
    get CLONE_INLINE_START () {
        return CLONE_INLINE_START;
    },
    get CLONE_TOP () {
        return CLONE_TOP;
    },
    get CLONE_TOP_INLINE_END_CORNER () {
        return CLONE_TOP_INLINE_END_CORNER;
    },
    get CLONE_TOP_INLINE_START_CORNER () {
        return CLONE_TOP_INLINE_START_CORNER;
    },
    get CLONE_TYPES () {
        return CLONE_TYPES;
    },
    get INLINE_END_CLONE_TYPES () {
        return INLINE_END_CLONE_TYPES;
    },
    get INLINE_END_FREEZE_LINE_SHARED_CLASS () {
        return INLINE_END_FREEZE_LINE_SHARED_CLASS;
    },
    get OVERLAY_RAIL_CLASS_NAME () {
        return OVERLAY_RAIL_CLASS_NAME;
    },
    get OVERLAY_SCROLLBAR_CLEARANCE () {
        return OVERLAY_SCROLLBAR_CLEARANCE;
    },
    get OVERLAY_SCROLLBAR_FADE_DELAY () {
        return OVERLAY_SCROLLBAR_FADE_DELAY;
    },
    get OVERLAY_SCROLLBAR_FILLER_CLASS () {
        return OVERLAY_SCROLLBAR_FILLER_CLASS;
    },
    get OVERLAY_SCROLLBAR_FILLER_HOST_CLASS () {
        return OVERLAY_SCROLLBAR_FILLER_HOST_CLASS;
    },
    get OVERLAY_SCROLLBAR_PROXIMITY () {
        return OVERLAY_SCROLLBAR_PROXIMITY;
    },
    get RESIZE_LOOP_GUARD_RECONNECT_DELAY () {
        return RESIZE_LOOP_GUARD_RECONNECT_DELAY;
    },
    get RESIZE_LOOP_GUARD_RECONNECT_MAX_DELAY () {
        return RESIZE_LOOP_GUARD_RECONNECT_MAX_DELAY;
    },
    get RESIZE_LOOP_GUARD_THRESHOLD () {
        return RESIZE_LOOP_GUARD_THRESHOLD;
    },
    get SCROLLBAR_CORNER_CLASS () {
        return SCROLLBAR_CORNER_CLASS;
    },
    get SCROLLBAR_FRAME_CLASS () {
        return SCROLLBAR_FRAME_CLASS;
    },
    get SCROLLBAR_PROXY_CLASS () {
        return SCROLLBAR_PROXY_CLASS;
    },
    get SCROLLBAR_PROXY_FILLER_CLASS () {
        return SCROLLBAR_PROXY_FILLER_CLASS;
    }
});
const CLONE_TOP = 'top';
const CLONE_BOTTOM = 'bottom';
const CLONE_INLINE_START = 'inline_start';
const CLONE_INLINE_END = 'inline_end';
const CLONE_TOP_INLINE_START_CORNER = 'top_inline_start_corner';
const CLONE_BOTTOM_INLINE_START_CORNER = 'bottom_inline_start_corner';
const CLONE_TOP_INLINE_END_CORNER = 'top_inline_end_corner';
const CLONE_BOTTOM_INLINE_END_CORNER = 'bottom_inline_end_corner';
const CLONE_TYPES = [
    CLONE_TOP,
    CLONE_BOTTOM,
    CLONE_INLINE_START,
    CLONE_INLINE_END,
    CLONE_TOP_INLINE_START_CORNER,
    CLONE_BOTTOM_INLINE_START_CORNER,
    CLONE_TOP_INLINE_END_CORNER,
    CLONE_BOTTOM_INLINE_END_CORNER
];
const INLINE_END_CLONE_TYPES = [
    CLONE_INLINE_END,
    CLONE_TOP_INLINE_END_CORNER,
    CLONE_BOTTOM_INLINE_END_CORNER
];
const OVERLAY_SCROLLBAR_CLEARANCE = 16;
const OVERLAY_SCROLLBAR_PROXIMITY = 16;
const OVERLAY_SCROLLBAR_FADE_DELAY = 1000;
const OVERLAY_SCROLLBAR_FILLER_HOST_CLASS = 'htScrollbarClearanceFillers';
const OVERLAY_SCROLLBAR_FILLER_CLASS = 'htScrollbarClearanceFiller';
const SCROLLBAR_PROXY_CLASS = 'htScrollbarProxy';
const SCROLLBAR_PROXY_FILLER_CLASS = 'htScrollbarProxyFiller';
const SCROLLBAR_FRAME_CLASS = 'htScrollbarFrame';
const SCROLLBAR_CORNER_CLASS = 'htScrollbarCorner';
const RESIZE_LOOP_GUARD_THRESHOLD = 300;
const RESIZE_LOOP_GUARD_RECONNECT_DELAY = 2000;
const RESIZE_LOOP_GUARD_RECONNECT_MAX_DELAY = 30000;
const OVERLAY_RAIL_CLASS_NAME = 'htOverlayRail';
const INLINE_END_FREEZE_LINE_SHARED_CLASS = 'htFreezeLineShared';
const CLONE_CLASS_NAMES = new Map([
    [
        CLONE_TOP,
        `ht_clone_${CLONE_TOP}`
    ],
    [
        CLONE_BOTTOM,
        `ht_clone_${CLONE_BOTTOM}`
    ],
    [
        CLONE_INLINE_START,
        `ht_clone_${CLONE_INLINE_START} ht_clone_left`
    ],
    [
        CLONE_TOP_INLINE_START_CORNER,
        `ht_clone_${CLONE_TOP_INLINE_START_CORNER} ht_clone_top_left_corner`
    ],
    [
        CLONE_BOTTOM_INLINE_START_CORNER,
        `ht_clone_${CLONE_BOTTOM_INLINE_START_CORNER} ht_clone_bottom_left_corner`
    ],
    [
        CLONE_INLINE_END,
        `ht_clone_${CLONE_INLINE_END}`
    ],
    [
        CLONE_TOP_INLINE_END_CORNER,
        `ht_clone_${CLONE_TOP_INLINE_END_CORNER}`
    ],
    [
        CLONE_BOTTOM_INLINE_END_CORNER,
        `ht_clone_${CLONE_BOTTOM_INLINE_END_CORNER}`
    ]
]);
