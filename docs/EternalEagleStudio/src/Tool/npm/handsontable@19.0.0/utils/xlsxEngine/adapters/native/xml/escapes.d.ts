/**
 * The OOXML text conventions both directions of this adapter need: the five markup characters, the
 * `_xHHHH_` control-character escape, and the `xml:space="preserve"` test. They live here rather
 * than beside the writer because every reader of this adapter decodes what the writer encoded.
 */
/**
 * Matches a character this adapter never writes raw: a C0 control other than tab, newline and
 * carriage return, DEL, or one of the two non-characters U+FFFE and U+FFFF. All are outside XML
 * 1.0's `Char` production, and Excel offers to "repair" a file that carries one raw. Not global, so
 * `test()` keeps no state; the export reads it to refuse a value the writer would change.
 */
export declare const ILLEGAL_XML_CHAR: RegExp;
/**
 * Escapes element text. A character XML 1.0 forbids (a C0 control, DEL, U+FFFE, U+FFFF) is
 * written the way spreadsheet applications do, as `_xHHHH_`, so a reader that knows the
 * convention gets it back. So is a carriage return, which XML allows but a parser normalizes away
 * (`TEXT_ESCAPED_CHARS`); Excel writes it as `_x000D_` too. A literal `_xHHHH_`-shaped run already in the text is escaped first,
 * by escaping its own leading underscore as `_x005F_` (the OOXML convention Excel itself follows)
 * so `decodeOoxmlEscapes` reads it back unchanged on import instead of corrupting it into a
 * control character. Text that needs none of this is returned as it came in.
 */
export declare function escapeXmlText(text: string): string;
/**
 * Escapes the markup characters only, and drops the characters XML 1.0 cannot carry at all. This
 * is the escaper for an attribute value and for FORMULA text (`<f>`, a conditional-formatting
 * `<formula>`, a validation `<formula1>`): those are `ST_Formula`, not `ST_Xstring`, and no reader
 * decodes the `_xHHHH_` convention there, so `escapeXmlText` would turn `"_x0041_"` into
 * `"_x005F_x0041_"` and a control character into a visible `_x0001_` inside the formula. A control
 * character is DROPPED rather than kept: it cannot be written raw, and a formula has no escape for
 * it - in a string literal Excel spells it `CHAR(1)`. A carriage return is kept raw: `_x000D_`
 * would be literal formula text, and a formula breaks a line with `CHAR(13)` anyway.
 */
export declare function escapeXmlMarkup(text: string): string;
/**
 * Escapes an attribute value. Illegal characters are dropped: an attribute never carries user
 * text that a round trip has to preserve. A tab, line feed or carriage return is written as a
 * character reference (`&#x9;`, `&#xA;`, `&#xD;`), because a parser's attribute-value
 * normalization turns the raw character into a space. The `_xHHHH_` convention is element text
 * only; no reader decodes it in an attribute.
 */
export declare function escapeXmlAttr(text: string): string;
/**
 * Decodes the `_xHHHH_` escapes a shared string or inline string may carry. A high-surrogate escape
 * directly followed by a low-surrogate one (`_xD83D__xDE00_`) decodes to the astral character the
 * pair encodes, the way ExcelJS reads it. A lone surrogate escape (`_xD800_`-`_xDFFF_` with no
 * partner, or a low one before a high one) is left as written, the way `decodeXmlEntities` leaves
 * `&#xD800;`: decoded, it would hand back an unpaired code unit that travels through the whole
 * import and comes out of `TextEncoder` as U+FFFD.
 */
export declare function decodeOoxmlEscapes(text: string): string;
/**
 * Whether a `<t>` needs `xml:space="preserve"` for its text to survive a strict parser.
 */
export declare function needsSpacePreserve(text: string): boolean;
