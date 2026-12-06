# create-mamba-app

Start a new project with **MambaScript 2.0**. Choose a minimal static site, a
React + Express full-stack shell, or a resource API.

```bash
npx create-mamba-app@latest my-app
npx create-mamba-app@latest --template static --yes my-site
npx create-mamba-app@latest --template fullstack --yes my-app
```

## Templates

| Template | Starting point |
| --- | --- |
| `static` | One MambaView page, shared layout, browser counter, plain CSS and MambaScript branding. Builds to static HTML and JavaScript. Includes an Express preview server. |
| `fullstack` | React + Decision client and Express server. One screen, a local counter and a greeting fetched from `/api/hello`. Plain CSS, webpack, no database or login required. |
| `api` | JSON resource API with user authentication, optional MongoDB and generated resource routes/tests. Choose this when you want the additional API scaffolding. |

The static and full-stack templates are deliberately small. Replace the starter
screen with your application. Add routing, authentication, data models and other
features when you need them.

## Run your project

```bash
cd my-app
npm run dev
```

Open the server URL. Source changes rebuild or restart automatically; refresh
the browser to see them. `npm run build` produces the static or client output;
`npm start` serves it. Static output can also be hosted directly from `public/`.

- Static: edit `pages/Index.mamba`, `pages/Layout.mamba`, `client/app.mamba`.
- Full-stack: edit `src/App.mamba`, `src/api.mamba`, `routes/api.mamba`.
- Both: replace `public/mamba.png` and edit `public/styles.css`.

## CLI options

`create-mamba-app` and `mamba-new` are aliases. Use Node.js 22.11 or newer.

- `--template static|fullstack|api`: choose the starter (default: fullstack).
- `--yes`, `-y`: use defaults without interactive questions.
- `--skip-install`: create files without installing dependencies.
- `--name`, `--title`, `--port`: customize the project.
- `--resources posts,notes`, `--mongo` / `--no-mongo`: API options only.
- `--mambascript <spec>`: explicitly choose another compiler version for testing (default: `^2.0.1`).
- `--manifest <file>`, `--domain`, `--subdomain`: optional local project inventory.
- `--help`: display usage.

The destination must be empty. Every generated project includes tests and strict
compilation checks with both MambaScript parsers. The API starter generates a
random signing key in ignored `.env`; its `.env.example` contains no signing key.

## Developing

```bash
npm install
npm test
npm run test:peg
npm run test:strict
npm run check
npm run build
```

The generator tests cover CLI behavior, minimal-template boundaries and generated
projects installed against the published compiler. `npm pack` rebuilds the CLI.

## 2.0.2

New projects use `mambascript@^2.0.1` instead of pinning the compiler to `2.0.0`.
This allows compatible 2.x updates while excluding versions older than 2.0.1.
Existing projects can update with `npm install mambascript@^2.0.1`.

## 2.0.1

Replaces the oversized static and full-stack examples from 2.0.0 with minimal,
independent starters. Removes the personal-site sections, media, cafe menu,
ordering/cart flows, seeded data and full-stack authentication defaults. The
old `--auth`, `--music` and `--gate` flags are no longer supported.

[Language documentation](https://mambascript.org/docs) · [Learn MambaScript](https://mambascript.org/learn/)
