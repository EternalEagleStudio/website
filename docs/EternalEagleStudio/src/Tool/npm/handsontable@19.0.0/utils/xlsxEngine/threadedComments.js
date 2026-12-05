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
    get noteToComment () {
        return noteToComment;
    },
    get unwrapThreadedComment () {
        return unwrapThreadedComment;
    }
});
const _capabilities = require("./capabilities");
/**
 * The first line of the legacy note Excel 365 writes for a threaded comment. The thread itself
 * lives in `xl/threadedComments/threadedComment{N}.xml` (authors in `xl/persons/person.xml`); the
 * note in `comments{N}.xml` is a fallback for readers that cannot read threads, and its text is
 * this line, a fixed English notice, then `Comment:` and the thread, every reply after a
 * `Reply:` line and the first line of every entry indented by four spaces. Google Sheets writes
 * the same note with a tab in place of the four spaces and a line feed after each entry.
 */ const THREADED_COMMENT_HEADER = '[Threaded comment]';
/**
 * The line that ends the notice and opens the first entry of the thread.
 */ const THREAD_START = '\nComment:\n';
/**
 * The line that opens each reply.
 */ const REPLY_START = '\nReply:\n';
/**
 * The indent in front of the first line of an entry: four spaces from Excel, a tab from Google
 * Sheets. Only the first line carries it (a Google export writes `\tLine one\nLine two`), so a
 * continuation line the author indented keeps its indent. No `m` flag, on purpose.
 */ const ENTRY_INDENT = /^(?: {4}|\t)/;
/**
 * The line feed Google Sheets writes after each entry. One per entry is removed, so a blank line
 * the author typed at the end still survives.
 */ const ENTRY_END = /\n$/;
function unwrapThreadedComment(text) {
    if (!text.startsWith(THREADED_COMMENT_HEADER)) {
        return null;
    }
    const normalized = text.replace(/\r\n?/g, '\n');
    const start = normalized.indexOf(THREAD_START);
    if (start === -1) {
        return null;
    }
    return normalized.slice(start + THREAD_START.length).split(REPLY_START).map((entry)=>entry.replace(ENTRY_END, '').replace(ENTRY_INDENT, '')).join('\n');
}
function noteToComment(text, dropped) {
    const thread = unwrapThreadedComment(text);
    if (thread === null) {
        return text;
    }
    if (dropped.count(_capabilities.DROPPED_FEATURES.threadedComments) === 0) {
        dropped.record(_capabilities.DROPPED_FEATURES.threadedComments);
    }
    return thread;
}
