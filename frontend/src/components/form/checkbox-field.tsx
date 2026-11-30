import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldContent, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'

import { FieldLabelText } from './field-label-text'
import type { BaseFieldProps } from './types'
import { useFieldIds } from './use-field-ids'

type CheckboxFieldProps = BaseFieldProps & {
  checked: boolean
  onChange: (checked: boolean) => void
}

/** A single true/false checkbox, label on the right, with description and error. */
export function CheckboxField({
  label,
  error,
  description,
  required,
  disabled,
  id,
  name,
  className,
  checked,
  onChange,
}: CheckboxFieldProps) {
  const ids = useFieldIds({ id, error, description })

  return (
    <Field
      orientation="horizontal"
      data-invalid={ids.invalid || undefined}
      data-disabled={disabled || undefined}
      className={className}
    >
      <Checkbox
        id={ids.id}
        name={name}
        checked={checked}
        onCheckedChange={(state) => onChange(state === true)}
        required={required}
        disabled={disabled}
        aria-invalid={ids.invalid || undefined}
        aria-describedby={ids.describedBy}
      />
      <FieldContent>
        <FieldLabel htmlFor={ids.id}>
          <FieldLabelText required={required}>{label}</FieldLabelText>
        </FieldLabel>
        {description && <FieldDescription id={ids.descriptionId}>{description}</FieldDescription>}
        <FieldError id={ids.errorId}>{error}</FieldError>
      </FieldContent>
    </Field>
  )
}
