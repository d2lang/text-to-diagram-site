<div align="center">
  <img
  src="https://github.com/d2lang/text-to-diagram-site/blob/6e91e491a0ac913b1ac8b9f710d520cdee903057/public/svg/switch.svg"
  width="150px"
  height="150px"
  />
  <h1>Text to diagram comparisons</h1>
  <a href="https://text-to-diagram.com">Go to comparisons site</a>
  <p>Compare syntax, layouts, outputs between languages for generating diagrams with text.</p>
</div>

<p align="center">
  <img align="center" width="754" alt="Screen Shot 2022-10-22 at 3 57 45 PM" src="https://user-images.githubusercontent.com/3120367/197365340-9d4ab821-acd9-4a64-9c9b-035da7f7a6bb.png">
</p>

[![ci](https://github.com/d2lang/text-to-diagram-site/actions/workflows/ci.yml/badge.svg)](https://github.com/d2lang/text-to-diagram-site/actions/workflows/ci.yml)
[![daily](https://github.com/d2lang/text-to-diagram-site/actions/workflows/daily.yml/badge.svg)](https://github.com/d2lang/text-to-diagram-site/actions/workflows/daily.yml)
[![license](https://img.shields.io/github/license/d2lang/text-to-diagram-site?color=9cf)](./LICENSE.txt)

<a href="https://vercel.com/open-source-program"><img alt="Vercel OSS Program" src="https://vercel.com/oss/program-badge-2026.svg" /></a>

_Full disclosure: This site and D2 were originally created at Terrastruct. Today, the
site is maintained by the independent D2 project, fiscally sponsored by Hack Club. D2
appears first; otherwise, it gets no special treatment. Contributions and corrections
are welcome—even ones that make D2 look bad. We'll include them without bias and then
furiously improve D2._

### Currently supported comparisons

High-quality comparisons take a lot of work, which will only get more as the number of
examples grows. Other than D2, the currently supported set are what seem to be the most
popular tools for text-to-diagram.

- D2
- Mermaid
- Graphviz
- PlantUML

For completeness, you may want to also evaluate less popular tools/languages. The best
catalog we've found is
[https://xosh.org/text-to-diagram/](https://xosh.org/text-to-diagram/).

## FAQ

- See [https://text-to-diagram.com#faq](https://text-to-diagram.com#faq)

## Contributing

### Run locally

Use Node.js 26. From a clean checkout, run:

```sh
git submodule update --init --recursive
npm ci
npm run dev
```

Open [localhost:9000](http://localhost:9000). Choose an example, two languages and their layouts. The URL records those choices. Each source has a copy button and a link to a playground. Choose **Edit D2** to render changes locally with the released [D2.js SDK](https://www.npmjs.com/package/@d2lang/d2). Changes in the editor are temporary.

### Test the site

```sh
npm run format:check
npm run lint
npm run typecheck
node scripts/check-plantuml-renders.mjs
npm run build
npx playwright install chromium
npm run test:browser
```

The browser test serves the static export, checks every available SVG against the checked-in render, exercises shared links and runs the D2 editor with TALA and ELK. To check a deployment, set `SITE_URL`. To include WebKit, install it with Playwright and set `BROWSERS=chromium,webkit`.

### Production hosting

Vercel builds the `master` branch for `text-to-diagram.com` and
`www.text-to-diagram.com`. The build runs `npm ci` followed by `npm run build` and exports `out/`, including the homepage, 404, sitemap, robots file and browser assets. The D2 editor loads the SDK only when opened. The comparison uses checked-in SVGs, so building and serving the site does not require a browser, native diagram tools or application secrets.

Import this repository into the D2 Vercel team as `text-to-diagram`. The
`vercel.json` settings select **Other** as the framework and `out` as the output.
Choose a fixed **Standard** build machine, disable on-demand concurrency, and
require the existing GitHub checks `ci` and `nofixups` before assigning production
domains. Keep the public PR and daily workflows enabled.

Add both custom domains in the project's **Domains** settings. Configure
`www.text-to-diagram.com` to redirect to `text-to-diagram.com` and select status
**301** explicitly; Vercel's default domain redirect status is **308**. This
project setting is required alongside the redirect intent declared in
`vercel.json`.

`vercel.json` preserves the static 404, current security headers, Plausible
script/event proxies, and browser cache lifetimes on apex pages, assets, and
proxy responses. The domain redirect uses Vercel's default response headers. Its
301 retains the original path and query, including repeated query parameters.
This corrects the former CloudFront function, which double-encoded already
escaped query values. There is no catch-all rewrite to `index.html`: missing
paths must keep a 404 status.

Before changing DNS, verify both hostnames, a missing path, `/404`, `/404.html`,
representative CSS/JavaScript/WASM and images, `/js/script.js`, and `/api/event`.
The DNS and retained AWS rollback resources are managed in `d2lang/infra`; review
and apply that repository's migration plan separately. Keep the former S3 bucket
and CloudFront distribution through the rollback window.

For an application regression, promote the previous working Vercel deployment.
For a hosting rollback, pause automatic Vercel deployments, re-enable the retained
CloudFront distribution through a reviewed Terraform change, wait for it to be
`Deployed`, and restore its former DNS aliases. Verify HTTPS and redirects after
DNS convergence. The AWS deployment job is retired; do not restore it while
Vercel owns production.

### Regenerate the diagrams

[Renderer versions](src/constant/renderers.json) are shared by the site and the generation script. The root npm lockfile pins D2.js. D2 uses TALA by default and also supports ELK. Both layouts run through that SDK with no additional D2 binaries or credentials.

```sh
npm run render -- --engine d2
npm run render -- --engine d2 --example trees
```

For all four languages, install the pinned Graphviz CLI, a Java runtime and the pinned [PlantUML JAR](https://github.com/plantuml/plantuml/releases). Install the separate Mermaid toolchain and its matching Chrome, then regenerate:

```sh
npm ci --prefix scripts/renderers
npm exec --prefix scripts/renderers -- puppeteer browsers install chrome
export PLANTUML_JAR=/path/to/plantuml.jar
npm run render
```

A matching `plantuml` executable on your path also works. The separate renderer dependencies keep Chrome out of normal builds. The generated SVGs embed the icons used by the examples and can be viewed without external image requests.

### Add an example

Create a numbered directory under `src/examples/`. Include a short `description.txt`, the supported inputs in `syntax/` and the generated SVGs in `render/`. Document an unsupported comparison in `error/<language>` and explain the specific limitation. For examples with image assets, see [the icons example](src/examples/5_icons). Run the renderer and include the updated image imports and outputs in your PR.

### Add a real project

Use `source.json` to give the gallery card a title and record the upstream project, a link to the original file at a specific revision, its license, and what changed for the comparison. Include the upstream license in `LICENSE.txt` and retain its copyright and attribution notices. All four language examples should show the same relationships.

If the comparison uses an excerpt, keep the complete, self-contained corpus source in `original.d2`. Record its layout in `source.json`. The renderer produces `original.svg` with that layout. For historical Dagre sources, keep the original SVG. The playground opens the same source with TALA. When the comparison already includes the complete D2 source, the site reuses its existing SVG. Readers can open the complete SVG or load the full source in the D2 Playground.

### Adding features

If you think there's a significant feature that people want to compare against, feel free
to add a line in `src/components/Features.tsx`.

### Adding languages

If you wish to add a new language, please fill out as many of the examples and features as
possible. It's a lot of work, but if there's enough interest in the language, perhaps
others will help out.
