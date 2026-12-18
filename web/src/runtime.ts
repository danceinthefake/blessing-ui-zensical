import './bridge.css'
import { createRawSnippet, mount, unmount, type Component } from 'svelte'
import { registry } from './registry'
import { initSidebarToggle } from './sidebar'
import { syncTheme } from './sync'

type IslandLoader = () => Promise<{ default: unknown }>
type CustomCleanup = () => void | Promise<void>
type CustomAdapter = {
  mount(target: HTMLElement, props: Record<string, unknown>, bodyHtml: string): CustomCleanup | void
}
type RegisteredIsland = IslandLoader | CustomAdapter

interface BlessingIslandsApi {
  register(name: string, entry: RegisteredIsland): void
  refresh(): Promise<void>
}

declare global {
  interface Window {
    document$?: { subscribe(callback: () => void): unknown }
    BlessingIslands?: BlessingIslandsApi
  }
}

const customRegistry = new Map<string, RegisteredIsland>()
const active = new Map<HTMLElement, { dispose: () => void; fallback: string }>()

export function register(name: string, entry: RegisteredIsland) {
  customRegistry.set(name, entry)
  const candidates = document.querySelectorAll<HTMLElement>(
    '[data-bless][data-bless-state="pending"], [data-bless][data-bless-state="error"]',
  )
  for (const host of candidates) {
    if (host.dataset.bless === name) {
      delete host.dataset.blessState
    }
  }
  void refresh()
}

export async function refresh() {
  for (const [host, { dispose, fallback }] of active) {
    if (host.isConnected) continue
    active.delete(host)
    dispose()
    host.innerHTML = fallback
    delete host.dataset.blessState
  }
  const hosts = document.querySelectorAll<HTMLElement>(
    '[data-bless]:not([data-bless-state])',
  )
  await Promise.all(Array.from(hosts, activate))
}

async function activate(host: HTMLElement) {
  const name = host.dataset.bless!
  const entry = resolveEntry(name)
  if (!entry && host.dataset.blessCustom !== undefined) {
    host.dataset.blessState = 'pending'
    return
  }
  host.dataset.blessState = 'loading'
  const fallback = host.innerHTML
  try {
    if (!entry) throw new Error('Unknown component')
    const props = JSON.parse(host.dataset.props ?? '{}') as Record<string, unknown>

    if (typeof entry !== 'function') {
      host.querySelector(':scope > [data-bless-fallback]')?.remove()
      const html = host.innerHTML.trim()
      host.replaceChildren()
      const cleanup = entry.mount(host, props, html)
      active.set(host, {
        dispose: () => {
          if (typeof cleanup === 'function') void cleanup()
        },
        fallback,
      })
      host.dataset.blessState = 'mounted'
      return
    }

    const module = await entry()
    if (!host.isConnected) {
      delete host.dataset.blessState
      return
    }

    host.querySelector(':scope > [data-bless-fallback]')?.remove()
    const html = host.innerHTML.trim()
    if (html) props.children = bodySnippet(name, host, html)
    host.replaceChildren()
    const instance = mount(module.default as Component, { target: host, props })
    active.set(host, { dispose: () => void unmount(instance), fallback })
    host.dataset.blessState = 'mounted'
  } catch (error) {
    if (host.innerHTML !== fallback) host.innerHTML = fallback
    host.dataset.blessState = 'error'
    console.error(`[blessing-ui] ${name}`, error)
  }
}

function resolveEntry(name: string): RegisteredIsland | undefined {
  if (customRegistry.has(name)) return customRegistry.get(name)
  if (Object.hasOwn(registry, name)) {
    return registry[name as keyof typeof registry] as IslandLoader
  }
  return undefined
}

function bodySnippet(name: string, host: HTMLElement, html: string) {
  const inline = ['BlessBadge', 'BlessGlossary', 'BlessSpoiler'].includes(name)
  const tag = inline ? 'span' : 'div'
  const only = host.childElementCount === 1 && host.firstElementChild
  const content = inline && only && only.tagName === 'P' ? only.innerHTML : html
  return createRawSnippet(() => ({
    render: () => `<${tag} class="bless-body">${content}</${tag}>`,
  }))
}

function start() {
  syncTheme()
  initSidebarToggle()
  window.BlessingIslands = { register, refresh }
  window.document$?.subscribe(() => {
    initSidebarToggle()
    return refresh()
  })
  void refresh()
}

if (document.readyState === 'loading')
  document.addEventListener('DOMContentLoaded', start, { once: true })
else start()
