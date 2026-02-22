const a = 1234;
const b = 5678;

function sum(val1 = a, val2 = b) {
  return val1 + val2;
}

module.exports = {
  a,
  b,
  sum,
};
