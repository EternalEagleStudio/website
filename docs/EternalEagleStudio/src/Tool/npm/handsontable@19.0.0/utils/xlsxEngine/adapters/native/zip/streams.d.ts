/**
 * How many input bytes one `writer.write()` hands the transform. The read loop's cap can only act
 * between output chunks, and a browser's DEFLATE transform inflates one written chunk entirely
 * inside one `transform()` call, enqueuing every output buffer before the loop reads the first, so
 * the whole entry was in memory before the cap ran. Writing the input in slices bounds the queue to
 * one slice's output (16 KB × the 1032:1 DEFLATE ceiling ≈ 16 MB) at most.
 */
export declare const STREAM_WRITE_CHUNK_BYTES: number;
/**
 * The result of a streamed inflate: the decoded text, and the number of BYTES the stream produced.
 * The byte count is what the archive budget is charged, because it is what the entry really cost -
 * the declared size is the file's own claim and may be either a lie or absent.
 */
export interface InflatedText {
    /**
     * The whole output of the stream, decoded as UTF-8 or UTF-16 by its first bytes (`sniffXmlEncoding`).
     */
    text: string;
    /**
     * How many bytes the stream produced, which is what the archive budget is charged.
     */
    byteLength: number;
}
/**
 * The sentence every stream failure starts with. The archive reader replaces it with one that
 * names the entry (`entryText` in `reader.ts`).
 */
export declare const STREAM_FAILURE_PREFIX = "The archive entry could not be processed: ";
/**
 * Refuses an engine call up front when the host lacks any global the engine needs. jsdom has
 * neither the streams nor the text codecs, and Jest's node environment hides the streams, so the
 * engine used to fail with a bare `ReferenceError` from whichever it reached first – the export at
 * `new TextEncoder()`, before any stream. Both adapter entry points call this before anything else.
 */
export declare function assertNativeEngineGlobals(): void;
/**
 * Compresses bytes with raw DEFLATE (no zlib header), the method ZIP entries use. The input goes
 * in as one write: the slice bound exists for the inflate side only (see `drain`).
 */
export declare function deflateRaw(bytes: Uint8Array): Promise<Uint8Array>;
/**
 * Decompresses raw DEFLATE bytes, refusing output above `maxBytes`.
 */
export declare function inflateRaw(bytes: Uint8Array, maxBytes: number): Promise<Uint8Array>;
/**
 * The encodings an XML part may be stored in. OPC (ECMA-376 Part 2) allows UTF-8 and UTF-16.
 */
export type XmlTextEncoding = 'utf-8' | 'utf-16le' | 'utf-16be';
/**
 * The encoding of an XML part, from its first bytes (XML 1.0, appendix F): `FF FE` is UTF-16LE and
 * `FE FF` is UTF-16BE, each with a byte-order mark; `3C 00 3F 00` and `00 3C 00 3F` are the same two
 * without one (`<?`, the XML declaration every such part starts with). Anything else is UTF-8. Every
 * part used to be decoded as UTF-8, so a UTF-16 workbook (the Windows Phone Office app saved them)
 * was refused as "malformed at offset 2".
 */
export declare function sniffXmlEncoding(bytes: Uint8Array): XmlTextEncoding;
/**
 * A streaming decoder for one XML part that picks its encoding from the part's first bytes. The
 * first chunk of a stream may be shorter than the sniff needs, so bytes are held back until four
 * have arrived (or the stream ends) and the decoder is created then. The byte-order mark is
 * stripped either way, because the decoder still sees the part's first bytes first.
 */
export declare class XmlTextDecoder {
    #private;
    /**
     * Decodes the next chunk of the part, returning the text it completes.
     */
    write(chunk: Uint8Array): string;
    /**
     * Ends the part, returning whatever text the held-back bytes still complete.
     */
    end(): string;
}
/**
 * Decompresses raw DEFLATE bytes straight into text, refusing output above `maxBytes`.
 *
 * Every part this reader inflates is XML, and collecting the bytes first costs the whole part three
 * times over: the chunk list, the joined copy, and the decoded string. Decoding each chunk as it
 * arrives - through ONE decoder in `stream: true` mode, so a multi-byte character split across a
 * chunk boundary still decodes correctly - drops the first two of those. The decoder is an
 * `XmlTextDecoder`, so a UTF-16 part decodes as UTF-16 and its byte-order mark is stripped.
 *
 * `refuse` raises the overshoot. A caller whose ceiling is the smaller of several limits passes the
 * sentence of the limit it chose, so the refusal never quotes a number that is nobody's cap.
 * `observe` sees every inflated chunk before it is decoded, which is how the ZIP reader checks an
 * entry's CRC-32 without ever holding its bytes.
 *
 * `textLimit` bounds the decoded STRING as it grows, charged at two bytes per UTF-16 unit - the
 * weight the archive reader charges the finished string at. Without it a hostile part grew the
 * text to the whole remaining budget before the read refused it, and Firefox peaked at about
 * +1 GB on a part declaring 500 MiB (the bytes alone stay near +280 MB). With it the stream stops at
 * the moment the final charge would refuse the part, so the same files are refused, only sooner.
 */
export declare function inflateRawText(bytes: Uint8Array, maxBytes: number, refuse?: () => never, observe?: (chunk: Uint8Array) => void, textLimit?: {
    maxBytes: number;
    refuse: (stringBytes: number) => never;
}): Promise<InflatedText>;
