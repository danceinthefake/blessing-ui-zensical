import './bridge.css'
import { createRawSnippet, mount, unmount, type Component } from 'svelte'
import { registry } from './registry'
import { syncTheme } from './sync'

type IslandLoader = () => Promise<{ default: unknown }>

interface BlessingIslandsApi {
  register(name: string, loader: IslandLoader): void
  refresh(): Promise<void>
}

declare global {
  interface Window {
    document$?: { subscribe(callback: () => void): unknown }
    BlessingIslands?: BlessingIslandsApi
  }
}

const customRegistry = new Map<string, IslandLoader>()
const active = new Map<HTMLElement, { instance: object; fallback: string }>()

export function register(name: string, loader: IslandLoader) {
  customRegistry.set(name, loader)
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
  for (const [host, { instance, fallback }] of active) {
    if (host.isConnected) continue
    active.delete(host)
    void unmount(instance)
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
  const loader = resolveLoader(name)
  if (!loader && host.dataset.blessCustom !== undefined) {
    host.dataset.blessState = 'pending'
    return
  }
  host.dataset.blessState = 'loading'
  const fallback = host.innerHTML
  try {
    if (!loader) throw new Error('Unknown component')
    const props = JSON.parse(host.dataset.props ?? '{}')
    const module = await loader()
    if (!host.isConnected) {
      delete host.dataset.blessState
      return
    }

    host.querySelector(':scope > [data-bless-fallback]')?.remove()
    const html = host.innerHTML.trim()
    if (html) props.children = bodySnippet(name, host, html)
    host.replaceChildren()
    const instance = mount(module.default as Component, { target: host, props })
    active.set(host, { instance, fallback })
    host.dataset.blessState = 'mounted'
  } catch (error) {
    if (host.innerHTML !== fallback) host.innerHTML = fallback
    host.dataset.blessState = 'error'
    console.error(`[blessing-ui] ${name}`, error)
  }
}

function resolveLoader(name: string): IslandLoader | undefined {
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
  window.BlessingIslands = { register, refresh }
  window.document$?.subscribe(refresh)
  void refresh()
}

if (document.readyState === 'loading')
  document.addEventListener('DOMContentLoaded', start, { once: true })
else start()
