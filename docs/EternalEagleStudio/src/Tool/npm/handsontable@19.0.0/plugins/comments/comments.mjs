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
import { addClass, closest, eventTargetEl, getScrollbarWidth, hasClass, hasVerticalScrollbar, hasHorizontalScrollbar, isShadowRoot, outerHeight, isHTMLElement } from '../../helpers/dom/element.mjs';
import { stopImmediatePropagation } from '../../helpers/dom/event.mjs';
import { deepClone, deepExtend } from '../../helpers/object.mjs';
import { CellRange } from '../../3rdparty/walkontable/src/index.mjs';
import { BasePlugin } from '../base/index.mjs';
import { throwWithCause } from '../../helpers/errors.mjs';
import CommentEditor from './commentEditor.mjs';
import DisplaySwitch from './displaySwitch.mjs';
import { getEditorAnchorHeight, getEditorAnchorWidth, getSelectionBorderOverhang } from './utils.mjs';
import { EDITOR_TOP_OVERLAP, META_COMMENT, META_COMMENT_VALUE, META_STYLE, META_READONLY } from './constants.mjs';
import { shrinkSizeToViewport, clampPositionToViewport } from './viewport.mjs';
import addEditCommentItem from './contextMenuItem/addEditComment.mjs';
import removeCommentItem from './contextMenuItem/removeComment.mjs';
import readOnlyCommentItem from './contextMenuItem/readOnlyComment.mjs';
import { registerMenuEntries } from '../../utils/menu/menuEntries.mjs';
import { LICENSE } from './feature.generated.mjs';
export const PLUGIN_KEY = 'comments';
export const PLUGIN_PRIORITY = 60;
// The keys live in `constants.ts`, so `utils.ts` and the menu items read them without importing the
// plugin, which imports both. Re-exported here, where they have always been importable from.
export { META_COMMENT, META_COMMENT_VALUE, META_STYLE, META_READONLY } from './constants.mjs';
/**
 * Checks if a value is a CommentMeta object.
 *
 * @param {unknown} value The value to check.
 * @returns {boolean}
 */ function isCommentMeta(value) {
    return value !== null && typeof value === 'object';
}
const SHORTCUTS_GROUP = PLUGIN_KEY;
const SHORTCUTS_CONTEXT_NAME = `plugin:${PLUGIN_KEY}`;
var /**
   * Instance of {@link CommentEditor}.
   *
   * @type {CommentEditor}
   */ _editor = /*#__PURE__*/ new WeakMap(), /**
   * Instance of {@link DisplaySwitch}.
   *
   * @type {DisplaySwitch}
   */ _displaySwitch = /*#__PURE__*/ new WeakMap(), /**
   * Prevents showing/hiding editor that reacts on the logic triggered by the "mouseover" events.
   *
   * @type {boolean}
   */ _preventEditorAutoSwitch = /*#__PURE__*/ new WeakMap(), /**
   * Prevents hiding editor when the table viewport is scrolled and that scroll is triggered by the
   * keyboard shortcut that insert or edits the comment.
   *
   * @type {boolean}
   */ _preventEditorHiding = /*#__PURE__*/ new WeakMap(), /**
   * Prevents saving the comment value when the editor is blurred.
   *
   * @type {boolean}
   */ _preventEditorSaveOnBlur = /*#__PURE__*/ new WeakMap(), /**
   * The flag that allows processing mousedown event correctly when comments editor is triggered.
   *
   * @type {boolean}
   */ _cellBelowCursor = /*#__PURE__*/ new WeakMap(), /**
   * Holds the comment value before it's actually saved to the cell meta.
   *
   * @type {string}
   */ _commentValueBeforeSave = /*#__PURE__*/ new WeakMap(), /**
   * The comment of the open editor's cell right before an undo or a redo, so the editor is left as it
   * is when the step did not touch that comment.
   */ _commentBeforeUndoRedo = /*#__PURE__*/ new WeakMap(), /**
   * The shadow root the grid renders inside, or `null` when it renders in the light DOM.
   * Listeners bound on the document sit outside that tree, so the browser retargets the
   * event to the shadow host and the real cell has to be recovered from the composed path.
   *
   * @type {ShadowRoot|null}
   */ _gridShadowRoot = /*#__PURE__*/ new WeakMap(), /**
   * Mouse events already handled for a shadow-hosted grid, so that the document listener
   * does not process one the shadow-root listener has taken. Only ever populated when the
   * grid renders inside a shadow root.
   *
   * @type {WeakSet}
   */ _processedMouseEvents = /*#__PURE__*/ new WeakMap(), /**
   * Checks whether the element is attached to the document the grid renders into. A
   * `parentNode` walk cannot answer this: it dead-ends at the first `ShadowRoot` (whose
   * `parentNode` is `null`), which makes every element inside a shadow tree look detached.
   * The composed root node crosses shadow boundaries by following host elements, so it
   * resolves to the document for the grid's own shadow tree, for any other component's
   * shadow tree on the page, and for the light DOM alike - while a genuinely detached
   * element still resolves to its own orphaned root.
   *
   * Testing only the grid's own shadow root here would leave the tooltip open when the
   * pointer crosses straight from a commented cell into a *different* shadow tree, which
   * is an ordinary move on a page built from web components.
   *
   * @param {HTMLElement} element The element to check.
   * @returns {boolean}
   */ _isInRenderedTree = /*#__PURE__*/ new WeakSet(), /**
   * Gets the height of the merged block a comment belongs to, when its box takes that height.
   *
   * The master table's cell holds the whole block. The topmost one can be an overlay's copy, which keeps the
   * block's `rowSpan` but is drawn only as tall as the overlay, so a block that crosses a freeze line is cut in
   * it. The copy is used only when no master cell exists and no freeze line crosses the block: one in a frozen
   * start column that the grid has scrolled away from, or one that sits wholly in the frozen rows. The count of
   * rows is the visible ones, because hidden rows of the block are not drawn.
   *
   * @param {HTMLTableCellElement} anchorTD The topmost rendered cell of the comment.
   * @param {number} visualRow Visual row index of the cell.
   * @param {number} renderableRow Renderable row index of the cell.
   * @param {number} renderableColumn Renderable column index of the cell.
   * @param {number} metaRowspan The rowspan value from the cell meta (1 for non-merged cells).
   * @returns {number | undefined} The height in pixels, or `undefined` when the default box height applies.
   */ _getMergedBlockHeight = /*#__PURE__*/ new WeakSet(), /**
   * The body of `updateCommentMeta()`, run inside its operation.
   *
   * @param {number} row Visual row index.
   * @param {number} column Visual column index.
   * @param {object} metaObject Object defining all additional parameters.
   */ _updateCommentMeta = /*#__PURE__*/ new WeakSet(), /**
   * `mousedown` event callback.
   *
   * @param {Event} event The `mousedown` event.
   */ _onMouseDown = /*#__PURE__*/ new WeakMap(), /**
   * Prevent recognizing clicking on the comment editor as clicking outside of table, and hold the
   * editor open for the rest of the pointer gesture.
   *
   * @param {Event} event The `mousedown` event.
   */ _onInputElementMouseDown = /*#__PURE__*/ new WeakMap(), /**
   * `mouseover` event callback.
   *
   * @param {Event} event The `mouseover` event.
   */ _onMouseOver = /*#__PURE__*/ new WeakMap(), /**
   * `mouseup` event callback.
   */ _onMouseUp = /*#__PURE__*/ new WeakSet(), /**
   * The `afterRenderer` hook callback.
   *
   * @param {HTMLTableCellElement} TD The rendered `TD` element.
   * @param {object} cellProperties The rendered cell's property object.
   */ _onAfterRenderer = /*#__PURE__*/ new WeakSet(), /**
   * Hook observer the "blur" event from the comments editor element. The hook clears the
   * editor content and gives back the keyboard shortcuts control by switching to the "grid" context.
   */ _onEditorBlur = /*#__PURE__*/ new WeakSet(), /**
   * Saves the editor's text as the cell's comment. When the text is the one the editor was focused
   * with, the save is not recorded, so leaving the editor without a change adds no undo step.
   */ _saveEditorComment = /*#__PURE__*/ new WeakSet(), /**
   * Hook observer the "focus" event from the comments editor element. The hook takes the control of
   * the keyboard shortcuts by switching the context to plugins one.
   */ _onEditorFocus = /*#__PURE__*/ new WeakSet(), /**
   * Stops keyboard events from propagating to the grid's shortcut system while the comment
   * textarea is visible. Without this, keys like Ctrl+A trigger grid-level actions (e.g.
   * "select all cells") instead of native textarea behavior. Events matching shortcuts
   * registered in the `plugin:comments` context are allowed through.
   *
   * @param {Event} event The keydown event from the comment textarea.
   */ _onEditorKeyDown = /*#__PURE__*/ new WeakMap(), /**
   * Saves the comments editor size to the cell meta.
   *
   * @param {number} width The new width of the editor.
   * @param {number} height The new height of the editor.
   */ _onEditorResize = /*#__PURE__*/ new WeakSet(), /**
   * Observes the pressed keys and if there is already opened the comment editor prevents open
   * the table editor into the fast edit mode.
   *
   * @param {Event} event The keydown event.
   */ _onAfterDocumentKeyDown = /*#__PURE__*/ new WeakMap(), /**
   * Observes the changes in the scroll position if triggered it hides the comment editor.
   */ _onAfterScroll = /*#__PURE__*/ new WeakMap(), /**
   * Drops a show still waiting on the display delay when `loadData()` leaves its cell without a comment. The
   * hover that armed it rested on a cell of the old data, so the show ran over a cell of the new data (a
   * switch to another data set) and opened an empty editor there. A cell that still has a comment keeps its
   * show: an app that reloads the same data more often than the delay never let a hovered comment open. A
   * pending hide stays armed. `updateData()` is left alone: the wrappers send it on every re-render with the
   * data the grid already shows.
   */ _onAfterLoadData = /*#__PURE__*/ new WeakMap(), /**
   * Reads the comment of the open editor's cell before an undo or a redo changes it.
   */ _onBeforeUndoRedo = /*#__PURE__*/ new WeakMap(), /**
   * An undo or a redo can change the comment under an open editor. Show the comment the cell holds
   * now, so a later save cannot write the text from before the undo back. The editor is hidden when
   * its cell is gone, or when the step removed the cell's comment. A step that did not touch the
   * comment leaves the editor's text as it is – it may be a comment still being typed.
   */ _onAfterUndoRedo = /*#__PURE__*/ new WeakMap(), /**
   * Hides the editor without saving its text. The blur that leaving the editor fires would save
   * the text as the cell's comment, so it is fired here, with the save turned off.
   */ _closeEditorWithoutSave = /*#__PURE__*/ new WeakSet(), /**
   * Creates the comment entries of the context menu.
   *
   * @returns {object[]}
   */ _createMenuEntries = /*#__PURE__*/ new WeakSet(), /**
   * Gets the coords object from the range object.
   *
   * @returns {CellCoords} The coords object.
   */ _getRangeCoords = /*#__PURE__*/ new WeakSet();
