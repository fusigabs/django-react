import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

type IconProps = Omit<ComponentProps<'span'>, 'children'> & {
  /** Material Symbols name, e.g. "search", "arrow_forward" (https://fonts.google.com/icons) */
  name: string
  /** Use the filled glyph instead of the outlined one */
  filled?: boolean
}

/** UNESCO icon set: Material Symbols Outlined. Decorative by default; pass aria-label + aria-hidden={false} for a meaningful icon. */
export function Icon({ name, filled = false, className, style, ...props }: IconProps) {
  return (
    <span
      aria-hidden="true"
      data-slot="icon"
      translate="no"
      className={cn('material-symbols-outlined shrink-0 text-[1.25em] leading-none select-none', className)}
      style={{ fontVariationSettings: `'FILL' ${filled ? 1 : 0}`, ...style }}
      {...props}
    >
      {name}
    </span>
  )
}
