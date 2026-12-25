import type { BadgeVariant, MenuItem } from '../shared/types'

export interface Invoice {
  number: string
  customer: string
  total: string
  state: 'Paid' | 'Open' | 'Overdue'
}

export const invoices: Invoice[] = [
  { number: '2026-041', customer: 'Bakery', total: '1,250.00', state: 'Paid' },
  { number: '2026-042', customer: 'Bicycle shop', total: '380.00', state: 'Open' },
  { number: '2026-043', customer: 'School', total: '2,100.00', state: 'Overdue' },
]
export const tone: Record<Invoice['state'], BadgeVariant> = { Paid: 'success', Open: 'info', Overdue: 'error' }
export const actions: MenuItem[] = [
  { id: 'details', label: 'Details' },
  { id: 'remind', label: 'Send a reminder', disabled: true },
  { id: 'delete', label: 'Delete', danger: true },
]
export const tabs = [
  { id: 'summary', label: 'Summary' },
  { id: 'note', label: 'Note' },
]
/** Stands in for a request. */
export const pause = () => new Promise((done) => setTimeout(done, 1200))
