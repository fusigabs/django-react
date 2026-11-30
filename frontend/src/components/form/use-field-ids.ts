import { useId } from 'react'

/** IDs and ARIA wiring shared by every field: control id, description id, error id. */
export function useFieldIds({
  id,
  error,
  description,
}: {
  id?: string
  error?: string
  description?: unknown
}) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  const descriptionId = description ? `${fieldId}-description` : undefined
  const errorId = error ? `${fieldId}-error` : undefined
  const describedBy = [descriptionId, errorId].filter(Boolean).join(' ') || undefined

  return { id: fieldId, descriptionId, errorId, describedBy, invalid: Boolean(error) }
}
