const STORAGE_KEY = 'bless-sidebar-collapsed'
const HEAD_CLASS = 'bless-sidebar-head'
const REOPEN_BAR_CLASS = 'bless-sidebar-reopen-bar'
const TOGGLE_CLASS = 'bless-sidebar-toggle'
const COLLAPSE_CLASS = 'bless-sidebar-toggle--collapse'
const REOPEN_CLASS = 'bless-sidebar-reopen'

const ICON_CLOSE =
  '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/><path d="m16 15-3-3 3-3"/></svg>'

const ICON_OPEN =
  '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/><path d="m14 9 3 3-3 3"/></svg>'

let keyListenerBound = false

export function initSidebarToggle() {
  if (document.documentElement.dataset.blessSidebarToggle === 'off') {
    removeControls()
    return
  }

  if (!isCollapsed() && readStoredCollapsed()) {
    document.documentElement.dataset.blessSidebar = 'collapsed'
  }

  const sidebar = findVisibleSidebar()
  if (!sidebar) {
    removeControls()
    return
  }

  mountSidebarHead(sidebar)
  mountReopenBar()
  syncButtons(isCollapsed())

  if (!keyListenerBound) {
    keyListenerBound = true
    document.addEventListener('keydown', onKeyDown)
  }
}

export function toggleSidebar() {
  if (!findVisibleSidebar()) return
  const fromToggle = Boolean(document.activeElement?.classList.contains(TOGGLE_CLASS))
  setSidebarCollapsed(!isCollapsed(), fromToggle)
}

export function setSidebarCollapsed(collapsed: boolean, moveFocus = false) {
  if (collapsed) {
    document.documentElement.dataset.blessSidebar = 'collapsed'
  } else {
    delete document.documentElement.dataset.blessSidebar
  }
  writeStoredCollapsed(collapsed)
  syncButtons(collapsed)
  if (moveFocus) {
    const selector = collapsed ? `.${REOPEN_CLASS}` : `.${COLLAPSE_CLASS}`
    document.querySelector<HTMLButtonElement>(selector)?.focus({ preventScroll: true })
  }
  window.dispatchEvent(new Event('resize'))
}

function mountSidebarHead(sidebar: HTMLElement) {
  const host = sidebar.querySelector<HTMLElement>('.md-sidebar__inner') ?? sidebar
  if (host.querySelector(`.${HEAD_CLASS}`)) return

  const head = document.createElement('div')
  head.className = HEAD_CLASS

  const label = document.createElement('span')
  label.className = `${HEAD_CLASS}__label`
  label.textContent = 'Menu'

  const btn = document.createElement('button')
  btn.type = 'button'
  btn.className = `${TOGGLE_CLASS} ${COLLAPSE_CLASS}`
  btn.innerHTML = ICON_CLOSE
  btn.addEventListener('click', () => setSidebarCollapsed(true, true))

  head.append(label, btn)
  host.prepend(head)
}

function mountReopenBar() {
  const content =
    document.querySelector<HTMLElement>('.md-content__inner') ??
    document.querySelector<HTMLElement>('.md-content')
  if (!content || content.querySelector(`.${REOPEN_BAR_CLASS}`)) return

  const bar = document.createElement('div')
  bar.className = REOPEN_BAR_CLASS

  const btn = document.createElement('button')
  btn.type = 'button'
  btn.className = `${TOGGLE_CLASS} ${REOPEN_CLASS}`
  btn.innerHTML = `${ICON_OPEN}<span>Show menu</span>`
  btn.addEventListener('click', () => setSidebarCollapsed(false, true))

  bar.append(btn)
  const skip = content.querySelector(':scope > #__skip')
  if (skip) skip.after(bar)
  else content.prepend(bar)
}

function removeControls() {
  document.querySelectorAll(`.${HEAD_CLASS}, .${REOPEN_BAR_CLASS}`).forEach((el) => el.remove())
}

function onKeyDown(event: KeyboardEvent) {
  if (event.key !== '\\' || event.ctrlKey || event.metaKey || event.altKey) return
  const target = event.target
  if (target instanceof Element && target.closest('input, textarea, select, [contenteditable]')) return
  if (!findVisibleSidebar()) return
  event.preventDefault()
  toggleSidebar()
}

function isCollapsed(): boolean {
  return document.documentElement.dataset.blessSidebar === 'collapsed'
}

function readStoredCollapsed(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

function writeStoredCollapsed(collapsed: boolean) {
  try {
    localStorage.setItem(STORAGE_KEY, collapsed ? '1' : '0')
  } catch {
    // Storage blocked
  }
}

function findVisibleSidebar(): HTMLElement | null {
  const sidebar = document.querySelector<HTMLElement>('.md-sidebar--primary')
  return sidebar && !sidebar.hidden ? sidebar : null
}

function syncButtons(collapsed: boolean) {
  const collapseBtn = document.querySelector<HTMLButtonElement>(`.${COLLAPSE_CLASS}`)
  if (collapseBtn) {
    collapseBtn.setAttribute('aria-expanded', String(!collapsed))
    collapseBtn.setAttribute('aria-label', 'Collapse navigation')
    collapseBtn.setAttribute('title', 'Hide navigation (\\)')
  }
  const reopenBtn = document.querySelector<HTMLButtonElement>(`.${REOPEN_CLASS}`)
  if (reopenBtn) {
    reopenBtn.setAttribute('aria-expanded', String(!collapsed))
    reopenBtn.setAttribute('aria-label', 'Expand navigation')
    reopenBtn.setAttribute('title', 'Show navigation (\\)')
  }
}
