const module1 = require("./module1.js");
const sleep = require("./module2.js");
const module3 = require("./folded-modules/module3.js");

console.log("module1", module1.var1);
console.log("module1", module1.var2);
console.log("module1", module1.num);
console.log("cycle", module1.cycle1);

sleep(10000).then(() => {
  console.log("module2 sleep 10s done");
});

console.log("module3 sum", module3.sum());
console.log("module3 doubleSum", module3.doubleSum(5, 10));
