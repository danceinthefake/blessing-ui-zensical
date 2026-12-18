# Blessing UI for Zensical

Use Blessing UI colors and typography on a Zensical site, then add interactive components where Markdown alone falls short. The Python wheel includes the CSS, Svelte runtime and component chunks. Readers get static content while the components load.

## Configure a site

Install the built wheel with `uv pip install dist/*.whl`. Add these settings to your site's `zensical.toml`.

```toml
[project.theme]
name = "blessing-ui"

[project.extra]
blessing_palette = "megumi"
blessing_motion = "default"
blessing_flair = false

[project.markdown_extensions.blessing_ui]
strict = true
```

For CSS alone, set `blessing_islands = false` in `[project.extra]` and omit the Markdown extension. To keep a different theme, copy `theme/assets/stylesheets/blessing-zensical.css` from the installed package into your docs directory and list it in `project.extra_css`.

The [example configuration](example/zensical.toml) adds the three-way mood switch and instant navigation. Set `site_url` to the actual deployment URL so Zensical can build the sitemap used for instant navigation. Choose `megumi`, `utaha`, `izumi`, `michiru`, `eriri` or `tomoya` for the palette. The theme requests Plus Jakarta Sans and Newsreader from Google Fonts and falls back to system fonts offline.

## Write a component

Start a block after a blank line. Put props on one line as JSON or space-separated `key=value` pairs. Use JSON for arrays and objects.

```markdown
:::bless BlessAlert title="Release note" color=accent dismissible=true
This page supports **interactive examples**.
:::

:::bless BlessTabs {"items":[{"label":"Linux","content":"Open a terminal."},{"label":"Windows","content":"Open PowerShell."}]}
Choose a platform.
:::
```

Tabs and accordions accept plain text for each item's content. Their Markdown body introduces the group. Compare takes two text values, `before` and `after`. See [all 16 examples](example/docs/components.md) and the [prop schemas](components.json). As with other Markdown pages, use trusted authors for body HTML.

Strict mode stops the build on invalid blocks. The default mode logs a warning and displays a notice. Failed browser imports preserve the static content.

## Reproduce layout and interaction bugs

Start with the [component showcase](example/docs/components.md) for one instance of each component. The [reading](example/docs/reading.md), [controls](example/docs/controls.md) and [tables](example/docs/tables.md) pages add 30 examples. Their preview controls belong to the example site and stay out of the theme.

Choose a palette and width, then turn on outlines to spot overflow. The width setting limits the component container. Resize the browser as well to test viewport breakpoints. When reporting a bug, include the page and section, browser, viewport width, preview width, palette and mood.

The linked command example reproduces a Blessing UI 0.15.0 issue where changing one package manager leaves the second command unchanged. The [browser test](tests/e2e/examples.spec.ts) marks that assertion as an expected failure so a future fix triggers an unexpected pass.

## Build and verify

From a source checkout, build the assets before packaging. Generated files live in the ignored theme assets directory. The example server uses port 8271.

```sh
pnpm --dir web install --frozen-lockfile
pnpm --dir web build
uv run zensical build -f example/zensical.toml
uv run python -m http.server 8271 --bind 127.0.0.1 -d example/site
```

Stop the preview server before running Playwright. It starts its own server on the same port.

```sh
uv run pytest
pnpm --dir web check
pnpm --dir web test
pnpm --dir web exec playwright install
pnpm --dir web test:e2e
uv build
sh tests/wheel.sh
docgraph check .
```

## Release to PyPI

The [release workflow](.github/workflows/release.yml) publishes to PyPI through GitHub OIDC Trusted Publishing when you push a `v*` tag.

Before the first release, configure Trusted Publishing once:

1. Open your PyPI account publishing page and add a pending publisher for `blessing-ui-zensical`.
2. Set the GitHub owner to `danceinthefake` and the repository name to `blessing-ui-zensical`.
3. Set the workflow name to `release.yml` and the environment name to `pypi`.
4. Open the GitHub repository settings and create an environment named `pypi`.

To publish a new version, update `version` in `pyproject.toml`, commit the change, and push a matching tag:

```sh
git tag v0.1.0
git push origin v0.1.0
```

The workflow runs the full verification suite, makes sure that the tag matches `pyproject.toml`, builds the distributions, and publishes them to PyPI.
