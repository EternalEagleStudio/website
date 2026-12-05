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
import { throwWithCause } from '../../../../../helpers/errors.mjs';
import { crc32 } from './crc32.mjs';
import { CENTRAL_HEADER_SIZE, END_RECORD_SIZE, LOCAL_HEADER_SIZE, MAX_ENTRY_COUNT, MAX_FIELD_VALUE } from './layout.mjs';
import { deflateRaw } from './streams.mjs';
const LOCAL_HEADER_SIGNATURE = 0x04034b50;
const CENTRAL_HEADER_SIGNATURE = 0x02014b50;
const END_OF_CENTRAL_DIRECTORY_SIGNATURE = 0x06054b50;
const VERSION_20 = 20;
const FLAG_UTF8_NAMES = 0x0800;
// 1980-01-01 00:00:00, the DOS epoch, pinned so the ZIP metadata (this entry timestamp) itself
// contributes no variance between two exports of the same workbook. `docProps/core.xml` still
// carries a real `new Date()` timestamp (written in `adapters/native/write.ts`), so two exports
// are NOT byte-identical overall -- only the archive layer around them is.
// Day 1, month 1, year 0 in the packed DOS date: (0 << 9) | (1 << 5) | 1.
const DOS_TIME = 0;
const DOS_DATE = 33;
var /**
   * Little-endian view over the output buffer.
   */ _view = /*#__PURE__*/ new WeakMap(), /**
   * The output buffer, sized up front by the caller.
   */ _bytes = /*#__PURE__*/ new WeakMap(), /**
   * Bytes written so far.
   */ _offset = /*#__PURE__*/ new WeakMap();
