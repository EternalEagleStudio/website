/**
 * A sheet name a formula names in a cell or range reference (`Prices!A1`, `'Q1 Data'!A1:B2`).
 */ "use strict";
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
    get canReadSheetNameUnquoted () {
        return canReadSheetNameUnquoted;
    },
    get formatSheetName () {
        return formatSheetName;
    },
    get isUnquotedSheetName () {
        return isUnquotedSheetName;
    },
    get quoteUnreadableSheetNames () {
        return quoteUnreadableSheetNames;
    },
    get rewriteSheetReferences () {
        return rewriteSheetReferences;
    }
});
const NAME_CHARACTER = /[\p{L}\p{M}\p{N}_]/u;
const ERROR_LITERAL_CHARACTER = /[\p{L}\p{M}\p{N}_./]/u;
/**
 * Tells whether a character can be part of a sheet name written without quotes.
 */ function isNameCharacter(character) {
    return character !== undefined && NAME_CHARACTER.test(character);
}
/**
 * Returns the whole character (code point) that starts at `index`, so a letter outside the Basic
 * Multilingual Plane is read as one character, not as two halves of a surrogate pair.
 */ function characterAt(formula, index) {
    const codePoint = formula.codePointAt(index);
    return codePoint === undefined ? undefined : String.fromCodePoint(codePoint);
}
/**
 * Returns the whole character (code point) that ends right before `index`.
 */ function characterBefore(formula, index) {
    if (index <= 0) {
        return undefined;
    }
    const low = formula.charCodeAt(index - 1);
    const start = low >= 0xDC00 && low <= 0xDFFF && index >= 2 ? index - 2 : index - 1;
    return characterAt(formula, start);
}
/**
 * Returns the index right after an error literal that starts at `start` (`#DIV/0!`, `#N/A`, `#NAME?`, or a
 * translated one): the `#`, the word, and its closing `!` or `?` when there is one. Read as a name, the word
 * in front of the `!` looked like a sheet reference, and quoting it turned `#DIV/0!` into `#DIV/'0'!`.
 */ function skipErrorLiteral(formula, start) {
    let index = start + 1;
    while(index < formula.length && ERROR_LITERAL_CHARACTER.test(formula[index])){
        index += 1;
    }
    return formula[index] === '!' || formula[index] === '?' ? index + 1 : index;
}
/**
 * Returns the index right after a string literal that starts at `start` (a `"` with `""` as an escaped
 * quote), or the formula's length when the literal is not closed.
 */ function skipStringLiteral(formula, start) {
    let index = start + 1;
    while(index < formula.length){
        if (formula[index] === '"') {
            if (formula[index + 1] === '"') {
                index += 2;
            } else {
                return index + 1;
            }
        } else {
            index += 1;
        }
    }
    return index;
}
/**
 * Reads a quoted name that starts at `start` (a `'` with `''` as an escaped quote). Returns the name and
 * the index right after the closing quote, or `null` when the quote is not closed.
 */ function readQuotedName(formula, start) {
    let index = start + 1;
    let name = '';
    while(index < formula.length){
        if (formula[index] === '\'') {
            if (formula[index + 1] === '\'') {
                name += '\'';
                index += 2;
            } else {
                return {
                    name,
                    end: index + 1
                };
            }
        } else {
            name += formula[index];
            index += 1;
        }
    }
    return null;
}
function rewriteSheetReferences(formula, rewrite) {
    let result = '';
    let changed = false;
    let index = 0;
    while(index < formula.length){
        const character = characterAt(formula, index);
        let end = index + character.length;
        let reference = null;
        if (character === '"') {
            end = skipStringLiteral(formula, index);
        } else if (character === '#') {
            end = skipErrorLiteral(formula, index);
        } else if (character === '\'') {
            const quoted = readQuotedName(formula, index);
            end = quoted?.end ?? formula.length;
            reference = quoted !== null && formula[end] === '!' ? {
                name: quoted.name,
                quoted: true
            } : null;
        } else if (isNameCharacter(characterAt(formula, index)) && !isNameCharacter(characterBefore(formula, index))) {
            end = index;
            while(isNameCharacter(characterAt(formula, end))){
                end += characterAt(formula, end).length;
            }
            reference = formula[end] === '!' ? {
                name: formula.slice(index, end),
                quoted: false
            } : null;
        }
        const replacement = reference === null ? null : rewrite(reference);
        if (replacement === null) {
            result += formula.slice(index, end);
        } else {
            result += replacement;
            changed = true;
        }
        index = end;
    }
    return changed ? result : formula;
}
function isUnquotedSheetName(name) {
    return name.length > 0 && Array.from(name).every((character)=>isNameCharacter(character));
}
function canReadSheetNameUnquoted(engine, name) {
    return isUnquotedSheetName(name) && engine?.validateFormula?.(`=${name}!A1`) !== false;
}
function formatSheetName(name, quoted) {
    return quoted ? `'${name.replace(/'/g, '\'\'')}'` : name;
}
function quoteUnreadableSheetNames(formula, canReadUnquoted) {
    if (!formula.includes('!')) {
        return formula;
    }
    return rewriteSheetReferences(formula, (reference)=>!reference.quoted && !canReadUnquoted(reference.name) ? formatSheetName(reference.name, true) : null);
}
