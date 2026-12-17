import { expect, test, vi } from 'vitest'

let emit!: () => Promise<void>
window.document$ = {
  subscribe: (cb) => {
    emit = cb as typeof emit
  },
}
const observe = vi.spyOn(MutationObserver.prototype, 'observe')
const { refresh } = await import('../../web/src/runtime')
const { registry } = await import('../../web/src/registry')

test('repeated emissions mount once and release all 20 detached hosts', async () => {
  const load = vi.spyOn(registry, 'BlessBadge')
  for (let i = 0; i < 20; i++) {
    document.body.innerHTML = '<div data-bless="BlessBadge"><p>Hello</p></div>'
    const host = document.body.firstElementChild!
    await Promise.all([emit(), emit(), refresh()])
    expect(host.getAttribute('data-bless-state')).toBe('mounted')
    expect(host.textContent).toContain('Hello')
    host.remove()
    await emit()
    expect(host.innerHTML).toBe('<p>Hello</p>')
    expect(host.hasAttribute('data-bless-state')).toBe(false)
  }
  expect(load).toHaveBeenCalledTimes(20)
  load.mockRestore()
  expect(new Set(observe.mock.contexts).size).toBe(1)
})

test('failed import and malformed JSON preserve the body and report once', async () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => {})
  vi.spyOn(registry, 'BlessBadge').mockRejectedValueOnce(new Error('offline'))
  document.body.innerHTML =
    '<div data-bless="BlessBadge">One</div><div data-bless="BlessAlert" data-props="{">Two</div>'
  await refresh()
  await refresh()
  expect(document.querySelectorAll('[data-bless-state=error]')).toHaveLength(2)
  expect(document.body.textContent).toBe('OneTwo')
  expect(error).toHaveBeenCalledTimes(2)
  error.mockRestore()
})

test('scheme updates on body or root and clears to OS preference', async () => {
  const root = document.documentElement
  root.dataset.mdColorScheme = 'slate'
  await Promise.resolve()
  expect(root.dataset.theme).toBe('dark')
  document.body.dataset.mdColorScheme = 'golden'
  await Promise.resolve()
  expect(root.dataset.theme).toBe('golden')
  delete root.dataset.mdColorScheme
  delete document.body.dataset.mdColorScheme
  await Promise.resolve()
  expect(root.dataset.theme).toBeUndefined()
})

test('navigation during a lazy import leaves the detached fallback intact', async () => {
  document.body.innerHTML = '<div data-bless="BlessBadge">Pending</div>'
  const host = document.body.firstElementChild!
  const pending = refresh()
  host.remove()
  await pending
  expect(host.hasAttribute('data-bless-state')).toBe(false)
  expect(host.innerHTML).toBe('Pending')
})

test('custom islands wait in pending state until registered with a mount adapter', async () => {
  document.body.innerHTML =
    '<div data-bless="CustomWidget" data-bless-custom data-props=\'{"label":"Hi"}\'>Fallback</div>'
  const host = document.body.firstElementChild!
  await refresh()
  expect(host.getAttribute('data-bless-state')).toBe('pending')

  let disposed = false
  const { register } = await import('../../web/src/runtime')
  register('CustomWidget', {
    mount(target, props) {
      target.textContent = String(props.label)
      return () => {
        disposed = true
      }
    },
  })
  await new Promise((r) => setTimeout(r, 10))
  expect(host.getAttribute('data-bless-state')).toBe('mounted')
  expect(host.textContent).toBe('Hi')
  host.remove()
  await emit()
  expect(disposed).toBe(true)
})
