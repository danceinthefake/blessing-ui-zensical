const STORAGE_KEY = 'bless-sidebar-collapsed'
const TOGGLE_CLASS = 'bless-sidebar-toggle'

const ICON_CLOSE =
  '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/><path d="m16 15-3-3 3-3"/></svg>'

const ICON_OPEN =
  '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/><path d="m14 9 3 3-3 3"/></svg>'

let keyListenerBound = false

export function initSidebarToggle() {
  if (document.documentElement.dataset.blessSidebarToggle === 'off') return
  const headerInner = document.querySelector<HTMLElement>('.md-header__inner')
  if (!headerInner) return

  if (!isCollapsed() && readStoredCollapsed()) {
    document.documentElement.dataset.blessSidebar = 'collapsed'
  }

  let btn = headerInner.querySelector<HTMLButtonElement>(`.${TOGGLE_CLASS}`)
  if (!hasVisibleSidebar()) {
    btn?.remove()
    return
  }

  if (!btn) {
    btn = document.createElement('button')
    btn.type = 'button'
    btn.className = `md-header__button md-icon ${TOGGLE_CLASS}`
    btn.addEventListener('click', toggleSidebar)
    const title = headerInner.querySelector('.md-header__title')
    if (title) headerInner.insertBefore(btn, title)
    else headerInner.append(btn)
  }

  syncButton(btn, isCollapsed())

  if (!keyListenerBound) {
    keyListenerBound = true
    document.addEventListener('keydown', onKeyDown)
  }
}

export function toggleSidebar() {
  if (!hasVisibleSidebar()) return
  setSidebarCollapsed(!isCollapsed())
}

export function setSidebarCollapsed(collapsed: boolean) {
  if (collapsed) {
    document.documentElement.dataset.blessSidebar = 'collapsed'
  } else {
    delete document.documentElement.dataset.blessSidebar
  }
  writeStoredCollapsed(collapsed)
  const btn = document.querySelector<HTMLButtonElement>(`.${TOGGLE_CLASS}`)
  if (btn) syncButton(btn, collapsed)
  window.dispatchEvent(new Event('resize'))
}

function onKeyDown(event: KeyboardEvent) {
  if (event.key !== '\\' || event.ctrlKey || event.metaKey || event.altKey) return
  const target = event.target
  if (target instanceof Element && target.closest('input, textarea, select, [contenteditable]')) return
  if (!hasVisibleSidebar()) return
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

function hasVisibleSidebar(): boolean {
  const sidebar = document.querySelector<HTMLElement>('.md-sidebar--primary')
  return Boolean(sidebar && !sidebar.hidden)
}

function syncButton(btn: HTMLButtonElement, collapsed: boolean) {
  btn.setAttribute('aria-expanded', String(!collapsed))
  btn.setAttribute('aria-label', collapsed ? 'Expand navigation' : 'Collapse navigation')
  btn.setAttribute('title', collapsed ? 'Show navigation (\\)' : 'Hide navigation (\\)')
  btn.innerHTML = collapsed ? ICON_OPEN : ICON_CLOSE
}
