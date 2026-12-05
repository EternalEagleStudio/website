import { type LinkScheme } from './resolveLinkUrl';
/**
 * A half-open offset range into the scanned text.
 */
export interface Span {
    /**
     * Offset of the first character of the range.
     */
    start: number;
    /**
     * Offset one past the last character of the range.
     */
    end: number;
}
/**
 * A URL found inside a text, as offsets into that text plus the resolved `href`.
 */
export interface LinkToken extends Span {
    /**
     * The resolved absolute URL.
     */
    href: string;
}
/**
 * Finds every linkable URL in a text: the scheme-carrying kind always, and - when `strict` is
 * `false` - a bare domain (`example.com`, linked as `https`) or a bare email address
 * (`jane@example.com`, linked as `mailto`) too, wherever one sits outside a span a scheme token
 * already claimed. Email addresses are matched before domains, and a domain match is dropped when it
 * overlaps either an already-found scheme token OR an already-found email token - so the domain half
 * of an email address is never linked again on its own. Every bare TLD is validated against the
 * bundled IANA list (`./tlds.ts`).
 *
 * @param {string} text The text to scan.
 * @param {string} baseUrl The document URL the candidates are resolved against.
 * @param {LinkScheme[]} [schemes] The schemes allowed by the caller.
 * @param {boolean} [strict] `true` (default) links only URLs that carry a scheme. `false` also links
 * bare domains and bare email addresses.
 * @returns {LinkToken[]} The tokens in document order. They never overlap.
 */
export declare function findLinkTokens(text: string, baseUrl: string, schemes?: readonly LinkScheme[], strict?: boolean): LinkToken[];
