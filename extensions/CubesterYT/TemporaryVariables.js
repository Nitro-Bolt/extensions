// Name: Temporary Variables
// ID: cubesterTemporaryVariables
// Description: Disposable, on the fly variables.
// By: CubesterYT <https://scratch.mit.edu/users/CubesterYT/>
// License: MPL-2.0

// Version V.1.1.0

(function (Scratch) {
  "use strict";

  const extensionId = "cubesterTemporaryVariables";
  const variablesKey = `${extensionId}.variables`;
  const variablesSymbol = Symbol.for(variablesKey);
  const hasOwn = (object, property) =>
    Object.prototype.hasOwnProperty.call(object, property);

  const getOwner = (type, util, compiled) => {
    switch (type) {
      case compiled ? '"sprite"' : "sprite":
        return compiled ? "target.sprite" : util.target.sprite;
      case compiled ? '"target"' : "target":
        return compiled ? "target" : util.target;
      case compiled ? '"thread"' : "thread":
        return compiled ? "thread" : util.thread;
      default:
        return compiled ? "runtime" : util.runtime;
    }
  };

  class TemporaryVariables {
    getInfo() {
      return {
        id: extensionId,
        externalCommunication: false,
        name: Scratch.translate("Temporary Variables"),
        color1: "#FF794D",
        color2: "#FF6735",
        color3: "#ED512B",
        blocks: [
          {
            opcode: "variable",
            text: Scratch.translate("[TYPE][VARIABLE]"),
            blockType: Scratch.BlockType.REPORTER,
            allowDropAnywhere: true,
            compiler: this.compileVariable,
            arguments: {
              TYPE: {
                type: Scratch.ArgumentType.STRING,
                menu: "TYPES",
              },
              VARIABLE: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "my variable",
              },
            },
          },

          "---",

          {
            opcode: "variableExists",
            text: Scratch.translate("[TYPE][VARIABLE] exists?"),
            blockType: Scratch.BlockType.BOOLEAN,
            compiler: this.compileVariableExists,
            arguments: {
              TYPE: {
                type: Scratch.ArgumentType.STRING,
                menu: "TYPES",
              },
              VARIABLE: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "my variable",
              },
            },
          },
          {
            opcode: "allVariables",
            text: Scratch.translate("all [TYPE] variables"),
            blockType: Scratch.BlockType.ARRAY,
            disableMonitor: true,
            compiler: this.compileAllVariables,
            arguments: {
              TYPE: {
                type: Scratch.ArgumentType.STRING,
                menu: "TYPES",
              },
            },
          },

          "---",

          {
            opcode: "setVariable",
            text: Scratch.translate("set [TYPE][VARIABLE] to [VALUE]"),
            blockType: Scratch.BlockType.COMMAND,
            compiler: this.compileSetVariable,
            arguments: {
              TYPE: {
                type: Scratch.ArgumentType.STRING,
                menu: "TYPES",
              },
              VARIABLE: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "my variable",
              },
              VALUE: {
                type: Scratch.ArgumentType.STRING,
              },
            },
          },
          {
            opcode: "changeVariableBy",
            text: Scratch.translate("change [TYPE][VARIABLE] by [VALUE]"),
            blockType: Scratch.BlockType.COMMAND,
            compiler: this.compileChangeVariableBy,
            arguments: {
              TYPE: {
                type: Scratch.ArgumentType.STRING,
                menu: "TYPES",
              },
              VARIABLE: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "my variable",
              },
              VALUE: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 1,
              },
            },
          },
          {
            opcode: "forEachVariable",
            text: Scratch.translate(
              "for each [TYPE][VARIABLE] in range [START][END]"
            ),
            blockType: Scratch.BlockType.LOOP,
            compiler: this.compileForEachVariable,
            arguments: {
              TYPE: {
                type: Scratch.ArgumentType.STRING,
                menu: "TYPES",
              },
              VARIABLE: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "my variable",
              },
              START: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 1,
              },
              END: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 10,
              },
            },
          },

          "---",

          {
            opcode: "deleteVariable",
            text: Scratch.translate("delete [TYPE][VARIABLE]"),
            blockType: Scratch.BlockType.COMMAND,
            compiler: this.compileDeleteVariable,
            arguments: {
              TYPE: {
                type: Scratch.ArgumentType.STRING,
                menu: "TYPES",
              },
              VARIABLE: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "my variable",
              },
            },
          },
          {
            opcode: "deleteAllVariables",
            text: Scratch.translate("delete all [TYPE] variables"),
            blockType: Scratch.BlockType.COMMAND,
            compiler: this.compileDeleteAllVariables,
            arguments: {
              TYPE: {
                type: Scratch.ArgumentType.STRING,
                menu: "TYPES",
              },
            },
          },
        ],
        menus: {
          TYPES: {
            items: [
              { text: Scratch.translate("global"), value: "runtime" },
              { text: Scratch.translate("sprite and clones"), value: "sprite" },
              { text: Scratch.translate("sprite"), value: "target" },
              { text: Scratch.translate("thread"), value: "thread" },
            ],
          },
        },
      };
    }

    variable(args, util) {
      const variables = this._getVariables(args.TYPE, util);
      return variables && hasOwn(variables, args.VARIABLE)
        ? variables[args.VARIABLE]
        : "";
    }

    compileVariable(args) {
      return `((owner, name) => {
        const variables = owner[Symbol.for("${variablesKey}")];
        return variables && Object.prototype.hasOwnProperty.call(variables, name) ? variables[name] : "";
      })(${getOwner(args.TYPE, null, true)}, ${args.VARIABLE})`;
    }

    variableExists(args, util) {
      const variables = this._getVariables(args.TYPE, util);
      return variables ? hasOwn(variables, args.VARIABLE) : false;
    }

    compileVariableExists(args) {
      return `((owner, name) => {
        const variables = owner[Symbol.for("${variablesKey}")];
        return variables ? Object.prototype.hasOwnProperty.call(variables, name) : false;
      })(${getOwner(args.TYPE, null, true)}, ${args.VARIABLE})`;
    }

    allVariables(args, util) {
      const variables = this._getVariables(args.TYPE, util);
      return variables ? Object.keys(variables) : [];
    }

    compileAllVariables(args) {
      return `((owner) => {
        const variables = owner[Symbol.for("${variablesKey}")];
        return variables ? Object.keys(variables) : [];
      })(${getOwner(args.TYPE, null, true)})`;
    }

    setVariable(args, util) {
      this._getOrCreateVariables(args.TYPE, util)[args.VARIABLE] = args.VALUE;
    }

    compileSetVariable(args, util) {
      const name = util.localVariables.next();
      const value = util.localVariables.next();
      const owner = util.localVariables.next();
      const key = util.localVariables.next();
      const variables = util.localVariables.next();
      return `const ${owner} = ${getOwner(args.TYPE, null, true)};
        const ${name} = ${args.VARIABLE};
        const ${value} = ${args.VALUE};
        const ${key} = Symbol.for("${variablesKey}");
        const ${variables} = ${owner}[${key}] || (${owner}[${key}] = Object.create(null));
        ${variables}[${name}] = ${value};\n`;
    }

    changeVariableBy(args, util) {
      const variables = this._getVariables(args.TYPE, util);
      if (!variables || !hasOwn(variables, args.VARIABLE)) return;
      variables[args.VARIABLE] =
        Scratch.Cast.toNumber(variables[args.VARIABLE]) +
        Scratch.Cast.toNumber(args.VALUE);
    }

    compileChangeVariableBy(args, util) {
      const name = util.localVariables.next();
      const value = util.localVariables.next();
      const variables = util.localVariables.next();
      const currentNumber = util.localVariables.next();
      const changeNumber = util.localVariables.next();
      return `const ${name} = ${args.VARIABLE};
        const ${value} = ${args.VALUE};
        const ${variables} = ${getOwner(args.TYPE, null, true)}[Symbol.for("${variablesKey}")];
        if (${variables} && Object.prototype.hasOwnProperty.call(${variables}, ${name})) {
          const ${currentNumber} = +${variables}[${name}];
          const ${changeNumber} = +${value};
          ${variables}[${name}] = (${currentNumber} === ${currentNumber} ? ${currentNumber} : 0) + (${changeNumber} === ${changeNumber} ? ${changeNumber} : 0);
        }\n`;
    }

    forEachVariable(args, util) {
      const { stackFrame } = util;

      if (typeof stackFrame.index === "undefined") {
        const start = Math.round(Scratch.Cast.toNumber(args.START));
        const end = Math.round(Scratch.Cast.toNumber(args.END));
        Object.assign(stackFrame, {
          end,
          step: start <= end ? 1 : -1,
          index: start,
        });
      }

      const { index, end, step } = stackFrame;
      const done = step > 0 ? index > end : index < end;
      if (done) return;

      this._getOrCreateVariables(args.TYPE, util)[args.VARIABLE] = index;
      stackFrame.index += step;
      util.startBranch(1, true);
    }

    compileForEachVariable(args, util) {
      const branch = util.compileBranch(1, true);
      const name = util.localVariables.next();
      const owner = util.localVariables.next();
      const key = util.localVariables.next();
      const startNumber = util.localVariables.next();
      const endNumber = util.localVariables.next();
      const start = util.localVariables.next();
      const end = util.localVariables.next();
      const step = util.localVariables.next();
      const index = util.localVariables.next();
      const variables = util.localVariables.next();
      return `const ${key} = Symbol.for("${variablesKey}");
        const ${startNumber} = +(${args.START});
        const ${endNumber} = +(${args.END});
        const ${start} = Math.round(${startNumber} === ${startNumber} ? ${startNumber} : 0);
        const ${end} = Math.round(${endNumber} === ${endNumber} ? ${endNumber} : 0);
        const ${step} = ${start} <= ${end} ? 1 : -1;
        const ${owner} = ${getOwner(args.TYPE, null, true)};
        for (
          let ${index} = ${start};
          ${step} > 0 ? ${index} <= ${end} : ${index} >= ${end};
          ${index} += ${step}
        ) {
          const ${name} = ${args.VARIABLE};
          const ${variables} = ${owner}[${key}] || (${owner}[${key}] = Object.create(null));
          ${variables}[${name}] = ${index};
          ${branch}
        }\n`;
    }

    deleteVariable(args, util) {
      const variables = this._getVariables(args.TYPE, util);
      if (variables) delete variables[args.VARIABLE];
    }

    compileDeleteVariable(args, util) {
      const name = util.localVariables.next();
      const variables = util.localVariables.next();
      return `const ${name} = ${args.VARIABLE};
        const ${variables} = ${getOwner(args.TYPE, null, true)}[Symbol.for("${variablesKey}")];
        if (${variables}) delete ${variables}[${name}];\n`;
    }

    deleteAllVariables(args, util) {
      const owner = getOwner(args.TYPE, util);
      delete owner[variablesSymbol];
    }

    compileDeleteAllVariables(args) {
      return `delete ${getOwner(args.TYPE, null, true)}[Symbol.for("${variablesKey}")];\n`;
    }

    _getVariables(type, util) {
      return getOwner(type, util)[variablesSymbol];
    }

    _getOrCreateVariables(type, util) {
      const owner = getOwner(type, util);
      return (
        owner[variablesSymbol] || (owner[variablesSymbol] = Object.create(null))
      );
    }
  }

  Scratch.extensions.register(new TemporaryVariables());
})(Scratch);
