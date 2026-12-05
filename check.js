#!/usr/bin/env node
// Compile every .mamba file of this repository (src/, bin/, tdd/; the templates are
// checked by the projects generated from them in tdd/generate.spec.mamba) under
// the strict type checker with both MambaScript parsers and require the JavaScript to be
// byte-identical. `npm run check`. Exit 1 on any failure.
'use strict';
const fs = require('fs');
const path = require('path');
const MambaScript = require('mambascript');

function mambaFiles(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === 'templates' || e.name === 'tmp' || e.name === 'lib' || e.name.startsWith('.')) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...mambaFiles(p));
    else if (e.name.endsWith('.mamba')) out.push(p);
  }
  return out.sort();
}

function compile(file, parser) {
  const src = fs.readFileSync(file, 'utf8');
  delete global._root_;
  const warnings = [];
  const ast = MambaScript.parse(src, { raw: true, optimise: true, filename: file, inputSource: file, typeCheck: 'error', warn: (m) => warnings.push(m), parser });
  return { js: MambaScript.js(MambaScript.compile(ast, { bare: true })), warnings };
}

const files = mambaFiles(__dirname);
const parsers = Object.keys(MambaScript.parsers || { fast: 1 });
let failed = 0, bytes = 0;
const started = Date.now();
for (const file of files) {
  const rel = path.relative(__dirname, file);
  const results = {};
  for (const parser of parsers) {
    try { results[parser] = compile(file, parser); }
    catch (e) { failed++; console.log(`FAIL ${rel} [${parser}]: ${String(e.message).split('\n')[0]}`); }
  }
  const outputs = Object.values(results).map((r) => r.js);
  if (outputs.length === parsers.length && outputs.some((js) => js !== outputs[0])) {
    failed++; console.log(`FAIL ${rel}: the parsers disagree on the generated JavaScript`);
  }
  bytes += fs.statSync(file).size;
}
const ms = Date.now() - started;
console.log(`check: ${files.length} files, ${(bytes / 1024).toFixed(1)} KB, parsers ${parsers.join(' + ')}, strict types, ${failed} failed, ${ms} ms`);
process.exit(failed ? 1 : 0);
