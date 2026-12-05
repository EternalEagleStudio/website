/**
 * Generates the icon stylesheet for a theme: one `--ht-icon-<name>` custom property per icon,
 * declared under `scopeSelector`, followed by one unscoped `.ht-icon-<name>` rule per icon that
 * paints the `<i class="ht-icon ht-icon-<name>">` element from that variable.
 *
 * `scopeSelector` is written verbatim as the selector of the variables block, so pass a full
 * selector (`.ht-theme-main`, `:root, :host`), not a theme class name or prefix. The glyph rules
 * are left unscoped on purpose: menus and the notification host mount outside the grid root.
 *
 * @param {object} icons Glyph URLs (a `data:` URI, a URL, or a path) keyed by camelCase icon name.
 * @param {string} scopeSelector The selector the `--ht-icon-*` variables are declared under.
 * @returns {string} The generated CSS.
 */
export declare const iconStyles: (icons: Record<string, string>, scopeSelector: string) => string;
