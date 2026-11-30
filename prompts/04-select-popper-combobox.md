# 04 · Select opens below, searchable ComboboxField, capped dropdown height

Status: done

## Goal
Select dropdowns open below the field instead of covering it. Long lists can use a new searchable `ComboboxField`. Every select and combobox dropdown has a capped height and scrolls, so long option lists never run off the page.

Builds on `prompts/03-form-fields.md` (fields in `frontend/src/components/form/`, built on shadcn `field`, `onChange(value)` API, `FieldOption` type).

## Decisions
- **Select position:** in `frontend/src/components/ui/select.tsx`, change `SelectContent`'s default `position` from `"item-aligned"` (Radix's macOS-style list laid over the trigger) to `"popper"`. The list then opens below the trigger, or above it when there's no room, at the trigger's width. Changing the default in `ui/` rather than in `SelectField` means any Select gets it. This is a small edit to generated code, like the icon selectors in plan 03.
- **Height cap (select):** `SelectContent` max height becomes `min(18rem, available height)`: `max-h-[min(--spacing(72),var(--radix-select-content-available-height))]` replaces `max-h-(--radix-select-content-available-height)`. 18rem is about 9 options. Radix scrolls the list and shows its scroll-up/down arrows at the edges (Radix hides the scrollbar itself).
- **Combobox pattern:** a button that looks like the select trigger opens a popover with a search box at the top and the filtered list below (user choice). Built from shadcn `popover` + `command` (cmdk), added with `pnpm dlx shadcn@latest add popover command` (this pulls in `dialog` and `input-group`). Answer **no** to any overwrite prompts.
- **Height cap (combobox):** `PopoverContent` gets `max-h-(--radix-popover-content-available-height)`, and `CommandList` keeps shadcn's `max-h-72` (18rem) and scrolls. In `ui/command.tsx`, remove `no-scrollbar` from `CommandList` so a scrollbar shows that the list scrolls.
- **API:** a separate `ComboboxField` (user choice) with the same props as `SelectField`: `BaseFieldProps` + `value: string` (`''` = nothing chosen), `onChange(value: string)`, `options`, `placeholder?`. Additional props: `searchPlaceholder?: string` (default `"Search…"`, also used as the search box's `aria-label`) and `emptyText?: string` (default `"No results."`). Switching a field from select to combobox is a rename.
- **Options:** `ComboboxField` takes `ComboboxOption = FieldOption & { label: string }`, because search needs text. Filtering is cmdk's fuzzy match on the label (item `value` = option value, `keywords` = `[label]`). Option `description` isn't shown, same as SelectField. `ComboboxOption` is exported from `@/components/form`.
- **Behaviour:** picking an option calls `onChange(option.value)`, closes the popover and returns focus to the trigger. Picking the already-selected option keeps it; there's no clear button, matching SelectField. The selected option shows a check (`<Icon name="check">`), and the trigger shows the selected label or the muted placeholder. The search text resets each time the popover opens. Disabled options can't be picked.
- **Trigger:** a `<button type="button" role="combobox">` styled like `SelectTrigger` (same border, height, focus ring, `aria-invalid` and placeholder styles; tokens only), with `<Icon name="expand_more">` on the right. App code uses `<Icon>`; lucide stays in `ui/`. It gets `id`, `aria-expanded`, `aria-controls`, `aria-invalid`, `aria-describedby` and `aria-required` from `useFieldIds`, the same as the other fields. The label's `htmlFor` points at it.
- **`name`:** if given, render `<input type="hidden" name value>` so native form posts still work. Inertia JSON posts don't need it.
- **Popover width:** `w-(--radix-popover-trigger-width) p-0`, `align="start"`.
- **Home demo:** the "Form fields" card gets a `ComboboxField` "Country of residence" with about 40 countries in a `const`. The existing `SelectField` "Country" gets about 12 options so the select scroll can be seen. Both are added to Show errors.

## Out of scope
- Multi-select combobox (chips), async/server-side search, creating new options from the search text, a clear (×) button, option groups.
- The Base UI `combobox` component (input-style typing).
- Changing `RadioGroupField` and the checkbox fields.

## Steps
### 1. Select opens below, capped height
Edit `frontend/src/components/ui/select.tsx` as in Decisions (default `position = "popper"`, new max-h). Keep the popper `translate-*` offsets already in the file. Done when `pnpm build` passes and, in the browser, the Country select opens below the trigger without covering it and stops at about 18rem with scroll arrows.

### 2. Add popover + command
From `frontend/`: `printf 'n\nn\nn\n' | pnpm dlx shadcn@latest add popover command`. Check that `popover.tsx`, `command.tsx`, `dialog.tsx` and `input-group.tsx` exist, that existing files weren't overwritten (`git diff` on `ui/`), and that they import `cn` from `"cn"` and use lucide only. Remove `no-scrollbar` from `CommandList`. If an item or trigger styles `svg` children where `<Icon>` will go (CommandItem), add matching `[data-slot=icon]` selectors. Done when `pnpm build` passes.

### 3. ComboboxField
Create `frontend/src/components/form/combobox-field.tsx` with the props, behaviour and ARIA described in Decisions: a `Field` wrapper using `useFieldIds` and `FieldLabelText`, then `Popover` (controlled `open`) > `PopoverTrigger asChild` > the trigger button, then `PopoverContent` > `Command` > `CommandInput` > `CommandList` > `CommandEmpty` + `CommandGroup` > `CommandItem`s, followed by `FieldDescription` and `FieldError`. Add `ComboboxOption` to `types.ts` and export both from `index.ts`. Done when `pnpm build` and `pnpm lint` pass.

### 4. Home demo
Update `frontend/src/pages/Home.tsx` as in Decisions (`residence` field in the demo `useForm`, longer `countries` list, Show errors entry).

## Verification
- `make build` and `pnpm lint` pass, and `make test` still passes.
- Headless browser at http://localhost:8000:
  - Select: the open list's top edge is below the trigger's bottom edge, and the list is no taller than 18rem. Scrolling reaches the last option. In a short viewport (e.g. 900×500) with the field near the bottom, the list flips above or shrinks and stays on screen.
  - Combobox: clicking the label or trigger opens it, and the search box has focus. Typing "ken" leaves Kenya, and typing "zzz" shows "No results.". Arrow keys plus Enter pick an option: the trigger shows it, the popover closes, focus returns to the trigger, and reopening shows the check. The list is no taller than 18rem and scrolls. Escape closes it. In a short viewport it stays on screen.
  - Show errors: both the select and the combobox show their message, and the trigger has `aria-invalid="true"` and the error id in `aria-describedby`.
  - Screenshots of the open select, the open combobox, and the error state.

## AGENTS.md updates
In **Stack › Form UI**: add `ComboboxField` (searchable Popover + Command, for long lists; options need string labels). Add that select dropdowns open below the trigger (`popper`) and that select and combobox lists are capped at 18rem and scroll.

## Result
Built as planned. `ui/select.tsx` defaults to `position="popper"` with an 18rem cap. `ui/popover.tsx`, `command.tsx`, `dialog.tsx`, `input-group.tsx` and `textarea.tsx` (pulled in by input-group) were added, and `button.tsx`/`input.tsx` weren't overwritten. `command.tsx` lost `no-scrollbar` and gained `[data-slot=icon]` selectors. New `components/form/combobox-field.tsx`, with `ComboboxOption` exported. Deviations: the selected-item check reuses `CommandItem`'s built-in check (`data-checked`) instead of `<Icon name="check">`. Search matches the label only, through a custom `filter` built on cmdk's `defaultFilter`, so typing "de" doesn't surface Germany through its code. Checked in headless Chromium at 900×1400 and 900×500: lists open below the trigger (or flip above in the short viewport), are ≤288px, stay on screen and scroll. Search, keyboard selection, focus return, Escape and error state all work. `make lint` still fails only on the unrelated `config/settings.py` trailing comma.
