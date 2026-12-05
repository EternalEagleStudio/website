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
    get applySelection () {
        return applySelection;
    },
    get buildSelectionSignature () {
        return buildSelectionSignature;
    },
    get clearAppliedSelection () {
        return clearAppliedSelection;
    },
    get expandLayeredClassNames () {
        return expandLayeredClassNames;
    },
    get getAppliedSelection () {
        return getAppliedSelection;
    },
    get removeAppliedSelection () {
        return removeAppliedSelection;
    }
});
const _element = require("../../../../helpers/dom/element");
/**
 * What the selection pass wrote on one element: the class names and the attributes, encoded as one
 * string so two passes can be compared with a single equality check.
 *
 * The store is keyed by the element, so it follows the reused TD/TH nodes for free. The cell and
 * header renderers call `clearAppliedSelection` whenever they wipe an element, which turns a
 * repainted element into "nothing applied" and makes the next pass write it again.
 */ const appliedSignatures = new WeakMap();
const CLASS_ATTRIBUTE_SEPARATOR = '|';
const LIST_SEPARATOR = ' ';
const ATTRIBUTE_VALUE_SEPARATOR = '=';
function buildSelectionSignature(classNames, attributes) {
    const attributesPart = attributes.map(([name, value])=>`${name}${ATTRIBUTE_VALUE_SEPARATOR}${String(value)}`).join(LIST_SEPARATOR);
    return `${classNames.join(LIST_SEPARATOR)}${CLASS_ATTRIBUTE_SEPARATOR}${attributesPart}`;
}
function expandLayeredClassNames(classNamesLayers) {
    const classNames = [];
    classNamesLayers.forEach((occurrences, className)=>{
        classNames.push(className);
        for(let layer = 1; layer < occurrences; layer++){
            classNames.push(`${className}-${layer}`);
        }
    });
    return classNames;
}
function getAppliedSelection(element) {
    return appliedSignatures.get(element);
}
function applySelection(element, classNames, attributes, signature) {
    (0, _element.addClass)(element, classNames);
    if (attributes.length > 0) {
        (0, _element.setAttribute)(element, attributes);
    }
    appliedSignatures.set(element, signature);
}
function removeAppliedSelection(element) {
    const signature = appliedSignatures.get(element);
    if (signature === undefined) {
        return;
    }
    const [classesPart, attributesPart] = signature.split(CLASS_ATTRIBUTE_SEPARATOR);
    if (classesPart) {
        (0, _element.removeClass)(element, classesPart.split(LIST_SEPARATOR));
    }
    if (attributesPart) {
        (0, _element.removeAttribute)(element, attributesPart.split(LIST_SEPARATOR).map((attribute)=>attribute.split(ATTRIBUTE_VALUE_SEPARATOR)[0]));
    }
    appliedSignatures.delete(element);
}
function clearAppliedSelection(element) {
    appliedSignatures.delete(element);
}
