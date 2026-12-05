/**
 * Computes the CRC-32 checksum of a byte array, as written into ZIP local and central headers.
 *
 * `previous` continues a checksum: `crc32(b, crc32(a))` equals the checksum of `a` followed by `b`,
 * so a reader can check an entry chunk by chunk as it inflates, without holding its bytes.
 */
export declare function crc32(bytes: Uint8Array, previous?: number): number;
