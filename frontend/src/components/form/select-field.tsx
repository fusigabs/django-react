import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

import { FieldLabelText } from './field-label-text'
import type { BaseFieldProps, FieldOption } from './types'
import { useFieldIds } from './use-field-ids'

type SelectFieldProps = BaseFieldProps & {
  /** Selected option value; '' shows the placeholder. */
  value: string
  onChange: (value: string) => void
  options: FieldOption[]
  placeholder?: string
}

/** Dropdown (Radix Select) with label, description and error. Option descriptions aren't shown. */
export function SelectField({
  label,
  error,
  description,
  required,
  disabled,
  id,
  name,
  className,
  value,
  onChange,
  options,
  placeholder,
}: SelectFieldProps) {
  const ids = useFieldIds({ id, error, description })

  return (
    <Field data-invalid={ids.invalid || undefined} data-disabled={disabled || undefined} className={className}>
      <FieldLabel htmlFor={ids.id}>
        <FieldLabelText required={required}>{label}</FieldLabelText>
      </FieldLabel>
      <Select value={value} onValueChange={onChange} name={name} required={required} disabled={disabled}>
        <SelectTrigger
          id={ids.id}
          className="w-full text-foreground"
          aria-invalid={ids.invalid || undefined}
          aria-describedby={ids.describedBy}
          aria-required={required || undefined}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {description && <FieldDescription id={ids.descriptionId}>{description}</FieldDescription>}
      <FieldError id={ids.errorId}>{error}</FieldError>
    </Field>
  )
}
