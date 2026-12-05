function _check_private_redeclaration(obj, privateCollection) {
    if (privateCollection.has(obj)) {
        throw new TypeError("Cannot initialize the same private elements twice on an object");
    }
}
function _class_apply_descriptor_get(receiver, descriptor) {
    if (descriptor.get) {
        return descriptor.get.call(receiver);
    }
    return descriptor.value;
}
function _class_apply_descriptor_set(receiver, descriptor, value) {
    if (descriptor.set) {
        descriptor.set.call(receiver, value);
    } else {
        if (!descriptor.writable) {
            throw new TypeError("attempted to set read only private field");
        }
        descriptor.value = value;
    }
}
function _class_extract_field_descriptor(receiver, privateMap, action) {
    if (!privateMap.has(receiver)) {
        throw new TypeError("attempted to " + action + " private field on non-instance");
    }
    return privateMap.get(receiver);
}
function _class_private_field_get(receiver, privateMap) {
    var descriptor = _class_extract_field_descriptor(receiver, privateMap, "get");
    return _class_apply_descriptor_get(receiver, descriptor);
}
function _class_private_field_init(obj, privateMap, value) {
    _check_private_redeclaration(obj, privateMap);
    privateMap.set(obj, value);
}
function _class_private_field_set(receiver, privateMap, value) {
    var descriptor = _class_extract_field_descriptor(receiver, privateMap, "set");
    _class_apply_descriptor_set(receiver, descriptor, value);
    return value;
}
function _class_private_method_get(receiver, privateSet, fn) {
    if (!privateSet.has(receiver)) {
        throw new TypeError("attempted to get private field on non-instance");
    }
    return fn;
}
function _class_private_method_init(obj, privateSet) {
    _check_private_redeclaration(obj, privateSet);
    privateSet.add(obj);
}
import { addClass, isHTMLElement, removeClass } from '../../../helpers/dom/element.mjs';
import { LongPressDetector } from '../../../helpers/dom/longPress.mjs';
import { computeDropIndex } from './dropIndex.mjs';
/**
 * The class the bar wears for the length of a drag. The stylesheet keys the grab cursor and the
 * muted hover states off it.
 *
 * @type {string}
 */ export const DRAGGING_CLASS = 'ht-sheets-bar-dragging';
/**
 * The class the bar wears from the moment a tab is pressed, before the drag threshold. The
 * stylesheet keys the grab cursor off it, so the hand closes on press-down rather than on the
 * first move — the UX review asked for the cursor a beat earlier than the drag itself.
 *
 * @type {string}
 */ export const PRESSING_CLASS = 'ht-sheets-bar-pressing';
/**
 * The class a tab wears once a touch press has held it long enough to drag it.
 *
 * @type {string}
 */ export const LIFTED_CLASS = 'ht-sheets-bar__tab--lifted';
/**
 * Pointer travel, in pixels, before a press on a tab becomes a drag. Below it the gesture stays
 * a click, so activating a sheet and opening the rename editor keep working with an unsteady
 * hand or a finger.
 *
 * @type {number}
 */ const DRAG_THRESHOLD = 4;
/**
 * Width, in pixels, of the band at each end of the strip that scrolls it while a tab is held
 * there. It is what lets a drag reach a tab that overflow has pushed out of sight.
 *
 * @type {number}
 */ const AUTO_SCROLL_ZONE = 48;
/**
 * The fastest the strip scrolls itself, in pixels per frame, reached at the very edge. Closer to
 * the middle of the band the speed tapers off, so a tab parked just inside it creeps rather than
 * bolts.
 *
 * @type {number}
 */ const AUTO_SCROLL_SPEED = 14;
