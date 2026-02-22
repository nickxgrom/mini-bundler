const { a, b, sum } = require("./module4.js");

console.log(a);
console.log(b);
console.log(sum(12, 8));

module.exports = {
  sum: () => sum(),
  doubleSum: (a, b) => sum(a * 2, b * 2),
};
