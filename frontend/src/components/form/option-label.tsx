import { FieldContent, FieldDescription, FieldLabel } from '@/components/ui/field'

import type { FieldOption } from './types'

/** Label (and optional description) for one radio or checkbox option. */
export function OptionLabel({ option, controlId }: { option: FieldOption; controlId: string }) {
  const label = (
    <FieldLabel htmlFor={controlId} className="font-normal">
      {option.label}
    </FieldLabel>
  )
  if (!option.description) return label

  return (
    <FieldContent>
      {label}
      <FieldDescription id={`${controlId}-description`}>{option.description}</FieldDescription>
    </FieldContent>
  )
}
