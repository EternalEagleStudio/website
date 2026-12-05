"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "CommandExecutor", {
    enumerable: true,
    get: function() {
        return CommandExecutor;
    }
});
const _array = require("../../helpers/array");
const _errors = require("../../helpers/errors");
const _object = require("../../helpers/object");
const _console = require("../../helpers/console");
function _check_private_redeclaration(obj, privateCollection) {
    if (privateCollection.has(obj)) {
        throw new TypeError("Cannot initialize the same private elements twice on an object");
    }
}
function _class_private_method_get(receiver, privateSet, fn) {
    if (!privateSet.has(receiver)) {
        throw new TypeError("attempted to get private field on non-instance");
    }
    return fn;
}
function _class_private_method_init(obj, privateSet) {
    _check_private_redeclaration(obj, privateSet);
    privateSet.add(obj);
}
var /**
   * Resolves a command name to the descriptor that should run. Throws when the name resolves to
   * no registered command at all.
   *
   * @param {string} commandName Command id, optionally a `parent:child` subcommand name.
   * @returns {object|undefined} The command, or `undefined` when a subcommand name matches no
   *                             entry in its parent's submenu.
   */ _findCommand = /*#__PURE__*/ new WeakSet();
class CommandExecutor {
    /**
   * Register command.
   *
   * @param {string} name Command name.
   * @param {object} commandDescriptor Command descriptor object with properties like `key` (command id),
   *                                   `callback` (task to execute), `name` (command name), `disabled` (command availability).
   */ registerCommand(name, commandDescriptor) {
        this.commands[name] = commandDescriptor;
    }
    /**
   * Set common callback which will be trigger on every executed command.
   *
   * @param {Function} callback Function which will be fired on every command execute.
   */ setCommonCallback(callback) {
        this.commonCallback = callback;
    }
    /**
   * Execute command by its name.
   *
   * @param {string} commandName Command id.
   * @param {*} params Arguments passed to command task.
   */ execute(commandName, ...params) {
        const command = _class_private_method_get(this, _findCommand, findCommand).call(this, commandName);
        // A subcommand name that matches no submenu entry leaves nothing to run.
        if (!command) {
            return;
        }
        if (command.disabled === true) {
            return;
        }
        if (typeof command.disabled === 'function' && command.disabled.call(this.hot) === true) {
            return;
        }
        if ((0, _object.hasOwnProperty)(command, 'submenu')) {
            return;
        }
        const callbacks = [];
        if (typeof command.callback === 'function') {
            callbacks.push(command.callback);
        }
        if (typeof this.commonCallback === 'function') {
            callbacks.push(this.commonCallback);
        }
        params.unshift(commandName);
        (0, _array.arrayEach)(callbacks, (callback)=>callback.apply(this.hot, params));
    }
    /**
   * Checks whether a name resolves to a registered command, using the same two lookups
   * `execute()` makes — the parent name first, then the whole name.
   *
   * @param {string} commandName Command id, optionally a `parent:child` subcommand name.
   * @returns {boolean}
   */ hasCommand(commandName) {
        const [commandNamePrimary] = commandName.split(':');
        return (0, _object.hasOwnProperty)(this.commands, commandNamePrimary) || (0, _object.hasOwnProperty)(this.commands, commandName);
    }
    /**
   * Initializes the command executor with a reference to the Handsontable instance.
   */ constructor(hotInstance){
        _class_private_method_init(this, _findCommand);
        /**
   * @type {object}
   */ this.commands = {};
        /**
   * @type {Function}
   */ this.commonCallback = null;
        this.hot = hotInstance;
    }
}
function findCommand(commandName) {
    const commandSplit = commandName.split(':');
    const commandNamePrimary = commandSplit[0];
    const subCommandName = commandSplit.length === 2 ? commandSplit[1] : null;
    // The primary name is resolved FIRST so a parent's submenu keeps precedence over a top-level
    // command registered under the same `parent:child` key. Both exist whenever object-form
    // `items` declare the parent and the colon key side by side, and the submenu entry is the one
    // that carries the action — matching the whole name first would hand back the caller's bare
    // entry and silently stop running it.
    if ((0, _object.hasOwnProperty)(this.commands, commandNamePrimary)) {
        const command = this.commands[commandNamePrimary];
        if (!subCommandName || !command.submenu) {
            return command;
        }
        const subCommand = findSubCommand(subCommandName, command.submenu.items);
        // Nothing to run. Reported rather than thrown, so a mistyped subcommand is as findable as
        // a mistyped parent (which throws below) without crashing a click handler.
        if (!subCommand) {
            (0, _console.warnOnce)(this.hot.rootElement, `menu-unknown-subcommand:${commandName}`, `Handsontable: the menu command "${commandName}" matches no entry in the ` + `"${commandNamePrimary}" submenu, so it did nothing.`);
        }
        return subCommand;
    }
    // No such parent. A command can still be registered under a key that itself contains a colon,
    // because object-form menu `items` use their key verbatim — matching the whole name here is
    // what stops `{ items: { 'alignment:left': … } }` throwing on click. Reached only where the
    // lookup above used to throw, so it takes nothing away from the split path.
    if ((0, _object.hasOwnProperty)(this.commands, commandName)) {
        return this.commands[commandName];
    }
    return (0, _errors.throwWithCause)(`Menu command '${commandNamePrimary}' not exists.`);
}
/**
 * @param {string} subCommandName The subcommand name.
 * @param {string[]} subCommands The collection of the commands.
 * @returns {boolean}
 */ function findSubCommand(subCommandName, subCommands) {
    let command;
    (0, _array.arrayEach)(subCommands, (cmd)=>{
        const cmds = cmd.key ? cmd.key.split(':') : null;
        if (Array.isArray(cmds) && cmds[1] === subCommandName) {
            command = cmd;
            return false;
        }
    });
    return command;
}
