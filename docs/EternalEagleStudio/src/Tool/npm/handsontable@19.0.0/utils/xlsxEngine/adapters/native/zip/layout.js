/**
 * The fixed part of each ZIP record, in bytes, as APPNOTE.TXT declares it. The writer adds them up
 * to size its output buffer and the reader walks by them, so both sides read the numbers from here.
 */ /**
 * The local file header: signature through the extra-field length, before the entry's name.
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
    get CENTRAL_HEADER_SIZE () {
        return CENTRAL_HEADER_SIZE;
    },
    get END_RECORD_SIZE () {
        return END_RECORD_SIZE;
    },
    get LOCAL_HEADER_SIZE () {
        return LOCAL_HEADER_SIZE;
    },
    get MAX_ENTRY_COUNT () {
        return MAX_ENTRY_COUNT;
    },
    get MAX_FIELD_VALUE () {
        return MAX_FIELD_VALUE;
    }
});
const LOCAL_HEADER_SIZE = 30;
const CENTRAL_HEADER_SIZE = 46;
const END_RECORD_SIZE = 22;
const MAX_ENTRY_COUNT = 0xFFFF;
const MAX_FIELD_VALUE = 0xFFFFFFFE;
