# ui-component-lab

Shared UI component library for Vue 3 and React 18. Built with Storybook 8. Published as separate npm packages for each framework.

[![Storybook](https://img.shields.io/badge/Storybook-8-pink)](https://storybook.js.org)
[![Vue](https://img.shields.io/badge/Vue-3-green)](https://vuejs.org)
[![React](https://img.shields.io/badge/React-18-blue)](https://react.dev)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## Packages

| Package | Framework | npm |
|---------|-----------|-----|
| `@kasidit/ui-vue` | Vue 3 | `npm install @kasidit/ui-vue` |
| `@kasidit/ui-react` | React 18 | `npm install @kasidit/ui-react` |

## Component Catalogue

| Component | Description |
|-----------|-------------|
| `Button` | Primary, secondary, ghost, danger. Sizes: sm, md, lg |
| `Badge` | Status badge: success, warning, error, info, neutral |
| `Card` | Container with header, body, footer slots |
| `Modal` / `Dialog` | Overlay dialog with backdrop |
| `Drawer` | Side panel (left/right) |
| `Tabs` | Horizontal tabs with animated indicator |
| `Accordion` | Collapsible sections |
| `Avatar` | Image with fallback initials |
| `Spinner` | Loading spinner (sizes) |
| `Alert` | Dismissible alert banner |
| `Tooltip` | Hover tooltip |
| `Dropdown` | Trigger + floating menu |
| `Tag` / `Chip` | Removable tag |
| `ProgressBar` | Horizontal progress indicator |
| `Skeleton` | Loading skeleton (text, rect, circle) |
| `EmptyState` | Empty data placeholder with icon + CTA |

## Vue 3 Usage

```bash
npm install @kasidit/ui-vue
```

```vue
<script setup>
import { Button, Badge, Modal } from '@kasidit/ui-vue'
</script>

<template>
  <Button variant="primary" size="md" :loading="saving" @click="save">
    Save Changes
  </Button>

  <Badge variant="success">Active</Badge>

  <Modal v-model:open="showModal" title="Confirm">
    <p>Are you sure?</p>
    <template #footer>
      <Button @click="showModal = false">Cancel</Button>
      <Button variant="danger" @click="confirm">Delete</Button>
    </template>
  </Modal>
</template>
```

## React Usage

```bash
npm install @kasidit/ui-react
```

```tsx
import { Button, Badge, Modal } from '@kasidit/ui-react'

export function MyComponent() {
  return (
    <>
      <Button variant="primary" size="md" loading={saving} onClick={save}>
        Save Changes
      </Button>
      <Badge variant="success">Active</Badge>
    </>
  )
}
```

## Button Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `variant` | `'primary'\|'secondary'\|'ghost'\|'danger'\|'link'` | `'primary'` | |
| `size` | `'xs'\|'sm'\|'md'\|'lg'` | `'md'` | |
| `loading` | `boolean` | `false` | Spinner + disabled |
| `disabled` | `boolean` | `false` | |
| `icon` | `string` | | Icon before label |
| `iconRight` | `string` | | Icon after label |
| `full` | `boolean` | `false` | Full width |

## Design Tokens

```css
:root {
  --color-primary: #3B82F6;
  --color-primary-hover: #2563EB;
  --color-danger: #EF4444;
  --color-success: #10B981;
  --color-warning: #F59E0B;
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
}
```

## Project Structure

```
ui-component-lab/
├── packages/
│   ├── ui-vue/
│   │   ├── src/
│   │   │   ├── components/
│   │   │   └── index.ts
│   │   └── package.json
│   └── ui-react/
│       ├── src/
│       │   ├── components/
│       │   └── index.ts
│       └── package.json
├── .storybook/
│   ├── main.ts
│   └── preview.ts
└── shared/
    └── tokens.css
```

## Contributing: Add a Component

```bash
# Scaffold new component (both frameworks)
npm run generate:component MyButton
# Creates: packages/ui-vue/src/components/MyButton/
#          packages/ui-react/src/components/MyButton/
```

## Related Projects

- [vue3-admin-kit](https://github.com/kasidit-wansudon/vue3-admin-kit)
- [react-dashboard-kit](https://github.com/kasidit-wansudon/react-dashboard-kit)

## License

MIT
