const {spawn, spawnSync} = require('node:child_process');
 const fs = require('node:fs');
 const path = require('node:path');
 const fullstack = fs.existsSync('webpack.config.js');
 const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
 const first = spawnSync(npm, ['run', 'build'], {stdio:'inherit'});
 if (first.status !== 0) process.exit(first.status || 1);
 const children = [];
 const watchers = [];
 children.push(spawn(process.execPath, ['--watch', 'node_modules/mambascript/bin/mamba', 'server.mamba'], {stdio:'inherit'}));
 if (fullstack) {
   children.push(spawn(process.execPath, ['node_modules/webpack-cli/bin/cli.js', '--mode', 'development', '--watch'], {stdio:'inherit'}));
 } else {
   let timer;
   for (const dir of ['pages', 'client']) watchers.push(fs.watch(dir, () => {
     clearTimeout(timer);
     timer = setTimeout(() => spawnSync(npm, ['run', 'build'], {stdio:'inherit'}), 150);
   }));
 }
 console.log('Watching source files. Refresh your browser after a change.');
 function stop(){ for(const watcher of watchers) watcher.close(); for(const child of children) child.kill(); process.exit(); }
 process.on('SIGINT',stop); process.on('SIGTERM',stop);