/**
 * Reads how far a transform currently shifts an element along the x axis, in pixels.
 *
 * During the reorder animation the transition drives the transform, so the offset lives in the
 * computed style rather than in the inline one.
 *
 * @param {HTMLElement} element The element to read.
 * @returns {number} The current x translation, `0` for an untransformed element.
 */ export function translationOf(element) {
    const view = element.ownerDocument.defaultView;
    const transform = view?.getComputedStyle(element).transform;
    if (!transform || transform === 'none') {
        return 0;
    }
    const matrix = transform.match(/matrix(3d)?\(([^)]+)\)/);
    if (!matrix) {
        return 0;
    }
    const values = matrix[2].split(',').map(parseFloat);
    return (matrix[1] === '3d' ? values[12] : values[4]) || 0;
}
var _host = /*#__PURE__*/ new WeakMap(), _dragRoot = /*#__PURE__*/ new WeakMap(), _eventManager = /*#__PURE__*/ new WeakMap(), _onCommit = /*#__PURE__*/ new WeakMap(), _onDragStart = /*#__PURE__*/ new WeakMap(), _onHoldRelease = /*#__PURE__*/ new WeakMap(), _longPress = /*#__PURE__*/ new WeakMap(), /**
   * Whether the press in progress comes from a finger or a pen, which must hold the tab before it
   * drags, rather than from a mouse, which drags at once.
   */ _isTouchPress = /*#__PURE__*/ new WeakMap(), /**
   * Whether the touch press in progress was held long enough to lift the tab.
   */ _isLifted = /*#__PURE__*/ new WeakMap(), /**
   * Where a touch press is while it times its hold, horizontally. The hold allows the finger to
   * drift, and the drag measures its threshold from this point once the tab lifts.
   */ _holdX = /*#__PURE__*/ new WeakMap(), /**
   * The tab being dragged, or `null` when no gesture is in progress.
   */ _tab = /*#__PURE__*/ new WeakMap(), /**
   * The dragged sheet's id.
   */ _id = /*#__PURE__*/ new WeakMap(), /**
   * The pointer id the live gesture belongs to. Events carrying any other id are ignored, so a
   * second pointer cannot hijack or abandon a gesture already in progress.
   */ _pointerId = /*#__PURE__*/ new WeakMap(), /**
   * Pointer coordinate the gesture started at, used for the threshold and the offset.
   */ _originX = /*#__PURE__*/ new WeakMap(), /**
   * Distance between the pointer and the tab's leading edge when the gesture started. Keeping it
   * constant is what makes the tab stay under the point it was grabbed by. The edge is the tab's
   * resting one: a tab still sliding (a FLIP, or a new tab's entrance) is measured without its
   * in-flight translation, because the drag stops the slide and the tab then jumps to rest.
   */ _grabOffset = /*#__PURE__*/ new WeakMap(), /**
   * The dragged tab's index when the gesture started, restored when the drag is canceled.
   */ _originIndex = /*#__PURE__*/ new WeakMap(), /**
   * Whether the gesture has passed the threshold and become a drag.
   */ _isDragging = /*#__PURE__*/ new WeakMap(), /**
   * The pointer coordinate the last move reported. The auto-scroll frames replay the drag from
   * it, because the content moves under a pointer that is standing still.
   */ _lastClientX = /*#__PURE__*/ new WeakMap(), /**
   * Pixels per frame the strip is scrolling itself by, negative toward the start. Zero when the
   * pointer is away from both ends.
   */ _scrollSpeed = /*#__PURE__*/ new WeakMap(), /**
   * Handle of the pending auto-scroll frame, or `0` when none is scheduled.
   */ _frame = /*#__PURE__*/ new WeakMap(), /**
   * Follows the pointer: starts the drag once past the threshold, then keeps the tab under the
   * pointer and the strip reordered around it.
   *
   * @param {PointerEvent} event The pointermove event.
   */ _onPointerMove = /*#__PURE__*/ new WeakMap(), /**
   * Puts the tab in the slot the pointer is over and repaints it under the pointer.
   *
   * @param {HTMLElement} tab The dragged tab.
   */ _reorder = /*#__PURE__*/ new WeakSet(), /**
   * Brings the dragged tab to `target` by moving the tabs it passes, never the tab itself.
   *
   * A re-inserted element loses its pointer capture, and taking the capture back from the
   * `lostpointercapture` handler crashes the desktop WebKit content process. Moving the
   * neighbors keeps the dragged tab in place in the DOM, so its capture is never lost.
   *
   * @param {HTMLElement} tab The dragged tab.
   * @param {HTMLElement[]} tabs The tabs in DOM order.
   * @param {number} from The dragged tab's current index.
   * @param {number} target The index the dragged tab moves to.
   */ _moveAround = /*#__PURE__*/ new WeakSet(), /**
   * Scrolls the strip while the pointer is held near either end, so a drag can reach the tabs
   * overflow has pushed out of sight. The speed tapers off with the distance from the edge, and
   * each frame replays the drag, because the slots move under a pointer that is standing still.
   */ _syncAutoScroll = /*#__PURE__*/ new WeakSet(), /**
   * Returns how fast the strip scrolls for a pointer this far from the edge.
   *
   * @param {number} distance Distance from the edge, in pixels.
   * @returns {number} Pixels per frame, at least 1 anywhere inside the band.
   */ _speedAt = /*#__PURE__*/ new WeakSet(), /**
   * Scrolls one frame's worth and replays the drag against the content's new position.
   */ _onFrame = /*#__PURE__*/ new WeakMap(), /**
   * Stops the strip scrolling itself and drops any frame still pending.
   */ _stopAutoScroll = /*#__PURE__*/ new WeakSet(), /**
   * Slides the tabs the reorder displaced from where they were to where they now are.
   *
   * The reorder itself is a DOM move, which paints in one jump. Each displaced tab is put back
   * at its previous position with an untransitioned offset, then released — the browser animates
   * the way back, so the strip reads as tabs making room rather than snapping.
   *
   * @param {Map} previous The tabs' leading edges as they were before the reorder.
   */ _slideIntoPlace = /*#__PURE__*/ new WeakSet(), /**
   * Offsets the tab so it stays under the point it was grabbed by, clamped to the strip.
   *
   * @param {HTMLElement} tab The dragged tab.
   * @param {number} clientX The current pointer coordinate.
   */ _follow = /*#__PURE__*/ new WeakSet(), /**
   * Ends the gesture, reporting the move when the tab changed slot.
   */ _onPointerUp = /*#__PURE__*/ new WeakMap(), /**
   * Lifts the tab a touch press has held long enough: from now on the finger drags it. The drag
   * threshold and the grab offset start from where the finger rests now, not where it landed, so
   * the drift the hold allowed does not count as the start of a drag.
   */ _lift = /*#__PURE__*/ new WeakSet(), /**
   * Keeps the browser from panning the strip under a lifted tab. The strip lets the browser pan it
   * before the hold runs out, which is how a swipe scrolls the tabs; once the tab is lifted, the
   * finger's moves are the drag's.
   *
   * @param {TouchEvent} event The `touchmove` event.
   */ _onTouchMove = /*#__PURE__*/ new WeakMap(), /**
   * Ends a held touch press without the mouse events the browser would send for it, so a `click`
   * does not land on the tab after its menu opened or its drag ended. The listeners stay until no
   * finger is left on the screen: a second finger lifting first is not the end of the press.
   *
   * @param {TouchEvent} event The `touchend` event.
   */ _onTouchEnd = /*#__PURE__*/ new WeakMap(), /**
   * Drops the touch state when the browser cancels the touches, which sends no `touchend`.
   *
   * @param {TouchEvent} event The `touchcancel` event.
   */ _onTouchCancel = /*#__PURE__*/ new WeakMap(), /**
   * Aborts the gesture on Escape, putting the strip back the way it was.
   *
   * It listens on the window in the capture phase, ahead of the listeners on the document and
   * below it, so a page that stops Escape there cannot keep a drag alive. A window capture listener
   * the page added before the press still runs first. While a drag started with a fresh press runs,
   * the bar's focus scope is inactive, so the bar's own Escape shortcut does not run, and this
   * listener is the only one that cancels it. A canceled drag prevents the key's default, as the
   * bar's shortcut does, so the same press does not also close a dialog the grid sits in.
   *
   * @param {KeyboardEvent} event The keydown event.
   */ _onKeyDown = /*#__PURE__*/ new WeakMap(), /**
   * Aborts the gesture when the browser takes the pointer away — a `pointercancel`, or the
   * capture lost to a pointer released over another document.
   */ _onCancel = /*#__PURE__*/ new WeakMap(), /**
   * Gives the gesture up when the browser takes the pointer capture away mid-drag.
   *
   * A reorder never moves the dragged tab itself (`#moveAround`), so the capture is lost only
   * when the pointer is gone for good — released over another document, say — and no release
   * will ever reach the strip.
   *
   * The event bubbles, and a touch press captures the pointer on the element under the finger,
   * often the tab's label. Taking the capture onto the tab when the drag starts makes the label
   * lose it, so only a loss on the tab itself ends the gesture.
   *
   * @param {PointerEvent} event The lostpointercapture event.
   */ _onLostCapture = /*#__PURE__*/ new WeakMap(), /**
   * Aborts the gesture when the window loses focus mid-drag, since no release will ever reach
   * the document then.
   */ _onWindowBlur = /*#__PURE__*/ new WeakMap(), /**
   * Restores the original order and ends the gesture without reporting anything.
   */ _cancel = /*#__PURE__*/ new WeakSet(), /**
   * Clears the drag state and its visual marker.
   */ _finish = /*#__PURE__*/ new WeakSet(), /**
   * Detaches the listeners a touch press installed on the strip, once the browser has dispatched
   * the `touchend` that ends it (a `pointerup` comes first, and the `touchend` still has to be
   * canceled after a held press).
   */ _detachTouch = /*#__PURE__*/ new WeakSet(), /**
   * Detaches the document-level listeners the gesture installed.
   */ _detach = /*#__PURE__*/ new WeakSet(), /**
   * Returns the tabs currently in the strip, in DOM order.
   *
   * @returns {HTMLElement[]} The tab elements.
   */ _tabs = /*#__PURE__*/ new WeakSet(), /**
   * Returns a tab's index in the strip.
   *
   * @param {HTMLElement} tab The tab to locate.
   * @returns {number} Its index in DOM order.
   */ _indexOf = /*#__PURE__*/ new WeakSet();
