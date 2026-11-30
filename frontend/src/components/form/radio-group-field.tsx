import { cn } from '@/lib/utils'
import { Field, FieldDescription, FieldError, FieldLegend, FieldSet } from '@/components/ui/field'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'

import { FieldLabelText } from './field-label-text'
import { OptionLabel } from './option-label'
import type { BaseFieldProps, FieldOption } from './types'
import { useFieldIds } from './use-field-ids'

type RadioGroupFieldProps = BaseFieldProps & {
  value: string
  onChange: (value: string) => void
  options: FieldOption[]
  /** Stack options (default) or lay them out in a row. */
  orientation?: 'vertical' | 'horizontal'
}

/** Single choice from a list of radios, with legend, description and error. */
export function RadioGroupField({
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
  orientation = 'vertical',
}: RadioGroupFieldProps) {
  const ids = useFieldIds({ id, error, description })

  return (
    <FieldSet data-invalid={ids.invalid || undefined} disabled={disabled} className={className}>
      <FieldLegend variant="label" className={cn(ids.invalid && 'text-destructive')}>
        <FieldLabelText required={required}>{label}</FieldLabelText>
      </FieldLegend>
      {description && <FieldDescription id={ids.descriptionId}>{description}</FieldDescription>}
      <RadioGroup
        id={ids.id}
        value={value}
        onValueChange={onChange}
        name={name}
        required={required}
        disabled={disabled}
        orientation={orientation}
        aria-invalid={ids.invalid || undefined}
        aria-describedby={ids.describedBy}
        className={cn(orientation === 'horizontal' && 'flex flex-wrap gap-x-6 gap-y-2')}
      >
        {options.map((option, index) => {
          const optionId = `${ids.id}-${index}`
          const optionDisabled = disabled || option.disabled
          return (
            <Field key={option.value} orientation="horizontal" data-disabled={optionDisabled || undefined}>
              <RadioGroupItem
                id={optionId}
                value={option.value}
                disabled={option.disabled}
                aria-invalid={ids.invalid || undefined}
                aria-describedby={option.description ? `${optionId}-description` : undefined}
              />
              <OptionLabel option={option} controlId={optionId} />
            </Field>
          )
        })}
      </RadioGroup>
      <FieldError id={ids.errorId}>{error}</FieldError>
    </FieldSet>
  )
}
