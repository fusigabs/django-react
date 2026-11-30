import type { ComponentProps, ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'

type FormSubmitProps = Omit<ComponentProps<typeof Button>, 'type' | 'asChild'> & {
  /** Shows a spinner and disables the button, e.g. `form.processing`. */
  loading?: boolean
  /** Replaces the button content while loading, e.g. "Saving…". Defaults to the normal content. */
  loadingText?: ReactNode
}

/** Submit button for every form: disabled while loading, with a spinner in front of the label. */
export function FormSubmit({ loading = false, loadingText, disabled, children, ...props }: FormSubmitProps) {
  return (
    <Button {...props} type="submit" disabled={disabled || loading} aria-busy={loading || undefined}>
      {loading && <Spinner role="presentation" aria-hidden="true" aria-label={undefined} />}
      {loading && loadingText ? loadingText : children}
    </Button>
  )
}
