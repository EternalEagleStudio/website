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
    get commentsXml () {
        return commentsXml;
    },
    get parseComments () {
        return parseComments;
    },
    get vmlBlockCount () {
        return vmlBlockCount;
    },
    get vmlDrawingXml () {
        return vmlDrawingXml;
    }
});
const _escapes = require("../xml/escapes");
const _richText = require("../xml/richText");
const _tokenizer = require("../xml/tokenizer");
const _writer = require("../xml/writer");
const _package = require("./package");
/**
 * How many shape ids one VML drawing block holds. A drawing declares the blocks it uses in
 * `<o:idmap data>`, and its shapes are numbered from `1024 * block + 1` upwards, so every drawing
 * of the workbook needs blocks of its own: two notes sharing a shape id across sheets is the usual
 * trigger of Excel's "repaired drawing" prompt. Excel and XlsxWriter allocate them the same way.
 */ const VML_BLOCK_SIZE = 1024;
function vmlBlockCount(noteCount) {
    return Math.floor(noteCount / VML_BLOCK_SIZE) + 1;
}
function commentsXml(comments, author) {
    const w = new _writer.XmlWriter().open('comments', {
        xmlns: _package.MAIN_NS
    });
    w.open('authors').leaf('author', undefined, author).close();
    w.open('commentList');
    comments.forEach((comment)=>{
        w.open('comment', {
            ref: comment.ref,
            authorId: 0
        }).open('text').open('r').leaf('t', (0, _escapes.needsSpacePreserve)(comment.text) ? {
            'xml:space': 'preserve'
        } : undefined, comment.text).close().close().close();
    });
    w.close();
    return w.close().toString();
}
function vmlDrawingXml(comments, firstBlock) {
    const w = new _writer.XmlWriter().open('xml', {
        'xmlns:v': 'urn:schemas-microsoft-com:vml',
        'xmlns:o': 'urn:schemas-microsoft-com:office:office',
        'xmlns:x': 'urn:schemas-microsoft-com:office:excel'
    });
    const blocks = Array.from({
        length: vmlBlockCount(comments.length)
    }, (_unused, index)=>firstBlock + index);
    const firstShapeId = VML_BLOCK_SIZE * firstBlock + 1;
    w.open('o:shapelayout', {
        'v:ext': 'edit'
    }).leaf('o:idmap', {
        'v:ext': 'edit',
        data: blocks.join(',')
    }).close();
    w.open('v:shapetype', {
        id: '_x0000_t202',
        coordsize: '21600,21600',
        'o:spt': 202,
        path: 'm,l,21600r21600,l21600,xe'
    }).leaf('v:stroke', {
        joinstyle: 'miter'
    }).leaf('v:path', {
        gradientshapeok: 't',
        'o:connecttype': 'rect'
    }).close();
    comments.forEach((comment, index)=>{
        // The anchor rectangle: two columns to the right of the cell, starting one row above it.
        const left = comment.col + 1;
        const top = Math.max(comment.row - 1, 0);
        const anchor = [
            left,
            6,
            top,
            14,
            left + 2,
            2,
            top + 4,
            16
        ].join(', ');
        w.open('v:shape', {
            id: `_x0000_s${firstShapeId + index}`,
            type: '#_x0000_t202',
            style: 'position:absolute;margin-left:105.3pt;margin-top:10.5pt;' + 'width:97.8pt;height:59.1pt;z-index:1;visibility:hidden',
            fillcolor: 'infoBackground [80]',
            strokecolor: 'none [81]',
            'o:insetmode': 'auto'
        });
        w.leaf('v:fill', {
            color2: 'infoBackground [80]'
        });
        w.leaf('v:shadow', {
            color: 'none [81]',
            obscured: 't'
        });
        w.leaf('v:path', {
            'o:connecttype': 'none'
        });
        w.open('v:textbox', {
            style: 'mso-direction-alt:auto',
            inset: '1.3mm,1.3mm,2.5mm,2.5mm'
        }).leaf('div', {
            style: 'text-align:left'
        }).close();
        w.open('x:ClientData', {
            ObjectType: 'Note'
        }).leaf('x:MoveWithCells').leaf('x:SizeWithCells').leaf('x:Anchor', undefined, anchor).leaf('x:AutoFill', undefined, 'False').leaf('x:Row', undefined, String(comment.row)).leaf('x:Column', undefined, String(comment.col)).close();
        w.close();
    });
    return w.close().toString();
}
function parseComments(xml) {
    const comments = new Map();
    let ref = null;
    (0, _tokenizer.tokenizeXml)(xml, (0, _richText.collectRichTextRuns)('comment', (attrs)=>{
        ref = attrs.ref ?? null;
    }, (text)=>{
        if (ref !== null) {
            comments.set(ref, text);
        }
        ref = null;
    }));
    return comments;
}
