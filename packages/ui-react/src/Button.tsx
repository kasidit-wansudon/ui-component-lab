import { forwardRef, type ButtonHTMLAttributes, type MouseEvent, type ReactNode } from 'react'
import type { ButtonSize, ButtonVariant } from '../../../shared/types'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  /** Shows a spinner and ignores clicks, but keeps the focus, which a disabled button would lose. */
  loading?: boolean
  icon?: ReactNode
  iconRight?: ReactNode
  /** As wide as its container. */
  full?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', loading = false, icon, iconRight, full, className, onClick, children, ...rest },
  ref,
) {
  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    if (!loading) return onClick?.(event)
    event.preventDefault() // no second submit, not even with Enter in a field
    event.stopPropagation()
  }

  return (
    <button
      type="button"
      {...rest}
      ref={ref}
      className={['kl-button', className].filter(Boolean).join(' ')}
      data-variant={variant}
      data-size={size}
      data-full={full ? '' : undefined}
      aria-busy={loading || rest['aria-busy']}
      aria-disabled={loading || rest['aria-disabled']}
      onClick={handleClick}
    >
      {loading ? <span className="kl-spinner" /> : icon ? <span className="kl-icon" aria-hidden="true">{icon}</span> : null}
      {children}
      {iconRight ? <span className="kl-icon" aria-hidden="true">{iconRight}</span> : null}
    </button>
  )
})
