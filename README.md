# Modern Swift documentation

One Astro application owns the website at
https://modern-swift-dev.github.io/docs/. The root page and every module guide
share Calder's theme, layout, navigation, typography, and components in this
repository. API references retain Apple's DocC interface.

Module repositories own their Markdown guides in `Documentation/Site/`, DocC
catalogs under `Sources/`, and example Swift files. They have no Astro application,
website dependencies, or theme. Generated HTML is never committed to `main`.

## Build and preview locally

Requirements: Node.js 22.18 or newer, npm, and Xcode 27.3 with its command-line
tools selected. Keep this checkout beside the module checkouts:

```text
modern-swift-dev/
  docs/
  calder-swiftui/
  lockbox-swift/
  ...
```

From this repository:

```sh
npm ci
npm run build:api
npm run build
npm run preview
```

Open http://127.0.0.1:8000/docs/. `build:api` generates all DocC references under
`.build/api/`. `build` prepares module content, type-checks and builds the shared
Astro app, assembles the site into `.build/site/`, and checks its local links.
After a guide or theme edit, rerun `npm run build`; unchanged API references can
be reused. Rebuild one module's API with `npm run build:api -- swift-stash`.

Set `DOCS_SOURCES_ROOT` to the absolute parent directory of module checkouts when
using another layout.
Preparation fetches the current stable release of every module.
If no GitHub Release exists, it uses the highest stable `X.Y.Z` or `vX.Y.Z` tag,
links to that tag, and shows “Published via Git tag” without inventing a release date.
`GITHUB_TOKEN` or `GH_TOKEN` can authenticate those reads; without a token, public
GitHub API rate limits apply. Other API failures or a missing stable tag stop the build.

## Writing module guides

Keep each guide in the module at `Documentation/Site/<route>/index.md`. The
module overview is `Documentation/Site/index.md`. For example,
`Documentation/Site/documentation/getting-started/index.md` renders at
`/docs/<module>/documentation/getting-started/`.

Every page requires YAML frontmatter:

```md
---
title: "Getting started"
description: "Install the library and build your first example."
---

# Getting started
```

The sidebar has four groups: `Start`, `Learn`, `Guides`, and `Reference`. Add `group` and
`order` (a number) to the frontmatter to place a page. Without them, the overview,
getting started, and examples pages are in `Start`, a page at the address of an API
reference is in `Reference`, and other pages are in `Guides`. The
sidebar also lists every article of the module's DocC catalogs, in the order of its
topics: "Getting started" articles in `Start`, migration articles in `Guides`, and others
in `Learn`.

Give a code block a filename with `title`. It appears in a bar above the code:

````md
```swift title="Package.swift"
let package = Package(name: "App")
```
````

Every code block has a copy button, which leaves the filename out.

Use normal Markdown for headings, tables, links, and fenced code. Existing
explicit HTML anchor IDs remain supported. Site links start with
`/docs/<module>/`.

The central content preparation step expands `{{version}}` (without a leading
`v`), `{{releaseDate}}`, `{{releaseURL}}`, and `{{releaseNotes}}` from the latest
stable GitHub release. To include a Swift example directly from its source, put
a standalone marker in the guide:

```md
<!-- include: Examples/MyExample/Sources/MyExample/main.swift -->
```

The path is relative to the module checkout. Preparation renders the current
Swift file as a code block with the file's name. An included `.md` file is rendered as Markdown,
allowing an existing tutorial such as `docs/api-generation.md` to remain the
canonical source. Includes are expanded once; nested include markers are not
processed. Preparation never edits module Markdown.

## Module facts

Every module overview starts with a header: version, release date, Swift version,
supported systems, license, and how to add the package. Do not repeat these facts in
a guide. The header reads them from the module's latest release, `Package.swift`, and
`LICENSE`. A manifest can't declare Linux, so `src/data/modules.ts` does with `linux`.
Its `applePlatforms` lists the platforms of a module that works on fewer than its
manifest declares.

An overview without a level-1 heading uses the module's name as its title.

## Search

Assembly writes a [Pagefind](https://pagefind.app) index of the guides and of DocC's
data files to `pagefind/` (`scripts/search.ts`). It leaves out members that a type
inherits from another module and generated groups. A browser loads the index when a
reader starts to search.

## Colors

Guides follow the system's light or dark setting. The Auto, Light, or Dark choice in
the header is kept under the key that DocC uses, so it also applies to the API
references. Each color in `global.css` states both values with `light-dark()`. Code
blocks are dark in both.

## Website ownership

- `astro.config.mjs`, `package.json`, and `package-lock.json`: the sole Astro setup.
- `src/styles/global.css`: Calder's shared theme and documentation styles.
- `src/layouts/BaseLayout.astro`: shared header, footer, and page frame.
- `src/pages/index.astro`: the home page, with the modules of each category.
- `src/pages/how-modules-fit-together.astro`: which modules work together. A module's
  `related` in the registry links its header to a section.
- `src/pages/404.astro`: the page that GitHub Pages shows for an unknown address.
- `src/pages/[module]/[...page].astro`: shared guide layout and navigation.
- `src/components/ModuleHeader.astro`: the header of every module overview.
- `src/data/navigation.ts`: the sidebar groups and the order of pages.
- `src/data/modules.ts`: typed registry of modules and API targets.
- `scripts/`: content preparation, DocC generation, assembly, preview, and validation.

Every DocC page has a header that links to its module and the home page. Assembly
adds it to the finished pages (`scripts/docc-header.ts`) as the `custom-header`
template that DocC's own page code looks for. DocC's
`--experimental-enable-custom-templates` option adds the same template, but only from
a `header.html` in each catalog. Several modules have no catalog, and a change would
need a release of every module. Adding it afterwards works the same for the package
plugin, multi-platform, and merged references.

API references cover the API that exists on macOS.
A module with `platforms` combines the API of each listed platform instead, which
Xcode builds one by one.
RoundTrip Generator includes its API generation tutorial and all ten library
API references. Existing
module guide URLs and DocC URLs are preserved, including MarkdownUI's merged
references and Pathways' authored API overview. Assembly copies DocC first,
then overlays the shared Astro pages at their intentional landing routes.

## Publishing

Publish from a Mac that meets the build requirements above and can push to this
repository:

```sh
npm ci
GH_TOKEN="$(gh auth token)" npm run publish
```

Run it after a module release or a change to this website. Nothing publishes on a
schedule.

The command clones the latest stable release of every module from GitHub, so the site
describes what people can install. A guide fix appears with the module's next release.
The website itself comes from this checkout. It builds four modules at once, builds Astro **once**, checks local
links, and pushes the result. Any failure stops it before the push, so the live site
stays as it was. Each module's build output is in `.build/logs/<module>.log`.

The site is pushed to the `gh-pages` branch, which GitHub Pages serves. Each publish
replaces that branch's only commit, so never edit it by hand.
