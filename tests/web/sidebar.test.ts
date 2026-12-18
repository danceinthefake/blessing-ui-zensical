// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { initSidebarToggle, setSidebarCollapsed } from '../../web/src/sidebar'

function makeStorage() {
  const map = new Map<string, string>()
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, String(v)),
    removeItem: (k: string) => void map.delete(k),
    clear: () => map.clear(),
  }
}

function setupDom(sidebarHidden = false) {
  document.documentElement.removeAttribute('data-bless-sidebar')
  document.documentElement.removeAttribute('data-bless-sidebar-toggle')
  vi.stubGlobal('localStorage', makeStorage())
  document.body.innerHTML = `
    <header class="md-header">
      <nav class="md-header__inner">
        <a class="md-header__button md-logo"></a>
        <div class="md-header__title">Docs</div>
      </nav>
    </header>
    <div class="md-sidebar md-sidebar--primary" ${sidebarHidden ? 'hidden' : ''}>
      <div class="md-sidebar__inner">
        <nav class="md-nav md-nav--primary"></nav>
      </div>
    </div>
    <div class="md-content">
      <article class="md-content__inner">
        <a id="__skip" tabindex="-1"></a>
        <h1>Page</h1>
      </article>
    </div>
  `
}

describe('desktop sidebar collapse toggle', () => {
  beforeEach(() => {
    setupDom(false)
  })

  it('mounts sidebar header and reopen pill without modifying header, and persists state', () => {
    initSidebarToggle()
    expect(document.querySelector('.md-header__inner .bless-sidebar-toggle')).toBeNull()

    const collapseBtn = document.querySelector<HTMLButtonElement>('.bless-sidebar-toggle--collapse')
    const reopenBtn = document.querySelector<HTMLButtonElement>('.bless-sidebar-reopen')
    expect(collapseBtn).toBeTruthy()
    expect(reopenBtn).toBeTruthy()
    expect(collapseBtn?.getAttribute('aria-expanded')).toBe('true')
    expect(reopenBtn?.getAttribute('aria-expanded')).toBe('true')

    collapseBtn?.click()
    expect(document.documentElement.dataset.blessSidebar).toBe('collapsed')
    expect(collapseBtn?.getAttribute('aria-expanded')).toBe('false')
    expect(reopenBtn?.getAttribute('aria-expanded')).toBe('false')
    expect(localStorage.getItem('bless-sidebar-collapsed')).toBe('1')

    reopenBtn?.click()
    expect(document.documentElement.dataset.blessSidebar).toBeUndefined()
    expect(collapseBtn?.getAttribute('aria-expanded')).toBe('true')
    expect(reopenBtn?.getAttribute('aria-expanded')).toBe('true')
    expect(localStorage.getItem('bless-sidebar-collapsed')).toBe('0')
  })

  it('stays idempotent when initialized twice on the same document', () => {
    initSidebarToggle()
    initSidebarToggle()
    expect(document.querySelectorAll('.bless-sidebar-head')).toHaveLength(1)
    expect(document.querySelectorAll('.bless-sidebar-reopen-bar')).toHaveLength(1)
  })

  it('toggles on backslash key outside form fields and ignores inputs', () => {
    initSidebarToggle()
    document.dispatchEvent(new KeyboardEvent('keydown', { key: '\\', bubbles: true }))
    expect(document.documentElement.dataset.blessSidebar).toBe('collapsed')

    const input = document.createElement('input')
    document.body.append(input)
    input.dispatchEvent(new KeyboardEvent('keydown', { key: '\\', bubbles: true }))
    expect(document.documentElement.dataset.blessSidebar).toBe('collapsed')
    setSidebarCollapsed(false)
  })

  it('does not render when sidebar is hidden or opt-out is set', () => {
    setupDom(true)
    initSidebarToggle()
    expect(document.querySelector('.bless-sidebar-head')).toBeNull()
    expect(document.querySelector('.bless-sidebar-reopen-bar')).toBeNull()

    setupDom(false)
    document.documentElement.dataset.blessSidebarToggle = 'off'
    initSidebarToggle()
    expect(document.querySelector('.bless-sidebar-head')).toBeNull()
    expect(document.querySelector('.bless-sidebar-reopen-bar')).toBeNull()
  })
})
