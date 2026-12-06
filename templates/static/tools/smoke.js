require('mambascript/register');
 const assert = require('node:assert/strict');
 const app = require('../app-server.mamba');
 const server = app.listen(0, '127.0.0.1', async () => {
   try {
     const base = `http://127.0.0.1:${server.address().port}`;
     const page = await fetch(base);
     assert.equal(page.status, 200);
     assert.match(await page.text(), /MambaScript/);
     assert.equal((await fetch(`${base}/mamba.png`)).status, 200);
     assert.equal((await fetch(`${base}/styles.css`)).status, 200);
     console.log('PASS starter HTTP smoke');
   } catch (error) { console.error(error); process.exitCode = 1; }
   finally { server.close(); }
 });
