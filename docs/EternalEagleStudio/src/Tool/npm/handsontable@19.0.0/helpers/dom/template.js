/**
 * Declarative DOM templates.
 *
 * These replace the `html` tagged template literal, which parsed an HTML string by
 * assigning it to `template.innerHTML`. That is a Trusted Types sink, so every UI built
 * through it - the pagination bar, dialogs, the empty data state, the license branding -
 * threw under `require-trusted-types-for 'script'`, and no amount of care at the call
 * sites could change that. Building the nodes instead touches no sink at all, and behaves
 * identically on browsers that do not implement Trusted Types.
 *
 * The structures these templates describe were always data: a tag, a class, a few fixed
 * attributes, and a `data-ref` name, with every piece of content filled in later through
 * the refs. Writing that data as an object rather than as a string to be parsed also makes
 * it type-checked, which an HTML string never was.
 */ /**
 * One element in a template tree.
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
    get SVG_NS () {
        return SVG_NS;
    },
    get buildTemplate () {
        return buildTemplate;
    }
});
const SVG_NS = 'http://www.w3.org/2000/svg';
/**
 * Creates one element from its spec, collecting refs as it recurses.
 *
 * @param {TemplateSpec} spec The element to create.
 * @param {Document} rootDocument The document to create the element in.
 * @param {object} refs The ref collection being filled.
 * @param {string} [inheritedNs] Namespace inherited from the parent element.
 * @returns {Element} The created element.
 */ function createElementFromSpec(spec, rootDocument, refs, inheritedNs) {
    const ns = spec.ns ?? inheritedNs;
    const element = ns ? rootDocument.createElementNS(ns, spec.tag) : rootDocument.createElement(spec.tag);
    if (spec.className !== undefined) {
        // `className` on an SVG element is a read-only `SVGAnimatedString`, so the class has to
        // go through `setAttribute` there.
        if (ns) {
            element.setAttribute('class', spec.className);
        } else {
            element.className = spec.className;
        }
    }
    if (spec.attrs) {
        Object.keys(spec.attrs).forEach((name)=>{
            element.setAttribute(name, String(spec.attrs[name]));
        });
    }
    if (spec.text !== undefined) {
        element.textContent = spec.text;
    }
    spec.children?.forEach((child)=>{
        if (child) {
            element.appendChild(createElementFromSpec(child, rootDocument, refs, ns));
        }
    });
    if (spec.ref !== undefined) {
        // Refs are declared on HTML elements throughout; an SVG node is decoration the callers
        // never reach for.
        refs[spec.ref] = element;
    }
    return element;
}
function buildTemplate(spec, rootDocument) {
    const fragment = rootDocument.createDocumentFragment();
    const refs = {};
    const roots = Array.isArray(spec) ? spec : [
        spec
    ];
    roots.forEach((root)=>{
        if (root) {
            fragment.appendChild(createElementFromSpec(root, rootDocument, refs));
        }
    });
    return {
        fragment,
        refs: refs
    };
}
