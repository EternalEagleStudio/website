/**
 * Converts a CSS color written as `rgb()`, `rgba()`, `hsl()`, `hsla()`, or a named color to an
 * opaque `RRGGBB` string. The alpha component is dropped. Hex colors are read by the caller,
 * `cssColorToArgb()`.
 *
 * Returns `null` for anything else, including `var(...)`, `transparent`, and `currentcolor`: the
 * value is never resolved through the page, so a theme variable cannot leak a theme-specific color
 * into the file.
 *
 * @private
 * @param {string} color A trimmed, lowercased CSS color string.
 * @returns {string|null}
 */
export declare function namedOrFunctionalColorToRgb(color: string): string | null;
