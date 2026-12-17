<a id="PLAN-001"></a>
# Blessing UI for Zensical: Path 1 and Path 3 Plan

<a id="SEC-problem"></a>
## Problem

Zensical builds static documentation sites with a Rust core and a Python configuration bridge. It does not run a Node or Svelte compiler during `zensical build`. Blessing UI ships framework-free design tokens and 443 Svelte 5 components on npm. Documentation authors who use Zensical need a clean way to apply the Blessing UI look and embed interactive Blessing UI components in Markdown.

This plan combines two integration layers inside the dedicated `blessing-ui-zensical` repository. Path 1 supplies a zero-JavaScript CSS theme skin that maps Zensical variables to Blessing UI tokens. Path 3 supplies a Python-Markdown extension and a code-split Svelte 5 island bundle so real Blessing UI components run inside Zensical pages without duplicating component HTML in Python.

<a id="SEC-concepts"></a>
## Concepts

This architecture relies on five core terms.

- Theme layer: a packaged Zensical theme registered through the Python `mkdocs.themes` entry point with MiniJinja templates and stylesheets. MiniJinja is the Rust template engine that Zensical uses to render pages.
- Token bridge: a stylesheet that imports `blessing-ui/tokens.css` and maps Zensical `--md-*` custom properties to `--bless-*` tokens across three moods and six palettes.
- Island: an interactive Svelte 5 component that mounts into a specific container inside a static HTML page.
- Mount node: a static HTML element that the Python-Markdown extension emits with `data-bless`, `data-props`, and rendered Markdown fallback content.
- Instant navigation: client-side page replacement in Zensical that updates the DOM without a full reload and notifies scripts through the `document$` observable.

<a id="SEC-mechanism"></a>
## Mechanism and Repository Layout

The repository separates the Node frontend build from the Python distribution package. A single manifest file (`components.json`) defines the curated component allowlist and prop schemas so Python validation and Svelte lazy loaders never drift.

The layout below shows the target file structure of `blessing-ui-zensical`.

```text
blessing-ui-zensical/
  PLAN.md
  pyproject.toml
  components.json
  src/
    blessing_ui_zensical/
      __init__.py
      manifest.py
      markdown.py
      theme/
        mkdocs_theme.yml
        main.html
        assets/
          stylesheets/
            blessing-zensical.css
          javascripts/
            blessing-islands.js
            chunks/
  web/
    package.json
    tsconfig.json
    vite.config.ts
    src/
      bridge.css
      runtime.ts
      registry.ts
      sync.ts
      wrappers/
  example/
    zensical.toml
    docs/
      index.md
      theme.md
      components.md
  tests/
    python/
    web/
    e2e/
```

The build pipeline runs in two stages. First, `pnpm --dir web build` compiles `web/src/bridge.css`, `web/src/runtime.ts`, and lazy Svelte 5 component chunks from the published `blessing-ui` npm package into `src/blessing_ui_zensical/theme/assets/`. Second, `uv build` packages the Python module, `components.json`, and prebuilt browser assets into a platform-independent Python wheel.

A Zensical user installs one Python package and needs no Node runtime. The snippet below shows the target user configuration in `zensical.toml`.

```toml
[project.theme]
name = "blessing-ui"

[[project.theme.palette]]
scheme = "default"
toggle.icon = "lucide/sun"
toggle.name = "Switch to golden hour"

[[project.theme.palette]]
scheme = "golden"
toggle.icon = "lucide/sunset"
toggle.name = "Switch to night"

[[project.theme.palette]]
scheme = "slate"
toggle.icon = "lucide/moon"
toggle.name = "Switch to daylight"

[project.extra]
blessing_palette = "megumi"
blessing_motion = "default"
blessing_flair = false

[project.markdown_extensions.blessing_ui]
strict = false
```

The theme adapter isolates all `mkdocs.themes` and `mkdocs_theme.yml` bindings inside `src/blessing_ui_zensical/theme/` and `pyproject.toml`. When Zensical releases its native Python module API, this repository can add a new module adapter without rewriting `web/` or `markdown.py`.

<a id="SEC-markdown"></a>
### Markdown Block Syntax

Authors embed Blessing UI components through a fenced container syntax handled by a custom Python-Markdown `BlockProcessor`. Using `:::bless` avoids collisions with standard fenced code blocks and needs no custom `pymdownx.superfences` formatter configuration in `zensical.toml`.

