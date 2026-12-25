# ui-component-lab

Seven components for React and for Vue 3 that look and behave the same, because the difficult half is written once.

![The same invoice list in React and in Vue, with an open menu](docs/lab.png)

Two libraries that promise to be twins drift apart with the first bug that is fixed on one side only. Here two things hold them together:

- **The behaviour is shared.** Focus, keys, positions and everything the browser does on its own are plain TypeScript in `shared/`. The React and Vue files only render elements and keep state.
- **The tests are shared.** Every test in `contract/` is written once and runs in Chrome against both packages. A further one compares the elements that React and Vue make, attribute by attribute.

| | |
|---|---|
| `Button` | primary, secondary, ghost, danger, link; xs to lg; loading |
| `Badge` | success, warning, error, info, neutral |
| `Modal`, `Drawer` | on the native `<dialog>` |
| `Dropdown` | button with a menu, on the native popover |
| `Tabs` | with a moving line |
| `Tooltip` | for mouse and keyboard |

## Install

The packages are not on npm, and npm cannot install a subfolder of a Git repository, so you build the two files yourself. This needs Node 22 or newer.

```bash
git clone https://github.com/kasidit-wansudon/ui-component-lab
cd ui-component-lab
npm install
npm run tarballs
```

Then, in your project, one of:

```bash
npm install ../ui-component-lab/kasidit-ui-react-0.2.0.tgz   # React 18 or 19
npm install ../ui-component-lab/kasidit-ui-vue-0.2.0.tgz     # Vue 3.5
```

## React

```tsx
import { useState } from 'react'
import { Badge, Button, Dropdown, Modal } from '@kasidit/ui-react'
import '@kasidit/ui-react/style.css'

export default function Invoice() {
  const [confirm, setConfirm] = useState(false)
  const [deleting, setDeleting] = useState(false)

  async function remove() {
    setDeleting(true)
    await new Promise((done) => setTimeout(done, 1000)) // your request
    setDeleting(false)
    setConfirm(false)
  }

  return (
    <>
      <Badge variant="success">Paid</Badge>
      <Dropdown
        label="Actions"
        items={[
          { id: 'print', label: 'Print' },
          { id: 'delete', label: 'Delete', danger: true },
        ]}
        onSelect={(id) => (id === 'delete' ? setConfirm(true) : window.print())}
      />
      <Modal
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Delete the invoice?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirm(false)}>Cancel</Button>
            <Button variant="danger" loading={deleting} onClick={remove}>Delete</Button>
          </>
        }
      >
        This cannot be undone.
      </Modal>
    </>
  )
}
```

## Vue

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Badge, Button, Dropdown, Modal } from '@kasidit/ui-vue'
import '@kasidit/ui-vue/style.css'

const confirm = ref(false)
const deleting = ref(false)
const items = [
  { id: 'print', label: 'Print' },
  { id: 'delete', label: 'Delete', danger: true },
]

function choose(id: string) {
  if (id === 'delete') confirm.value = true
  else window.print()
}

async function remove() {
  deleting.value = true
  await new Promise((done) => setTimeout(done, 1000)) // your request
  deleting.value = confirm.value = false
}
</script>

<template>
  <Badge variant="success">Paid</Badge>
  <Dropdown label="Actions" :items="items" @select="choose" />
  <Modal v-model:open="confirm" title="Delete the invoice?">
    This cannot be undone.
    <template #footer>
      <Button variant="secondary" @click="confirm = false">Cancel</Button>
      <Button variant="danger" :loading="deleting" @click="remove">Delete</Button>
    </template>
  </Modal>
</template>
```

`npm run dev` in this repository opens a larger example with both versions side by side. Its sources are in `lab/`.

## Props

What is `ReactNode` in React is a slot of the same name in Vue. Other attributes go to the element: the button, the dialog, the outer `div` of the tabs.

| | | |
|---|---|---|
| `Button` | `variant`, `size`, `full` | `'primary'`, `'md'`, `false` |
| | `loading` | Shows a spinner and ignores clicks and form submits. It is not `disabled`, because a button that gets disabled loses the focus. |
| | `icon`, `iconRight` | Node or slot |
| `Badge` | `variant` | `'neutral'` |
| `Modal`, `Drawer` | `open`, `title`, `footer` | `title` is required: it names the dialog for screen readers. |
| | `onClose(reason)` / `@close` | `'escape'`, `'backdrop'` or `'button'`. The dialog stays open until you change `open`. In Vue `v-model:open` changes it at once; take `:open` and `@close` to decide yourself. |
| | `dismissible` | `true`. With `false` only your own buttons close it. |
| | `closeLabel` | `'Close'` |
| | `data-autofocus` | On an element inside: it gets the focus first. |
| `Drawer` | `side` | `'right'` |
| `Dropdown` | `label`, `items`, `onSelect(id)` / `@select` | Items are `{ id, label, disabled?, danger? }`. `variant` and `size` as for `Button`. |
| `Tabs` | `label`, `items` | Items are `{ id, label, disabled? }`. The content is `content` of the item in React, the slot `#id` in Vue. |
| | `value`, `defaultValue`, `onChange(id)` / `v-model` | Without `value` the component remembers the tab. |
| `Tooltip` | `text` | Around one element that can have the focus |

Colours and corners are CSS variables on `:root` (`--color-primary`, `--radius-md`; the list is at the top of `style.css`). All styles are in a cascade layer, so any rule outside a layer wins without `!important`.

## What the shared part takes care of

Native `<dialog>` and popovers do most of the work. These are the gaps that needed code, each with a test:

- Chrome closes a dialog at the second Escape in a row, even if the application said no.
- Marking text in a field and letting go of the mouse outside counts as a click on the backdrop.
- Cancelling a file chooser inside a dialog sends the dialog a `cancel` event.
- A dialog that a parent removes while it is open leaves the focus nowhere.
- A menu that was opened by a button closes and opens again when the button is pressed a second time.
- A dialog opened from a menu has to return the focus to the menu's button, not to the item that is gone.
- Escape on a tooltip or menu inside a dialog must not close the dialog as well.

## Limits

- Needs browsers with the popover API, `:has()` and CSS nesting: Chrome and Edge 120, Safari 17.2, Firefox 125 or newer.
- A reset that is not in a layer, like normalize.css or Tailwind 3, wins too and takes the padding off the buttons. Import it into a layer that comes first.
- Safari does not focus a button that is clicked with the mouse. A dialog opened that way returns the focus to the page there; opened with the keyboard or from a `Dropdown`, it returns to the button.
- When the element that opened a dialog is gone afterwards, like a deleted row, the focus falls to the page. Only the application knows a better place.
- The content of a closed Modal or Drawer is not kept. Keep form values outside if they have to survive.
- No dark theme, no closing animation, no submenus.
- There is no Accordion on purpose: `<details name="group">` does it without a library. Things that are a few lines of CSS, like cards or skeletons, are not here either.

## Tests

```bash
npm test            # needs Chrome or Chromium (CHROME_PATH=/path/to/chrome names one)
npm run typecheck
```

The shared tests run twice, once per package, React in `StrictMode`. Then every sample is compared between the two, hydrated from server-rendered HTML and checked with axe. By hand, not in the normal run, the React half also passes on React 18.3, and everything passes in Playwright's Firefox 162. In its WebKit 27.2 only the tests fail that expect the focus on a clicked button (see Limits). Safari itself, phones and screen readers have not been tested.

To add a component, write it in both packages and add a sample to `contract/parity/parity.test.ts`. The tests fail as long as one of the two is missing.

## License

[MIT](LICENSE)
