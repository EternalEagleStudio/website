/**
 * Counts the single-character insertions, deletions, and substitutions that turn one string into
 * the other (the Levenshtein distance). Compares UTF-16 code units, which is enough for the
 * identifiers it is meant for.
 *
 * @param {string} a The first string.
 * @param {string} b The second string.
 * @returns {number} The edit distance.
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
    get findClosestMatch () {
        return findClosestMatch;
    },
    get getEditDistance () {
        return getEditDistance;
    }
});
function getEditDistance(a, b) {
    let previous = Array.from({
        length: b.length + 1
    }, (_, index)=>index);
    for(let i = 1; i <= a.length; i += 1){
        const current = [
            i
        ];
        for(let j = 1; j <= b.length; j += 1){
            const substitution = previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1);
            current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, substitution);
        }
        previous = current;
    }
    return previous[b.length];
}
function findClosestMatch(word, candidates) {
    const lowerWord = word.toLowerCase();
    const sameLetters = candidates.find((candidate)=>candidate.toLowerCase() === lowerWord);
    if (sameLetters !== undefined) {
        return sameLetters;
    }
    const maxDistance = Math.max(2, Math.floor(word.length / 3));
    let closest = null;
    let closestDistance = maxDistance + 1;
    let closestExtendsWord = false;
    candidates.forEach((candidate)=>{
        const lowerCandidate = candidate.toLowerCase();
        const distance = getEditDistance(lowerWord, lowerCandidate);
        const extendsWord = lowerCandidate.startsWith(lowerWord);
        if (distance < closestDistance || distance === closestDistance && extendsWord && !closestExtendsWord) {
            closest = candidate;
            closestDistance = distance;
            closestExtendsWord = extendsWord;
        }
    });
    return closest;
}