/**
 * Drags a sheet tab along the strip, reordering the tabs under the pointer as it goes.
 *
 * The controller is presentation only: it shuffles DOM nodes so the strip always shows the
 * result, and on release reports the index the tab landed on. Committing that to the workbook —
 * and repainting from it — belongs to the plugin.
 */ export class TabDrag {
    /**
   * Begins tracking a press on a tab. The gesture only becomes a drag once the pointer travels
   * past the threshold, so this is safe to call on every `pointerdown`.
   *
   * @param {PointerEvent} event The originating pointer event.
   * @param {HTMLElement} tab The tab element under the pointer.
   * @param {number} id The sheet id the tab represents.
   */ start(event, tab, id) {
        if (_class_private_field_get(this, _tab)) {
            return;
        }
        _class_private_field_set(this, _tab, tab);
        _class_private_field_set(this, _id, id);
        _class_private_field_set(this, _pointerId, event.pointerId);
        _class_private_field_set(this, _originX, event.clientX);
        _class_private_field_set(this, _grabOffset, event.clientX - (tab.getBoundingClientRect().left - translationOf(tab)));
        _class_private_field_set(this, _originIndex, _class_private_method_get(this, _indexOf, indexOf).call(this, tab));
        _class_private_field_set(this, _isDragging, false);
        addClass(_class_private_field_get(this, _dragRoot), PRESSING_CLASS);
        const ownerDocument = _class_private_field_get(this, _host).ownerDocument;
        const view = ownerDocument.defaultView;
        _class_private_field_get(this, _eventManager).addEventListener(ownerDocument, 'pointermove', _class_private_field_get(this, _onPointerMove));
        _class_private_field_get(this, _eventManager).addEventListener(ownerDocument, 'pointerup', _class_private_field_get(this, _onPointerUp));
        _class_private_field_get(this, _eventManager).addEventListener(ownerDocument, 'pointercancel', _class_private_field_get(this, _onCancel));
        _class_private_field_get(this, _eventManager).addEventListener(tab, 'lostpointercapture', _class_private_field_get(this, _onLostCapture));
        if (view) {
            _class_private_field_get(this, _eventManager).addEventListener(view, 'keydown', _class_private_field_get(this, _onKeyDown), true);
            _class_private_field_get(this, _eventManager).addEventListener(view, 'blur', _class_private_field_get(this, _onWindowBlur));
        }
        _class_private_method_get(this, _detachTouch, detachTouch).call(this);
        _class_private_field_set(this, _isTouchPress, event.pointerType === 'touch' || event.pointerType === 'pen');
        if (_class_private_field_get(this, _isTouchPress)) {
            _class_private_field_get(this, _eventManager).addEventListener(_class_private_field_get(this, _host), 'touchmove', _class_private_field_get(this, _onTouchMove), {
                passive: false
            });
            _class_private_field_get(this, _eventManager).addEventListener(_class_private_field_get(this, _host), 'touchend', _class_private_field_get(this, _onTouchEnd), {
                passive: false
            });
            _class_private_field_get(this, _eventManager).addEventListener(_class_private_field_get(this, _host), 'touchcancel', _class_private_field_get(this, _onTouchCancel));
            _class_private_field_set(this, _holdX, event.clientX);
            _class_private_field_get(this, _longPress).start(event.clientX, event.clientY);
        }
    }
    /**
   * Whether a primary-button press on a tab is held: from `start()` until the pointer is lifted
   * or the press is canceled, wherever that happens on the page.
   *
   * @returns {boolean} `true` while a press is tracked.
   */ isPressing() {
        return _class_private_field_get(this, _tab) !== null;
    }
    /**
   * Whether the press in progress is a finger or a pen on a tab. Such a press decides what it is by
   * how long it is held: a `contextmenu` the browser raises during it is not the menu's opener.
   *
   * @returns {boolean} `true` while a touch press is tracked.
   */ isTouchPressing() {
        return _class_private_field_get(this, _tab) !== null && _class_private_field_get(this, _isTouchPress);
    }
    /**
   * The tab a press holds before it became a drag: a mouse press under the drag threshold, or a
   * touch press timing its hold or lifted. A repaint that keeps this tab where it was can leave
   * the press alone.
   *
   * @returns {HTMLElement | null} The pressed tab, or `null` with no press or mid-drag.
   */ heldTab() {
        return _class_private_field_get(this, _isDragging) ? null : _class_private_field_get(this, _tab);
    }
    /**
   * Whether a gesture has passed the threshold and is reordering the strip.
   *
   * @returns {boolean} `true` mid-drag.
   */ isDragging() {
        return _class_private_field_get(this, _isDragging);
    }
    /**
   * Stops any gesture in progress, restoring the original tab order, without detaching the
   * listeners. Safe to call whenever the host is about to be rebuilt out from under the
   * gesture — the listeners re-attach on the next `start()`.
   */ abort() {
        _class_private_method_get(this, _cancel, cancel).call(this);
    }
    /**
   * Stops any gesture in progress and detaches every listener.
   */ destroy() {
        this.abort();
        _class_private_method_get(this, _detach, detach).call(this);
        _class_private_method_get(this, _detachTouch, detachTouch).call(this);
    }
    /**
   * Binds the controller to a strip.
   *
   * @param {object} options The strip, the element that wears the dragging class, the event
   *   manager the document listeners register with, and an optional drag-start callback.
   * @param {Function} onCommit Called with the sheet id and the index it landed on.
   */ constructor(options, onCommit){
        _class_private_method_init(this, _reorder);
        _class_private_method_init(this, _moveAround);
        _class_private_method_init(this, _syncAutoScroll);
        _class_private_method_init(this, _speedAt);
        _class_private_method_init(this, _stopAutoScroll);
        _class_private_method_init(this, _slideIntoPlace);
        _class_private_method_init(this, _follow);
        _class_private_method_init(this, _lift);
        _class_private_method_init(this, _cancel);
        _class_private_method_init(this, _finish);
        _class_private_method_init(this, _detachTouch);
        _class_private_method_init(this, _detach);
        _class_private_method_init(this, _tabs);
        _class_private_method_init(this, _indexOf);
        /**
   * The tab strip element the tabs live in.
   */ _class_private_field_init(this, _host, {
            writable: true,
            value: void 0
        });
        /**
   * The element that wears the dragging class — the bar, so the cursor and the muted hover
   * states cover the whole of it and nothing outside it.
   */ _class_private_field_init(this, _dragRoot, {
            writable: true,
            value: void 0
        });
        /**
   * The plugin's event manager, which owns the document-level listeners of a gesture the way
   * it owns every other listener the plugin installs: they go when the plugin does.
   */ _class_private_field_init(this, _eventManager, {
            writable: true,
            value: void 0
        });
        /**
   * Reports a finished drag: the sheet that moved and the index it landed on.
   */ _class_private_field_init(this, _onCommit, {
            writable: true,
            value: void 0
        });
        /**
   * Called once when a press passes the threshold and becomes a drag.
   */ _class_private_field_init(this, _onDragStart, {
            writable: true,
            value: void 0
        });
        /**
   * Called with the sheet id when a touch press was held long enough to lift the tab and then let
   * go without moving: the strip opens the tab's menu.
   */ _class_private_field_init(this, _onHoldRelease, {
            writable: true,
            value: void 0
        });
        /**
   * Times a touch press, the way the grid's cells time theirs: a swipe before the hold runs out
   * is a scroll of the strip, a hold lifts the tab for a drag.
   */ _class_private_field_init(this, _longPress, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _isTouchPress, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _isLifted, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _holdX, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _tab, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _id, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _pointerId, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _originX, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _grabOffset, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _originIndex, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _isDragging, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _lastClientX, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _scrollSpeed, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _frame, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _onPointerMove, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _onFrame, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _onPointerUp, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _onTouchMove, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _onTouchEnd, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _onTouchCancel, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _onKeyDown, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _onCancel, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _onLostCapture, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _onWindowBlur, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _isTouchPress, false);
        _class_private_field_set(this, _isLifted, false);
        _class_private_field_set(this, _holdX, 0);
        _class_private_field_set(this, _tab, null);
        _class_private_field_set(this, _id, -1);
        _class_private_field_set(this, _pointerId, -1);
        _class_private_field_set(this, _originX, 0);
        _class_private_field_set(this, _grabOffset, 0);
        _class_private_field_set(this, _originIndex, 0);
        _class_private_field_set(this, _isDragging, false);
        _class_private_field_set(this, _lastClientX, 0);
        _class_private_field_set(this, _scrollSpeed, 0);
        _class_private_field_set(this, _frame, 0);
        _class_private_field_set(this, _onPointerMove, (event)=>{
            const tab = _class_private_field_get(this, _tab);
            if (!tab || event.pointerId !== _class_private_field_get(this, _pointerId)) {
                return;
            }
            if (tab.parentNode !== _class_private_field_get(this, _host)) {
                _class_private_method_get(this, _finish, finish).call(this);
                return;
            }
            if (_class_private_field_get(this, _isTouchPress) && !_class_private_field_get(this, _isLifted)) {
                if (_class_private_field_get(this, _longPress).move(event.clientX, event.clientY)) {
                    _class_private_method_get(this, _finish, finish).call(this);
                } else {
                    _class_private_field_set(this, _holdX, event.clientX);
                }
                return;
            }
            if (!_class_private_field_get(this, _isDragging)) {
                if (Math.abs(event.clientX - _class_private_field_get(this, _originX)) < DRAG_THRESHOLD) {
                    return;
                }
                _class_private_field_set(this, _isDragging, true);
                _class_private_field_get(this, _onDragStart).call(this);
                addClass(tab, 'ht-sheets-bar__tab--dragging');
                addClass(_class_private_field_get(this, _dragRoot), DRAGGING_CLASS);
                tab.setPointerCapture?.(event.pointerId);
            }
            _class_private_field_set(this, _lastClientX, event.clientX);
            _class_private_method_get(this, _reorder, reorder).call(this, tab);
            _class_private_method_get(this, _syncAutoScroll, syncAutoScroll).call(this);
        });
        _class_private_field_set(this, _onFrame, ()=>{
            _class_private_field_set(this, _frame, 0);
            const tab = _class_private_field_get(this, _tab);
            if (!tab || _class_private_field_get(this, _scrollSpeed) === 0 || tab.parentNode !== _class_private_field_get(this, _host)) {
                return;
            }
            const before = _class_private_field_get(this, _host).scrollLeft;
            _class_private_field_get(this, _host).scrollLeft = before + _class_private_field_get(this, _scrollSpeed);
            if (_class_private_field_get(this, _host).scrollLeft !== before) {
                _class_private_method_get(this, _reorder, reorder).call(this, tab);
            }
            _class_private_field_set(this, _frame, _class_private_field_get(this, _host).ownerDocument.defaultView?.requestAnimationFrame(_class_private_field_get(this, _onFrame)) ?? 0);
        });
        _class_private_field_set(this, _onPointerUp, (event)=>{
            if (event.pointerId !== _class_private_field_get(this, _pointerId)) {
                return;
            }
            const tab = _class_private_field_get(this, _tab);
            const wasDragging = _class_private_field_get(this, _isDragging);
            const wasHeld = _class_private_field_get(this, _isLifted) && !wasDragging;
            const landed = tab ? _class_private_method_get(this, _indexOf, indexOf).call(this, tab) : _class_private_field_get(this, _originIndex);
            const id = _class_private_field_get(this, _id);
            _class_private_method_get(this, _finish, finish).call(this);
            if (wasDragging && landed !== _class_private_field_get(this, _originIndex)) {
                _class_private_field_get(this, _onCommit).call(this, id, landed);
            } else if (wasHeld) {
                _class_private_field_get(this, _onHoldRelease).call(this, id);
            }
        });
        _class_private_field_set(this, _onTouchMove, (event)=>{
            if (_class_private_field_get(this, _tab) !== null && _class_private_field_get(this, _isLifted) && event.cancelable) {
                event.preventDefault();
            }
        });
        _class_private_field_set(this, _onTouchEnd, (event)=>{
            if (_class_private_field_get(this, _isLifted) && event.cancelable) {
                event.preventDefault();
            }
            if (event.touches.length === 0) {
                _class_private_method_get(this, _detachTouch, detachTouch).call(this);
            }
        });
        _class_private_field_set(this, _onTouchCancel, (event)=>{
            if (event.touches.length === 0) {
                _class_private_method_get(this, _detachTouch, detachTouch).call(this);
            }
        });
        _class_private_field_set(this, _onKeyDown, (event)=>{
            if (event.key !== 'Escape') {
                return;
            }
            if (_class_private_field_get(this, _isDragging)) {
                event.preventDefault();
            }
            _class_private_method_get(this, _cancel, cancel).call(this);
        });
        _class_private_field_set(this, _onCancel, (event)=>{
            if (event.pointerId !== _class_private_field_get(this, _pointerId)) {
                return;
            }
            _class_private_method_get(this, _cancel, cancel).call(this);
        });
        _class_private_field_set(this, _onLostCapture, (event)=>{
            if (!_class_private_field_get(this, _tab) || event.target !== _class_private_field_get(this, _tab) || event.pointerId !== _class_private_field_get(this, _pointerId) || !_class_private_field_get(this, _isDragging)) {
                return;
            }
            _class_private_method_get(this, _cancel, cancel).call(this);
        });
        _class_private_field_set(this, _onWindowBlur, ()=>{
            _class_private_method_get(this, _cancel, cancel).call(this);
        });
        _class_private_field_set(this, _host, options.host);
        _class_private_field_set(this, _dragRoot, options.dragRoot);
        _class_private_field_set(this, _eventManager, options.eventManager);
        _class_private_field_set(this, _onDragStart, options.onDragStart ?? (()=>{}));
        _class_private_field_set(this, _onHoldRelease, options.onHoldRelease ?? (()=>{}));
        _class_private_field_set(this, _onCommit, onCommit);
        _class_private_field_set(this, _longPress, new LongPressDetector({
            timers: options.timers ?? options.host.ownerDocument.defaultView,
            onLongPress: ()=>_class_private_method_get(this, _lift, lift).call(this)
        }));
    }
}
function reorder(tab) {
    // Measured with the follow offset off, so the slot the tab currently occupies is what the
    // drop index is computed from — not the position it was painted at.
    tab.style.transform = '';
    const tabs1 = _class_private_method_get(this, _tabs, tabs).call(this);
    const lefts = new Map();
    const centers = tabs1.map((element)=>{
        const rect = element.getBoundingClientRect();
        lefts.set(element, rect.left);
        // The drop decision reads the slot a tab has settled in, not the point its slide
        // animation happens to be passing through. Right after a swap the displaced neighbor is
        // still traveling, its center still near the pointer, and a pointer that wobbles a pixel
        // would swap it straight back — the strip then flickers between the two orders for as
        // long as the hand is unsteady. The in-flight translation is subtracted, so the swap
        // boundary stands still while the tabs animate around it.
        return rect.left - translationOf(element) + rect.width / 2;
    });
    const from = tabs1.indexOf(tab);
    const target = computeDropIndex(centers, _class_private_field_get(this, _lastClientX), from);
    if (target !== from) {
        _class_private_method_get(this, _moveAround, moveAround).call(this, tab, tabs1, from, target);
        _class_private_method_get(this, _slideIntoPlace, slideIntoPlace).call(this, lefts);
    }
    _class_private_method_get(this, _follow, follow).call(this, tab, _class_private_field_get(this, _lastClientX));
}
function moveAround(tab, tabs, from, target) {
    if (target > from) {
        tabs.slice(from + 1, target + 1).forEach((element)=>_class_private_field_get(this, _host).insertBefore(element, tab));
        return;
    }
    const reference = tab.nextSibling;
    tabs.slice(target, from).forEach((element)=>_class_private_field_get(this, _host).insertBefore(element, reference));
}
function syncAutoScroll() {
    const rect = _class_private_field_get(this, _host).getBoundingClientRect();
    const fromStart = _class_private_field_get(this, _lastClientX) - rect.left;
    const fromEnd = rect.right - _class_private_field_get(this, _lastClientX);
    let speed = 0;
    if (fromStart < AUTO_SCROLL_ZONE) {
        speed = -_class_private_method_get(this, _speedAt, speedAt).call(this, fromStart);
    } else if (fromEnd < AUTO_SCROLL_ZONE) {
        speed = _class_private_method_get(this, _speedAt, speedAt).call(this, fromEnd);
    }
    _class_private_field_set(this, _scrollSpeed, speed);
    if (speed !== 0 && _class_private_field_get(this, _frame) === 0) {
        _class_private_field_set(this, _frame, _class_private_field_get(this, _host).ownerDocument.defaultView?.requestAnimationFrame(_class_private_field_get(this, _onFrame)) ?? 0);
    }
}
function speedAt(distance) {
    const depth = (AUTO_SCROLL_ZONE - Math.max(distance, 0)) / AUTO_SCROLL_ZONE;
    return Math.max(Math.round(depth * AUTO_SCROLL_SPEED), 1);
}
function stopAutoScroll() {
    if (_class_private_field_get(this, _frame) !== 0) {
        _class_private_field_get(this, _host).ownerDocument.defaultView?.cancelAnimationFrame(_class_private_field_get(this, _frame));
    }
    _class_private_field_set(this, _frame, 0);
    _class_private_field_set(this, _scrollSpeed, 0);
}
function slideIntoPlace(previous) {
    previous.forEach((left, element)=>{
        if (element === _class_private_field_get(this, _tab)) {
            return;
        }
        const delta = left - element.getBoundingClientRect().left;
        if (delta === 0) {
            return;
        }
        element.style.transition = 'none';
        element.style.transform = `translateX(${delta}px)`;
        // Reading the geometry back flushes the offset above into the rendered frame. Without it
        // the two writes collapse into one and there is nothing to animate from.
        element.getBoundingClientRect();
        element.style.transition = '';
        element.style.transform = '';
    });
}
function follow(tab, clientX) {
    const rect = tab.getBoundingClientRect();
    const hostRect = _class_private_field_get(this, _host).getBoundingClientRect();
    const wanted = clientX - _class_private_field_get(this, _grabOffset);
    const left = Math.min(Math.max(wanted, hostRect.left), hostRect.right - rect.width);
    tab.style.transform = `translateX(${left - rect.left}px)`;
}
function lift() {
    if (_class_private_field_get(this, _tab) === null) {
        return;
    }
    _class_private_field_set(this, _originX, _class_private_field_get(this, _holdX));
    _class_private_field_set(this, _grabOffset, _class_private_field_get(this, _holdX) - (_class_private_field_get(this, _tab).getBoundingClientRect().left - translationOf(_class_private_field_get(this, _tab))));
    _class_private_field_set(this, _isLifted, true);
    addClass(_class_private_field_get(this, _tab), LIFTED_CLASS);
}
function cancel() {
    const tab = _class_private_field_get(this, _tab);
    if (tab && _class_private_field_get(this, _isDragging) && tab.parentNode === _class_private_field_get(this, _host)) {
        const tabs1 = _class_private_method_get(this, _tabs, tabs).call(this).filter((element)=>element !== tab);
        _class_private_field_get(this, _host).insertBefore(tab, tabs1[_class_private_field_get(this, _originIndex)] ?? null);
    }
    _class_private_method_get(this, _finish, finish).call(this);
}
function finish() {
    _class_private_method_get(this, _stopAutoScroll, stopAutoScroll).call(this);
    _class_private_field_get(this, _longPress).reset();
    if (!_class_private_field_get(this, _isLifted)) {
        _class_private_method_get(this, _detachTouch, detachTouch).call(this);
    }
    if (_class_private_field_get(this, _tab)) {
        removeClass(_class_private_field_get(this, _tab), [
            'ht-sheets-bar__tab--dragging',
            LIFTED_CLASS
        ]);
        _class_private_field_get(this, _tab).style.transform = '';
        _class_private_field_get(this, _eventManager).removeEventListener(_class_private_field_get(this, _tab), 'lostpointercapture', _class_private_field_get(this, _onLostCapture));
    }
    removeClass(_class_private_field_get(this, _dragRoot), DRAGGING_CLASS);
    removeClass(_class_private_field_get(this, _dragRoot), PRESSING_CLASS);
    _class_private_field_set(this, _tab, null);
    _class_private_field_set(this, _pointerId, -1);
    _class_private_field_set(this, _isDragging, false);
    _class_private_method_get(this, _detach, detach).call(this);
}
function detachTouch() {
    _class_private_field_set(this, _isTouchPress, false);
    _class_private_field_set(this, _isLifted, false);
    _class_private_field_get(this, _eventManager).removeEventListener(_class_private_field_get(this, _host), 'touchmove', _class_private_field_get(this, _onTouchMove));
    _class_private_field_get(this, _eventManager).removeEventListener(_class_private_field_get(this, _host), 'touchend', _class_private_field_get(this, _onTouchEnd));
    _class_private_field_get(this, _eventManager).removeEventListener(_class_private_field_get(this, _host), 'touchcancel', _class_private_field_get(this, _onTouchCancel));
}
function detach() {
    const ownerDocument = _class_private_field_get(this, _host).ownerDocument;
    const view = ownerDocument.defaultView;
    _class_private_field_get(this, _eventManager).removeEventListener(ownerDocument, 'pointermove', _class_private_field_get(this, _onPointerMove));
    _class_private_field_get(this, _eventManager).removeEventListener(ownerDocument, 'pointerup', _class_private_field_get(this, _onPointerUp));
    _class_private_field_get(this, _eventManager).removeEventListener(ownerDocument, 'pointercancel', _class_private_field_get(this, _onCancel));
    if (view) {
        _class_private_field_get(this, _eventManager).removeEventListener(view, 'keydown', _class_private_field_get(this, _onKeyDown));
        _class_private_field_get(this, _eventManager).removeEventListener(view, 'blur', _class_private_field_get(this, _onWindowBlur));
    }
}
function tabs() {
    return Array.from(_class_private_field_get(this, _host).children).filter(isHTMLElement).filter((element)=>element.classList.contains('ht-sheets-bar__tab'));
}
function indexOf(tab) {
    return _class_private_method_get(this, _tabs, tabs).call(this).indexOf(tab);
}
