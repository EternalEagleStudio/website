/**
 * @preserve
 * Authors: soakit, HChenZi
 * Last updated: Mar 09, 2023
 *
 * Description: Definition file for Chinese - China language-country.
 */ "use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "default", {
    enumerable: true,
    get: function() {
        return _default;
    }
});
const _constants = /*#__PURE__*/ _interop_require_wildcard(require("../constants"));
function _getRequireWildcardCache(nodeInterop) {
    if (typeof WeakMap !== "function") return null;
    var cacheBabelInterop = new WeakMap();
    var cacheNodeInterop = new WeakMap();
    return (_getRequireWildcardCache = function(nodeInterop) {
        return nodeInterop ? cacheNodeInterop : cacheBabelInterop;
    })(nodeInterop);
}
function _interop_require_wildcard(obj, nodeInterop) {
    if (!nodeInterop && obj && obj.__esModule) {
        return obj;
    }
    if (obj === null || typeof obj !== "object" && typeof obj !== "function") {
        return {
            default: obj
        };
    }
    var cache = _getRequireWildcardCache(nodeInterop);
    if (cache && cache.has(obj)) {
        return cache.get(obj);
    }
    var newObj = {
        __proto__: null
    };
    var hasPropertyDescriptor = Object.defineProperty && Object.getOwnPropertyDescriptor;
    for(var key in obj){
        if (key !== "default" && Object.prototype.hasOwnProperty.call(obj, key)) {
            var desc = hasPropertyDescriptor ? Object.getOwnPropertyDescriptor(obj, key) : null;
            if (desc && (desc.get || desc.set)) {
                Object.defineProperty(newObj, key, desc);
            } else {
                newObj[key] = obj[key];
            }
        }
    }
    newObj.default = obj;
    if (cache) {
        cache.set(obj, newObj);
    }
    return newObj;
}
const dictionary = {
    languageCode: 'zh-CN',
    [_constants.OK]: '确认',
    [_constants.CANCEL]: '取消',
    [_constants.CONTEXTMENU_ITEMS_ROW_ABOVE]: '上方插入行',
    [_constants.CONTEXTMENU_ITEMS_ROW_BELOW]: '下方插入行',
    [_constants.CONTEXTMENU_ITEMS_INSERT_LEFT]: '左方插入列',
    [_constants.CONTEXTMENU_ITEMS_INSERT_RIGHT]: '右方插入列',
    [_constants.CONTEXTMENU_ITEMS_REMOVE_ROW]: [
        '移除该行',
        '移除多行'
    ],
    [_constants.CONTEXTMENU_ITEMS_REMOVE_COLUMN]: [
        '移除该列',
        '移除多列'
    ],
    [_constants.CONTEXTMENU_ITEMS_UNDO]: '撤销',
    [_constants.CONTEXTMENU_ITEMS_REDO]: '恢复',
    [_constants.CONTEXTMENU_ITEMS_READ_ONLY]: '只读',
    [_constants.CONTEXTMENU_ITEMS_CLEAR_COLUMN]: '清空该列',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT]: '对齐',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_LEFT]: '左对齐',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_CENTER]: '水平居中',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_RIGHT]: '右对齐',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_JUSTIFY]: '两端对齐',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_TOP]: '顶端对齐',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_MIDDLE]: '垂直居中',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_BOTTOM]: '底端对齐',
    [_constants.CONTEXTMENU_ITEMS_FREEZE_COLUMN]: '冻结该列',
    [_constants.CONTEXTMENU_ITEMS_UNFREEZE_COLUMN]: '取消冻结',
    [_constants.CONTEXTMENU_ITEMS_BORDERS]: '边框',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_TOP]: '上',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_RIGHT]: '右',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_BOTTOM]: '下',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_LEFT]: '左',
    [_constants.CONTEXTMENU_ITEMS_REMOVE_BORDERS]: '移除边框',
    [_constants.CONTEXTMENU_ITEMS_ADD_COMMENT]: '插入批注',
    [_constants.CONTEXTMENU_ITEMS_EDIT_COMMENT]: '编辑批注',
    [_constants.CONTEXTMENU_ITEMS_REMOVE_COMMENT]: '删除批注',
    [_constants.CONTEXTMENU_ITEMS_READ_ONLY_COMMENT]: '只读批注',
    [_constants.CONTEXTMENU_ITEMS_MERGE_CELLS]: '合并',
    [_constants.CONTEXTMENU_ITEMS_UNMERGE_CELLS]: '取消合并',
    [_constants.CONTEXTMENU_ITEMS_COPY]: '复制',
    [_constants.CONTEXTMENU_ITEMS_COPY_WITH_COLUMN_HEADERS]: '带标题的复制',
    [_constants.CONTEXTMENU_ITEMS_COPY_WITH_COLUMN_GROUP_HEADERS]: '带标题组的复制',
    [_constants.CONTEXTMENU_ITEMS_COPY_COLUMN_HEADERS_ONLY]: '仅复制标题',
    [_constants.CONTEXTMENU_ITEMS_CUT]: '剪切',
    [_constants.CONTEXTMENU_ITEMS_EXPORT]: '导出',
    [_constants.CONTEXTMENU_ITEMS_EXPORT_FILE_CSV]: '为 CSV',
    [_constants.CONTEXTMENU_ITEMS_EXPORT_FILE_XLSX]: '为 Excel',
    [_constants.EXPORT_FILE_DIALOG_TITLE]: '正在导出…',
    [_constants.CONTEXTMENU_ITEMS_NESTED_ROWS_INSERT_CHILD]: '插入子行',
    [_constants.CONTEXTMENU_ITEMS_NESTED_ROWS_DETACH_CHILD]: '与母行分离',
    [_constants.CONTEXTMENU_ITEMS_HIDE_COLUMN]: [
        '隐藏该列',
        '隐藏多列'
    ],
    [_constants.CONTEXTMENU_ITEMS_SHOW_COLUMN]: [
        '显示该列',
        '显示多列'
    ],
    [_constants.CONTEXTMENU_ITEMS_HIDE_ROW]: [
        '隐藏该行',
        '隐藏多行'
    ],
    [_constants.CONTEXTMENU_ITEMS_SHOW_ROW]: [
        '显示该行',
        '显示多行'
    ],
    [_constants.FILTERS_CONDITIONS_NONE]: '无',
    [_constants.FILTERS_CONDITIONS_EMPTY]: '为空',
    [_constants.FILTERS_CONDITIONS_NOT_EMPTY]: '不为空',
    [_constants.FILTERS_CONDITIONS_EQUAL]: '等于',
    [_constants.FILTERS_CONDITIONS_NOT_EQUAL]: '不等于',
    [_constants.FILTERS_CONDITIONS_BEGINS_WITH]: '开头是',
    [_constants.FILTERS_CONDITIONS_ENDS_WITH]: '结尾是',
    [_constants.FILTERS_CONDITIONS_CONTAINS]: '包含',
    [_constants.FILTERS_CONDITIONS_NOT_CONTAIN]: '不包含',
    [_constants.FILTERS_CONDITIONS_GREATER_THAN]: '大于',
    [_constants.FILTERS_CONDITIONS_GREATER_THAN_OR_EQUAL]: '大于或等于',
    [_constants.FILTERS_CONDITIONS_LESS_THAN]: '小于',
    [_constants.FILTERS_CONDITIONS_LESS_THAN_OR_EQUAL]: '小于或等于',
    [_constants.FILTERS_CONDITIONS_BETWEEN]: '在此范围',
    [_constants.FILTERS_CONDITIONS_NOT_BETWEEN]: '不在此范围',
    [_constants.FILTERS_CONDITIONS_AFTER]: '之后',
    [_constants.FILTERS_CONDITIONS_AFTER_OR_EQUAL]: '之后或等于',
    [_constants.FILTERS_CONDITIONS_BEFORE]: '之前',
    [_constants.FILTERS_CONDITIONS_BEFORE_OR_EQUAL]: '之前或等于',
    [_constants.FILTERS_CONDITIONS_TODAY]: '今天',
    [_constants.FILTERS_CONDITIONS_TOMORROW]: '明天',
    [_constants.FILTERS_CONDITIONS_YESTERDAY]: '昨天',
    [_constants.FILTERS_VALUES_BLANK_CELLS]: '空白单元格',
    [_constants.FILTERS_DIVS_FILTER_BY_CONDITION]: '按条件过滤',
    [_constants.FILTERS_DIVS_FILTER_BY_VALUE]: '按值过滤',
    [_constants.FILTERS_LABELS_CONJUNCTION]: '且',
    [_constants.FILTERS_LABELS_DISJUNCTION]: '或',
    [_constants.FILTERS_BUTTONS_SELECT_ALL]: '全选',
    [_constants.FILTERS_BUTTONS_CLEAR]: '取消全选',
    [_constants.FILTERS_BUTTONS_OK]: '确认',
    [_constants.FILTERS_BUTTONS_CANCEL]: '取消',
    [_constants.FILTERS_BUTTONS_PLACEHOLDER_SEARCH]: '搜索',
    [_constants.FILTERS_BUTTONS_PLACEHOLDER_VALUE]: '值',
    [_constants.FILTERS_BUTTONS_PLACEHOLDER_SECOND_VALUE]: '第二值',
    [_constants.PAGINATION_SECTION]: '分页',
    [_constants.PAGINATION_PAGE_SIZE_SECTION]: '每页行数',
    [_constants.PAGINATION_PAGE_SIZE_AUTO]: '自动',
    [_constants.PAGINATION_COUNTER_SECTION]: '[start] - [end] 共 [total]',
    [_constants.PAGINATION_NAV_SECTION]: '第 [currentPage] 页，共 [totalPages] 页',
    [_constants.PAGINATION_FIRST_PAGE]: '转到第一页',
    [_constants.PAGINATION_PREV_PAGE]: '转到上一页',
    [_constants.PAGINATION_NEXT_PAGE]: '转到下一页',
    [_constants.PAGINATION_LAST_PAGE]: '转到最后一页',
    [_constants.SHEETS_BAR_SECTION]: '工作表',
    [_constants.SHEETS_BAR_ADD_SHEET]: '添加工作表',
    [_constants.SHEETS_BAR_ALL_SHEETS]: '所有工作表',
    [_constants.SHEETS_BAR_SHEET_MENU]: '工作表操作：[name]',
    [_constants.SHEETS_BAR_RENAME_SHEET]: '工作表名称',
    [_constants.SHEETS_BAR_ITEMS_DELETE]: '删除',
    [_constants.SHEETS_BAR_ITEMS_DUPLICATE]: '复制',
    [_constants.SHEETS_BAR_ITEMS_RENAME]: '重命名',
    [_constants.SHEETS_BAR_ITEMS_MOVE_RIGHT]: '右移',
    [_constants.SHEETS_BAR_ITEMS_MOVE_LEFT]: '左移',
    [_constants.SHEETS_BAR_PAGE_PREV]: '向后滚动工作表',
    [_constants.SHEETS_BAR_PAGE_NEXT]: '向前滚动工作表',
    [_constants.SHEETS_BAR_SHEET_CHANGED]: '工作表 [name] 已激活',
    [_constants.SHEETS_BAR_RENAME_REJECTED]: '工作表名称未更改：[name] 已被使用',
    [_constants.SHEETS_BAR_RENAME_NOT_CHANGED]: '工作表名称未更改',
    [_constants.SHEETS_BAR_SHEET_DUPLICATED]: '工作表 [name] 已复制为 [copy]',
    [_constants.SHEETS_BAR_SHEET_MOVED]: '工作表 [name] 已移至第 [position] 个位置（共 [count] 个）',
    [_constants.SHEETS_BAR_DEFAULT_SHEET_NAME]: '工作表',
    [_constants.LOADING_TITLE]: '加载中...',
    [_constants.NOTIFICATION_BUTTONS_CLOSE]: '关闭',
    [_constants.EMPTY_DATA_STATE_TITLE]: '暂无数据',
    [_constants.EMPTY_DATA_STATE_DESCRIPTION]: '暂无内容可显示。',
    [_constants.EMPTY_DATA_STATE_TITLE_FILTERS]: '未找到结果',
    [_constants.EMPTY_DATA_STATE_DESCRIPTION_FILTERS]: '看起来您当前的过滤器隐藏了所有结果。',
    [_constants.EMPTY_DATA_STATE_BUTTONS_FILTERS_RESET]: '重置过滤器',
    [_constants.EMPTY_DATA_STATE_TITLE_LOADING]: '正在加载数据',
    [_constants.EMPTY_DATA_STATE_DESCRIPTION_LOADING]: '请稍候。',
    [_constants.DATA_PROVIDER_ERRORS_FETCH]: '无法加载数据',
    [_constants.DATA_PROVIDER_ERRORS_CREATE]: '无法创建行',
    [_constants.DATA_PROVIDER_ERRORS_UPDATE]: '无法更新行',
    [_constants.DATA_PROVIDER_ERRORS_REMOVE]: '无法删除行',
    [_constants.DATA_PROVIDER_ERRORS_REQUEST_FAILED]: '请求失败',
    [_constants.DATA_PROVIDER_BUTTONS_REFETCH]: '重新加载',
    [_constants.ROW_SELECTION_SELECT_ROW]: '选择第 [row] 行',
    [_constants.ROW_SELECTION_SELECT_ALL]: '选择所有行（已选择 [selected]/[total]）',
    [_constants.CHECKBOX_HEADER_CHECK_ALL]: '全选（已勾选 [checked]/[total]）',
    [_constants.ROW_SELECTION_ANNOUNCE_ROW_SELECTED]: '已选择第 [row] 行',
    [_constants.ROW_SELECTION_ANNOUNCE_ROW_DESELECTED]: '已取消选择第 [row] 行',
    [_constants.ROW_SELECTION_ANNOUNCE_COUNT]: '已选择 [selected]/[total] 行',
    [_constants.ROW_SELECTION_MENU_REMOVE]: '删除所选行 ([count])',
    [_constants.ROW_SELECTION_MENU_CLEAR]: '清除行选择',
    [_constants.FREEZE_BAR_ROWS_TOP]: '顶部冻结的行',
    [_constants.FREEZE_BAR_ROWS_BOTTOM]: '底部冻结的行',
    [_constants.FREEZE_BAR_COLUMNS_START]: '起始冻结的列',
    [_constants.FREEZE_BAR_COLUMNS_END]: '末尾冻结的列',
    [_constants.NESTED_ROWS_ANNOUNCEMENT_EXPANDED]: '已展开行 [label]，显示的展开行数：[count]',
    [_constants.NESTED_ROWS_ANNOUNCEMENT_COLLAPSED]: '已折叠行 [label]',
    [_constants.COLUMN_SORTING_ANNOUNCEMENT_ASCENDING]: '已按 [label] 升序排序',
    [_constants.COLUMN_SORTING_ANNOUNCEMENT_DESCENDING]: '已按 [label] 降序排序',
    [_constants.COLUMN_SORTING_ANNOUNCEMENT_REMOVED]: '已取消 [label] 的排序',
    [_constants.FORMULA_BUILDER_EDITOR]: '公式编辑器',
    [_constants.FORMULA_BUILDER_INPUT]: '公式输入',
    [_constants.FORMULA_BUILDER_CELL_ADDRESS]: '单元格地址',
    [_constants.FORMULA_BUILDER_SUGGESTIONS]: '公式建议',
    [_constants.FORMULA_BUILDER_ACCEPT_HINT]: '接受。',
    [_constants.FORMULA_BUILDER_NAVIGATE_HINT]: '导航',
    [_constants.FORMULA_BUILDER_FUNCTION_HELP]: '函数帮助',
    [_constants.FORMULA_BUILDER_FUNCTION_HELP_FOR]: '[name] 函数帮助',
    [_constants.FORMULA_BUILDER_FUNCTION_EXAMPLE]: '示例',
    [_constants.FORMULA_BUILDER_FUNCTION_DESCRIPTION]: '说明',
    [_constants.FORMULA_BUILDER_OPTIONAL_ARGUMENT]: '可选',
    [_constants.FORMULA_BUILDER_REPEATABLE_ARGUMENT]: '可重复',
    [_constants.FORMULA_BUILDER_LEARN_MORE]: '了解详细信息',
    [_constants.FORMULA_BUILDER_CLOSE]: '关闭',
    [_constants.FORMULA_BUILDER_INVALID_ADDRESS]: '无效的单元格地址: [text]',
    [_constants.FORMULA_BUILDER_CELL_UNAVAILABLE]: '无法选择 [text]',
    [_constants.FORMULA_BUILDER_CELL_ERROR]: '[cell] 中出现错误: [message]。',
    [_constants.FORMULA_BUILDER_DEPENDENT_ERROR]: '另有 [count] 个单元格现在包含错误。',
    [_constants.FORMULA_BUILDER_DEPENDENT_ERRORS]: '另有 [count] 个单元格现在包含错误。'
};
const _default = dictionary;
