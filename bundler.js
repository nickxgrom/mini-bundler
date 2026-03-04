const fs = require("fs");
const path = require("path");
const { argv } = require("process");
const acorn = require("acorn");
const entryPath = path.resolve(__dirname, argv[2] ?? "./src/index.js");
const walk = require("acorn-walk");

let ID = 0;

function createAsset(filepath) {
  const file = fs.readFileSync(filepath, "utf-8");
  const ast = acorn.parse(file, {
    sourceType: "module",
    ecmaVersion: "latest",
  });

  const dependencies = [];

  walk.simple(ast, {
    CallExpression(node) {
      if (node.callee.name === "require") {
        dependencies.push(node.arguments[0].value);
      }
    },
  });

  return {
    filepath,
    dependencies,
    code: file,
    id: ID++,
  };
}

function createGraph() {
  const visited = new Map();
  const assets = [createAsset(entryPath)];

  for (const asset of assets) {
    asset.mapping = {};

    asset.dependencies.forEach((relativePath) => {
      const absolutePath = path.resolve(
        path.dirname(asset.filepath),
        relativePath,
      );

      if (visited.has(absolutePath)) {
        asset.mapping[relativePath] = visited.get(absolutePath);
        return;
      }

      const child = createAsset(absolutePath);
      asset.mapping[relativePath] = child.id;
      visited.set(absolutePath, child.id);
      assets.push(child);
    });
  }

  return assets;
}

function getIIFE(args) {
  const iife = function (modules) {
    const cachedModules = new Map();

    function require(id) {
      if (cachedModules.has(id)) {
        return cachedModules.get(id).exports;
      }

      const [fn, mapping] = modules[id];

      function localRequire(name) {
        return require(mapping[name]);
      }

      const module = { exports: {} };
      cachedModules.set(id, module);

      fn(localRequire, module, module.exports);

      return module.exports;
    }

    require(0);
  };

  return `(${iife.toString()})({${args}})`;
}

function bundle() {
  const graph = createGraph();

  const modules = graph
    .map((module) => {
      return `
        ${module.id}: [function(require, module, exports) {${module.code} }, 
        ${JSON.stringify(module.mapping)}]`;
    })
    .join(",");

  fs.mkdirSync("./dist", { recursive: true });
  fs.writeFileSync("./dist/bundle.js", getIIFE(modules));
}

bundle();
