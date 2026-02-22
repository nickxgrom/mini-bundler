const fs = require("fs");
const path = require("path");
const acorn = require("acorn");
const walk = require("acorn-walk");
const entryPath = "entry.js";

let ID = 0;

function createAsset(filename) {
  const content = fs.readFileSync(path.join(__dirname, filename), "utf-8");
  const ast = acorn.parse(content, {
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
    id: ID++,
    code: content,
    filename,
    dependencies,
  };
}

function createGraph() {
  const entryAsset = createAsset(entryPath);

  const graph = [entryAsset];

  for (const asset of graph) {
    asset.mapping = {};
    asset.dependencies.forEach((relativePath) => {
      const child = createAsset(relativePath);
      graph.push(child);
      asset.mapping[relativePath] = child.id;
    });
  }

  return graph;
}

function createBundle() {
  const graph = createGraph();
  let modules = ``;
  graph.forEach((asset) => {
    modules += `${asset.id}: [function (require, module, exports) {
      ${asset.code}
    },
    ${JSON.stringify(asset.mapping)},
  ],`;
  });

  return `
  (function(modules) {
    function require(id) {
        const [fn, mapping] = modules[id];

        function localRequire(relativePath) {
            return require(mapping[relativePath]);
        }

        const module = { exports: {} };

        fn(localRequire, module, module.exports);

        return module.exports;
    }

    require(0);
  })({${modules}});`;
}

// createBundle();
console.log(createBundle());
