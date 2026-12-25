import { expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { button, find, focused, press, show } from './page'
import { el } from './scene'

test('a loading button keeps the focus, says so and ignores clicks', async () => {
  const click = vi.fn()
  const outside = vi.fn()
  const { set } = show<{ loading: boolean }>(
    ({ loading }) => [el('div', { onClick: outside }, el('Button', { loading, onClick: click }, 'Save'))],
    { loading: false },
  )
  await button('Save').click()
  expect(click).toHaveBeenCalledTimes(1)

  set({ loading: true })
  await expect.element(button('Save')).toHaveAttribute('aria-busy', 'true')
  expect(focused()).toBe('Save')
  await userEvent.click(find('button'), { force: true })
  await press('{Enter}')
  expect(click).toHaveBeenCalledTimes(1)
  expect(outside).toHaveBeenCalledTimes(1)

  set({ loading: false })
  await expect.element(button('Save')).not.toHaveAttribute('aria-busy')
  await press('{Enter}')
  expect(click).toHaveBeenCalledTimes(2)
})

test('a form with a loading submit button cannot be sent a second time, not even with Enter in a field', async () => {
  const submit = vi.fn((event: Event) => event.preventDefault())
  const { set } = show<{ loading: boolean }>(
    ({ loading }) => [
      el('form', { onSubmit: submit }, el('input', { id: 'name' }), el('Button', { type: 'submit', loading }, 'Send')),
    ],
    { loading: false },
  )
  await userEvent.click(find('#name'))
  await press('{Enter}')
  expect(submit).toHaveBeenCalledTimes(1)
  set({ loading: true })
  await expect.element(button('Send')).toHaveAttribute('aria-busy')
  await press('{Enter}')
  await userEvent.click(find('button'), { force: true })
  expect(submit).toHaveBeenCalledTimes(1)
})

test('a button in a form does not send it by accident', async () => {
  const submit = vi.fn((event: Event) => event.preventDefault())
  show(() => [el('form', { onSubmit: submit }, el('Button', {}, 'Add row'))])
  await button('Add row').click()
  expect(submit).not.toHaveBeenCalled()
})

test('icons are not part of the name', async () => {
  show(() => [el('Button', { icon: [el('i', {}, '★')], iconRight: [el('i', {}, '→')] }, 'Next')])
  await expect.element(button('Next')).toBeVisible()
  expect(find('button').textContent).toBe('★Next→')
})

test('aria attributes of your own are kept', async () => {
  show(() => [el('Button', { 'aria-disabled': 'true', 'aria-busy': 'true' }, 'Save')])
  expect(find('button').ariaDisabled).toBe('true')
  expect(find('button').ariaBusy).toBe('true')
})
