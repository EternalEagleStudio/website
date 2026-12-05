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
    get MIN_SCROLLABLE_SIZE () {
        return MIN_SCROLLABLE_SIZE;
    },
    get fitsFrozenBand () {
        return fitsFrozenBand;
    },
    get getMaxFittingFrozenCount () {
        return getMaxFittingFrozenCount;
    },
    get resolveFittingFrozenCounts () {
        return resolveFittingFrozenCounts;
    }
});
function getMaxFittingFrozenCount(options) {
    const { viewportSize, trackSizes, oppositeBandSize, minScrollableSize } = options;
    const available = viewportSize - oppositeBandSize - minScrollableSize;
    let used = 0;
    let count = 0;
    while(count < trackSizes.length && used + trackSizes[count] <= available){
        used += trackSizes[count];
        count += 1;
    }
    // A zero-size track (a hidden one) always fits, so the count may end on one. A count that ends on a hidden track
    // freezes nothing more than the count before it, so the trailing ones are dropped, the same way the snap
    // resolver prefers the lowest count.
    while(count > 0 && trackSizes[count - 1] === 0){
        count -= 1;
    }
    return count;
}
function fitsFrozenBand(options) {
    const { viewportSize, trackSizes, oppositeBandSize, minScrollableSize } = options;
    let used = 0;
    for(let index = 0; index < trackSizes.length; index++){
        used += trackSizes[index];
    }
    return used <= viewportSize - oppositeBandSize - minScrollableSize;
}
const MIN_SCROLLABLE_SIZE = 40;
/**
 * Collects the sizes of the first `count` tracks from one edge. It stops as soon as the sizes add up to more than
 * `limit`, because no larger count can fit then, so a huge requested count does not walk the whole axis.
 *
 * @param {number} count How many tracks to look at, at most.
 * @param {number} total The number of tracks on the axis.
 * @param {boolean} fromLeading `true` to walk from the first track, `false` from the last one.
 * @param {Function} getTrackSize Returns the size of the track at a visual index.
 * @param {number} limit The sum after which the walk stops.
 * @returns {number[]} The sizes, in the order they would be frozen from the edge.
 */ function collectTrackSizes(count, total, fromLeading, getTrackSize, limit) {
    const sizes = [];
    let sum = 0;
    for(let offset = 0; offset < count && sum <= limit; offset++){
        const size = getTrackSize(fromLeading ? offset : total - 1 - offset);
        sizes.push(size);
        sum += size;
    }
    return sizes;
}
function resolveFittingFrozenCounts(options) {
    const { viewportSize, requestedLeading, requestedTrailing, total, getTrackSize, minScrollableSize } = options;
    const leadingRequest = Math.min(Math.max(Math.floor(requestedLeading) || 0, 0), total);
    const leadingSizes = collectTrackSizes(leadingRequest, total, true, getTrackSize, viewportSize);
    const leadingFit = {
        viewportSize,
        trackSizes: leadingSizes,
        oppositeBandSize: 0,
        minScrollableSize
    };
    // A band that fits as a whole is drawn as configured, hidden tracks included, so the option changes nothing
    // where nothing needs cutting. Only a band that does not fit is cut down.
    const leading = fitsFrozenBand(leadingFit) ? leadingRequest : Math.min(leadingRequest, getMaxFittingFrozenCount(leadingFit));
    // The trailing band is capped by the CONFIGURED leading band, as it is without the option: cutting the leading band
    // down must not hand its tracks to the trailing band, which would freeze more of them than the option off does.
    // The cap holds for rows on purpose, although the option off draws two overlapping row bands in full: a top and a
    // bottom band that cover the same rows are a configuration error, and the columns are clamped the same way.
    const trailingRequest = Math.min(Math.max(Math.floor(requestedTrailing) || 0, 0), total - leadingRequest);
    const trailingSizes = collectTrackSizes(trailingRequest, total, false, getTrackSize, viewportSize);
    const leadingBandSize = leadingSizes.slice(0, leading).reduce((sum, size)=>sum + size, 0);
    const trailingFit = {
        viewportSize,
        trackSizes: trailingSizes,
        oppositeBandSize: leadingBandSize,
        minScrollableSize
    };
    const trailing = fitsFrozenBand(trailingFit) ? trailingRequest : Math.min(trailingRequest, getMaxFittingFrozenCount(trailingFit));
    return {
        leading,
        trailing
    };
}