/**
 * @plugin Comments
 * @class Comments
 *
 * @description
 * This plugin allows setting and managing cell comments by either an option in the context menu or with the use of
 * the API.
 *
 * To enable the plugin, you'll need to set the comments property of the config object to `true`:
 * ```js
 * comments: true
 * ```
 *
 * or an object with extra predefined plugin config:
 *
 * ```js
 * comments: {
 *   displayDelay: 1000,
 *   readOnly: true,
 *   style: {
 *     width: 300,
 *     height: 100
 *   }
 * }
 * ```
 *
 * To add comments at the table initialization, define the `comment` property in the `cell` config array as in an example below.
 *
 * @example
 * ::: only-for javascript
 * ```js
 * const hot = new Handsontable(document.getElementById('example'), {
 *   data: getData(),
 *   comments: true,
 *   cell: [
 *     {row: 1, col: 1, comment: {value: 'Foo'}},
 *     {row: 2, col: 2, comment: {value: 'Bar'}}
 *   ]
 * });
 *
 * // Access to the Comments plugin instance:
 * const commentsPlugin = hot.getPlugin('comments');
 *
 * // Manage comments programmatically:
 * commentsPlugin.setCommentAtCell(1, 6, 'Comment contents');
 * commentsPlugin.showAtCell(1, 6);
 * commentsPlugin.removeCommentAtCell(1, 6);
 *
 * // You can also set range once and use proper methods:
 * commentsPlugin.setRange({from: {row: 1, col: 6}});
 * commentsPlugin.setComment('Comment contents');
 * commentsPlugin.show();
 * commentsPlugin.removeComment();
 * ```
 * :::
 *
 * ::: only-for react
 * ```jsx
 * const hotRef = useRef(null);
 *
 * ...
 *
 * <HotTable
 *   ref={hotRef}
 *   data={getData()}
 *   comments={true}
 *   cell={[
 *     {row: 1, col: 1, comment: {value: 'Foo'}},
 *     {row: 2, col: 2, comment: {value: 'Bar'}}
 *   ]}
 * />
 *
 * // Access to the Comments plugin instance:
 * const hot = hotRef.current.hotInstance;
 * const commentsPlugin = hot.getPlugin('comments');
 *
 * // Manage comments programmatically:
 * commentsPlugin.setCommentAtCell(1, 6, 'Comment contents');
 * commentsPlugin.showAtCell(1, 6);
 * commentsPlugin.removeCommentAtCell(1, 6);
 *
 * // You can also set range once and use proper methods:
 * commentsPlugin.setRange({from: {row: 1, col: 6}});
 * commentsPlugin.setComment('Comment contents');
 * commentsPlugin.show();
 * commentsPlugin.removeComment();
 * ```
 * :::
 *
 * ::: only-for angular
 * ```ts
 * import { AfterViewInit, Component, ViewChild } from "@angular/core";
 * import {
 *   GridSettings,
 *   HotTableModule,
 *   HotTableComponent,
 * } from "@handsontable/angular-wrapper";
 *
 * `@Component`({
 *   selector: "app-example",
 *   standalone: true,
 *   imports: [HotTableModule],
 *   template: ` <div>
 *     <hot-table [settings]="gridSettings" />
 *   </div>`,
 * })
 * export class ExampleComponent implements AfterViewInit {
 *   `@ViewChild`(HotTableComponent, { static: false })
 *   readonly hotTable!: HotTableComponent;
 *
 *   readonly gridSettings = <GridSettings>{
 *     data: this.getData(),
 *     comments: true,
 *     cell: [
 *       { row: 1, col: 1, comment: { value: "Foo" } },
 *       { row: 2, col: 2, comment: { value: "Bar" } },
 *     ],
 *   };
 *
 *   ngAfterViewInit(): void {
 *     // Access to plugin instance:
 *     const hot = this.hotTable.hotInstance;
 *     const commentsPlugin = hot.getPlugin("comments");
 *
 *     // Manage comments programmatically:
 *     commentsPlugin.setCommentAtCell(1, 6, "Comment contents");
 *     commentsPlugin.showAtCell(1, 6);
 *     commentsPlugin.removeCommentAtCell(1, 6);
 *
 *     // You can also set range once and use proper methods:
 *     commentsPlugin.setRange({ from: { row: 1, col: 6 } });
 *     commentsPlugin.setComment("Comment contents");
 *     commentsPlugin.show();
 *   }
 *
 *   private getData(): Array<*> {
 *     // get some data
 *   }
 * }
 * ```
 * :::
 */ export class Comments extends BasePlugin {
    /**
   * Returns the plugin key used to identify this plugin in Handsontable settings.
   */ static get PLUGIN_KEY() {
        return PLUGIN_KEY;
    }
    /**
   * Returns the priority order used to determine the order in which plugins are initialized.
   */ static get PLUGIN_PRIORITY() {
        return PLUGIN_PRIORITY;
    }
    /**
   * Returns the license token of the plugin, its display name, where it is checked, and the tokens it
   * requires.
   */ static get LICENSE() {
        return LICENSE;
    }
    /**
   * Returns the default settings applied when the plugin is enabled without explicit configuration.
   */ static get DEFAULT_SETTINGS() {
        return {
            displayDelay: 250
        };
    }
    /**
   * Checks if the plugin is enabled in the handsontable settings. This method is executed in {@link Hooks#beforeInit}
   * hook and if it returns `true` then the {@link Comments#enablePlugin} method is called.
   *
   * @returns {boolean}
   */ isEnabled() {
        return !!this.hot.getSettings()[PLUGIN_KEY];
    }
    /**
   * Enables the plugin functionality for this Handsontable instance.
   */ enablePlugin() {
        if (this.enabled) {
            return;
        }
        if (!_class_private_field_get(this, _editor)) {
            _class_private_field_set(this, _editor, new CommentEditor(this.hot.rootDocument, this.hot.isRtl(), this.hot.rootPortalElement));
            _class_private_field_get(this, _editor)?.addLocalHook('resize', (width, height)=>_class_private_method_get(this, _onEditorResize, onEditorResize).call(this, width, height));
        }
        // Registered on every enable, not only when the editor is first built: tracked hooks are
        // removed by disablePlugin() while the editor instance survives it, so a hook inside the
        // first-create guard would be gone for good after one disable/enable round trip.
        this.addHook('afterSetTheme', (themeName, firstRun)=>{
            if (!firstRun) {
                this.hide();
            }
        });
        if (!_class_private_field_get(this, _displaySwitch)) {
            _class_private_field_set(this, _displaySwitch, new DisplaySwitch(this.getSetting('displayDelay')));
            _class_private_field_get(this, _displaySwitch).addLocalHook('hide', ()=>this.hide());
            _class_private_field_get(this, _displaySwitch).addLocalHook('show', (row, col)=>this.showAtCell(row, col));
        }
        registerMenuEntries(this, ()=>_class_private_method_get(this, _createMenuEntries, createMenuEntries).call(this), {
            contextMenu: {}
        });
        this.addHook('afterRenderer', (TD, row, col, prop, value, cellProperties)=>_class_private_method_get(this, _onAfterRenderer, onAfterRenderer).call(this, TD, cellProperties));
        this.addHook('afterScroll', _class_private_field_get(this, _onAfterScroll));
        this.addHook('afterLoadData', _class_private_field_get(this, _onAfterLoadData));
        this.addHook('beforeUndo', _class_private_field_get(this, _onBeforeUndoRedo));
        this.addHook('beforeRedo', _class_private_field_get(this, _onBeforeUndoRedo));
        this.addHook('afterUndo', _class_private_field_get(this, _onAfterUndoRedo));
        this.addHook('afterRedo', _class_private_field_get(this, _onAfterUndoRedo));
        this.addHook('afterBeginEditing', ()=>this.hide());
        this.addHook('afterDocumentKeyDown', _class_private_field_get(this, _onAfterDocumentKeyDown));
        this.addHook('beforeCompositionStart', _class_private_field_get(this, _onAfterDocumentKeyDown));
        this.registerShortcuts();
        this.registerListeners();
        super.enablePlugin();
    }
    /**
   * Updates the plugin's state.
   *
   * This method is executed when [`updateSettings()`](@/api/core.md#updatesettings) is invoked with any of the following configuration options:
   *   - [`comments`](@/api/options.md#comments)
   */ updatePlugin() {
        _class_private_field_get(this, _displaySwitch)?.updateDelay(this.getSetting('displayDelay'));
        super.updatePlugin();
    }
    /**
   * Disables the plugin functionality for this Handsontable instance.
   */ disablePlugin() {
        const manager = this.hot.getShortcutManager();
        _class_private_field_get(this, _displaySwitch)?.cancel();
        this.hide();
        // The hold flag outlives a disable, because it is an instance field and `enablePlugin()` never
        // touches it. A disable that lands between the editor's own "mousedown" and the document's
        // "mouseup" - the event manager is torn down in between, so that release never arrives - would
        // otherwise hand the re-enabled plugin a stuck `true`, with hover switching dead from the start.
        _class_private_field_set(this, _preventEditorAutoSwitch, false);
        if (manager.getActiveContextName() === SHORTCUTS_CONTEXT_NAME) {
            manager.setActiveContextName('grid');
        }
        this.unregisterShortcuts();
        // The marker class is written on the element by `afterRenderer`, from the cell meta. Once the
        // hook is gone only a paint removes it, so under `renderMode: 'onChange'` every cell must paint.
        this.hot.markAllCellsChanged();
        super.disablePlugin();
    }
    /**
   * Register shortcuts responsible for toggling context menu.
   *
   * @private
   */ registerShortcuts() {
        const manager = this.hot.getShortcutManager();
        const gridContext = manager.getContext('grid');
        const pluginContext = manager.getOrCreateContext(SHORTCUTS_CONTEXT_NAME);
        gridContext?.addShortcut({
            keys: [
                [
                    'Control',
                    'Alt',
                    'M'
                ]
            ],
            callback: ()=>{
                const range = this.hot.getSelectedRangeActive();
                _class_private_field_set(this, _preventEditorHiding, true);
                this.hot.scrollToFocusedCell(()=>{
                    if (range) {
                        this.setRange(range);
                    }
                    this.show();
                    this.focusEditor();
                    manager.setActiveContextName(SHORTCUTS_CONTEXT_NAME);
                    this.hot._registerTimeout(()=>{
                        _class_private_field_set(this, _preventEditorHiding, false);
                    });
                });
            },
            stopPropagation: true,
            runOnlyIf: ()=>!!this.hot.getSelectedRangeActive()?.highlight.isCell(),
            group: SHORTCUTS_GROUP
        });
        pluginContext.addShortcut({
            keys: [
                [
                    'Escape'
                ]
            ],
            callback: ()=>{
                _class_private_field_get(this, _editor)?.setValue(_class_private_field_get(this, _commentValueBeforeSave));
                this.hide();
                manager.setActiveContextName('grid');
            },
            runOnlyIf: ()=>!!(_class_private_field_get(this, _editor)?.isVisible() && _class_private_field_get(this, _editor)?.isFocused()),
            group: SHORTCUTS_GROUP
        });
        pluginContext.addShortcut({
            keys: [
                [
                    'Control/Meta',
                    'Enter'
                ]
            ],
            callback: ()=>{
                this.hide();
                manager.setActiveContextName('grid');
            },
            runOnlyIf: ()=>!!(_class_private_field_get(this, _editor)?.isVisible() && _class_private_field_get(this, _editor)?.isFocused()),
            group: SHORTCUTS_GROUP
        });
        pluginContext.addShortcut({
            keys: [
                [
                    'Shift',
                    'Tab'
                ],
                [
                    'Tab'
                ]
            ],
            forwardToContext: manager.getContext('grid'),
            callback: ()=>{
                _class_private_field_set(this, _preventEditorSaveOnBlur, true);
                _class_private_field_get(this, _editor)?.setValue(_class_private_field_get(this, _editor)?.getValue());
                _class_private_method_get(this, _saveEditorComment, saveEditorComment).call(this);
                this.hide();
                manager.setActiveContextName('grid');
            },
            group: SHORTCUTS_GROUP
        });
    }
    /**
   * Unregister shortcuts responsible for toggling context menu.
   *
   * @private
   */ unregisterShortcuts() {
        const manager = this.hot.getShortcutManager();
        manager.getContext('grid')?.removeShortcutsByGroup(SHORTCUTS_GROUP);
        // The plugin's own context outlives a disable — the manager has no way to drop one — so its
        // shortcuts are cleared here as well. Re-enabling reuses the context, and without this it
        // would carry a second copy of every shortcut in it.
        manager.getContext(SHORTCUTS_CONTEXT_NAME)?.removeShortcutsByGroup(SHORTCUTS_GROUP);
    }
    /**
   * Registers all necessary DOM listeners.
   *
   * @private
   */ registerListeners() {
        const { rootDocument } = this.hot;
        const editorElement = this.getEditorInputElement();
        const rootNode = this.hot.rootElement.getRootNode();
        // Every shadow-aware path in this plugin hangs off this one gate, and `isShadowRoot()`
        // recognizes a native shadow root (`DOCUMENT_FRAGMENT_NODE` carrying a `host`). A host
        // whose synthetic root does not match that shape leaves this `null`, which makes the
        // second binding, the dedupe and the point reader all inert - the grid then behaves
        // exactly as it did before this fix. The Playwright fixture mounts a native shadow root,
        // so the gate is always true there and its false side is not covered.
        _class_private_field_set(this, _gridShadowRoot, isShadowRoot(rootNode) ? rootNode : null);
        const isShadowHosted = _class_private_field_get(this, _gridShadowRoot) !== null;
        // Claims an event for the first listener that receives it. A shadow-hosted grid binds the
        // handlers twice, and the two bindings never see the same element: a listener inside the
        // tree gets the real cell, while the document listener gets the retargeted shadow host.
        // That is intrinsic to retargeting, not specific to a sandboxed host. Left undeduped, one
        // hover would show from the shadow-root listener and then hide from the document listener -
        // which also clears the display switch's flag, so the debounced show is dropped and the
        // tooltip never appears. The shadow-root listener runs first (the event reaches the
        // ShadowRoot before it crosses to the host), so it wins for anything inside the grid and
        // the document listener keeps handling only what never entered the shadow tree.
        const dedupe = (handler)=>(event)=>{
                if (isShadowHosted) {
                    if (_class_private_field_get(this, _processedMouseEvents).has(event)) {
                        return;
                    }
                    _class_private_field_get(this, _processedMouseEvents).add(event);
                }
                handler(event);
            };
        const onMouseOver = dedupe(_class_private_field_get(this, _onMouseOver));
        const onMouseDown = dedupe(_class_private_field_get(this, _onMouseDown));
        const onMouseUp1 = dedupe(()=>_class_private_method_get(this, _onMouseUp, onMouseUp).call(this));
        this.eventManager.addEventListener(rootDocument, 'mouseover', onMouseOver);
        this.eventManager.addEventListener(rootDocument, 'mousedown', onMouseDown);
        this.eventManager.addEventListener(rootDocument, 'mouseup', onMouseUp1);
        if (_class_private_field_get(this, _gridShadowRoot)) {
            this.eventManager.addEventListener(_class_private_field_get(this, _gridShadowRoot), 'mouseover', onMouseOver);
            this.eventManager.addEventListener(_class_private_field_get(this, _gridShadowRoot), 'mousedown', onMouseDown);
            this.eventManager.addEventListener(_class_private_field_get(this, _gridShadowRoot), 'mouseup', onMouseUp1);
        }
        if (editorElement) {
            this.eventManager.addEventListener(editorElement, 'focus', ()=>_class_private_method_get(this, _onEditorFocus, onEditorFocus).call(this));
            this.eventManager.addEventListener(editorElement, 'blur', ()=>_class_private_method_get(this, _onEditorBlur, onEditorBlur).call(this));
            this.eventManager.addEventListener(editorElement, 'keydown', _class_private_field_get(this, _onEditorKeyDown));
        }
        const inputElement = this.getEditorInputElement();
        if (inputElement) {
            this.eventManager.addEventListener(inputElement, 'mousedown', _class_private_field_get(this, _onInputElementMouseDown));
        }
    }
    /**
   * Sets the current cell range to be able to use general methods like {@link Comments#setComment}, {@link Comments#removeComment}, {@link Comments#show}.
   *
   * @param {object} range Object with `from` property, each with `row` and `col` properties.
   */ setRange(range) {
        this.range = range;
    }
    /**
   * Clears the currently selected cell.
   */ clearRange() {
        this.range = {};
    }
    /**
   * Checks if the event target is a cell containing a comment.
   *
   * @private
   * @param {Event} event DOM event.
   * @returns {boolean}
   */ targetIsCellWithComment(event) {
        const closestCell = closest(eventTargetEl(event), [
            'TD'
        ]);
        return !!(closestCell && hasClass(closestCell, 'htCommentCell') && closest(closestCell, [
            this.hot.rootElement
        ]));
    }
    /**
   * Checks if the event target is a comment textarea.
   *
   * @private
   * @param {Event} event DOM event.
   * @returns {boolean}
   */ targetIsCommentTextArea(event) {
        return this.getEditorInputElement() === eventTargetEl(event);
    }
    /**
   * Sets a comment for a cell according to the previously set range (see {@link Comments#setRange}).
   *
   * @param {string} value Comment contents.
   */ setComment(value) {
        if (!this.range.from) {
            throwWithCause('Before using this method, first set cell range (hot.getPlugin("comment").setRange())');
        }
        const editorValue = _class_private_field_get(this, _editor)?.getValue();
        let comment = '';
        if (value !== null && value !== undefined) {
            comment = value;
        } else if (editorValue !== null && editorValue !== undefined) {
            comment = editorValue;
        }
        const { row, col } = _class_private_method_get(this, _getRangeCoords, getRangeCoords).call(this);
        this.updateCommentMeta(row, col, {
            [META_COMMENT_VALUE]: comment
        });
        this.hot.render();
    }
    /**
   * Sets a comment for a specified cell.
   *
   * @param {number} row Visual row index.
   * @param {number} column Visual column index.
   * @param {string} value Comment contents.
   */ setCommentAtCell(row, column, value) {
        this.setRange({
            from: this.hot._createCellCoords(row, column)
        });
        this.setComment(value);
    }
    /**
   * Removes a comment from a cell according to previously set range (see {@link Comments#setRange}).
   *
   * @param {boolean} [forceRender=true] If set to `true`, the table will be re-rendered at the end of the operation.
   */ removeComment(forceRender = true) {
        if (!this.range.from) {
            throwWithCause('Before using this method, first set cell range (hot.getPlugin("comment").setRange())');
        }
        const { row, col } = _class_private_method_get(this, _getRangeCoords, getRangeCoords).call(this);
        this.runOperation('comment', ()=>this.hot.setCellMeta(row, col, META_COMMENT, undefined));
        if (forceRender) {
            this.hot.render();
        }
        this.hide();
    }
    /**
   * Removes a comment from a specified cell.
   *
   * @param {number} row Visual row index.
   * @param {number} column Visual column index.
   * @param {boolean} [forceRender=true] If `true`, the table will be re-rendered at the end of the operation.
   */ removeCommentAtCell(row, column, forceRender = true) {
        this.setRange({
            from: this.hot._createCellCoords(row, column)
        });
        this.removeComment(forceRender);
    }
    /**
   * Gets comment from a cell according to previously set range (see {@link Comments#setRange}).
   *
   * @returns {string|undefined} Returns a content of the comment, or `undefined` if the cell has no comment
   * or the range points at a header.
   */ getComment() {
        const { row, col } = _class_private_method_get(this, _getRangeCoords, getRangeCoords).call(this);
        return this.getCommentMeta(row, col, META_COMMENT_VALUE);
    }
    /**
   * Gets comment from a cell at the provided coordinates.
   *
   * @param {number} row Visual row index.
   * @param {number} column Visual column index.
   * @returns {string|undefined} Returns a content of the comment, or `undefined` if the cell has no comment
   * or the coordinates point at a header (a negative index).
   */ getCommentAtCell(row, column) {
        return this.getCommentMeta(row, column, META_COMMENT_VALUE);
    }
    /**
   * Shows the comment editor accordingly to the previously set range (see {@link Comments#setRange}).
   *
   * The editor opens even if the cell has no comment. In that case, it is empty, so you can add a comment.
   * To check first, use {@link Comments#getCommentAtCell}.
   *
   * @returns {boolean} Returns `true` if comment editor was shown. Returns `false` if the cell is outside the grid.
   */ show() {
        if (!this.range.from) {
            throwWithCause('Before using this method, first set cell range (hot.getPlugin("comment").setRange())');
        }
        const { row, col } = _class_private_method_get(this, _getRangeCoords, getRangeCoords).call(this);
        if (row < 0 || row > this.hot.countRows() - 1 || col < 0 || col > this.hot.countCols() - 1) {
            return false;
        }
        const meta = this.hot.getCellMeta(row, col);
        _class_private_field_get(this, _displaySwitch)?.cancelHiding();
        const commentMeta = meta[META_COMMENT];
        _class_private_field_get(this, _editor)?.setValue((commentMeta ? commentMeta[META_COMMENT_VALUE] : null) ?? '');
        _class_private_field_get(this, _editor)?.show();
        this.refreshEditor(true);
        return true;
    }
    /**
   * Shows comment editor according to cell coordinates.
   *
   * The editor opens even if the cell has no comment. In that case, it is empty, so you can add a comment.
   * To check first, use {@link Comments#getCommentAtCell}.
   *
   * @param {number} row Visual row index.
   * @param {number} column Visual column index.
   * @returns {boolean} Returns `true` if comment editor was shown. Returns `false` if the cell is outside the grid.
   */ showAtCell(row, column) {
        this.setRange({
            from: this.hot._createCellCoords(row, column)
        });
        return this.show();
    }
    /**
   * Hides the comment editor.
   */ hide() {
        _class_private_field_get(this, _editor)?.hide();
    }
    /**
   * Refreshes comment editor position and styling.
   *
   * @param {boolean} [force=false] If `true` then recalculation will be forced.
   */ refreshEditor(force = false) {
        if (!force && (!this.range.from || !_class_private_field_get(this, _editor)?.isVisible())) {
            return;
        }
        if (!_class_private_field_get(this, _editor)) {
            return;
        }
        const { rowIndexMapper, columnIndexMapper } = this.hot;
        const { row: visualRow, col: visualColumn } = _class_private_method_get(this, _getRangeCoords, getRangeCoords).call(this);
        let renderableRow = rowIndexMapper.getRenderableFromVisualIndex(visualRow);
        let renderableColumn = columnIndexMapper.getRenderableFromVisualIndex(visualColumn);
        // Used when the requested row is hidden, and the editor needs to be positioned on the previous row's coords.
        const targetingPreviousRow = renderableRow === null;
        // Same for a hidden column: its anchor cell belongs to a column next to it.
        const targetingOtherColumn = renderableColumn === null;
        // Reset the editor position to (0, 0) so the opening direction calculation wouldn't be influenced by its
        // previous position
        _class_private_field_get(this, _editor).setPosition(0, 0);
        if (renderableRow === null) {
            const nearestRow = rowIndexMapper.getNearestNotHiddenIndex(visualRow, -1);
            renderableRow = nearestRow !== null ? rowIndexMapper.getRenderableFromVisualIndex(nearestRow) : null;
        }
        if (renderableColumn === null) {
            const nearestCol = columnIndexMapper.getNearestNotHiddenIndex(visualColumn, -1);
            renderableColumn = nearestCol !== null ? columnIndexMapper.getRenderableFromVisualIndex(nearestCol) : null;
        }
        const isBeforeRenderedRows = renderableRow === null;
        const isBeforeRenderedColumns = renderableColumn === null;
        renderableRow = renderableRow ?? 0;
        renderableColumn = renderableColumn ?? 0;
        const { rootWindow, view: { _wt: wt } } = this.hot;
        const { wtTable } = wt;
        // TODO: Probably using `hot.getCell` would be the best. However, case for showing comment editor for hidden cell
        // potentially should be removed with that change (currently a test for it is passing).
        const TD = wt.getCell({
            row: renderableRow,
            col: renderableColumn
        }, true);
        const cellMeta = this.hot.getCellMeta(visualRow, visualColumn);
        const metaColspan = cellMeta.colspan ?? 1;
        const metaRowspan = cellMeta.rowspan ?? 1;
        const commentStyle = this.getCommentMeta(visualRow, visualColumn, META_STYLE);
        const { left, top, width: cellWidth, height: cellHeight } = TD.getBoundingClientRect();
        // Always reset first: a saved style that holds only one of the sizes sets nothing, and would leave the
        // size of the previous comment's box on this one.
        _class_private_field_get(this, _editor).resetSize();
        let blockHeight;
        if (commentStyle) {
            _class_private_field_get(this, _editor).setSize(commentStyle.width, commentStyle.height);
        // A hidden row or column is anchored to a neighbor's cell, which is not the range the comment belongs to.
        } else if (!targetingPreviousRow && !targetingOtherColumn) {
            blockHeight = _class_private_method_get(this, _getMergedBlockHeight, getMergedBlockHeight).call(this, TD, visualRow, renderableRow, renderableColumn, metaRowspan);
            if (blockHeight !== undefined) {
                _class_private_field_get(this, _editor).setHeight(blockHeight);
            }
        }
        const lastColWidth = isBeforeRenderedColumns ? 0 : getEditorAnchorWidth(metaColspan, TD, wtTable.getColumnWidth(renderableColumn));
        const lastRowHeight = targetingPreviousRow && !isBeforeRenderedRows ? outerHeight(TD) : 0;
        const { width: editorWidth, height: editorHeight } = _class_private_field_get(this, _editor).getSize();
        const { innerWidth, innerHeight } = this.hot.rootWindow;
        const scrollbarWidth = getScrollbarWidth(this.hot.rootDocument);
        const verticalScrollbarWidth = hasVerticalScrollbar(this.hot.rootWindow) ? scrollbarWidth : 0;
        const horizontalScrollbarWidth = hasHorizontalScrollbar(this.hot.rootWindow) ? scrollbarWidth : 0;
        const mergedBorderCompensation = metaColspan > 1 ? 1 : 0;
        let x = left + rootWindow.scrollX + lastColWidth - mergedBorderCompensation;
        let y = top + rootWindow.scrollY + lastRowHeight;
        let isFlippedUp = false;
        if (this.hot.isRtl()) {
            x -= editorWidth + lastColWidth;
        }
        // flip to the right or left the comments editor position when it goes out of browser viewport
        if (this.hot.isLtr() && left + cellWidth + editorWidth > innerWidth - verticalScrollbarWidth) {
            x = left + rootWindow.scrollX - editorWidth - 1;
        } else if (this.hot.isRtl() && x < rootWindow.scrollX) {
            x = left + rootWindow.scrollX + lastColWidth + 1;
        }
        if (top + editorHeight > innerHeight - horizontalScrollbarWidth) {
            y -= editorHeight - (blockHeight ?? cellHeight) + 1;
            isFlippedUp = true;
        }
        // Cap the display size to the viewport. This setSize MUST happen before
        // observeSize() below so the resize observer's #ignoreInitialCall guard
        // swallows the resulting resize event - otherwise the clamped size would
        // be persisted to the cell meta and overwrite the user's intent.
        const shrunk = shrinkSizeToViewport({
            width: editorWidth,
            height: editorHeight
        }, {
            innerWidth,
            innerHeight,
            verticalScrollbarWidth,
            horizontalScrollbarWidth
        });
        if (shrunk.width !== editorWidth || shrunk.height !== editorHeight) {
            _class_private_field_get(this, _editor).setSize(shrunk.width, shrunk.height);
        }
        const clamped = clampPositionToViewport({
            x,
            y,
            width: shrunk.width,
            height: shrunk.height
        }, {
            innerWidth,
            innerHeight,
            scrollX: rootWindow.scrollX,
            scrollY: rootWindow.scrollY,
            verticalScrollbarWidth,
            horizontalScrollbarWidth
        });
        // The editor's top edge goes up to the top edge of the cell's selection border, which is drawn up to
        // `EDITOR_TOP_OVERLAP` above the cell's box. Only a box that sits on its own cell does: a flipped or clamped one
        // has its own placement, and one anchored to a neighbor of a hidden row or column has no border of its own to
        // reach. The box never goes above the window's top edge, where the clamp would move it a margin down.
        const sitsOnCell = !isFlippedUp && !targetingPreviousRow && !targetingOtherColumn && clamped.y === y;
        const reach = sitsOnCell ? Math.min(getSelectionBorderOverhang(TD, EDITOR_TOP_OVERLAP), y - rootWindow.scrollY) : 0;
        _class_private_field_get(this, _editor).setPosition(clamped.x, clamped.y - reach);
        _class_private_field_get(this, _editor).setReadOnlyState(this.getCommentMeta(visualRow, visualColumn, META_READONLY) ?? false);
        _class_private_field_get(this, _editor).observeSize();
    }
    /**
   * Focuses the comments editor element.
   */ focusEditor() {
        _class_private_field_get(this, _editor)?.focus();
    }
    /**
   * Sets or update the comment-related cell meta.
   *
   * @param {number} row Visual row index.
   * @param {number} column Visual column index.
   * @param {object} metaObject Object defining all the comment-related meta information.
   */ updateCommentMeta(row, column, metaObject) {
        this.runOperation('comment', ()=>_class_private_method_get(this, _updateCommentMeta, updateCommentMeta).call(this, row, column, metaObject));
    }
    /**
   * Returns the value of a specific meta property from the comment attached to the given cell.
   */ getCommentMeta(row, column, property) {
        // Header coordinates are negative, and `getCellMeta()` asserts unsigned indexes.
        if (row < 0 || column < 0) {
            return undefined;
        }
        const cellMeta = this.hot.getCellMetaTransient(row, column);
        const comment = cellMeta[META_COMMENT];
        if (!comment) {
            return undefined;
        }
        return comment[property];
    }
    /**
   * Saves the open editor's text as the comment of its cell, the way leaving the editor does, and
   * closes the editor. The sheets bar calls it before a switch captures the departing sheet: an
   * editor opened through the API is not blurred by a switch made through the API, so it stayed
   * over the arriving sheet and saved its text into that sheet's cell.
   *
   * Only a focused editor is saved. Typing needs the focus, and a blur saves on its own, so an
   * unfocused editor holds nothing new: a hover preview, or one the API opened. Its text may also
   * belong to another cell than the plugin's range, which `setCommentAtCell()` moves without
   * touching the editor, so saving it could write one cell's comment over another's.
   *
   * @private
   */ _saveAndCloseEditor() {
        if (!_class_private_field_get(this, _editor)?.isVisible() || !this.range.from) {
            return;
        }
        if (_class_private_field_get(this, _editor).isFocused()) {
            _class_private_method_get(this, _saveEditorComment, saveEditorComment).call(this);
        }
        _class_private_method_get(this, _closeEditorWithoutSave, closeEditorWithoutSave).call(this);
    }
    /**
   * Gets the editors input element.
   *
   * @private
   * @returns {HTMLTextAreaElement}
   */ getEditorInputElement() {
        return _class_private_field_get(this, _editor)?.getInputElement() ?? null;
    }
    /**
   * Destroys the plugin instance.
   */ destroy() {
        _class_private_field_get(this, _editor)?.destroy();
        _class_private_field_get(this, _displaySwitch)?.destroy();
        super.destroy();
    }
    constructor(...args){
        super(...args), _class_private_method_init(this, _isInRenderedTree), _class_private_method_init(this, _getMergedBlockHeight), _class_private_method_init(this, _updateCommentMeta), _class_private_method_init(this, _onMouseUp), _class_private_method_init(this, _onAfterRenderer), _class_private_method_init(this, _onEditorBlur), _class_private_method_init(this, _saveEditorComment), _class_private_method_init(this, _onEditorFocus), _class_private_method_init(this, _onEditorResize), _class_private_method_init(this, _closeEditorWithoutSave), _class_private_method_init(this, _createMenuEntries), _class_private_method_init(this, _getRangeCoords), _class_private_field_init(this, _editor, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _displaySwitch, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _preventEditorAutoSwitch, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _preventEditorHiding, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _preventEditorSaveOnBlur, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _cellBelowCursor, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _commentValueBeforeSave, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _commentBeforeUndoRedo, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _gridShadowRoot, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _processedMouseEvents, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onMouseDown, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onInputElementMouseDown, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onMouseOver, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onEditorKeyDown, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterDocumentKeyDown, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterScroll, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterLoadData, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeUndoRedo, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterUndoRedo, {
            writable: true,
            value: void 0
        }), /**
   * Current cell range, an object with `from` property, with `row` and `col` properties (e.q. `{from: {row: 1, col: 6}}`).
   *
   * @type {object}
   */ this.range = {}, _class_private_field_set(this, _editor, null), _class_private_field_set(this, _displaySwitch, null), _class_private_field_set(this, _preventEditorAutoSwitch, false), _class_private_field_set(this, _preventEditorHiding, false), _class_private_field_set(this, _preventEditorSaveOnBlur, false), _class_private_field_set(this, _cellBelowCursor, null), _class_private_field_set(this, _commentValueBeforeSave, ''), _class_private_field_set(this, _commentBeforeUndoRedo, undefined), _class_private_field_set(this, _gridShadowRoot, null), _class_private_field_set(this, _processedMouseEvents, new WeakSet()), _class_private_field_set(this, _onMouseDown, (event)=>{
            if (!this.hot.view || !this.hot.view._wt) {
                return;
            }
            if (!_class_private_field_get(this, _preventEditorAutoSwitch) && !this.targetIsCommentTextArea(event)) {
                const eventCell = closest(eventTargetEl(event), [
                    'TD'
                ]);
                let coordinates = null;
                if (eventCell) {
                    coordinates = this.hot.getCoords(eventCell);
                }
                if (!eventCell || this.range.from && coordinates && (this.range.from.row !== coordinates.row || this.range.from.col !== coordinates.col)) {
                    this.hide();
                }
            }
        }), _class_private_field_set(this, _onInputElementMouseDown, (event)=>{
            event.stopPropagation();
            // Only the primary button starts a gesture the editor has to survive. The flag below is
            // cleared by the document's "mouseup", and a secondary-button press is the shape most likely
            // not to deliver one - a right press opens the platform's own menu - which would strand the
            // flag and leave hover switching and the click-outside hide dead until the next click.
            if (event.button !== 0) {
                return;
            }
            // A resizer drag is one such gesture. The cancel in `#onMouseOver` closes the gap one event at
            // a time; this closes it for the whole drag, so the editor cannot vanish between a stray event
            // and the cancel that follows it. This handler is the only place the flag can be set: the
            // document-level `#onMouseDown` never sees this event, because of the `stopPropagation()`.
            _class_private_field_set(this, _preventEditorAutoSwitch, true);
            _class_private_field_get(this, _displaySwitch)?.keepVisible();
        }), _class_private_field_set(this, _onMouseOver, (event)=>{
            if (!_class_private_field_get(this, _editor)) {
                return;
            }
            const { rootDocument } = this.hot;
            const target = eventTargetEl(event);
            // The pointer is over the editor, so a hide armed by an earlier event has to be called off.
            // This has to run BEFORE the short circuits below, because the resizer drag reaches the
            // `#cellBelowCursor === target` one: the drag lands an event on the element underneath the
            // pointer (the browser hit-tests each "mousemove" against the textarea's pre-resize box) and
            // `elementFromPoint` already resolves to the resized textarea, so the next event - the one
            // over the textarea - matches and would return before canceling anything.
            if (this.targetIsCommentTextArea(event)) {
                _class_private_field_get(this, _displaySwitch)?.keepVisible();
                // Returning early skips the `#cellBelowCursor` write below, so the field would keep naming
                // the cell the pointer left the editor FOR. Moving back onto that same cell then matches the
                // `=== target` short circuit, no hide is armed, and the editor stays open until some other
                // cell is visited. Clearing it keeps the short circuit doing only its own job - dropping a
                // repeated event for one cell - across a trip over the editor.
                _class_private_field_set(this, _cellBelowCursor, null);
                return;
            }
            if (_class_private_field_get(this, _preventEditorAutoSwitch) || _class_private_field_get(this, _editor).isFocused() || hasClass(target, 'wtBorder') || _class_private_field_get(this, _cellBelowCursor) === target) {
                return;
            }
            // Hygiene, with no behavior visible today: `elementFromPoint()` does not pierce shadow
            // boundaries, so on a document it resolves to the shadow host. `#cellBelowCursor` feeds
            // only the `=== target` short circuit above, which a one-`mouseover`-per-cell pointer
            // move never reaches, so reading it from the wrong root has no observable effect - it
            // would simply hold an element that can never match.
            _class_private_field_set(this, _cellBelowCursor, (_class_private_field_get(this, _gridShadowRoot) ?? rootDocument).elementFromPoint(event.clientX, event.clientY));
            if (this.targetIsCellWithComment(event)) {
                const coords = this.hot.getCoords(target);
                if (coords) {
                    const range = this.hot._createCellRange(coords);
                    _class_private_field_get(this, _displaySwitch)?.show(range);
                }
            } else if (_class_private_method_get(this, _isInRenderedTree, isInRenderedTree).call(this, target)) {
                _class_private_field_get(this, _displaySwitch)?.hide();
            }
        }), _class_private_field_set(this, _onEditorKeyDown, (event)=>{
            if (!_class_private_field_get(this, _editor)?.isVisible()) {
                return;
            }
            if (!this.hot.getShortcutManager().hasEventShortcut(SHORTCUTS_CONTEXT_NAME, event)) {
                event.stopPropagation();
            }
        }), _class_private_field_set(this, _onAfterDocumentKeyDown, (event)=>{
            if (_class_private_field_get(this, _editor)?.isFocused()) {
                stopImmediatePropagation(event);
            }
        }), _class_private_field_set(this, _onAfterScroll, ()=>{
            if (!_class_private_field_get(this, _preventEditorHiding)) {
                this.hide();
            }
        }), _class_private_field_set(this, _onAfterLoadData, ()=>{
            const cell = _class_private_field_get(this, _displaySwitch)?.getPendingShowCell() ?? null;
            const comment = cell ? this.getCommentAtCell(cell.row, cell.col) : undefined;
            if (cell && (comment === undefined || comment === null)) {
                _class_private_field_get(this, _displaySwitch)?.cancelShow();
            }
        }), _class_private_field_set(this, _onBeforeUndoRedo, ()=>{
            _class_private_field_set(this, _commentBeforeUndoRedo, _class_private_field_get(this, _editor)?.isVisible() && this.range.from ? this.getComment() : undefined);
        }), _class_private_field_set(this, _onAfterUndoRedo, ()=>{
            if (!_class_private_field_get(this, _editor)?.isVisible() || !this.range.from) {
                return;
            }
            const { row, col } = _class_private_method_get(this, _getRangeCoords, getRangeCoords).call(this);
            if (row < 0 || col < 0 || row >= this.hot.countRows() || col >= this.hot.countCols()) {
                this.hide();
                return;
            }
            const comment = this.getComment();
            if (comment === _class_private_field_get(this, _commentBeforeUndoRedo)) {
                this.refreshEditor(true);
                return;
            }
            if (comment === undefined) {
                _class_private_method_get(this, _closeEditorWithoutSave, closeEditorWithoutSave).call(this);
                return;
            }
            _class_private_field_set(this, _commentValueBeforeSave, comment);
            _class_private_field_get(this, _editor).setValue(_class_private_field_get(this, _commentValueBeforeSave));
            this.refreshEditor(true);
        });
    }
}
function isInRenderedTree(element) {
    return element.getRootNode({
        composed: true
    }) === this.hot.rootDocument;
}
function getMergedBlockHeight(anchorTD, visualRow, renderableRow, renderableColumn, metaRowspan) {
    if (metaRowspan === 1) {
        return undefined;
    }
    const masterTD = this.hot.view._wt.getCell({
        row: renderableRow,
        col: renderableColumn
    });
    if (isHTMLElement(masterTD)) {
        return getEditorAnchorHeight(masterTD.rowSpan, masterTD.getBoundingClientRect().height);
    }
    const { rowIndexMapper, view } = this.hot;
    let visibleRows = 0;
    for(let row = visualRow; row < visualRow + metaRowspan; row++){
        if (rowIndexMapper.getRenderableFromVisualIndex(row) !== null) {
            visibleRows += 1;
        }
    }
    const lastRow = renderableRow + visibleRows - 1;
    const bottomBandStart = rowIndexMapper.getRenderableIndexesLength() - view.countNotHiddenFixedRowsBottom();
    const freezeLines = [
        view.countNotHiddenFixedRowsTop(),
        bottomBandStart
    ];
    const crossesFreezeLine = freezeLines.some((line)=>renderableRow < line && lastRow >= line);
    return crossesFreezeLine ? undefined : getEditorAnchorHeight(visibleRows, anchorTD.getBoundingClientRect().height);
}
function updateCommentMeta(row, column, metaObject) {
    const oldComment = this.hot.getCellMeta(row, column)[META_COMMENT];
    let newComment;
    if (oldComment) {
        newComment = deepClone(oldComment);
        deepExtend(newComment, metaObject);
    } else {
        newComment = metaObject;
    }
    this.hot.setCellMeta(row, column, META_COMMENT, newComment);
}
function onMouseUp() {
    _class_private_field_set(this, _preventEditorAutoSwitch, false);
}
function onAfterRenderer(TD, cellProperties) {
    const rawComment = cellProperties[META_COMMENT];
    if (isCommentMeta(rawComment) && rawComment[META_COMMENT_VALUE]) {
        const className = cellProperties.commentedCellClassName;
        if (typeof className === 'string') {
            addClass(TD, className);
        }
    }
}
function onEditorBlur() {
    if (_class_private_field_get(this, _preventEditorSaveOnBlur)) {
        _class_private_field_set(this, _preventEditorSaveOnBlur, false);
        return;
    }
    _class_private_method_get(this, _saveEditorComment, saveEditorComment).call(this);
    _class_private_field_set(this, _commentValueBeforeSave, '');
    this.hot.getShortcutManager().setActiveContextName('grid');
}
function saveEditorComment() {
    if ((_class_private_field_get(this, _editor)?.getValue() ?? '') === _class_private_field_get(this, _commentValueBeforeSave)) {
        this.hot._getOperationScope().suppress(()=>this.setComment());
    } else {
        this.setComment();
    }
}
function onEditorFocus() {
    const { row, col } = _class_private_method_get(this, _getRangeCoords, getRangeCoords).call(this);
    // A range on a header has no comment to edit, and the blur that follows could not save one.
    if (row < 0 || col < 0) {
        return;
    }
    _class_private_field_set(this, _commentValueBeforeSave, this.getComment() ?? '');
    this.hot.listen();
    this.hot.getShortcutManager().setActiveContextName(SHORTCUTS_CONTEXT_NAME);
}
function onEditorResize(width, height) {
    const { row, col } = _class_private_method_get(this, _getRangeCoords, getRangeCoords).call(this);
    // The box size is a view setting, and the observer reports every frame of a drag, so a resize
    // is saved without being recorded as an undo step.
    this.hot._getOperationScope().suppress(()=>this.updateCommentMeta(row, col, {
            [META_STYLE]: {
                width,
                height
            }
        }));
}
function closeEditorWithoutSave() {
    if (_class_private_field_get(this, _editor)?.isFocused()) {
        _class_private_field_set(this, _preventEditorSaveOnBlur, true);
        _class_private_field_get(this, _editor).getInputElement()?.blur();
        _class_private_field_set(this, _preventEditorSaveOnBlur, false);
        this.hot.getShortcutManager().setActiveContextName('grid');
    }
    _class_private_field_set(this, _commentValueBeforeSave, '');
    this.hide();
}
function createMenuEntries() {
    return [
        addEditCommentItem(this),
        removeCommentItem(this),
        readOnlyCommentItem(this)
    ];
}
function getRangeCoords() {
    if (this.range instanceof CellRange) {
        const { row, col } = this.range.highlight;
        return {
            row: row ?? 0,
            col: col ?? 0
        };
    }
    return {
        row: this.range.from.row ?? 0,
        col: this.range.from.col ?? 0
    };
}
