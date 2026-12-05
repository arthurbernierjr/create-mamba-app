// jest stand-in for the SCSS modules: `styles.Logo` is the string 'Logo', so the
// rendered class names in the tests equal the class names in the .module.scss files.
module.exports = new Proxy({}, {
  get(target, key) {
    if (key === '__esModule') return false;
    if (key === 'default') return target;
    return typeof key === 'string' ? key : undefined;
  },
});
