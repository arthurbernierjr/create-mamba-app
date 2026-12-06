// A webpack loader for .mamba files, modelled on kofu-loader (which targets
// KofuScript 0.5): parse, compile, print as an ES module with a source map.
// Options are passed straight to the compiler (typeCheck, parser, ...).
'use strict';
const MambaScript = require('mambascript');

module.exports = function mambaLoader(source) {
  const options = Object.assign({ typeCheck: 'error' }, this.getOptions ? this.getOptions() : {});
  const callback = this.async();
  const filename = this.resourcePath;
  try {
    const ast = MambaScript.parse(source, {
      raw: true,
      optimise: true,
      filename,
      inputSource: filename,
      typeCheck: options.typeCheck,
      parser: options.parser,
      warn: (message) => this.emitWarning(new Error(String(message))),
    });
    const jsAst = MambaScript.compile(ast, { bare: true, modules: 'esm' });
    if (this.sourceMap === false) return callback(null, MambaScript.js(jsAst));
    const { code, map } = MambaScript.jsWithSourceMap(jsAst, filename, { sourceMapFile: filename + '.js' });
    const v3 = JSON.parse(map.toString());
    v3.sourcesContent = [source];
    delete v3.file;
    callback(null, code, v3);
  } catch (error) {
    callback(error);
  }
};
