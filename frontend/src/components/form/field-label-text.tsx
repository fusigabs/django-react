import type { ReactNode } from 'react'

/** Label content plus a visual required marker. Screen readers get `required` from the control. */
export function FieldLabelText({ children, required }: { children: ReactNode; required?: boolean }) {
  return (
    <span>
      {children}
      {required && (
        <span aria-hidden="true" className="ms-0.5 text-destructive">
          *
        </span>
      )}
    </span>
  )
}
