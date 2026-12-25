export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'link'
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg'
export type BadgeVariant = 'success' | 'warning' | 'error' | 'info' | 'neutral'

/** What the user did to close a Modal or Drawer. */
export type CloseReason = 'escape' | 'backdrop' | 'button'

export interface MenuItem {
  id: string
  label: string
  /** Can be reached with the keyboard, so that it is known to exist, but not chosen. */
  disabled?: boolean
  danger?: boolean
}

export interface TabItem {
  id: string
  label: string
  disabled?: boolean
}

/** The tab to show: the wanted one, or the first usable one if that is missing or disabled. */
export function activeTab(items: readonly TabItem[], wanted: string | undefined): string | undefined {
  const usable = items.filter((item) => !item.disabled)
  return (usable.find((item) => item.id === wanted) ?? usable[0])?.id
}
