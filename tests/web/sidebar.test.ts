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
    <div class="md-sidebar md-sidebar--primary" ${sidebarHidden ? 'hidden' : ''}></div>
  `
}

describe('desktop sidebar collapse toggle', () => {
  beforeEach(() => {
    setupDom(false)
  })

  it('mounts button in header, toggles collapsed state, and persists to localStorage', () => {
    initSidebarToggle()
    const btn = document.querySelector<HTMLButtonElement>('.bless-sidebar-toggle')
    expect(btn).toBeTruthy()
    expect(btn?.getAttribute('aria-expanded')).toBe('true')

    btn?.click()
    expect(document.documentElement.dataset.blessSidebar).toBe('collapsed')
    expect(btn?.getAttribute('aria-expanded')).toBe('false')
    expect(localStorage.getItem('bless-sidebar-collapsed')).toBe('1')

    btn?.click()
    expect(document.documentElement.dataset.blessSidebar).toBeUndefined()
    expect(btn?.getAttribute('aria-expanded')).toBe('true')
    expect(localStorage.getItem('bless-sidebar-collapsed')).toBe('0')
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
    expect(document.querySelector('.bless-sidebar-toggle')).toBeNull()

    setupDom(false)
    document.documentElement.dataset.blessSidebarToggle = 'off'
    initSidebarToggle()
    expect(document.querySelector('.bless-sidebar-toggle')).toBeNull()
  })
})