The example below shows a component block with JSON or key-value props and standard Markdown body content.

```markdown
:::bless BlessAlert { "title": "Release note", "color": "accent", "dismissible": true }
This body supports **standard Markdown**, links, and `inline code`.
:::
```

The Python-Markdown processor parses the component name and prop object at build time, converts the inner body through Python-Markdown, and emits a mount node with readable static fallback HTML.

```html
<div class="bless-island" data-bless="BlessAlert" data-props="{&quot;title&quot;:&quot;Release note&quot;,&quot;color&quot;:&quot;accent&quot;,&quot;dismissible&quot;:true}">
  <p>This body supports <strong>standard Markdown</strong>, links, and <code>inline code</code>.</p>
</div>
```

<a id="SEC-components"></a>
### Curated V1 Island Components

Version 1 ships a focused catalog of 16 documentation components instead of bundling all 443 components. Each entry in `components.json` maps to a lazy dynamic import in `web/src/registry.ts` so pages download code only for components that appear on that page.

The table below lists the v1 components, their category, and whether they accept Markdown body content through Svelte 5 `createRawSnippet`.

| Component | Category | Markdown Body | Purpose |
| --- | --- | --- | --- |
| `BlessAlert` | Content | Yes | Dismissible notice with semantic color |
| `BlessBadge` | Content | Yes | Compact status or version label |
| `BlessCard` | Content | Yes | Surface container for callouts and grids |
| `BlessEyecatch` | Content | No | Section title card with kicker and number |
| `BlessNovelBox` | Content | Yes | Narrative box with speaker nameplate |
| `BlessSpoiler` | Content | Yes | Blurred text revealed on click |
| `BlessGlossary` | Content | Yes | Inline term with definition popover |
| `BlessReadMore` | Content | Yes | Clamped long text with expand toggle |
| `BlessTabs` | Interactive | Yes | Accessible tablist with keyboard navigation |
| `BlessAccordion` | Interactive | Yes | Expandable `<details>` disclosure group |
| `BlessCodeTabs` | Interactive | No | Package manager command switcher |
| `BlessCopyButton` | Interactive | No | One-click text copy with copied state |
| `BlessSteps` | Interactive | Yes | Numbered multi-step procedure list |
| `BlessTimeline` | Interactive | No | Chronological vertical event rail |
| `BlessCompare` | Interactive | No | Before and after comparison slider |
| `BlessDataTable` | Data | No | Sortable, searchable, paginated table |

Components that need structured child slots, such as `BlessTabs` and `BlessAccordion`, use small Svelte wrapper components in `web/src/wrappers/` that parse nested child panels or JSON items into real Blessing UI components.

<a id="SEC-contracts"></a>
## Formal Contracts

