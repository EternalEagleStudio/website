/**
 * Captures the record at a physical row and starts to track it.
 *
 * @param {object} tracker The record tracker.
 * @param {object} reader Reads the grid.
 * @param {number} physicalRow The physical row of the record.
 * @returns {object}
 */ export function captureRecord(tracker, reader, physicalRow) {
    return {
        record: tracker.track(physicalRow),
        rowObject: reader.readRowObject(physicalRow),
        rowId: reader.readKeyedRowId(physicalRow),
        meta: null,
        metaColumn: -1
    };
}
/**
 * Creates a locator that scans every physical row for each object it is asked about.
 *
 * @param {object} reader Reads the grid.
 * @returns {Function}
 */ function createScanningLocator(reader) {
    return (rowObject)=>{
        const rowsCount = reader.countPhysicalRows();
        let found;
        for(let physicalRow = 0; physicalRow < rowsCount; physicalRow++){
            if (reader.readRowObject(physicalRow) === rowObject) {
                if (found !== undefined) {
                    return null;
                }
                found = physicalRow;
            }
        }
        return found;
    };
}
/**
 * Creates a locator that indexes every physical row once, on its first call, and answers from that index. Use it
 * while the source rows cannot change, for example for the records of one change set resolved at once.
 *
 * @param {object} reader Reads the grid.
 * @returns {Function}
 */ export function createIndexedLocator(reader) {
    let index = null;
    return (rowObject)=>{
        if (index === null) {
            index = new Map();
            const rowsCount = reader.countPhysicalRows();
            for(let physicalRow = 0; physicalRow < rowsCount; physicalRow++){
                const rowAtRow = reader.readRowObject(physicalRow);
                if (isRowObject(rowAtRow)) {
                    index.set(rowAtRow, index.has(rowAtRow) ? null : physicalRow);
                }
            }
        }
        return index.get(rowObject);
    };
}
/**
 * Tells whether a record was captured with the id a row key read from it.
 *
 * @param {object} anchor The record anchor.
 * @returns {boolean}
 */ function hasRowId(anchor) {
    return anchor.rowId !== null && anchor.rowId !== undefined;
}
/**
 * Tells whether a source row is an object that names one record by its reference.
 *
 * @param {*} rowObject The source row.
 * @returns {boolean}
 */ export function isRowObject(rowObject) {
    return typeof rowObject === 'object' && rowObject !== null;
}
/**
 * Resolves a record captured with a row id. An edit of the key column changes the id the row holds, so the row
 * object the record was captured with names it first, at the tracked row. Then the id names it, at the tracked row
 * or anywhere else (`updateData()` with copies brings new row objects), and last the row object anywhere else.
 *
 * @param {object} reader Reads the grid.
 * @param {object} anchor The record anchor.
 * @param {number|null} trackedRow The tracked physical row, or `null` when a removal took it.
 * @param {Function} locate Finds the physical row of a row object.
 * @returns {number|null}
 */ function resolveKeyedRecord(reader, anchor, trackedRow, locate) {
    if (trackedRow !== null && reader.readKeyedRowId(trackedRow) === anchor.rowId) {
        return trackedRow;
    }
    const rowById = reader.findPhysicalRowById(anchor.rowId);
    if (rowById !== null) {
        return rowById;
    }
    return isRowObject(anchor.rowObject) ? locate(anchor.rowObject) ?? null : null;
}
/**
 * Resolves a record captured without a row id. The row object names it wherever it is now. `updateData()` keeps
 * the cell meta by physical row, so the stored meta captured with the record names it only when no row holds the
 * row object any more (the data was replaced by copies): then the tracked row holds the record when it still
 * stores that meta.
 *
 * @param {object} reader Reads the grid.
 * @param {object} anchor The record anchor.
 * @param {number|null} trackedRow The tracked physical row, or `null` when a removal took it.
 * @param {Function} locate Finds the physical row of a row object.
 * @returns {number|null}
 */ function resolveUnkeyedRecord(reader, anchor, trackedRow, locate) {
    const rowByObject = isRowObject(anchor.rowObject) ? locate(anchor.rowObject) : undefined;
    if (rowByObject !== undefined) {
        return rowByObject;
    }
    if (trackedRow !== null && anchor.meta !== null && reader.getStoredMeta(trackedRow, anchor.metaColumn) === anchor.meta) {
        return trackedRow;
    }
    return null;
}
/**
 * Returns the physical row a captured record holds now, or `null` when the record is gone.
 *
 * 1. The tracked physical row, when it holds the row object the record was captured with.
 * 2. With a row id, the row the id names (`resolveKeyedRecord()`).
 * 3. Without one, the row the row object names, or the tracked row by its stored meta (`resolveUnkeyedRecord()`).
 *
 * @param {object} reader Reads the grid.
 * @param {object} anchor The record anchor.
 * @param {Function} [locate] Finds the physical row of a row object. Scans the rows on every call by default.
 * @returns {number|null}
 */ export function resolveRecord(reader, anchor, locate = createScanningLocator(reader)) {
    const { physicalRow } = anchor.record;
    const trackedRow = physicalRow !== null && physicalRow < reader.countPhysicalRows() ? physicalRow : null;
    if (trackedRow !== null && isRowObject(anchor.rowObject) && reader.readRowObject(trackedRow) === anchor.rowObject) {
        return trackedRow;
    }
    if (hasRowId(anchor)) {
        return resolveKeyedRecord(reader, anchor, trackedRow, locate);
    }
    return resolveUnkeyedRecord(reader, anchor, trackedRow, locate);
}
/**
 * Moves the tracked records of waiting change sets to the physical rows that hold them after the data was replaced
 * without the index mapper's insert and removal hooks (`updateData()`): with the same row objects in another order,
 * or with row ids that now sit on other rows, the tracked row holds another record. A record moves only when every
 * anchor that shares it resolves to one row, and no two records end on one row. The anchor's stored meta becomes
 * the one at the new row, because `updateData()` keeps cell meta by physical row. Returns the records it moved.
 *
 * @param {object} tracker The record tracker.
 * @param {object} reader Reads the grid.
 * @param {Array<object>} sets The record bookkeeping of the waiting change sets.
 * @returns {Set<object>}
 */ export function followReplacedRecords(tracker, reader, sets) {
    const locate = createIndexedLocator(reader);
    const targets = new Map();
    const anchorsOfRecord = new Map();
    sets.forEach((set)=>set.forEachAnchor((anchor)=>{
            const { record } = anchor;
            const physicalRow = resolveRecord(reader, anchor, locate);
            anchorsOfRecord.set(record, [
                ...anchorsOfRecord.get(record) ?? [],
                anchor
            ]);
            targets.set(record, !targets.has(record) || targets.get(record) === physicalRow ? physicalRow : null);
        }));
    const moves = new Map();
    targets.forEach((physicalRow, record)=>{
        if (physicalRow !== null) {
            moves.set(record, physicalRow);
        }
    });
    const moved = tracker.relocate(moves);
    moved.forEach((record)=>{
        anchorsOfRecord.get(record).forEach((anchor)=>{
            if (anchor.meta !== null) {
                anchor.meta = reader.getStoredMeta(record.physicalRow, anchor.metaColumn) ?? null;
            }
        });
    });
    return moved;
}
/**
 * Puts the visual row a record has now into its change. The change tuple types its row as a number, the visual
 * row a change is made at; a change applied to a record that is trimmed out of the visual space meanwhile has no
 * visual row, and `afterChange` and `beforeChangeRender` report `null` for it.
 *
 * @param {Array} change The change.
 * @param {number|null} visualRow The visual row the change's record has now.
 */ function writeChangeRow(change, visualRow) {
    Reflect.set(change, 0, visualRow);
}
/**
 * Creates the record bookkeeping of one change set.
 *
 * @param {object} tracker The record tracker.
 * @param {object} reader Reads the grid.
 * @param {Function} toPhysicalRow Returns the physical row of a visual row of an existing row, or `null` for a row
 *   past the last one, which the write creates and which keeps its visual coordinates.
 * @param {WeakMap} registry Maps each captured change to the bookkeeping of its set, for as long as the set holds
 *   its records, so the record of one change is found in O(1) whatever number of sets waits.
 * @param {Function} observeRowShifts Tells the changes of rows past the last one about the rows inserted and
 *   removed while they wait.
 * @param {object} [columns] Follows the columns the changes are made at by their physical index. Left out, a
 *   change keeps the property it was made with.
 * @returns {object}
 */ export function createWaitingChangeRecords(tracker, reader, toPhysicalRow, registry, observeRowShifts, columns) {
    const anchorsByChange = new Map();
    const columnsByChange = new Map();
    const anchors = new Set();
    const settledRows = new Map();
    const pastEndRows = new Map();
    const pastEndMetas = new Map();
    let stopObservingRows = null;
    let captured = false;
    /**
   * Puts a change past the last row on another visual row, and the cell meta of its validator calls with it.
   *
   * @param {Array} change The change.
   * @param {number} visualRow The visual row.
   */ const movePastEnd = (change, visualRow)=>{
        pastEndRows.set(change, visualRow);
        pastEndMetas.get(change)?.forEach((meta)=>Reflect.set(meta, 'visualRow', visualRow));
    };
    /**
   * Moves the rows of the changes past the last row by the rows inserted at or above them, unless the rows are
   * appended at the end.
   *
   * @param {number} visualRow The visual row of the first inserted row.
   * @param {number} amount The number of inserted rows.
   */ const shiftOnInsert = (visualRow, amount)=>{
        if (visualRow >= reader.countVisualRows() - amount) {
            return;
        }
        pastEndRows.forEach((row, change)=>{
            if (visualRow <= row) {
                movePastEnd(change, row + amount);
            }
        });
    };
    /**
   * Moves the rows of the changes past the last row up by the removed rows above them.
   *
   * @param {number} visualRow The visual row of the first removed row.
   * @param {number} amount The number of removed rows.
   */ const shiftOnRemove = (visualRow, amount)=>{
        pastEndRows.forEach((row, change)=>{
            if (visualRow < row) {
                movePastEnd(change, row - Math.min(amount, row - visualRow));
            }
        });
    };
    /**
   * Keeps the changes past the last row on the physical rows they create when the number of trimmed rows changes.
   * Such a change creates the physical row `rows + visualRow - visibleRows`, and a trim changes the visible rows
   * only, so the visual row moves by the difference: a filter applied in the wait would otherwise create filler
   * rows up to the old visual row, and a cleared one write into the record the untrim brought to it.
   *
   * @param {number} difference The change of the number of trimmed rows.
   */ const shiftOnTrim = (difference)=>{
        pastEndRows.forEach((row, change)=>movePastEnd(change, row - difference));
    };
    /**
   * Stops following the rows inserted and removed.
   */ const stopShifting = ()=>{
        stopObservingRows?.();
        stopObservingRows = null;
    };
    /**
   * Starts to follow the column a change is made at, when its property is that column's physical index.
   *
   * @param {Array} change The change.
   */ const captureColumn = (change)=>{
        const physicalColumn = columns?.toTrackedPhysicalColumn(change[1]) ?? null;
        if (columns === undefined || physicalColumn === null) {
            return;
        }
        columnsByChange.set(change, columns.tracker.track(physicalColumn));
        registry.set(change, records);
    };
    /**
   * Puts the property of the column a change holds now into the change, and tells whether the column is gone.
   *
   * @param {Array} change The change.
   * @returns {boolean} `true` when a removal took the column.
   */ const settleColumn = (change)=>{
        const column = columnsByChange.get(change);
        if (column === undefined || columns === undefined) {
            return false;
        }
        if (column.physicalColumn === null) {
            return true;
        }
        Reflect.set(change, 1, columns.toProp(column.physicalColumn));
        return false;
    };
    const records = {
        capture (changes) {
            if (captured) {
                return;
            }
            captured = true;
            const anchorsByRow = new Map();
            const visualRowsCount = reader.countVisualRows();
            changes.forEach((change)=>{
                captureColumn(change);
                const physicalRow = Number.isInteger(change[0]) ? toPhysicalRow(change[0]) : null;
                if (physicalRow === null) {
                    if (Number.isInteger(change[0]) && change[0] >= visualRowsCount) {
                        pastEndRows.set(change, change[0]);
                    }
                    return;
                }
                let anchor = anchorsByRow.get(physicalRow);
                if (anchor === undefined) {
                    anchor = captureRecord(tracker, reader, physicalRow);
                    anchorsByRow.set(physicalRow, anchor);
                    anchors.add(anchor);
                }
                anchorsByChange.set(change, anchor);
                registry.set(change, records);
            });
            if (pastEndRows.size > 0) {
                stopObservingRows = observeRowShifts({
                    rowsInserted: shiftOnInsert,
                    rowsRemoved: shiftOnRemove,
                    trimmedRowsChanged: shiftOnTrim
                });
            }
        },
        noteMeta (change, meta, physicalColumn) {
            const anchor = anchorsByChange.get(change);
            if (anchor !== undefined && anchor.meta === null) {
                anchor.meta = meta;
                anchor.metaColumn = physicalColumn;
            }
        },
        notePastEndMeta (change, meta) {
            const row = pastEndRows.get(change);
            if (row !== undefined) {
                pastEndMetas.set(change, [
                    ...pastEndMetas.get(change) ?? [],
                    meta
                ]);
                Reflect.set(meta, 'visualRow', row);
            }
        },
        getPastEndRow (change) {
            return pastEndRows.get(change);
        },
        getRecord (change) {
            return anchorsByChange.get(change)?.record;
        },
        resolve (change) {
            const anchor = anchorsByChange.get(change);
            return anchor === undefined ? undefined : resolveRecord(reader, anchor);
        },
        hasRecords () {
            return anchorsByChange.size > 0;
        },
        settle (changes, toVisualRow) {
            stopShifting();
            pastEndRows.forEach((row, change)=>writeChangeRow(change, row));
            if (anchorsByChange.size === 0 && columnsByChange.size === 0) {
                return [];
            }
            const resolved = new Map();
            const removed = [];
            const locate = createIndexedLocator(reader);
            for(let i = changes.length - 1; i >= 0; i--){
                const change = changes[i];
                const anchor = anchorsByChange.get(change);
                let physicalRow;
                if (anchor !== undefined) {
                    if (!resolved.has(anchor)) {
                        resolved.set(anchor, resolveRecord(reader, anchor, locate));
                    }
                    physicalRow = resolved.get(anchor);
                }
                if (physicalRow === null || settleColumn(change)) {
                    changes.splice(i, 1);
                    removed.unshift(change);
                } else if (physicalRow !== undefined) {
                    settledRows.set(change, physicalRow);
                    writeChangeRow(change, toVisualRow(physicalRow));
                }
            }
            return removed;
        },
        getSettledPhysicalRow (change) {
            return settledRows.get(change);
        },
        getProp (change) {
            const column = columnsByChange.get(change);
            if (column === undefined || columns === undefined) {
                return change[1];
            }
            return column.physicalColumn === null ? undefined : columns.toProp(column.physicalColumn);
        },
        getColumn (change) {
            return columnsByChange.get(change);
        },
        getPhysicalRow (change) {
            const settledRow = settledRows.get(change);
            if (settledRow !== undefined) {
                return settledRow;
            }
            const anchor = anchorsByChange.get(change);
            return anchor === undefined ? undefined : resolveRecord(reader, anchor);
        },
        forEachAnchor (callback) {
            anchors.forEach(callback);
        },
        release () {
            anchors.forEach((anchor)=>tracker.release(anchor.record));
            columnsByChange.forEach((column, change)=>{
                columns?.tracker.release(column);
                if (registry.get(change) === records) {
                    registry.delete(change);
                }
            });
            anchorsByChange.forEach((_, change)=>{
                if (registry.get(change) === records) {
                    registry.delete(change);
                }
            });
            columnsByChange.clear();
            anchors.clear();
            anchorsByChange.clear();
            settledRows.clear();
            stopShifting();
            pastEndRows.clear();
            pastEndMetas.clear();
        }
    };
    return records;
}
