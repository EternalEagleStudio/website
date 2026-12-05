"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "collectRichTextRuns", {
    enumerable: true,
    get: function() {
        return collectRichTextRuns;
    }
});
const _escapes = require("./escapes");
const _tokenizer = require("./tokenizer");
function collectRichTextRuns(container, onOpen, onClose) {
    const localName = (0, _tokenizer.createLocalName)();
    let parts = null;
    let isRich = false;
    let inText = false;
    let inPhonetic = false;
    /**
   * Reports the container just closed, with its runs joined and its escapes decoded.
   */ const finishContainer = ()=>{
        const text = (0, _escapes.decodeOoxmlEscapes)((parts ?? []).join(''));
        parts = null;
        onClose(text, isRich);
    };
    return {
        open (rawName, attrs, selfClosing) {
            const name = localName(rawName);
            if (name === container) {
                parts = [];
                isRich = false;
                onOpen(attrs);
                if (selfClosing) {
                    finishContainer();
                }
            } else if (name === 'r') {
                isRich = true;
            } else if (name === 'rPh') {
                inPhonetic = !selfClosing;
            } else if (name === 't' && parts !== null && !inPhonetic) {
                inText = !selfClosing;
            }
        },
        text (text) {
            if (inText && parts !== null) {
                parts.push(text);
            }
        },
        close (rawName) {
            const name = localName(rawName);
            if (name === 't') {
                inText = false;
            } else if (name === 'rPh') {
                inPhonetic = false;
            } else if (name === container && parts !== null) {
                finishContainer();
            }
        }
    };
}
