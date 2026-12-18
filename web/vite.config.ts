import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import type { Root } from 'postcss'

// Reuse the upstream mood and palette declarations even before the module loads.
function adaptSchemes(root: Root) {
  const scheme = (value: string) =>
    `:is([data-md-color-scheme${value}], :has(> body[data-md-color-scheme${value}]))`
  root.walkRules((rule) => {
    if (!rule.selector.startsWith(':root')) return
    if (rule.selector.startsWith(':root[data-palette=')) {
      rule.selector += ', .palette-samples ' + rule.selector.slice(5)
    }
    rule.selector = rule.selector
      .replace(
        ':root:not([data-theme=',
        `:root:not(${scheme('')}):not([data-theme=`,
      )
      .replace(':root[data-theme="dark"]', ':root' + scheme('="slate"'))
      .replace(':root[data-theme="golden"]', ':root' + scheme('="golden"'))
  })
}

// Zensical uses a 125% root font. Keep the library's 16px design scale
// while preserving user font preferences and Zensical's large-screen scaling.
function adaptComponents(root: Root) {
  root.walkDecls((decl) => {
    if (
      !decl.source?.input.file
        ?.replaceAll('\\', '/')
        .includes('/blessing-ui/dist/')
    )
      return
    decl.value = decl.value.replace(
      /(\d*\.?\d+)rem\b/g,
      (_, n) => String(Number(n) / 1.25) + 'rem',
    )
  })

  // These components use HTML elements also styled by .md-typeset.
  // Give their own rules precedence over the article's element selectors.
  root.walkRules((rule) => {
    const file = rule.source?.input.file?.replaceAll('\\', '/') ?? ''
    if (
      !/\/Bless(Accordion|Breadcrumb|Collapsible|CodeBlock|Descriptions|DocumentStatus|Eyecatch|FeatureGrid|Gherkin|List|ListItem|MeterGroup|NovelBox|Pagination|RecordHeader|Stat|Steps|Timeline)\.css$/.test(
        file,
      )
    )
      return
    if (
      rule.parent?.type === 'atrule' &&
      rule.parent.name.endsWith('keyframes')
    )
      return
    rule.selectors = rule.selectors.map(
      (selector) => '.bless-island[data-bless] ' + selector,
    )
  })
}

export default defineConfig({
  // Resolve preloads relative to the module under Zensical's assets directory.
  base: './',
  plugins: [svelte()],
  css: {
    postcss: {
      plugins: [
        {
          postcssPlugin: 'zensical-schemes',
          Once: adaptSchemes,
          OnceExit: adaptComponents,
        },
      ],
    },
  },
  build: {
    outDir: '../src/blessing_ui_zensical/theme/assets',
    emptyOutDir: true,
    license: { fileName: 'third-party-licenses.txt' },
    cssCodeSplit: false,
    rollupOptions: {
      input: 'src/runtime.ts',
      output: {
        entryFileNames: 'javascripts/blessing-islands.js',
        chunkFileNames: 'javascripts/chunks/[name]-[hash].js',
        assetFileNames: 'stylesheets/blessing-zensical.css',
      },
    },
  },
})
