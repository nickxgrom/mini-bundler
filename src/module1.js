module.exports.var1 = "Hello";
module.exports.var2 = "World";
module.exports.num = 42;

const { cycle1 } = require("./cycle1.js");

module.exports.cycle1 = cycle1;
