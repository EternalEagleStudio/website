/**
 * @private
 */ "use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "default", {
    enumerable: true,
    get: function() {
        return ClipboardData;
    }
});
class ClipboardData {
    /**
   * The MIME types that hold a value, like `DataTransfer#types`.
   */ get types() {
        return Object.keys(this.data);
    }
    /**
   * Stores a value in the clipboard data under the given MIME type key.
   */ setData(type, value) {
        this.data[type] = value;
    }
    /**
   * Returns the clipboard data stored under the given MIME type key, or `undefined` if absent.
   */ getData(type) {
        return this.data[type] || undefined;
    }
    /**
   * Initializes the clipboard data store as an empty object.
   */ constructor(){
        this.data = {};
    }
}
