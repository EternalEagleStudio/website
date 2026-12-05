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
    get PROTECTION_ALLOW_OPTIONS () {
        return PROTECTION_ALLOW_OPTIONS;
    },
    get PROTECTION_INVERTED_OPTIONS () {
        return PROTECTION_INVERTED_OPTIONS;
    },
    get SHEET_PASSWORD_SPIN_COUNT () {
        return SHEET_PASSWORD_SPIN_COUNT;
    },
    get hashSheetPassword () {
        return hashSheetPassword;
    }
});
const _errors = require("../../../../../helpers/errors");
const SHEET_PASSWORD_SPIN_COUNT = 100000;
const PROTECTION_ALLOW_OPTIONS = [
    'formatCells',
    'formatColumns',
    'formatRows',
    'insertColumns',
    'insertRows',
    'insertHyperlinks',
    'deleteColumns',
    'deleteRows',
    'sort',
    'autoFilter',
    'pivotTables'
];
const PROTECTION_INVERTED_OPTIONS = new Set([
    ...PROTECTION_ALLOW_OPTIONS,
    'selectLockedCells',
    'selectUnlockedCells',
    'objects',
    'scenarios'
]);
/**
 * Base64 of a byte array.
 */ function toBase64(bytes) {
    let binary = '';
    bytes.forEach((byte)=>{
        binary += String.fromCharCode(byte);
    });
    return btoa(binary);
}
/**
 * UTF-16LE bytes of a string, the encoding Excel hashes passwords in.
 */ function utf16le(text) {
    const out = new Uint8Array(text.length * 2);
    /* eslint-disable no-bitwise -- splitting a UTF-16 code unit into its two bytes. */ for(let i = 0; i < text.length; i++){
        const code = text.charCodeAt(i);
        out[i * 2] = code & 0xFF;
        out[i * 2 + 1] = code >>> 8;
    }
    /* eslint-enable no-bitwise */ return out;
}
/**
 * Concatenates two byte arrays into a fresh `ArrayBuffer`-backed view (what `crypto.subtle` wants).
 */ function concat(a, b) {
    const out = new Uint8Array(a.byteLength + b.byteLength);
    out.set(a, 0);
    out.set(b, a.byteLength);
    return out;
}
/**
 * SHA-512 through the platform.
 */ async function sha512(bytes) {
    return new Uint8Array(await crypto.subtle.digest('SHA-512', bytes));
}
/**
 * Refuses to hash where `crypto.subtle` is missing. Browsers expose it in a secure context only,
 * so a page served over plain http (other than localhost) has `crypto.getRandomValues` but no
 * `subtle`, and the bare `TypeError` ("Cannot read properties of undefined (reading 'digest')")
 * named neither the cause nor the way out.
 */ function assertSubtleCryptoAvailable() {
    if (typeof crypto === 'undefined' || crypto.subtle === undefined) {
        (0, _errors.throwWithCause)('Sheet password hashing needs crypto.subtle, which is only available in a secure context ' + '(https or localhost).');
    }
}
async function hashSheetPassword(password, salt, spinCount = SHEET_PASSWORD_SPIN_COUNT) {
    assertSubtleCryptoAvailable();
    // The fresh salt is drawn in the body, AFTER the check: as a parameter default it ran first, so
    // a host with no global `crypto` threw a bare `ReferenceError` instead of the named refusal.
    const saltBytes = salt ?? crypto.getRandomValues(new Uint8Array(16));
    let key = await sha512(concat(saltBytes, utf16le(password)));
    const iterator = new Uint8Array(4);
    const view = new DataView(iterator.buffer);
    for(let i = 0; i < spinCount; i++){
        view.setUint32(0, i, true);
        // eslint-disable-next-line no-await-in-loop -- each spin hashes the previous one; it cannot run concurrently.
        key = await sha512(concat(key, iterator));
    }
    return {
        algorithmName: 'SHA-512',
        hashValue: toBase64(key),
        saltValue: toBase64(saltBytes),
        spinCount
    };
}
