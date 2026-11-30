import type { ReactNode } from 'react'

/** One choice in a select, radio group or checkbox group. `value` must be non-empty. */
export type FieldOption = {
  value: string
  label: ReactNode
  /** Shown under the label (radio and checkbox groups only). */
  description?: ReactNode
  disabled?: boolean
}

/** Props every field component accepts. */
export type BaseFieldProps = {
  label: ReactNode
  /** Error message, e.g. `form.errors.email` from Inertia's useForm. */
  error?: string
  /** Help text shown with the field. */
  description?: ReactNode
  /** Marks the control required and shows a `*` after the label. */
  required?: boolean
  disabled?: boolean
  /** Control id. Generated when omitted. */
  id?: string
  name?: string
  /** Classes for the outer wrapper. */
  className?: string
}

/** Combobox options need a text label so they can be searched. */
export type ComboboxOption = FieldOption & { label: string }
