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
    get EDITOR_TYPE () {
        return EDITOR_TYPE;
    },
    get SelectEditor () {
        return SelectEditor;
    }
});
const _baseEditor = require("../baseEditor");
const _element = require("../../helpers/dom/element");
const _object = require("../../helpers/object");
const _a11y = require("../../helpers/a11y");
const _sanitizer = require("../../utils/sanitizer");
const _icons = require("../../themes/engine/icons");
const EDITOR_VISIBLE_CLASS_NAME = 'ht_editor_visible';
const SHORTCUTS_GROUP = 'selectEditor';
const ARROW_ICON_CLASS_NAME = 'ht-select-editor-arrow-icon';
const EDITOR_TYPE = 'select';
class SelectEditor extends _baseEditor.BaseEditor {
    /**
   * Returns the unique editor type identifier for the select editor.
   */ static get EDITOR_TYPE() {
        return EDITOR_TYPE;
    }
    /**
   * Initializes editor instance, DOM Element and mount hooks.
   */ init() {
        this.selectWrapper = this.hot.rootDocument.createElement('div');
        this.select = this.hot.rootDocument.createElement('select');
        this.select.dataset.hotInput = 'true';
        this.selectWrapper.style.display = 'none';
        const ARROW = this.hot.rootDocument.createElement('DIV');
        const isAriaEnabled = this.hot.getSettings().ariaTags;
        ARROW.className = 'htAutocompleteArrow';
        if (isAriaEnabled) {
            ARROW.setAttribute(...(0, _a11y.A11Y_HIDDEN)());
        }
        // The text glyph is hidden by `font-size: 0` on `.htAutocompleteArrow` (`_autocomplete-
        // renderer.scss`) wherever the theme paints the real one from an icon mask, so it stays as
        // the fallback a bare, unthemed grid renders instead - same choice `autocompleteRenderer.ts`
        // makes for the cell arrow this editor's own arrow mirrors.
        ARROW.appendChild(this.hot.rootDocument.createTextNode(String.fromCharCode(9660)));
        (0, _icons.syncIcon)(this.hot, ARROW, ARROW_ICON_CLASS_NAME, 'selectArrow');
        (0, _element.addClass)(this.selectWrapper, 'htSelectEditor');
        this.selectWrapper.appendChild(this.select);
        this.selectWrapper.insertBefore(ARROW, this.selectWrapper.firstChild);
        this.hot.rootElement.appendChild(this.selectWrapper);
        this.registerHooks();
        this.hot.addHookOnce('afterDestroy', ()=>this.destroy());
    }
    /**
   * Returns select's value.
   *
   * @returns {*}
   */ getValue() {
        return this.select.value;
    }
    /**
   * Sets value in the select element.
   *
   * @param {*} value A new select's value.
   */ setValue(value) {
        this.select.value = value === null || value === undefined ? '' : String(value);
    }
    /**
   * Opens the editor and adjust its size.
   */ open() {
        this._opened = true;
        // The editor element is built once and reused, so the arrow icon picks up a runtime `icons`
        // remap or theme switch here. A no-op unless the theme's icons revision moved. Looked up rather
        // than kept in a `#` field: `BaseEditor`'s constructor runs `init()` before a subclass's own
        // field initializers, so a private field assigned there throws.
        const arrow = this.selectWrapper.querySelector('.htAutocompleteArrow');
        if (arrow) {
            (0, _icons.syncIcon)(this.hot, arrow, ARROW_ICON_CLASS_NAME, 'selectArrow');
        }
        this.refreshDimensions();
        this.selectWrapper.style.display = '';
        const shortcutManager = this.hot.getShortcutManager();
        shortcutManager.setActiveContextName('editor');
        this.registerShortcuts();
    }
    /**
   * Closes the editor.
   */ close() {
        this._opened = false;
        this.selectWrapper.style.display = 'none';
        if ((0, _element.hasClass)(this.selectWrapper, EDITOR_VISIBLE_CLASS_NAME)) {
            (0, _element.removeClass)(this.selectWrapper, EDITOR_VISIBLE_CLASS_NAME);
        }
        this.unregisterShortcuts();
        this.removeHooksByKey('beforeDialogShow');
    }
    /**
   * Sets focus state on the select element.
   */ focus() {
        this.select.focus();
    }
    /**
   * Binds hooks to refresh editor's size after scrolling of the viewport or resizing of columns/rows.
   *
   * @private
   */ registerHooks() {
        this.addHook('afterScrollHorizontally', ()=>this.refreshDimensions());
        this.addHook('afterScrollVertically', ()=>this.refreshDimensions());
        this.addHook('afterColumnResize', ()=>this.refreshDimensions());
        this.addHook('afterRowResize', ()=>this.refreshDimensions());
    }
    /**
   * Prepares editor's meta data and a list of available options.
   *
   * @param {number} row The visual row index.
   * @param {number} col The visual column index.
   * @param {number|string} prop The column property (passed when datasource is an array of objects).
   * @param {HTMLTableCellElement} td The rendered cell element.
   * @param {*} value The rendered value.
   * @param {object} cellProperties The cell meta object (see {@link Core#getCellMeta}).
   */ prepare(row, col, prop, td, value, cellProperties) {
        super.prepare(row, col, prop, td, value, cellProperties);
        const selectOptions = this.cellProperties.selectOptions;
        let options;
        if (typeof selectOptions === 'function') {
            options = this.prepareOptions(selectOptions(this.row, this.col, this.prop));
        } else {
            options = this.prepareOptions(selectOptions);
        }
        (0, _element.empty)(this.select);
        const sanitizer = (0, _sanitizer.getSanitizer)(this.hot);
        if (Array.isArray(options)) {
            for(let i = 0; i < options.length; i++){
                const optionElement = this.hot.rootDocument.createElement('OPTION');
                optionElement.value = String(options[i]);
                (0, _element.fastInnerHTML)(optionElement, String(options[i]), sanitizer, 'selectEditor', this.hot.rootElement);
                this.select.appendChild(optionElement);
            }
        } else {
            (0, _object.objectEach)(options, (optionValue, key)=>{
                const optionElement = this.hot.rootDocument.createElement('OPTION');
                optionElement.value = key;
                (0, _element.fastInnerHTML)(optionElement, String(optionValue), sanitizer, 'selectEditor', this.hot.rootElement);
                this.select.appendChild(optionElement);
            });
        }
    }
    /**
   * Creates consistent list of available options.
   *
   * @private
   * @param {Array|object} optionsToPrepare The list of the values to render in the select element.
   * @returns {Array|object}
   */ prepareOptions(optionsToPrepare) {
        if (Array.isArray(optionsToPrepare)) {
            return optionsToPrepare;
        }
        if (typeof optionsToPrepare === 'object') {
            return optionsToPrepare;
        }
        return {};
    }
    /**
   * Refreshes editor's value using source data.
   *
   * @private
   */ refreshValue() {
        const physicalRow = this.hot.toPhysicalRow(this.row);
        const sourceData = this.hot.getSourceDataAtCell(physicalRow, this.col);
        this.originalValue = sourceData;
        this.setValue(sourceData);
        // Same reason as in `TextEditor#refreshValue()`: the control now shows the cell's own value
        // again, so the unchanged-edit baseline has to follow it. Leaving the opening value in place
        // would compare the user's next confirm against an option the editor no longer shows, and the
        // choice they actually picked would be dropped.
        this.resetValueBeforeEdit();
        this.refreshDimensions();
    }
    /**
   * Refreshes editor's size and position.
   *
   * @private
   */ refreshDimensions() {
        if (this.state !== _baseEditor.EDITOR_STATE.EDITING) {
            return;
        }
        this.TD = this.getEditedCell();
        // TD is outside of the viewport.
        if (!this.TD) {
            this.close();
            return;
        }
        const cellRect = this.getEditedCellRect();
        if (!cellRect) {
            return;
        }
        const { top, start, width, height } = cellRect;
        const selectStyle = this.selectWrapper.style;
        selectStyle.height = `${height}px`;
        selectStyle.width = `${width}px`;
        selectStyle.top = `${top}px`;
        selectStyle[this.hot.isRtl() ? 'right' : 'left'] = `${start}px`;
        selectStyle.margin = '0px';
        (0, _element.addClass)(this.selectWrapper, EDITOR_VISIBLE_CLASS_NAME);
    }
    /**
   * Register shortcuts responsible for handling editor.
   *
   * @private
   */ registerShortcuts() {
        const shortcutManager = this.hot.getShortcutManager();
        const editorContext = shortcutManager.getContext('editor');
        const contextConfig = {
            group: SHORTCUTS_GROUP
        };
        if (this.isInFullEditMode()) {
            // The arrow-related shortcuts should work only in full edit mode.
            editorContext.addShortcuts([
                {
                    keys: [
                        [
                            'ArrowUp'
                        ]
                    ],
                    callback: ()=>{
                        const previousOptionIndex = this.select.selectedIndex - 1;
                        if (previousOptionIndex >= 0) {
                            this.select[previousOptionIndex].selected = true;
                        }
                    }
                },
                {
                    keys: [
                        [
                            'ArrowDown'
                        ]
                    ],
                    callback: ()=>{
                        const nextOptionIndex = this.select.selectedIndex + 1;
                        if (nextOptionIndex <= this.select.length - 1) {
                            this.select[nextOptionIndex].selected = true;
                        }
                    }
                }
            ], contextConfig);
        }
    }
    /**
   * Unregister shortcuts responsible for handling editor.
   *
   * @private
   */ unregisterShortcuts() {
        const shortcutManager = this.hot.getShortcutManager();
        const editorContext = shortcutManager.getContext('editor');
        editorContext.removeShortcutsByGroup(SHORTCUTS_GROUP);
    }
    /**
   * Clears all attached hooks.
   *
   * @private
   */ destroy() {
        this.clearHooks();
    }
}
