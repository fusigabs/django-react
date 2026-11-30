import type { ComponentProps } from 'react'

import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

import { FieldLabelText } from './field-label-text'
import type { BaseFieldProps } from './types'
import { useFieldIds } from './use-field-ids'

type InputFieldProps = BaseFieldProps &
  Omit<ComponentProps<'input'>, keyof BaseFieldProps | 'value' | 'onChange' | 'children'> & {
    value: string
    onChange: (value: string) => void
  }

/** Text-like input with label, description and error. Extra props (type, placeholder, …) go to the <input>. */
export function InputField({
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
  ...inputProps
}: InputFieldProps) {
  const ids = useFieldIds({ id, error, description })

  return (
    <Field data-invalid={ids.invalid || undefined} data-disabled={disabled || undefined} className={className}>
      <FieldLabel htmlFor={ids.id}>
        <FieldLabelText required={required}>{label}</FieldLabelText>
      </FieldLabel>
      <Input
        {...inputProps}
        id={ids.id}
        name={name}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        disabled={disabled}
        className="text-foreground"
        aria-invalid={ids.invalid || undefined}
        aria-describedby={ids.describedBy}
      />
      {description && <FieldDescription id={ids.descriptionId}>{description}</FieldDescription>}
      <FieldError id={ids.errorId}>{error}</FieldError>
    </Field>
  )
}
