export function syncTheme() {
  const root = document.documentElement
  const body = document.body
  function update() {
    const scheme = body.dataset.mdColorScheme ?? root.dataset.mdColorScheme
    if (!scheme) delete root.dataset.theme
    else
      root.dataset.theme =
        scheme === 'slate' ? 'dark' : scheme === 'golden' ? 'golden' : 'light'
  }
  const observer = new MutationObserver(update)
  for (const target of [root, body]) {
    observer.observe(target, { attributeFilter: ['data-md-color-scheme'] })
  }
  update()
  return observer
}
