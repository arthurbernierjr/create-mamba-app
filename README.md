# create-mamba-app

The project generator for [MambaScript 2.0](https://mambascript.org): one command
scaffolds a styled static site, a full-stack app or an API, each written in
MambaScript and each **extracted from a passing reference project** that lives
next to this repository. The templates are not hand-maintained copies: a test
regenerates every reference's harness from its template and diffs the result
byte for byte, so the generator cannot drift from the projects it was cut from.

```
npx create-mamba-app my-site                      # asks: which template, then its questions
npx create-mamba-app --template api --yes my-api  # every default, no questions
mamba-new --template fullstack --no-auth --port 8080 --manifest ../manifest.json shop
```

`create-mamba-app` and `mamba-new` are the same command. It replaces the old
`create-kofujs-app`, `big-poppa-code-react-starter` and `lets-code` generators
with one flow: **prompts, copy, rename (`_gitignore` to `.gitignore`, `_env` to
`.env`), `npm install`**, then it prints the next steps.

## Usage

```
create-mamba-app [options] <dir>

  --template <name>     static | fullstack | api   (default: fullstack; asked when missing)
  --yes, -y             take every default instead of asking
  --manifest <file>     append a row {index, username, subdomain, fullSubdomain, port, folderName}
  --skip-install        do not run npm install
  --mambascript <spec>  the mambascript dependency of the new project (default: 2.0.0)
  --domain <domain>     the domain under the subdomain (default: example.com)
  --help, -h

  Answers as flags: --name, --port, --title, --subdomain, --resources a,b,
                    --mongo / --no-mongo, --auth / --no-auth, --music / --no-music, --gate / --no-gate
```

Whatever the flags leave out is asked interactively (the `prompts` package);
`--yes` answers everything with its default. The directory must be new or
empty. `npm install` runs `--offline` first (the local cache) and falls back to
the registry. With `--manifest`, a row shaped like `reference-sites/manifest.json`
is appended (the file is created when missing); the index is the next free one.

## The three templates

| Template | Reference | What you get | Prompts (default) |
|---|---|---|---|
| `static` | `mamba-sites/kingchrissy` | an Express 5 static server, `pages/Layout.mamba` + `pages/Index.mamba` (MambaView, rendered at build time), `client/app.mamba` (loader, nav, mobile menu, smooth scroll, reveals, counters, back to top; optional theme song with mute toggle and autoplay prompt; optional entrance gate), `public/styles.css` with the CSS-variable scaffold of the Website Creation SOP, placeholder favicon / apple-touch / og-image / photos, `scripts/og-image.sh` (ffmpeg, as the SOP), the jest + jsdom harness (`tdd/helpers/dom.mamba`, `tdd/helpers/harness.mamba`, `tdd/site.spec.mamba`), `scripts/smoke.sh`, a README with the SOP's Build Status checklist and the deployment block | name (folder), title (from the name), port (3000), subdomain (slug of the name), music (no), gate (no) |
| `fullstack` | `mamba-goat-cafe` | Express 5 + JWT API, `lib/store.mamba` (in-memory Mongoose-shaped store; `MONGO_URI` switches to Mongoose), the React 18 client built with Decision, webpack through `tools/mamba-loader.js`, seed, auth, the supertest, models, jsdom client and Playwright e2e specs (the browser suite skips itself without Chromium) | name, port (8000), Mongo (no: in-memory), login wall (yes; no lets guests order as a shared guest account) |
| `api` | `mamba-cookout` | Express 5 + JWT auth (bcrypt over an HMAC, the cookout scheme), `lib/store.mamba` with the `MONGO_URI` switch, a resource router factory (`list`, `read`, `create`, `update`, bulk `update`, `delete`) and, per resource, a model, a router and a supertest spec; `.env` loaded without a dependency | name, port (3000), Mongo (no), resources (`posts`; comma separated plural nouns, `categories` becomes `Category`) |

Every template ships `check.js` (every `.mamba` file strict under both parsers
with identical JavaScript), `scripts/smoke.sh` (the real server over HTTP), a
jest config with the `mambascript/jest` transform, `.env` and `.env.example`,
and a README with the deployment checklist (subdomain, port, path, start
command). Inside a generated project: `npm test`, `npm run check`,
`npm run smoke`, `npm run test:peg`, `npm run test:strict`.

## How the templates stay in sync with the references

`templates/<name>/` is the reference project with a handful of placeholders
(`__APP_NAME__`, `__PORT__`, `__TITLE__`, `__SUBDOMAIN__`, `__FULL_SUBDOMAIN__`,
`__MAMBASCRIPT__`, `__SECRET__`, `__LOGO_TOP__`, `__LOGO_BOTTOM__`, ...) and
conditional blocks (`#@if auth` ... `#@end`, `#@unless mongo`, also `//@` and
`<!--@ -->`) where an answer changes the code. Binary files are copied as they
are; a file whose blocks leave nothing behind is not written; `_template.json`
can tie a binary to a flag (`only`). The `api` template's `_resource/` holds the
model, router and spec written once per resource.

`tdd/sync.spec.mamba` regenerates each reference with its own answers
(`mamba-cookout` on 3000 with `posts`; `mamba-goat-cafe` on 8000 with Mongo and
the login wall; `kingchrissy` on 3000 with the song) into a temp dir and
diffs: the whole `mamba-goat-cafe` tree apart from a short, listed set of
templated files (README, package.json fields are compared as JSON, the Chromium
guard in the e2e spec, the smoke script); the cookout harness (`check.js`,
`lib/store.mamba`, `lib/errors.mamba`, `tdd/store.spec.mamba`); the mamba-sites
harness (`check.js`, the two jsdom helpers) and the kingchrissy server. When a
reference changes, this suite fails until the template follows.

`tdd/generate.spec.mamba` generates each template with `--yes`, installs it,
and runs its `npm test` and `node check.js` inside it; the static project is
also diffed against `../mamba-sites/kingchrissy` minus the content files.
`tdd/cli.spec.mamba` covers the flags, the defaults, the injected prompts, the
manifest row, the renames, the per-template options and the errors.

Use Node.js 22.11 or newer (Node.js 24 LTS is recommended). The full-stack
build tools require this version; the compiler itself supports earlier Node.js
versions.

## Developing

```
npm install            # installs the published MambaScript 2.0.0 compiler
npm test               # cli, sync, generate (three installs; ~1 minute from a warm npm cache)
npm run test:peg       # cli and sync under the fallback parser
npm run test:strict    # cli and sync with the type checker in error mode
npm run check          # src/, bin/ and tdd/ strict under both parsers
npm run build          # compiles bin/ and src/ to lib/ (prepack does this)
```

The CLI is `bin/create-mamba-app.mamba`; the shim `bin/create-mamba-app` runs
the compiled `lib/` when present (the published package) and the source through
the compiler's require hook otherwise (a checkout). `src/generator.mamba` is
the library: `generate({template, dir, answers, manifest, install})`. The
package and newly generated projects depend on `mambascript@2.0.0`.
Use `--mambascript <spec>` to explicitly test a different compiler package.

For release verification before a compiler version reaches the registry, set
`MAMBASCRIPT_TEST_SPEC` to its local `.tgz` path when running `npm test`.
Only the generated-project integration tests use this override; the CLI default
remains the published version. `npm pack` rebuilds the executable files through
`prepack`, so the tarball contains current compiled code.
