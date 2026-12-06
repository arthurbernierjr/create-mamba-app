# __APP_NAME__

A minimal **MambaScript 2.0** full-stack shell with an Express API and a React + Decision client.

## Get started

```bash
npm install
npm run dev
```

Open the URL printed by the server. Edit the source, then refresh your browser.

## Structure

- `src/App.mamba`: starter screen and local counter.
- `src/api.mamba`: client API call; `routes/api.mamba`: example JSON endpoint.
- `app-server.mamba`: Express middleware, API routes and client serving.
- `tools/mamba-loader.js`: MambaScript webpack compiler integration.
- `public/`: MambaScript logo and plain CSS. Replace these with your own branding.
- `server.mamba`: starts the local server; `PORT` may be set in `.env` or the shell.
- `tdd/`: small starter tests.

## Commands

- `npm run build`: production output in `public/`.
- `npm start`: serve the built project.
- `npm test`: starter tests.
- `npm run check`: strict compilation with both parsers.
- `npm run smoke`: build and check the real HTTP server.

The counter is local React state. The API is stateless; add your own models, persistence and authentication when your application needs them.

[Documentation](https://mambascript.org/docs) · [MambaScript on GitHub](https://github.com/arthurbernierjr/mambascript)
