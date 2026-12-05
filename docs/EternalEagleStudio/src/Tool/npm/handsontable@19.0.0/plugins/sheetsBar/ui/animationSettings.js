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
    get isValidAnimationSetting () {
        return isValidAnimationSetting;
    },
    get keepAnimatedMotion () {
        return keepAnimatedMotion;
    },
    get resolveAnimationSetting () {
        return resolveAnimationSetting;
    }
});
const _object = require("../../../helpers/object");
/**
 * Every motion the `animation` setting names, in the order the docs list them.
 */ const MOTIONS = [
    'switch',
    'add',
    'remove',
    'move'
];
/**
 * Tells whether a key names a motion of the `animation` setting.
 */ function isMotion(key) {
    return MOTIONS.includes(key);
}
function isValidAnimationSetting(value) {
    if (typeof value === 'boolean') {
        return true;
    }
    if (!(0, _object.isPlainObject)(value)) {
        return false;
    }
    return Object.keys(value).every((key)=>isMotion(key) && typeof value[key] === 'boolean');
}
function resolveAnimationSetting(value) {
    if (value === false) {
        return {
            switch: false,
            add: false,
            remove: false,
            move: false
        };
    }
    const flags = (0, _object.isPlainObject)(value) ? value : {};
    return {
        switch: flags.switch !== false,
        add: flags.add !== false,
        remove: flags.remove !== false,
        move: flags.move !== false
    };
}
function keepAnimatedMotion(motion, animation, slideMotion) {
    const keepSlide = slideMotion === null || animation[slideMotion];
    return {
        indicator: animation.switch ? motion.indicator : null,
        entering: animation.add ? motion.entering : [],
        slide: keepSlide ? motion.slide : null,
        leaving: animation.remove ? motion.leaving : []
    };
}
