"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "nativeAdapter", {
    enumerable: true,
    get: function() {
        return nativeAdapter;
    }
});
const _definedNames = require("../../definedNames");
const _read = require("./read");
const _write = require("./write");
const nativeAdapter = {
    /**
   * Reads `.xlsx` bytes into a workbook snapshot, recording what the file carried and the model
   * cannot hold. Every declared limit refuses the file before the allocation it asks for.
   */ read (buffer, _module, dropped) {
        return (0, _read.readWorkbook)(buffer, dropped);
    },
    /**
   * Serializes a workbook snapshot into `.xlsx` bytes, recording what the snapshot asked for and
   * this engine cannot write. Only the compression and the sheet-password hash are asynchronous.
   */ write (snapshot, _module, dropped) {
        return (0, _write.writeWorkbook)(snapshot, dropped);
    },
    /**
   * The defined names `write` puts into the file: the ones the shared validation keeps.
   */ selectDefinedNames (snapshot) {
        return (0, _definedNames.selectWritableDefinedNames)(snapshot.definedNames ?? [], snapshot.sheets.map((sheet)=>sheet.name)).entries;
    }
};
