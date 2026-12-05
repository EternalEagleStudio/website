/**
 * Attributes of one element, values already entity-decoded.
 */
export type XmlAttributes = Record<string, string>;
/**
 * Callbacks the tokenizer drives. Every handler is optional.
 */
export interface XmlHandlers {
    open?(name: string, attrs: XmlAttributes, selfClosing: boolean): void;
    close?(name: string): void;
    text?(text: string): void;
}
/**
 * Decodes the five predefined entities and numeric character references. Anything else is left
 * as written; this tokenizer never resolves a DTD, so no other entity can exist, and no entity can
 * expand into another one.
 *
 * A numeric reference out of Unicode's range is left as written rather than decoded: the input is
 * an untrusted file, and `String.fromCodePoint` answers an out-of-range value with a raw
 * `RangeError` that would escape this reader's `throwWithCause` contract. A reference INTO the
 * UTF-16 surrogate range (`&#xD800;`–`&#xDFFF;`) is left as written for the same reason — it names
 * no character, `String.fromCodePoint` accepts it and hands back a lone surrogate that then travels
 * through the whole import as an unpaired code unit, and `TextEncoder` replaces it with U+FFFD on
 * the way back out, so the round trip loses it either way.
 *
 * The text is walked with `indexOf('&')` and the pieces between references are pushed as slices,
 * joined every `DECODE_JOIN_THRESHOLD` pieces. A callback `replace` allocated a match, a capture
 * and an argument list for every reference: a cell holding `&amp;` six million times (30 MB of
 * XML from a 45 kB archive) cost about a gigabyte of resident memory, against the size of the
 * result here.
 */
export declare function decodeXmlEntities(text: string): string;
/**
 * Creates the element-name normalizer the reader of a main OOXML part matches its `switch` on.
 *
 * Excel and Google Sheets bind the main namespace as the DEFAULT one, but nothing requires it: a
 * generator may write `<x:worksheet xmlns:x="…"><x:c>`, and a reader switching on the raw name
 * then sees an empty sheet. The returned function learns the prefix from the part's ROOT element —
 * which is in the main namespace by definition — and strips exactly that one, so a file written
 * the usual way is normalized not at all.
 *
 * Stripping EVERY prefix instead would be wrong: an `<extLst>` carries extension elements such as
 * `x14:conditionalFormatting` whose local names collide with the main schema's, and the native
 * reader read one as a second, empty conditional-formatting block on ExcelJS-written bytes.
 *
 * Never apply the result to an ATTRIBUTE name — `r:id` is a different attribute from `id`, and it
 * is what resolves a sheet to its part. Never apply it to a VML part either: those element names
 * are matched WITH their `x:` prefix on purpose.
 */
export declare function createLocalName(): (name: string) => string;
/**
 * Tokenizes an XML document forward-only, calling the handlers as it goes. No tree is built; the
 * caller keeps whatever state it needs. Names keep their namespace prefix (`x:ClientData`,
 * `r:id`); a reader of a main OOXML part normalizes an element's prefix with `createLocalName()`,
 * and an attribute name is always matched as written. The prolog, comments and a DOCTYPE are skipped
 * without interpretation; CDATA is delivered as text.
 *
 * The markup must balance. Every end tag must close the innermost element still open, and the
 * input must not end with an element open, the root's own close included, which SheetJS and
 * calamine forgive and openpyxl and ExcelJS refuse. A truncated or mis-nested part
 * otherwise imported with fewer values and nothing reported. The open elements are one stack of
 * names, pushed and popped once per tag, so the check stays linear.
 */
export declare function tokenizeXml(xml: string, handlers: XmlHandlers): void;
