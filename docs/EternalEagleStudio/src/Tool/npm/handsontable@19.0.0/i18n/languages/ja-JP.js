/**
 * @preserve
 * Authors: hand-dot
 * Last updated: Jan 9, 2023
 *
 * Description: Definition file for Japanese - Japan language-country.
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
    languageCode: 'ja-JP',
    [_constants.OK]: 'OK',
    [_constants.CANCEL]: 'キャンセル',
    [_constants.CONTEXTMENU_ITEMS_ROW_ABOVE]: '行を上に挿入',
    [_constants.CONTEXTMENU_ITEMS_ROW_BELOW]: '行を下に挿入',
    [_constants.CONTEXTMENU_ITEMS_INSERT_LEFT]: '列を左に挿入',
    [_constants.CONTEXTMENU_ITEMS_INSERT_RIGHT]: '列を右に挿入',
    [_constants.CONTEXTMENU_ITEMS_REMOVE_ROW]: [
        '行を削除',
        '行を削除'
    ],
    [_constants.CONTEXTMENU_ITEMS_REMOVE_COLUMN]: [
        '列を削除',
        '列を削除'
    ],
    [_constants.CONTEXTMENU_ITEMS_UNDO]: '元に戻す',
    [_constants.CONTEXTMENU_ITEMS_REDO]: 'やり直し',
    [_constants.CONTEXTMENU_ITEMS_READ_ONLY]: '読み取り専用',
    [_constants.CONTEXTMENU_ITEMS_CLEAR_COLUMN]: '列をクリア',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT]: '配置',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_LEFT]: '左揃え',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_CENTER]: '中央揃え',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_RIGHT]: '右揃え',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_JUSTIFY]: '両端揃え',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_TOP]: '上揃え',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_MIDDLE]: '中央揃え(垂直)',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_BOTTOM]: '下揃え',
    [_constants.CONTEXTMENU_ITEMS_FREEZE_COLUMN]: '列を固定',
    [_constants.CONTEXTMENU_ITEMS_UNFREEZE_COLUMN]: '列の固定を解除',
    [_constants.CONTEXTMENU_ITEMS_BORDERS]: '枠線',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_TOP]: '上',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_RIGHT]: '右',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_BOTTOM]: '下',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_LEFT]: '左',
    [_constants.CONTEXTMENU_ITEMS_REMOVE_BORDERS]: '枠線を削除',
    [_constants.CONTEXTMENU_ITEMS_ADD_COMMENT]: 'コメントを追加',
    [_constants.CONTEXTMENU_ITEMS_EDIT_COMMENT]: 'コメントを編集',
    [_constants.CONTEXTMENU_ITEMS_REMOVE_COMMENT]: 'コメントを削除',
    [_constants.CONTEXTMENU_ITEMS_READ_ONLY_COMMENT]: '読み取り専用コメント',
    [_constants.CONTEXTMENU_ITEMS_MERGE_CELLS]: 'セルを結合',
    [_constants.CONTEXTMENU_ITEMS_UNMERGE_CELLS]: 'セルの結合を解除',
    [_constants.CONTEXTMENU_ITEMS_COPY]: 'コピー',
    [_constants.CONTEXTMENU_ITEMS_COPY_WITH_COLUMN_HEADERS]: [
        'ヘッダ付きでコピー',
        'ヘッダ付きでコピー'
    ],
    [_constants.CONTEXTMENU_ITEMS_COPY_WITH_COLUMN_GROUP_HEADERS]: [
        'グループヘッダ付きでコピー',
        'グループヘッダ付きでコピー'
    ],
    [_constants.CONTEXTMENU_ITEMS_COPY_COLUMN_HEADERS_ONLY]: [
        'ヘッダのみコピー',
        'ヘッダのみコピー'
    ],
    [_constants.CONTEXTMENU_ITEMS_CUT]: '切り取り',
    [_constants.CONTEXTMENU_ITEMS_EXPORT]: 'エクスポート',
    [_constants.CONTEXTMENU_ITEMS_EXPORT_FILE_CSV]: 'CSVへ',
    [_constants.CONTEXTMENU_ITEMS_EXPORT_FILE_XLSX]: 'Excelへ',
    [_constants.EXPORT_FILE_DIALOG_TITLE]: 'エクスポート中…',
    [_constants.CONTEXTMENU_ITEMS_NESTED_ROWS_INSERT_CHILD]: '子の行を挿入',
    [_constants.CONTEXTMENU_ITEMS_NESTED_ROWS_DETACH_CHILD]: '親の行と切り離す',
    [_constants.CONTEXTMENU_ITEMS_HIDE_COLUMN]: [
        '列を非表示',
        '列を非表示'
    ],
    [_constants.CONTEXTMENU_ITEMS_SHOW_COLUMN]: [
        '列を表示',
        '列を表示'
    ],
    [_constants.CONTEXTMENU_ITEMS_HIDE_ROW]: [
        '行を非表示',
        '行を非表示'
    ],
    [_constants.CONTEXTMENU_ITEMS_SHOW_ROW]: [
        '行を表示',
        '行を表示'
    ],
    [_constants.FILTERS_CONDITIONS_NONE]: 'なし',
    [_constants.FILTERS_CONDITIONS_EMPTY]: '空白',
    [_constants.FILTERS_CONDITIONS_NOT_EMPTY]: '空白ではない',
    [_constants.FILTERS_CONDITIONS_EQUAL]: '次と等しい',
    [_constants.FILTERS_CONDITIONS_NOT_EQUAL]: '次と等しくない',
    [_constants.FILTERS_CONDITIONS_BEGINS_WITH]: '次で始まる',
    [_constants.FILTERS_CONDITIONS_ENDS_WITH]: '次で終わる',
    [_constants.FILTERS_CONDITIONS_CONTAINS]: '次を含む',
    [_constants.FILTERS_CONDITIONS_NOT_CONTAIN]: '次を含まない',
    [_constants.FILTERS_CONDITIONS_GREATER_THAN]: '次より大きい',
    [_constants.FILTERS_CONDITIONS_GREATER_THAN_OR_EQUAL]: '以上',
    [_constants.FILTERS_CONDITIONS_LESS_THAN]: '次より小さい',
    [_constants.FILTERS_CONDITIONS_LESS_THAN_OR_EQUAL]: '以下',
    [_constants.FILTERS_CONDITIONS_BETWEEN]: '次の間にある',
    [_constants.FILTERS_CONDITIONS_NOT_BETWEEN]: '次の間にない',
    [_constants.FILTERS_CONDITIONS_AFTER]: '次より後の日付',
    [_constants.FILTERS_CONDITIONS_AFTER_OR_EQUAL]: '次以降の日付',
    [_constants.FILTERS_CONDITIONS_BEFORE]: '次より前の日付',
    [_constants.FILTERS_CONDITIONS_BEFORE_OR_EQUAL]: '次以前の日付',
    [_constants.FILTERS_CONDITIONS_TODAY]: '今日',
    [_constants.FILTERS_CONDITIONS_TOMORROW]: '明日',
    [_constants.FILTERS_CONDITIONS_YESTERDAY]: '昨日',
    [_constants.FILTERS_VALUES_BLANK_CELLS]: '空白のセル',
    [_constants.FILTERS_DIVS_FILTER_BY_CONDITION]: '条件でフィルタ',
    [_constants.FILTERS_DIVS_FILTER_BY_VALUE]: '値でフィルタ',
    [_constants.FILTERS_LABELS_CONJUNCTION]: 'かつ',
    [_constants.FILTERS_LABELS_DISJUNCTION]: 'もしくは',
    [_constants.FILTERS_BUTTONS_SELECT_ALL]: 'すべて選択',
    [_constants.FILTERS_BUTTONS_CLEAR]: 'すべて選択解除',
    [_constants.FILTERS_BUTTONS_OK]: 'OK',
    [_constants.FILTERS_BUTTONS_CANCEL]: 'キャンセル',
    [_constants.FILTERS_BUTTONS_PLACEHOLDER_SEARCH]: '検索',
    [_constants.FILTERS_BUTTONS_PLACEHOLDER_VALUE]: '値',
    [_constants.FILTERS_BUTTONS_PLACEHOLDER_SECOND_VALUE]: '値2',
    [_constants.PAGINATION_SECTION]: 'ページネーション',
    [_constants.PAGINATION_PAGE_SIZE_SECTION]: '行数',
    [_constants.PAGINATION_PAGE_SIZE_AUTO]: '自動',
    [_constants.PAGINATION_COUNTER_SECTION]: '[start] - [end] / 全[total]件',
    [_constants.PAGINATION_NAV_SECTION]: 'ページ [currentPage] / [totalPages]',
    [_constants.PAGINATION_FIRST_PAGE]: '最初のページへ移動',
    [_constants.PAGINATION_PREV_PAGE]: '前のページへ移動',
    [_constants.PAGINATION_NEXT_PAGE]: '次のページへ移動',
    [_constants.PAGINATION_LAST_PAGE]: '最後のページへ移動',
    [_constants.SHEETS_BAR_SECTION]: 'シート',
    [_constants.SHEETS_BAR_ADD_SHEET]: 'シートを追加',
    [_constants.SHEETS_BAR_ALL_SHEETS]: 'すべてのシート',
    [_constants.SHEETS_BAR_SHEET_MENU]: 'シート操作：[name]',
    [_constants.SHEETS_BAR_RENAME_SHEET]: 'シート名',
    [_constants.SHEETS_BAR_ITEMS_DELETE]: '削除',
    [_constants.SHEETS_BAR_ITEMS_DUPLICATE]: '複製',
    [_constants.SHEETS_BAR_ITEMS_RENAME]: '名前の変更',
    [_constants.SHEETS_BAR_ITEMS_MOVE_RIGHT]: '右へ移動',
    [_constants.SHEETS_BAR_ITEMS_MOVE_LEFT]: '左へ移動',
    [_constants.SHEETS_BAR_PAGE_PREV]: 'シートを後方にスクロール',
    [_constants.SHEETS_BAR_PAGE_NEXT]: 'シートを前方にスクロール',
    [_constants.SHEETS_BAR_SHEET_CHANGED]: 'シート [name] が有効になりました',
    [_constants.SHEETS_BAR_RENAME_REJECTED]: 'シート名は変更されませんでした: [name] は既に使用されています',
    [_constants.SHEETS_BAR_RENAME_NOT_CHANGED]: 'シート名は変更されませんでした',
    [_constants.SHEETS_BAR_SHEET_DUPLICATED]: 'シート [name] を [copy] として複製しました',
    [_constants.SHEETS_BAR_SHEET_MOVED]: 'シート [name] を [count] 中 [position] 番目に移動しました',
    [_constants.SHEETS_BAR_DEFAULT_SHEET_NAME]: 'シート',
    [_constants.LOADING_TITLE]: '読み込み中...',
    [_constants.NOTIFICATION_BUTTONS_CLOSE]: '閉じる',
    [_constants.EMPTY_DATA_STATE_TITLE]: 'データがありません',
    [_constants.EMPTY_DATA_STATE_DESCRIPTION]: '表示するデータがまだありません。',
    [_constants.EMPTY_DATA_STATE_TITLE_FILTERS]: '結果が見つかりません',
    [_constants.EMPTY_DATA_STATE_DESCRIPTION_FILTERS]: '現在のフィルターがすべての結果を非表示にしているようです。',
    [_constants.EMPTY_DATA_STATE_BUTTONS_FILTERS_RESET]: 'フィルターをリセット',
    [_constants.EMPTY_DATA_STATE_TITLE_LOADING]: 'データを読み込み中',
    [_constants.EMPTY_DATA_STATE_DESCRIPTION_LOADING]: 'お待ちください。',
    [_constants.DATA_PROVIDER_ERRORS_FETCH]: 'データを読み込めませんでした',
    [_constants.DATA_PROVIDER_ERRORS_CREATE]: '行を作成できませんでした',
    [_constants.DATA_PROVIDER_ERRORS_UPDATE]: '行を更新できませんでした',
    [_constants.DATA_PROVIDER_ERRORS_REMOVE]: '行を削除できませんでした',
    [_constants.DATA_PROVIDER_ERRORS_REQUEST_FAILED]: 'リクエストに失敗しました',
    [_constants.DATA_PROVIDER_BUTTONS_REFETCH]: '再読み込み',
    [_constants.ROW_SELECTION_SELECT_ROW]: '行 [row] を選択',
    [_constants.ROW_SELECTION_SELECT_ALL]: 'すべての行を選択 ([total] 件中 [selected] 件を選択済み)',
    [_constants.CHECKBOX_HEADER_CHECK_ALL]: 'すべてチェック ([total] 件中 [checked] 件チェック済み)',
    [_constants.ROW_SELECTION_ANNOUNCE_ROW_SELECTED]: '行 [row] を選択しました',
    [_constants.ROW_SELECTION_ANNOUNCE_ROW_DESELECTED]: '行 [row] の選択を解除しました',
    [_constants.ROW_SELECTION_ANNOUNCE_COUNT]: '[total] 行中 [selected] 行を選択中',
    [_constants.ROW_SELECTION_MENU_REMOVE]: '選択した行を削除 ([count])',
    [_constants.ROW_SELECTION_MENU_CLEAR]: '行の選択を解除',
    [_constants.FREEZE_BAR_ROWS_TOP]: '上部の 固定された行',
    [_constants.FREEZE_BAR_ROWS_BOTTOM]: '下部の 固定された行',
    [_constants.FREEZE_BAR_COLUMNS_START]: '先頭の 固定された列',
    [_constants.FREEZE_BAR_COLUMNS_END]: '末尾の 固定された列',
    [_constants.NESTED_ROWS_ANNOUNCEMENT_EXPANDED]: '行 [label] を展開しました。展開された行数: [count]',
    [_constants.NESTED_ROWS_ANNOUNCEMENT_COLLAPSED]: '行 [label] を折りたたみました',
    [_constants.COLUMN_SORTING_ANNOUNCEMENT_ASCENDING]: '[label] で昇順に並べ替えました',
    [_constants.COLUMN_SORTING_ANNOUNCEMENT_DESCENDING]: '[label] で降順に並べ替えました',
    [_constants.COLUMN_SORTING_ANNOUNCEMENT_REMOVED]: '[label] の並べ替えを解除しました',
    [_constants.FORMULA_BUILDER_EDITOR]: '数式エディター',
    [_constants.FORMULA_BUILDER_INPUT]: '数式入力',
    [_constants.FORMULA_BUILDER_CELL_ADDRESS]: 'セル アドレス',
    [_constants.FORMULA_BUILDER_SUGGESTIONS]: '数式の候補',
    [_constants.FORMULA_BUILDER_ACCEPT_HINT]: 'で確定。',
    [_constants.FORMULA_BUILDER_NAVIGATE_HINT]: 'で移動',
    [_constants.FORMULA_BUILDER_FUNCTION_HELP]: '関数のヘルプ',
    [_constants.FORMULA_BUILDER_FUNCTION_HELP_FOR]: '[name] 関数のヘルプ',
    [_constants.FORMULA_BUILDER_FUNCTION_EXAMPLE]: '例',
    [_constants.FORMULA_BUILDER_FUNCTION_DESCRIPTION]: '説明',
    [_constants.FORMULA_BUILDER_OPTIONAL_ARGUMENT]: '省略可能',
    [_constants.FORMULA_BUILDER_REPEATABLE_ARGUMENT]: '繰り返し可能',
    [_constants.FORMULA_BUILDER_LEARN_MORE]: '詳細情報',
    [_constants.FORMULA_BUILDER_CLOSE]: '閉じる',
    [_constants.FORMULA_BUILDER_INVALID_ADDRESS]: '無効なセル アドレス: [text]',
    [_constants.FORMULA_BUILDER_CELL_UNAVAILABLE]: '[text] を選択できません',
    [_constants.FORMULA_BUILDER_CELL_ERROR]: '[cell] のエラー: [message]。',
    [_constants.FORMULA_BUILDER_DEPENDENT_ERROR]: 'ほかに [count] 個のセルがエラーになりました。',
    [_constants.FORMULA_BUILDER_DEPENDENT_ERRORS]: 'ほかに [count] 個のセルがエラーになりました。'
};
const _default = dictionary;
