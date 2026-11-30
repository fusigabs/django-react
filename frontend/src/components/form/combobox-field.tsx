import { defaultFilter } from 'cmdk'
import { useState } from 'react'

import { Icon } from '@/components/icon'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

import { FieldLabelText } from './field-label-text'
import type { BaseFieldProps, ComboboxOption } from './types'
import { useFieldIds } from './use-field-ids'

type ComboboxFieldProps = BaseFieldProps & {
  /** Selected option value; '' shows the placeholder. */
  value: string
  onChange: (value: string) => void
  options: ComboboxOption[]
  placeholder?: string
  /** Search box placeholder and accessible name. */
  searchPlaceholder?: string
  /** Shown when nothing matches the search. */
  emptyText?: string
}

/** Search only the option label (passed as the item's keyword), not its value. */
function filterByLabel(_value: string, search: string, keywords?: string[]) {
  return defaultFilter(keywords?.[0] ?? '', search)
}

/** Searchable dropdown for long lists: a select-style button that opens a popover with a search box. */
export function ComboboxField({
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
  searchPlaceholder = 'Search…',
  emptyText = 'No results.',
}: ComboboxFieldProps) {
  const ids = useFieldIds({ id, error, description })
  const [open, setOpen] = useState(false)
  const listId = `${ids.id}-list`
  const selected = options.find((option) => option.value === value)

  return (
    <Field data-invalid={ids.invalid || undefined} data-disabled={disabled || undefined} className={className}>
      <FieldLabel htmlFor={ids.id}>
        <FieldLabelText required={required}>{label}</FieldLabelText>
      </FieldLabel>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            role="combobox"
            id={ids.id}
            disabled={disabled}
            aria-expanded={open}
            aria-controls={open ? listId : undefined}
            aria-invalid={ids.invalid || undefined}
            aria-describedby={ids.describedBy}
            aria-required={required || undefined}
            data-placeholder={selected ? undefined : ''}
            className="flex h-8 w-full items-center justify-between gap-1.5 rounded-lg border border-input bg-transparent py-2 pr-2 pl-2.5 text-left text-sm whitespace-nowrap text-foreground transition-colors outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-placeholder:text-muted-foreground"
          >
            <span className="line-clamp-1">{selected?.label ?? placeholder}</span>
            <Icon name="expand_more" className="pointer-events-none text-base text-muted-foreground" />
          </button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          className="max-h-(--radix-popover-content-available-height) w-(--radix-popover-trigger-width) p-0"
        >
          <Command filter={filterByLabel}>
            <CommandInput placeholder={searchPlaceholder} aria-label={searchPlaceholder} />
            <CommandList id={listId}>
              <CommandEmpty>{emptyText}</CommandEmpty>
              <CommandGroup>
                {options.map((option) => (
                  <CommandItem
                    key={option.value}
                    value={option.value}
                    keywords={[option.label]}
                    disabled={option.disabled}
                    data-checked={option.value === value}
                    onSelect={() => {
                      onChange(option.value)
                      setOpen(false)
                    }}
                  >
                    <span className="min-w-0 flex-1 truncate">{option.label}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      {name && <input type="hidden" name={name} value={value} />}
      {description && <FieldDescription id={ids.descriptionId}>{description}</FieldDescription>}
      <FieldError id={ids.errorId}>{error}</FieldError>
    </Field>
  )
}
