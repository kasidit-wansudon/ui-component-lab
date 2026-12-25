import type { HTMLAttributes } from 'react'
import type { BadgeVariant } from '../../../shared/types'

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
}

export function Badge({ variant = 'neutral', className, ...rest }: BadgeProps) {
  return <span {...rest} className={['kl-badge', className].filter(Boolean).join(' ')} data-variant={variant} />
}