Every subsystem must satisfy explicit Hoare contracts `{P} C {Q}`, invariants `I`, and failure rules `F` before milestone sign-off. See [Proof Plan](#PROOF-001) for the automated tests that prove each rule.

<a id="CONTRACT-001"></a>
### Contract 1: CSS Token Bridge and Theme Package (Path 1)

- Preconditions `P1`: The user enables `name = "blessing-ui"` in `zensical.toml` or loads `blessing-zensical.css` through `extra_css`. Zensical sets `data-md-color-scheme` to `default`, `golden`, or `slate`.
- Postconditions `Q1`: `blessing-zensical.css` imports `blessing-ui/tokens.css` and maps `--md-default-bg-color`, `--md-default-fg-color`, `--md-primary-fg-color`, `--md-accent-fg-color`, `--md-code-bg-color`, `--md-typeset-a-color`, and surface borders to `--bless-*` tokens. The stylesheet maps `default` to daylight, `golden` to golden hour, and `slate` to night. The theme template applies `data-palette`, `data-motion`, and `data-flair` from `[project.extra]` and loads Plus Jakarta Sans and Newsreader with system font fallbacks.
- Invariants `I1`: Normal text maintains WCAG 2.1 AA contrast `>= 4.5:1` across all 18 mood and palette combinations. Large text and interactive controls maintain contrast `>= 3.0:1`. Spacing follows a `4px` grid. Animations over 50 ms obey `@media (prefers-reduced-motion: reduce)`.
- Failure behavior `F1`: If `data-md-color-scheme` or `blessing_palette` holds an unknown value, CSS falls back to daylight and `megumi` without transparent or unreadable text.

<a id="CONTRACT-002"></a>
### Contract 2: Python-Markdown Mount Emitter (Path 3 Build Time)

- Preconditions `P2`: Input Markdown contains zero or more `:::bless <ComponentName> [json-props]` blocks terminated by `:::`. `components.json` defines valid component names and prop schemas.
- Postconditions `Q2`: For every valid block, `markdown.py` parses props once into a validated Python structure, renders inner Markdown body content into HTML, and emits `<div class="bless-island" data-bless="<ComponentName>" data-props="<escaped-json>">...</div>`. Pages with zero `:::bless` blocks pass through unchanged.
- Invariants `I2`: `data-props` is always valid JSON with HTML attribute escaping so raw `<script>` or quote breakouts cannot occur. Unknown prop keys are rejected at the parser boundary. Static fallback HTML stays readable when JavaScript is disabled.
- Failure behavior `F2`: If a block names an unknown component, has invalid JSON, or fails prop schema parsing, `markdown.py` logs a clear warning with file context and renders an accessible fallback notice when `strict = false`. When `strict = true`, `markdown.py` raises `ValueError` and stops the build.

<a id="CONTRACT-003"></a>
### Contract 3: Svelte 5 Island Lifecycle Runtime (Path 3 Browser Time)

- Preconditions `P3`: The page loads `blessing-islands.js` as an ES module (`type="module"`). Either Zensical provides the global `document$` observable, or the browser fires `DOMContentLoaded`.
- Postconditions `Q3`: On initial load and on every `document$` emission, `runtime.ts` unmounts every active Svelte 5 instance whose host element is no longer connected to `document`. It then locates every unmounted `[data-bless]` element, lazy-imports only the matching chunk from `registry.ts`, wraps non-empty inner HTML with Svelte 5 `createRawSnippet`, calls `mount()`, and sets `data-bless-state="mounted"`.
- Invariants `I3`: Calling the mount pass repeatedly on the same DOM is idempotent and mounts each element at most once. Navigating across `N` instant-navigation pages leaves zero detached Svelte instances and exactly one active `MutationObserver`. Pages with zero `[data-bless]` elements download zero component chunks.
- Failure behavior `F3`: If a dynamic import fails or `data-props` fails JSON parsing at runtime, `runtime.ts` logs one scoped console error, sets `data-bless-state="error"`, and preserves the static fallback HTML inside the element.

<a id="CONTRACT-004"></a>
### Contract 4: Mood, Palette, and Motion Synchronization

- Preconditions `P4`: Zensical writes `data-md-color-scheme` on `document.body` or `document.documentElement` and updates it when the user clicks the palette toggle.
- Postconditions `Q4`: `sync.ts` maps `default` to `light`, `golden` to `golden`, and `slate` to `dark` on `document.documentElement.dataset.theme` on initial load and on every attribute mutation. Both Zensical chrome and mounted Blessing UI islands switch moods in the same frame.
- Invariants `I4`: CSS selectors for `[data-md-color-scheme]` apply the right `--bless-*` values before JavaScript runs, so no flash of wrong theme occurs. Setting `prefers-reduced-motion: reduce` disables transitions across both layers.
- Failure behavior `F4`: If `data-md-color-scheme` is missing, `sync.ts` leaves `data-theme` unset so Blessing UI follows the operating system `prefers-color-scheme` media query.

<a id="SEC-milestones"></a>
## Implementation Milestones

Execute the five milestones below in order during the implementation thread.

<a id="MS-001"></a>
### Milestone 1: Repository Scaffold and Shared Manifest

1. Initialize Git, `pyproject.toml` with `hatchling` and `uv`, and `web/package.json` with `pnpm` and `blessing-ui`.
2. Create `components.json` with the 16 curated v1 components and their prop schemas.
3. Scaffold `example/zensical.toml` and starter pages in `example/docs/`.
4. Add `docgraph.toml` and GitHub Actions workflows for Python, frontend, and Playwright tests.

<a id="MS-002"></a>
### Milestone 2: Path 1 CSS Token Bridge and Zensical Theme

1. Write `web/src/bridge.css` to import `blessing-ui/tokens.css` and map Zensical `--md-*` variables across three moods.
2. Add CSS rules for all six palettes, admonitions, tabs, code blocks, tables, navigation, and reduced motion.
3. Create `src/blessing_ui_zensical/theme/mkdocs_theme.yml` extending the built-in Zensical theme.
4. Create `main.html` to inject fonts, `data-palette`, `data-motion`, `data-flair`, `blessing-zensical.css`, and `blessing-islands.js`.
5. Register the `mkdocs.themes` entry point in `pyproject.toml` and build `example/` with `zensical build`.
6. Run `audit_contrast` on all 18 mood and palette pairs, and fix any pair below WCAG AA.

<a id="MS-003"></a>
### Milestone 3: Path 3 Python-Markdown Extension

1. Implement `src/blessing_ui_zensical/manifest.py` to load and parse `components.json` into typed Python models.
2. Implement `src/blessing_ui_zensical/markdown.py` with `BlessingUIExtension` and a `BlockProcessor` for `:::bless` blocks.
3. Register the `markdown.extensions` entry point `blessing_ui` in `pyproject.toml`.
4. Write `pytest` and `hypothesis` tests for valid blocks, nested Markdown, error modes, and attribute escaping.

<a id="MS-004"></a>
### Milestone 4: Path 3 Svelte 5 Island Runtime and Wrappers

1. Implement `web/src/sync.ts` to mirror `data-md-color-scheme` to `data-theme` through one `MutationObserver`.
2. Implement `web/src/registry.ts` with lazy dynamic imports that match `components.json`.
3. Add thin Svelte adapters in `web/src/wrappers/` for `BlessTabs`, `BlessAccordion`, and `BlessSteps`.
4. Implement `web/src/runtime.ts` with `document$` subscription, `DOMContentLoaded` fallback, `createRawSnippet`, idempotent mounting, and `unmount()` cleanup.
5. Set up `web/vite.config.ts` to emit `blessing-islands.js`, `chunks/*.js`, and `blessing-zensical.css` into `theme/assets/`.
6. Write `vitest` tests for mount idempotence, navigation cleanup, error fallback, and mood synchronization.

<a id="MS-005"></a>
### Milestone 5: End-to-End Tests and Wheel Packaging

1. Add showcase pages in `example/docs/` covering all 3 moods, all 6 palettes, and all 16 v1 islands.
2. Build `example/` with `zensical build` and serve the static output in Playwright.
3. Run Playwright and `axe-core` tests across Chromium, Firefox, and WebKit for islands, navigation, no-JS fallback, and reduced motion.
4. Build the Python wheel with `uv build` and install it into a clean virtual environment without Node.
5. Run `zensical build` on `example/` inside that clean environment to make sure that the wheel works standalone.

<a id="PROOF-001"></a>
## Proof Plan

No milestone is complete until every test below passes on the latest edit.

The table below maps each contract in [Formal Contracts](#SEC-contracts) to its automated proof.

| Contract | Automated Proof | Command |
| --- | --- | --- |
| [Contract 1](#CONTRACT-001) | `audit_contrast` on all 18 mood and palette pairs plus `axe-core` on built pages | `pnpm --dir web test:e2e` |
| [Contract 2](#CONTRACT-002) | `pytest` unit suite and `hypothesis` property tests for escaping and round-trip JSON props | `uv run pytest` |
| [Contract 3](#CONTRACT-003) | `vitest` lifecycle tests plus Playwright instant-navigation mount, unmount, and chunk tests | `pnpm --dir web test` and `pnpm --dir web test:e2e` |
| [Contract 4](#CONTRACT-004) | Playwright toggle test for `data-md-color-scheme` to `data-theme` and reduced-motion test | `pnpm --dir web test:e2e` |
| Packaging | Clean venv install of built wheel followed by `zensical build` on `example/` | `uv build && uv run --isolated --with dist/*.whl zensical build -f example/zensical.toml` |
| Documentation | Spec anchor and link audit | `docgraph check .` |

Keep `tests/python/` fast with `hypothesis` fuzzing over arbitrary Markdown text and prop values. Keep `tests/web/` focused on lifecycle invariants (`mount` idempotence, zero leaks across 20 simulated `document$` transitions, and error preservation). Keep `tests/e2e/` grounded in real `zensical build` output so Zensical template or `document$` changes fail loudly before release.
