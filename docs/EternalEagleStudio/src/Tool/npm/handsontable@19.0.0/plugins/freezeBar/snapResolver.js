"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "resolveFreezeCount", {
    enumerable: true,
    get: function() {
        return resolveFreezeCount;
    }
});
function resolveFreezeCount(options) {
    const { distance, trackSizes, maxCount } = options;
    const limit = Math.max(0, Math.min(maxCount, trackSizes.length));
    let best = 0;
    let bestGap = Math.abs(distance);
    let boundary = 0;
    for(let count = 1; count <= limit; count++){
        boundary += trackSizes[count - 1];
        const gap = Math.abs(distance - boundary);
        if (gap < bestGap) {
            best = count;
            bestGap = gap;
        }
    }
    return best;
}
