# __APP_NAME__

A minimal **MambaScript 2.0** static site with MambaView pages and a browser script.

## Get started

```bash
npm install
npm run dev
```

Open the URL printed by the server. Edit the source, then refresh your browser.

## Structure

- `pages/Index.mamba`: starter page; `pages/Layout.mamba`: shared HTML frame.
- `client/app.mamba`: counter interaction; `build.mamba`: static HTML and script build.
- `public/`: MambaScript logo and plain CSS. Replace these with your own branding.
- `server.mamba`: starts the local server; `PORT` may be set in `.env` or the shell.
- `tdd/`: small starter tests.

## Commands

- `npm run build`: production output in `public/`.
- `npm start`: serve the built project.
- `npm test`: starter tests.
- `npm run check`: strict compilation with both parsers.
- `npm run smoke`: build and check the real HTTP server.

The built public directory can be hosted by any static web server.

[Documentation](https://mambascript.org/docs) · [MambaScript on GitHub](https://github.com/arthurbernierjr/mambascript)
