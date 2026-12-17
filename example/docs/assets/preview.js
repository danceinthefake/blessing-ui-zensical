// Keep preview settings across instant navigation. A reload resets the lab.
;(() => {
  const root = document.documentElement
  const initialPalette = root.dataset.palette
  const form = document.createElement('form')
  form.className = 'preview-panel'
  form.setAttribute('aria-label', 'Preview settings')
  form.innerHTML = `
    <label>Width
      <select name="size">
        <option value="100%">Full width</option>
        <option value="480px">480 px</option>
        <option value="320px">320 px</option>
      </select>
    </label>
    <label>Palette
      <select name="palette">
        <option>megumi</option><option>utaha</option><option>izumi</option>
        <option>michiru</option><option>eriri</option><option>tomoya</option>
      </select>
    </label>
    <label><input type="checkbox" name="bounds"> Show outlines</label>
    <button type="reset">Reset</button>`
  const { size, palette, bounds } = form.elements
  for (const option of palette.options) {
    option.defaultSelected = option.value === initialPalette
  }

  function update() {
    root.dataset.palette = form.isConnected ? palette.value : initialPalette
    root.style.setProperty('--preview-width', size.value)
    root.classList.toggle('preview-outlines', bounds.checked)
  }

  function attach() {
    document.querySelector('.preview-tools')?.append(form)
    update()
  }

  form.addEventListener('change', update)
  form.addEventListener('reset', () => requestAnimationFrame(update))
  if (window.document$) window.document$.subscribe(attach)
  attach()
})()
