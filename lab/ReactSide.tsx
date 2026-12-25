import { useState } from 'react'
import { Badge, Button, Drawer, Dropdown, Modal, Tabs, Tooltip } from '../packages/ui-react/src/index'
import { actions, invoices as all, pause, tabs, tone } from './invoices'

export default function ReactSide() {
  const [invoices, setInvoices] = useState(all)
  const [chosen, setChosen] = useState(all[0]!)
  const [open, setOpen] = useState<string>()
  const [deleting, setDeleting] = useState(false)

  async function remove() {
    setDeleting(true)
    await pause()
    setInvoices(invoices.filter((invoice) => invoice !== chosen))
    setDeleting(false)
    setOpen(undefined)
  }

  const contents = {
    summary: (
      <dl>
        <dt>Customer</dt>
        <dd>{chosen.customer}</dd>
        <dt>Total</dt>
        <dd>{chosen.total}</dd>
      </dl>
    ),
    note: <textarea aria-label="Note" rows={5} />,
  }

  return (
    <>
      <h1>React</h1>
      <Tooltip text="Brings deleted invoices back">
        <Button size="sm" onClick={() => setInvoices(all)}>
          Reset
        </Button>
      </Tooltip>
      <ul>
        {invoices.map((invoice) => (
          <li key={invoice.number}>
            <span>{invoice.number}</span>
            <Badge variant={tone[invoice.state]}>{invoice.state}</Badge>
            <Dropdown
              label="Actions"
              size="sm"
              items={actions}
              onSelect={(id) => {
                setChosen(invoice)
                setOpen(id)
              }}
            />
          </li>
        ))}
      </ul>

      <Drawer open={open === 'details'} onClose={() => setOpen(undefined)} title={`Invoice ${chosen.number}`}>
        <Tabs label="Invoice" items={tabs.map((tab) => ({ ...tab, content: contents[tab.id as 'note'] }))} />
      </Drawer>

      <Modal
        open={open === 'delete'}
        onClose={() => setOpen(undefined)}
        dismissible={!deleting}
        title={`Delete invoice ${chosen.number}?`}
        footer={
          <>
            <Button variant="secondary" disabled={deleting} onClick={() => setOpen(undefined)}>
              Cancel
            </Button>
            <Button variant="danger" loading={deleting} onClick={remove}>
              Delete
            </Button>
          </>
        }
      >
        {chosen.customer} will not see it any more.
      </Modal>
    </>
  )
}
