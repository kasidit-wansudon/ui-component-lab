import { useId, useRef, type DialogHTMLAttributes, type ReactNode } from 'react'
import { createDialog } from '../../../shared/dialog'
import type { CloseReason } from '../../../shared/types'
import { useDomEffect } from './useDomEffect'

export interface OverlayProps extends Omit<DialogHTMLAttributes<HTMLDialogElement>, 'open' | 'title' | 'onClose'> {
  open: boolean
  /** The user wants to close it. It stays open until you set `open` to false. */
  onClose?: (reason: CloseReason) => void
  title: ReactNode
  footer?: ReactNode
  /** With false only your own buttons close it. */
  dismissible?: boolean
  closeLabel?: string
}

function Overlay({
  open,
  onClose,
  title,
  footer,
  dismissible = true,
  closeLabel = 'Close',
  children,
  ...rest
}: OverlayProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const control = useRef<ReturnType<typeof createDialog>>(null)
  const latest = useRef({ onClose, dismissible })
  const titleId = useId()

  // The order matters: the newest handlers, then the dialog itself, then its state.
  useDomEffect(() => {
    latest.current = { onClose, dismissible }
  })
  useDomEffect(() => {
    const created = createDialog(dialog.current!, {
      dismissible: () => latest.current.dismissible,
      onAsk: (reason) => latest.current.onClose?.(reason),
    })
    control.current = created
    return () => created.destroy()
  }, [])
  useDomEffect(() => control.current!.sync(open))

  return (
    <dialog {...rest} ref={dialog} aria-labelledby={open ? titleId : undefined}>
      {open && (
        <div className="kl-panel" tabIndex={-1}>
          <header className="kl-header">
            <h2 id={titleId}>{title}</h2>
            {dismissible && (
              <button type="button" className="kl-close" aria-label={closeLabel} onClick={() => onClose?.('button')} />
            )}
          </header>
          <div className="kl-body">{children}</div>
          {footer ? <footer className="kl-footer">{footer}</footer> : null}
        </div>
      )}
    </dialog>
  )
}

export function Modal({ className, ...rest }: OverlayProps) {
  return <Overlay {...rest} className={['kl-dialog kl-modal', className].filter(Boolean).join(' ')} />
}

export interface DrawerProps extends OverlayProps {
  side?: 'left' | 'right'
}

export function Drawer({ side = 'right', className, ...rest }: DrawerProps) {
  return (
    <Overlay {...rest} className={['kl-dialog kl-drawer', className].filter(Boolean).join(' ')} data-side={side} />
  )
}