/**
 * Appends little-endian integers and byte runs to a growing buffer.
 */ class ByteWriter {
    /**
   * Writes an unsigned 16-bit integer.
   */ u16(value) {
        _class_private_field_get(this, _view).setUint16(_class_private_field_get(this, _offset), value, true);
        _class_private_field_set(this, _offset, _class_private_field_get(this, _offset) + 2);
    }
    /**
   * Writes an unsigned 32-bit integer.
   */ u32(value) {
        // eslint-disable-next-line no-bitwise -- forces the CRC into the unsigned range DataView expects.
        _class_private_field_get(this, _view).setUint32(_class_private_field_get(this, _offset), value >>> 0, true);
        _class_private_field_set(this, _offset, _class_private_field_get(this, _offset) + 4);
    }
    /**
   * Copies a byte run.
   */ bytes(run) {
        _class_private_field_get(this, _bytes).set(run, _class_private_field_get(this, _offset));
        _class_private_field_set(this, _offset, _class_private_field_get(this, _offset) + run.byteLength);
    }
    /**
   * Bytes written so far.
   */ get offset() {
        return _class_private_field_get(this, _offset);
    }
    /**
   * The finished buffer.
   */ toUint8Array() {
        return _class_private_field_get(this, _bytes);
    }
    /**
   * Allocates `size` bytes.
   */ constructor(size){
        _class_private_field_init(this, _view, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _bytes, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _offset, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _offset, 0);
        _class_private_field_set(this, _bytes, new Uint8Array(size));
        _class_private_field_set(this, _view, new DataView(_class_private_field_get(this, _bytes).buffer));
    }
}
/**
 * Refuses a size or offset the classic record cannot carry. `ByteWriter#u32` truncates silently
 * (`>>> 0`), so without this an entry past 4 GB, or an archive whose directory starts past 4 GB,
 * wrote wrapped numbers into headers that then described some other region of the file.
 */ function assertFieldFits(what, value) {
    if (value > MAX_FIELD_VALUE) {
        throwWithCause(`The ${what} is ${value} bytes, above the ${MAX_FIELD_VALUE} bytes ` + 'a ZIP record without ZIP64 can declare.');
    }
}
/**
 * Packs entries into a ZIP archive. `compress` selects DEFLATE for every entry; `false` stores
 * them. The Web `CompressionStream` has no level parameter, so a numeric level maps to the
 * platform default.
 *
 * Only the classic format is written: an archive past 65535 entries or 4 GB in any size or offset
 * needs ZIP64 and is refused rather than written with wrapped header fields.
 */ export async function writeZip(entries, compress) {
    if (entries.length > MAX_ENTRY_COUNT) {
        throwWithCause(`The archive would hold ${entries.length} entries, above the ${MAX_ENTRY_COUNT} ` + 'the ZIP format can declare.');
    }
    const encoder = new TextEncoder();
    const prepared = [];
    let localOffset = 0;
    for (const entry of entries){
        // Sequenced on purpose, and the reason is MEMORY, not ordering: the entries are independent and
        // `Promise.all` would keep the array's order anyway, but it would also hold every part's
        // compressed copy, and every `CompressionStream` behind it, alive at once — a whole workbook
        // instead of one part. The offsets are accumulated here as each compressed length becomes known.
        // eslint-disable-next-line no-await-in-loop -- see the comment above.
        const data = compress ? await deflateRaw(entry.data) : entry.data;
        const nameBytes = encoder.encode(entry.name);
        assertFieldFits(`entry "${entry.name}"`, entry.data.byteLength);
        assertFieldFits(`compressed entry "${entry.name}"`, data.byteLength);
        assertFieldFits(`local offset of the entry "${entry.name}"`, localOffset);
        prepared.push({
            nameBytes,
            data,
            method: compress ? 8 : 0,
            crc: crc32(entry.data),
            uncompressedSize: entry.data.byteLength,
            localOffset
        });
        localOffset += LOCAL_HEADER_SIZE + nameBytes.byteLength + data.byteLength;
    }
    const centralSize = prepared.reduce((sum, e)=>sum + CENTRAL_HEADER_SIZE + e.nameBytes.byteLength, 0);
    assertFieldFits('central directory offset', localOffset);
    assertFieldFits('central directory size', centralSize);
    const writer = new ByteWriter(localOffset + centralSize + END_RECORD_SIZE);
    prepared.forEach((entry)=>{
        writer.u32(LOCAL_HEADER_SIGNATURE);
        writer.u16(VERSION_20);
        writer.u16(FLAG_UTF8_NAMES);
        writer.u16(entry.method);
        writer.u16(DOS_TIME);
        writer.u16(DOS_DATE);
        writer.u32(entry.crc);
        writer.u32(entry.data.byteLength);
        writer.u32(entry.uncompressedSize);
        writer.u16(entry.nameBytes.byteLength);
        writer.u16(0);
        writer.bytes(entry.nameBytes);
        writer.bytes(entry.data);
    });
    const centralOffset = writer.offset;
    prepared.forEach((entry)=>{
        writer.u32(CENTRAL_HEADER_SIGNATURE);
        writer.u16(VERSION_20);
        writer.u16(VERSION_20);
        writer.u16(FLAG_UTF8_NAMES);
        writer.u16(entry.method);
        writer.u16(DOS_TIME);
        writer.u16(DOS_DATE);
        writer.u32(entry.crc);
        writer.u32(entry.data.byteLength);
        writer.u32(entry.uncompressedSize);
        writer.u16(entry.nameBytes.byteLength);
        writer.u16(0);
        writer.u16(0);
        writer.u16(0);
        writer.u16(0);
        writer.u32(0);
        writer.u32(entry.localOffset);
        writer.bytes(entry.nameBytes);
    });
    writer.u32(END_OF_CENTRAL_DIRECTORY_SIGNATURE);
    writer.u16(0);
    writer.u16(0);
    writer.u16(prepared.length);
    writer.u16(prepared.length);
    writer.u32(centralSize);
    writer.u32(centralOffset);
    writer.u16(0);
    return writer.toUint8Array();
}
