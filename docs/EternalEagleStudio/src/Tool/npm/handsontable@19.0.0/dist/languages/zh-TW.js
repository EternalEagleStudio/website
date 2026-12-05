(function webpackUniversalModuleDefinition(root, factory) {

      if(typeof exports === 'object' && typeof module === 'object') {
          module.exports = factory(require("handsontable"));
      }else if(typeof define === 'function' && define.amd) {
          
          define(["handsontable"], factory);

          } else {
          var a = typeof exports === 'object' ? factory(require("handsontable")) : factory(root["Handsontable"]);

          for(var i in a) (typeof exports === 'object' ? exports : root)[i] = a[i];

      }

      })(typeof self !== 'undefined' ? self : this, (__rspack_external__1) => {
          return (() => {
"use strict";
var __webpack_modules__ = ({
1(module) {
module.exports = __rspack_external__1;

},

});
// The module cache
var __webpack_module_cache__ = {};

// The require function
function __webpack_require__(moduleId) {

// Check if module is in cache
var cachedModule = __webpack_module_cache__[moduleId];
if (cachedModule !== undefined) {
return cachedModule.exports;
}
// Create a new module (and put it into the cache)
var module = (__webpack_module_cache__[moduleId] = {
exports: {}
});
// Execute the module function
__webpack_modules__[moduleId](module, module.exports, __webpack_require__);

// Return the exports of the module
return module.exports;

}

// webpack/runtime/compat_get_default_export
(() => {
// getDefaultExport function for compatibility with non-ESM modules
__webpack_require__.n = (module) => {
	var getter = module && module.__esModule ?
		() => (module['default']) :
		() => (module);
	__webpack_require__.d(getter, { a: getter });
	return getter;
};

})();
// webpack/runtime/define_property_getters
(() => {
__webpack_require__.d = (exports, definition) => {
	for(var key in definition) {
        if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
            Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
        }
    }
};
})();
// webpack/runtime/has_own_property
(() => {
__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop))
})();
// webpack/runtime/make_namespace_object
(() => {
// define __esModule on exports
__webpack_require__.r = (exports) => {
	if(typeof Symbol !== 'undefined' && Symbol.toStringTag) {
		Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
	}
	Object.defineProperty(exports, '__esModule', { value: true });
};
})();
var __webpack_exports__ = {};
// This entry needs to be wrapped in an IIFE because it needs to be isolated against other modules in the chunk.
(() => {
__webpack_require__.r(__webpack_exports__);
__webpack_require__.d(__webpack_exports__, {
  "default": () => (__rspack_default_export)
});
/* import */ var handsontable__rspack_import_0 = __webpack_require__(1);
/* import */ var handsontable__rspack_import_0_default = /*#__PURE__*/__webpack_require__.n(handsontable__rspack_import_0);
function _define_property(obj, key, value) {
    if (key in obj) {
        Object.defineProperty(obj, key, {
            value: value,
            enumerable: true,
            configurable: true,
            writable: true
        });
    } else {
        obj[key] = value;
    }
    return obj;
}
/**
 * @preserve
 * Authors: Phyllis Yen
 * Last updated: Mar 9, 2018
 *
 * Description: Definition file for Chinese - Taiwan language-country.
 */ 
var C = (handsontable__rspack_import_0_default().languages.dictionaryKeys);
var _obj;
var dictionary = (_obj = {
    languageCode: 'zh-TW'
}, _define_property(_obj, C.OK, '確認'), _define_property(_obj, C.CANCEL, '取消'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ROW_ABOVE, '上方插入列'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ROW_BELOW, '下方插入列'), _define_property(_obj, C.CONTEXTMENU_ITEMS_INSERT_LEFT, '左方插入欄'), _define_property(_obj, C.CONTEXTMENU_ITEMS_INSERT_RIGHT, '右方插入欄'), _define_property(_obj, C.CONTEXTMENU_ITEMS_REMOVE_ROW, [
    '移除該列',
    '移除多列'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_REMOVE_COLUMN, [
    '移除該欄',
    '移除多欄'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_UNDO, '復原'), _define_property(_obj, C.CONTEXTMENU_ITEMS_REDO, '取消復原'), _define_property(_obj, C.CONTEXTMENU_ITEMS_READ_ONLY, '唯讀'), _define_property(_obj, C.CONTEXTMENU_ITEMS_CLEAR_COLUMN, '清空該欄'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT, '對齊'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_LEFT, '靠左'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_CENTER, '水平置中'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_RIGHT, '靠右'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_JUSTIFY, '左右對齊'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_TOP, '靠上'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_MIDDLE, '垂直置中'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_BOTTOM, '靠下'), _define_property(_obj, C.CONTEXTMENU_ITEMS_FREEZE_COLUMN, '凍結欄位'), _define_property(_obj, C.CONTEXTMENU_ITEMS_UNFREEZE_COLUMN, '取消凍結欄位'), _define_property(_obj, C.CONTEXTMENU_ITEMS_BORDERS, '邊界'), _define_property(_obj, C.CONTEXTMENU_ITEMS_BORDERS_TOP, '上'), _define_property(_obj, C.CONTEXTMENU_ITEMS_BORDERS_RIGHT, '右'), _define_property(_obj, C.CONTEXTMENU_ITEMS_BORDERS_BOTTOM, '下'), _define_property(_obj, C.CONTEXTMENU_ITEMS_BORDERS_LEFT, '左'), _define_property(_obj, C.CONTEXTMENU_ITEMS_REMOVE_BORDERS, '移除邊界'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ADD_COMMENT, '加入評論'), _define_property(_obj, C.CONTEXTMENU_ITEMS_EDIT_COMMENT, '編輯評論'), _define_property(_obj, C.CONTEXTMENU_ITEMS_REMOVE_COMMENT, '刪除評論'), _define_property(_obj, C.CONTEXTMENU_ITEMS_READ_ONLY_COMMENT, '唯讀評論'), _define_property(_obj, C.CONTEXTMENU_ITEMS_MERGE_CELLS, '合併欄位'), _define_property(_obj, C.CONTEXTMENU_ITEMS_UNMERGE_CELLS, '取消合併欄位'), _define_property(_obj, C.CONTEXTMENU_ITEMS_COPY, '複製'), _define_property(_obj, C.CONTEXTMENU_ITEMS_CUT, '剪下'), _define_property(_obj, C.CONTEXTMENU_ITEMS_EXPORT, '匯出'), _define_property(_obj, C.CONTEXTMENU_ITEMS_EXPORT_FILE_CSV, '為 CSV'), _define_property(_obj, C.CONTEXTMENU_ITEMS_EXPORT_FILE_XLSX, '為 Excel'), _define_property(_obj, C.EXPORT_FILE_DIALOG_TITLE, '正在匯出…'), _define_property(_obj, C.CONTEXTMENU_ITEMS_NESTED_ROWS_INSERT_CHILD, '插入子列'), _define_property(_obj, C.CONTEXTMENU_ITEMS_NESTED_ROWS_DETACH_CHILD, '與母列分離'), _define_property(_obj, C.CONTEXTMENU_ITEMS_HIDE_COLUMN, [
    '隱藏該欄',
    '隱藏多欄'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_SHOW_COLUMN, [
    '顯示該欄',
    '顯示多欄'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_HIDE_ROW, [
    '隱藏該列',
    '隱藏多列'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_SHOW_ROW, [
    '顯示該列',
    '顯示多列'
]), _define_property(_obj, C.FILTERS_CONDITIONS_NONE, '無'), _define_property(_obj, C.FILTERS_CONDITIONS_EMPTY, '為空'), _define_property(_obj, C.FILTERS_CONDITIONS_NOT_EMPTY, '不為空'), _define_property(_obj, C.FILTERS_CONDITIONS_EQUAL, '等於'), _define_property(_obj, C.FILTERS_CONDITIONS_NOT_EQUAL, '不等於'), _define_property(_obj, C.FILTERS_CONDITIONS_BEGINS_WITH, '開頭是'), _define_property(_obj, C.FILTERS_CONDITIONS_ENDS_WITH, '結尾是'), _define_property(_obj, C.FILTERS_CONDITIONS_CONTAINS, '包含'), _define_property(_obj, C.FILTERS_CONDITIONS_NOT_CONTAIN, '不包含'), _define_property(_obj, C.FILTERS_CONDITIONS_GREATER_THAN, '大於'), _define_property(_obj, C.FILTERS_CONDITIONS_GREATER_THAN_OR_EQUAL, '大於或等於'), _define_property(_obj, C.FILTERS_CONDITIONS_LESS_THAN, '小於'), _define_property(_obj, C.FILTERS_CONDITIONS_LESS_THAN_OR_EQUAL, '小於或等於'), _define_property(_obj, C.FILTERS_CONDITIONS_BETWEEN, '在此範圍'), _define_property(_obj, C.FILTERS_CONDITIONS_NOT_BETWEEN, '不在此範圍'), _define_property(_obj, C.FILTERS_CONDITIONS_AFTER, '之後'), _define_property(_obj, C.FILTERS_CONDITIONS_AFTER_OR_EQUAL, '之後或等於'), _define_property(_obj, C.FILTERS_CONDITIONS_BEFORE, '之前'), _define_property(_obj, C.FILTERS_CONDITIONS_BEFORE_OR_EQUAL, '之前或等於'), _define_property(_obj, C.FILTERS_CONDITIONS_TODAY, '今天'), _define_property(_obj, C.FILTERS_CONDITIONS_TOMORROW, '明天'), _define_property(_obj, C.FILTERS_CONDITIONS_YESTERDAY, '昨天'), _define_property(_obj, C.FILTERS_VALUES_BLANK_CELLS, '空白格'), _define_property(_obj, C.FILTERS_DIVS_FILTER_BY_CONDITION, '依條件過濾'), _define_property(_obj, C.FILTERS_DIVS_FILTER_BY_VALUE, '依值過濾'), _define_property(_obj, C.FILTERS_LABELS_CONJUNCTION, '且'), _define_property(_obj, C.FILTERS_LABELS_DISJUNCTION, '或'), _define_property(_obj, C.FILTERS_BUTTONS_SELECT_ALL, '全選'), _define_property(_obj, C.FILTERS_BUTTONS_CLEAR, '取消全選'), _define_property(_obj, C.FILTERS_BUTTONS_OK, '確認'), _define_property(_obj, C.FILTERS_BUTTONS_CANCEL, '取消'), _define_property(_obj, C.FILTERS_BUTTONS_PLACEHOLDER_SEARCH, '搜尋'), _define_property(_obj, C.FILTERS_BUTTONS_PLACEHOLDER_VALUE, '值'), _define_property(_obj, C.FILTERS_BUTTONS_PLACEHOLDER_SECOND_VALUE, '第二值'), _define_property(_obj, C.PAGINATION_SECTION, '分頁'), _define_property(_obj, C.PAGINATION_PAGE_SIZE_SECTION, '每頁行數'), _define_property(_obj, C.PAGINATION_PAGE_SIZE_AUTO, '自動'), _define_property(_obj, C.PAGINATION_COUNTER_SECTION, '[start] - [end] 共 [total]'), _define_property(_obj, C.PAGINATION_NAV_SECTION, '第 [currentPage] 頁，共 [totalPages] 頁'), _define_property(_obj, C.PAGINATION_FIRST_PAGE, '轉到第一頁'), _define_property(_obj, C.PAGINATION_PREV_PAGE, '轉到上一頁'), _define_property(_obj, C.PAGINATION_NEXT_PAGE, '轉到下一頁'), _define_property(_obj, C.PAGINATION_LAST_PAGE, '轉到最後一頁'), _define_property(_obj, C.SHEETS_BAR_SECTION, '工作表'), _define_property(_obj, C.SHEETS_BAR_ADD_SHEET, '新增工作表'), _define_property(_obj, C.SHEETS_BAR_ALL_SHEETS, '所有工作表'), _define_property(_obj, C.SHEETS_BAR_SHEET_MENU, '工作表操作：[name]'), _define_property(_obj, C.SHEETS_BAR_RENAME_SHEET, '工作表名稱'), _define_property(_obj, C.SHEETS_BAR_ITEMS_DELETE, '刪除'), _define_property(_obj, C.SHEETS_BAR_ITEMS_DUPLICATE, '複製'), _define_property(_obj, C.SHEETS_BAR_ITEMS_RENAME, '重新命名'), _define_property(_obj, C.SHEETS_BAR_ITEMS_MOVE_RIGHT, '右移'), _define_property(_obj, C.SHEETS_BAR_ITEMS_MOVE_LEFT, '左移'), _define_property(_obj, C.SHEETS_BAR_PAGE_PREV, '向後捲動工作表'), _define_property(_obj, C.SHEETS_BAR_PAGE_NEXT, '向前捲動工作表'), _define_property(_obj, C.SHEETS_BAR_SHEET_CHANGED, '工作表 [name] 已啟用'), _define_property(_obj, C.SHEETS_BAR_RENAME_REJECTED, '工作表名稱未變更：[name] 已被使用'), _define_property(_obj, C.SHEETS_BAR_RENAME_NOT_CHANGED, '工作表名稱未變更'), _define_property(_obj, C.SHEETS_BAR_SHEET_DUPLICATED, '工作表 [name] 已複製為 [copy]'), _define_property(_obj, C.SHEETS_BAR_SHEET_MOVED, '工作表 [name] 已移至第 [position] 個位置（共 [count] 個）'), _define_property(_obj, C.SHEETS_BAR_DEFAULT_SHEET_NAME, '工作表'), _define_property(_obj, C.LOADING_TITLE, '載入中...'), _define_property(_obj, C.NOTIFICATION_BUTTONS_CLOSE, '關閉'), _define_property(_obj, C.EMPTY_DATA_STATE_TITLE, '暫無資料'), _define_property(_obj, C.EMPTY_DATA_STATE_DESCRIPTION, '暫無內容可顯示。'), _define_property(_obj, C.EMPTY_DATA_STATE_TITLE_FILTERS, '未找到結果'), _define_property(_obj, C.EMPTY_DATA_STATE_DESCRIPTION_FILTERS, '看起來您目前的過濾器隱藏了所有結果。'), _define_property(_obj, C.EMPTY_DATA_STATE_BUTTONS_FILTERS_RESET, '重設過濾器'), _define_property(_obj, C.EMPTY_DATA_STATE_TITLE_LOADING, '正在載入資料'), _define_property(_obj, C.EMPTY_DATA_STATE_DESCRIPTION_LOADING, '請稍候。'), _define_property(_obj, C.DATA_PROVIDER_ERRORS_FETCH, '無法載入資料'), _define_property(_obj, C.DATA_PROVIDER_ERRORS_CREATE, '無法建立列'), _define_property(_obj, C.DATA_PROVIDER_ERRORS_UPDATE, '無法更新列'), _define_property(_obj, C.DATA_PROVIDER_ERRORS_REMOVE, '無法刪除列'), _define_property(_obj, C.DATA_PROVIDER_ERRORS_REQUEST_FAILED, '要求失敗'), _define_property(_obj, C.DATA_PROVIDER_BUTTONS_REFETCH, '重新載入'), _define_property(_obj, C.ROW_SELECTION_SELECT_ROW, '選取第 [row] 列'), _define_property(_obj, C.ROW_SELECTION_SELECT_ALL, '選取所有列（已選取 [selected]/[total]）'), _define_property(_obj, C.CHECKBOX_HEADER_CHECK_ALL, '全選（已勾選 [checked]/[total]）'), _define_property(_obj, C.ROW_SELECTION_ANNOUNCE_ROW_SELECTED, '已選取第 [row] 列'), _define_property(_obj, C.ROW_SELECTION_ANNOUNCE_ROW_DESELECTED, '已取消選取第 [row] 列'), _define_property(_obj, C.ROW_SELECTION_ANNOUNCE_COUNT, '已選取 [selected]/[total] 列'), _define_property(_obj, C.ROW_SELECTION_MENU_REMOVE, '刪除所選列 ([count])'), _define_property(_obj, C.ROW_SELECTION_MENU_CLEAR, '清除列選取'), _define_property(_obj, C.FREEZE_BAR_ROWS_TOP, '頂部凍結的列'), _define_property(_obj, C.FREEZE_BAR_ROWS_BOTTOM, '底部凍結的列'), _define_property(_obj, C.FREEZE_BAR_COLUMNS_START, '起始凍結的欄'), _define_property(_obj, C.FREEZE_BAR_COLUMNS_END, '末尾凍結的欄'), _define_property(_obj, C.NESTED_ROWS_ANNOUNCEMENT_EXPANDED, '已展開列 [label]，顯示的展開列數：[count]'), _define_property(_obj, C.NESTED_ROWS_ANNOUNCEMENT_COLLAPSED, '已摺疊列 [label]'), _define_property(_obj, C.COLUMN_SORTING_ANNOUNCEMENT_ASCENDING, '已依 [label] 升序排序'), _define_property(_obj, C.COLUMN_SORTING_ANNOUNCEMENT_DESCENDING, '已依 [label] 降序排序'), _define_property(_obj, C.COLUMN_SORTING_ANNOUNCEMENT_REMOVED, '已取消 [label] 的排序'), _define_property(_obj, C.FORMULA_BUILDER_EDITOR, '公式編輯器'), _define_property(_obj, C.FORMULA_BUILDER_INPUT, '公式輸入'), _define_property(_obj, C.FORMULA_BUILDER_CELL_ADDRESS, '儲存格位址'), _define_property(_obj, C.FORMULA_BUILDER_SUGGESTIONS, '公式建議'), _define_property(_obj, C.FORMULA_BUILDER_ACCEPT_HINT, '接受。'), _define_property(_obj, C.FORMULA_BUILDER_NAVIGATE_HINT, '瀏覽'), _define_property(_obj, C.FORMULA_BUILDER_FUNCTION_HELP, '函數說明'), _define_property(_obj, C.FORMULA_BUILDER_FUNCTION_HELP_FOR, '[name] 函數說明'), _define_property(_obj, C.FORMULA_BUILDER_FUNCTION_EXAMPLE, '範例'), _define_property(_obj, C.FORMULA_BUILDER_FUNCTION_DESCRIPTION, '說明'), _define_property(_obj, C.FORMULA_BUILDER_OPTIONAL_ARGUMENT, '選用'), _define_property(_obj, C.FORMULA_BUILDER_REPEATABLE_ARGUMENT, '可重複'), _define_property(_obj, C.FORMULA_BUILDER_LEARN_MORE, '深入了解'), _define_property(_obj, C.FORMULA_BUILDER_CLOSE, '關閉'), _define_property(_obj, C.FORMULA_BUILDER_INVALID_ADDRESS, '無效的儲存格位址: [text]'), _define_property(_obj, C.FORMULA_BUILDER_CELL_UNAVAILABLE, '無法選取 [text]'), _define_property(_obj, C.FORMULA_BUILDER_CELL_ERROR, '[cell] 發生錯誤: [message]。'), _define_property(_obj, C.FORMULA_BUILDER_DEPENDENT_ERROR, '另有 [count] 個儲存格現在包含錯誤。'), _define_property(_obj, C.FORMULA_BUILDER_DEPENDENT_ERRORS, '另有 [count] 個儲存格現在包含錯誤。'), _obj);
handsontable__rspack_import_0_default().languages.registerLanguageDictionary(dictionary);
/* export default */ const __rspack_default_export = (dictionary);

})();

__webpack_exports__ = __webpack_exports__.___;return __webpack_exports__;
})()

});