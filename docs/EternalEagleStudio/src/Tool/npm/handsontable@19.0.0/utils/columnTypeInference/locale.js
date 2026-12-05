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
    get DEFAULT_LOCALE () {
        return DEFAULT_LOCALE;
    },
    get getLocaleDateOrder () {
        return getLocaleDateOrder;
    },
    get getLocaleDecimalSeparator () {
        return getLocaleDecimalSeparator;
    },
    get getLocaleRegion () {
        return getLocaleRegion;
    },
    get resolveCurrencyCode () {
        return resolveCurrencyCode;
    },
    get resolveLocale () {
        return resolveLocale;
    }
});
const _currencySymbols = require("../currencySymbols");
const DEFAULT_LOCALE = 'en-US';
/**
 * Currency symbols that several currencies share, mapped by region to the code the region uses.
 * A region missing here takes the symbol's entry in `CURRENCY_SYMBOL_TO_CODE`.
 */ const REGIONAL_CURRENCY_CODES = {
    $: {
        AR: 'ARS',
        AU: 'AUD',
        CA: 'CAD',
        CL: 'CLP',
        CO: 'COP',
        DO: 'DOP',
        HK: 'HKD',
        MX: 'MXN',
        NZ: 'NZD',
        SG: 'SGD',
        TW: 'TWD',
        UY: 'UYU'
    },
    kr: {
        DK: 'DKK',
        IS: 'ISK',
        NO: 'NOK'
    },
    // `Intl` writes `kr.` for the Icelandic krona too, and the Danish krone is the flat entry.
    // eslint-disable-next-line quote-props
    'kr.': {
        IS: 'ISK',
        NO: 'NOK'
    },
    '\u00a5': {
        CN: 'CNY'
    },
    // Chinese input methods type the full-width sign for the yuan; the yen is the flat entry.
    '\uffe5': {
        CN: 'CNY'
    }
};
function resolveLocale(locale) {
    if (typeof locale !== 'string' || locale === '') {
        return DEFAULT_LOCALE;
    }
    try {
        const [supported] = Intl.NumberFormat.supportedLocalesOf(locale);
        return supported !== undefined && Intl.DateTimeFormat.supportedLocalesOf(supported).length > 0 ? supported : DEFAULT_LOCALE;
    } catch  {
        return DEFAULT_LOCALE;
    }
}
function getLocaleDecimalSeparator(locale) {
    const decimal = new Intl.NumberFormat(locale).formatToParts(1.5).find((part)=>part.type === 'decimal');
    return decimal?.value === ',' ? ',' : '.';
}
function getLocaleDateOrder(locale) {
    const parts = new Intl.DateTimeFormat(locale, {
        month: 'numeric',
        day: 'numeric',
        timeZone: 'UTC'
    }).formatToParts(Date.UTC(2026, 2, 12)).map((part)=>part.type);
    return parts.indexOf('day') < parts.indexOf('month') ? 'DMY' : 'MDY';
}
function getLocaleRegion(locale) {
    return new Intl.Locale(locale).maximize().region ?? '';
}
function resolveCurrencyCode(symbol, region) {
    return REGIONAL_CURRENCY_CODES[symbol]?.[region] ?? _currencySymbols.CURRENCY_SYMBOL_TO_CODE[symbol] ?? symbol;
}
