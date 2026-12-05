"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "default", {
    enumerable: true,
    get: function() {
        return _default;
    }
});
const _array = require("../../helpers/array");
const _columnDataMap = require("./columnDataMap");
/**
 * @private
 * @class DataFilter
 */ class DataFilter {
    /**
   * Filter data based on the conditions collection.
   *
   * @returns {number[]} The physical row indexes that matched every filtered column, in read order.
   */ filter() {
        let matchedRows = [];
        (0, _array.arrayEach)(this.conditionCollection.getFilteredColumns(), (physicalColumn, index)=>{
            // Materialize only the rows that survived the previous columns' conditions instead of
            // re-reading (and re-creating cell meta for) every source row once per filtered column.
            const columnData = index ? this.columnDataFactory(physicalColumn, matchedRows) : this.columnDataFactory(physicalColumn);
            matchedRows = this.filterByColumn(physicalColumn, columnData);
        });
        return matchedRows;
    }
    /**
   * Filter the rows of one column read, by physical column index.
   *
   * Each condition call gets its own `{ row, meta, value }` object, with the cell meta of that row
   * alone. A condition is user code that may keep either past its own call, so neither the object
   * nor its meta is ever shared between rows.
   *
   * @param {number} column The physical column index.
   * @param {ColumnDataMap} [dataSource] The column read to filter.
   * @returns {number[]} The physical row indexes that matched.
   */ filterByColumn(column, dataSource = _columnDataMap.ColumnDataMap.empty()) {
        const matchedRows = [];
        const rowsCount = dataSource.length;
        for(let index = 0; index < rowsCount; index++){
            const physicalRow = dataSource.getRow(index);
            const dataRow = {
                row: physicalRow,
                meta: dataSource.getMeta(index),
                value: dataSource.getValue(index)
            };
            if (this.conditionCollection.isMatch(dataRow, column)) {
                matchedRows.push(physicalRow);
            }
        }
        return matchedRows;
    }
    /**
   * Initializes the data filter with a condition collection that provides filtering logic and a factory function that supplies column source data.
   */ constructor(conditionCollection, columnDataFactory = ()=>_columnDataMap.ColumnDataMap.empty()){
        this.conditionCollection = conditionCollection;
        this.columnDataFactory = columnDataFactory;
    }
}
const _default = DataFilter;
