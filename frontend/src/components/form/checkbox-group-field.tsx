import { cn } from '@/lib/utils'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldDescription, FieldError, FieldLegend, FieldSet } from '@/components/ui/field'

import { FieldLabelText } from './field-label-text'
import { OptionLabel } from './option-label'
import type { BaseFieldProps, FieldOption } from './types'
import { useFieldIds } from './use-field-ids'

type CheckboxGroupFieldProps = BaseFieldProps & {
  /** Values of the ticked options. */
  value: string[]
  onChange: (value: string[]) => void
  options: FieldOption[]
}

/** Pick any number of options from a list of checkboxes, with legend, description and error. */
export function CheckboxGroupField({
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
}: CheckboxGroupFieldProps) {
  const ids = useFieldIds({ id, error, description })

  function toggle(optionValue: string, checked: boolean) {
    onChange(
      checked
        ? options.map((o) => o.value).filter((v) => v === optionValue || value.includes(v))
        : value.filter((v) => v !== optionValue),
    )
  }

  return (
    <FieldSet data-invalid={ids.invalid || undefined} disabled={disabled} className={className}>
      <FieldLegend variant="label" className={cn(ids.invalid && 'text-destructive')}>
        <FieldLabelText required={required}>{label}</FieldLabelText>
      </FieldLegend>
      {description && <FieldDescription id={ids.descriptionId}>{description}</FieldDescription>}
      <div data-slot="checkbox-group" id={ids.id} className="flex flex-col gap-3">
        {options.map((option, index) => {
          const optionId = `${ids.id}-${index}`
          const optionDisabled = disabled || option.disabled
          const describedBy =
            [option.description && `${optionId}-description`, ids.describedBy].filter(Boolean).join(' ') ||
            undefined
          return (
            <Field key={option.value} orientation="horizontal" data-disabled={optionDisabled || undefined}>
              <Checkbox
                id={optionId}
                name={name}
                value={option.value}
                checked={value.includes(option.value)}
                onCheckedChange={(state) => toggle(option.value, state === true)}
                disabled={optionDisabled}
                aria-invalid={ids.invalid || undefined}
                aria-describedby={describedBy}
              />
              <OptionLabel option={option} controlId={optionId} />
            </Field>
          )
        })}
      </div>
      <FieldError id={ids.errorId}>{error}</FieldError>
    </FieldSet>
  )
}
