import { selectWritableDefinedNames } from '../../definedNames.mjs';
import { readWorkbook } from './read.mjs';
import { writeWorkbook } from './write.mjs';
/**
 * The built-in xlsx engine. It needs no injected module: the `module` argument of the adapter
 * contract is ignored, and `detectXlsxEngine` selects this adapter when nothing was injected.
 */ export const nativeAdapter = {
    /**
   * Reads `.xlsx` bytes into a workbook snapshot, recording what the file carried and the model
   * cannot hold. Every declared limit refuses the file before the allocation it asks for.
   */ read (buffer, _module, dropped) {
        return readWorkbook(buffer, dropped);
    },
    /**
   * Serializes a workbook snapshot into `.xlsx` bytes, recording what the snapshot asked for and
   * this engine cannot write. Only the compression and the sheet-password hash are asynchronous.
   */ write (snapshot, _module, dropped) {
        return writeWorkbook(snapshot, dropped);
    },
    /**
   * The defined names `write` puts into the file: the ones the shared validation keeps.
   */ selectDefinedNames (snapshot) {
        return selectWritableDefinedNames(snapshot.definedNames ?? [], snapshot.sheets.map((sheet)=>sheet.name)).entries;
    }
};
