/**
 * An attribute value. `undefined` skips the attribute; booleans render as `1`/`0`.
 */
export type XmlAttributeValue = string | number | boolean | undefined;
/**
 * Attributes to write, in insertion order.
 */
export type XmlAttributeMap = Record<string, XmlAttributeValue>;
/**
 * How many pending parts the writer holds before it joins them into one chunk. A million-cell
 * sheet pushed millions of small strings into one array before a single `join('')`; joining every
 * few thousand keeps the array short and lets the engine free the small strings as it goes.
 */
export declare const XML_WRITER_FLUSH_THRESHOLD = 4096;
/**
 * Builds an XML document as a string. Every text and attribute value goes through the escapers.
 */
export declare class XmlWriter {
    #private;
    /**
     * Starts a document, with the standalone declaration unless `withDeclaration` is `false`.
     */
    constructor(withDeclaration?: boolean);
    /**
     * Opens an element.
     */
    open(name: string, attrs?: XmlAttributeMap): this;
    /**
     * Closes the innermost open element. A start tag with nothing written after it collapses into
     * a self-closing tag.
     */
    close(): this;
    /**
     * Writes an element with optional text and no children.
     */
    leaf(name: string, attrs?: XmlAttributeMap, text?: string): this;
    /**
     * Writes an element holding formula text (`ST_Formula`), with optional attributes. Formula text is
     * escaped for markup only: the `_xHHHH_` convention `leaf` applies belongs to `ST_Xstring`, and
     * no reader decodes it inside a formula.
     */
    formulaLeaf(name: string, formula: string, attrs?: XmlAttributeMap): this;
    /**
     * Writes text inside the open element.
     */
    text(text: string): this;
    /**
     * Appends already-serialized XML.
     */
    raw(xml: string): this;
    /**
     * The document so far.
     */
    toString(): string;
}
