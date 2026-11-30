# 03 · Reusable form field components

Status: done

## Goal
Pages build forms from one component per field: `InputField`, `SelectField`, `RadioGroupField`, `CheckboxField` and `CheckboxGroupField`. Each takes `label`, `value`, `onChange`, `error` and the other common props, and renders its own label, control, description and error message with the right accessibility wiring. Pages no longer import `Label`/`Input` or write error `<p>`s.

## Decisions
- Built on shadcn's `field` component (`Field`, `FieldLabel`, `FieldDescription`, `FieldError`, `FieldSet`, `FieldLegend`, `FieldContent`) plus `select`, `radio-group` and `checkbox`. Add them with `pnpm dlx shadcn@latest add field select radio-group checkbox` from `frontend/` (this also pulls in `separator`). Generated files in `components/ui/` stay as generated, except for the `[data-slot=icon]` selector rule from AGENTS.md if needed.
- Select: Radix Select (user choice). Options can't use `''` as a value. `value=''` means nothing is chosen, and the placeholder shows.
- Checkbox: single boolean `CheckboxField` plus multi-pick `CheckboxGroupField` storing `string[]` (user choice).
- `onChange` receives the value for every field, never an event (user choice): `string` for input/select/radio, `boolean` for checkbox, `string[]` for checkbox group.
- Location: `frontend/src/components/form/`, one file per field, plus `index.ts` re-exporting them. Usage: `import { InputField, SelectField } from '@/components/form'`. Not in `components/ui/`, which is shadcn-generated.
- Shared props on every field (`BaseFieldProps`): `label: ReactNode`, `error?: string` (matches Inertia `form.errors.x`), `description?: ReactNode`, `required?: boolean`, `disabled?: boolean`, `id?: string`, `name?: string`, `className?: string` (applied to the outer `Field`/`FieldSet`).
- Per-field props:
  - `InputField`: `value: string`, `onChange(value: string)`, and every other native `<input>` prop passed through to `Input` (`type`, `placeholder`, `autoComplete`, `onBlur`, …).
  - `SelectField`: `value: string`, `onChange(value: string)`, `options: FieldOption[]`, `placeholder?: string`. Trigger is full width.
  - `RadioGroupField`: `value: string`, `onChange(value: string)`, `options: FieldOption[]`, `orientation?: 'vertical' | 'horizontal'` (default vertical).
  - `CheckboxField`: `checked: boolean`, `onChange(checked: boolean)`. It uses `checked` rather than `value` because the value is a boolean. Box on the left, label on the right (horizontal `Field`). The Radix `'indeterminate'` state is mapped to `false`.
  - `CheckboxGroupField`: `value: string[]`, `onChange(value: string[])`, `options: FieldOption[]`.
- `FieldOption = { value: string; label: ReactNode; description?: ReactNode; disabled?: boolean }`, exported from `index.ts`.
- Group fields (radio, checkbox group) render a `FieldSet` with `FieldLegend variant="label"` as the label, so screen readers announce the group name.
- IDs: `id` defaults to React `useId()`. The description gets `${id}-description` and the error gets `${id}-error`. The control gets `aria-describedby` (both, when present) and `aria-invalid` when there's an error. The wrapper gets `data-invalid` so shadcn's error styling applies (label and border turn `destructive`; #D8552C on white is about 5:1 and passes AA).
- `required` sets `required`/`aria-required` on the control and adds an `aria-hidden` `*` in `text-destructive` after the label. Forms keep `noValidate`, so Django is still the validator.
- Error rendering: `FieldError` (a `role="alert"` div) shows the single string. Nothing renders when there's no error.
- Home page: the greeting form switches to `<InputField label="Your name" … />`. Add a third "Form fields" card that shows every field type with client-side `useForm` state (no submit to Django), plus a "Show errors" button that calls `form.setError` on each field so the error state can be seen.
- No new frontend test runner. The repo has none, so verification is type-check, lint and a browser check.

## Out of scope
- Textarea, switch, date picker, combobox/autocomplete, file input, native select. Add later following the same pattern.
- A `form`/`name` binding that reads `useForm` directly (e.g. `<InputField form={form} name="email" />`). The explicit props here can be wrapped that way later.
- Multiple error messages per field. `form_errors()` sends only the first, and that stays.
- Backend changes.

## Steps
### 1. Add shadcn primitives
From `frontend/`: `pnpm dlx shadcn@latest add field select radio-group checkbox`. Check that the generated files import `cn` the same way the existing ones do (`from "cn"`) and that lucide icons are only used inside `components/ui/`. If any generated component styles `svg` children (select trigger/item, checkbox indicator) in a place where app code might pass `<Icon>`, add the matching `[data-slot=icon]` selector. Done when `pnpm build` passes.

### 2. Field components
Create `frontend/src/components/form/`:
- `types.ts`: `BaseFieldProps`, `FieldOption`.
- `use-field-ids.ts`: hook taking `{ id?, error?, description? }` and returning `{ id, descriptionId, errorId, describedBy, invalid }`.
- `field-label-text.tsx`: renders the label children plus the required `*` marker. Used inside `FieldLabel`/`FieldLegend`.
- `input-field.tsx`, `select-field.tsx`, `radio-group-field.tsx`, `checkbox-field.tsx`, `checkbox-group-field.tsx`, following the props in Decisions. Single-control fields use `Field` > `FieldLabel htmlFor={id}` > control > `FieldDescription id` > `FieldError id`. Group fields use `FieldSet` > `FieldLegend variant="label"` > `FieldDescription` > items (each item is a horizontal `Field` with the control, plus a `FieldLabel htmlFor` and an option description inside `FieldContent` when given) > `FieldError`. For groups, `aria-invalid`/`aria-describedby` go on the `RadioGroup` root or on each checkbox.
- `index.ts`: re-export the five components and `FieldOption`.
Use tokens only, no hex or custom CSS. Done when `pnpm build` and `pnpm lint` pass.

### 3. Use them on Home
In `frontend/src/pages/Home.tsx`, replace the greeting form's `Label` + `Input` + error `<p>` with `InputField` (keep `id="name"`, `name="name"` and the existing submit flow), and remove the now-unused imports. Add a "Form fields" card with an InputField (email), SelectField (country: a few options), RadioGroupField (plan: 3 options with descriptions), CheckboxGroupField (interests) and CheckboxField (terms, required), backed by a local `useForm`, plus a "Show errors" / "Clear errors" button pair using `form.setError`/`form.clearErrors`. Done when the page renders and the greeting form still posts to Django and shows the server error for an empty name.

## Verification
- `make build` (tsc + vite) passes.
- `make lint` passes.
- `make test` still passes (backend unchanged).
- Browser at http://localhost:8000 (both dev servers running):
  - Submit the greeting form empty: "This field is required." appears under the input, the input and label turn red, and the input has `aria-invalid="true"` and `aria-describedby="name-error"`. Submit a name: the success alert appears and the field clears.
  - Form fields card: type in the input, choose a select option (placeholder shows before that), choose a radio, tick several checkboxes, tick terms. Each control updates its state.
  - "Show errors": every field shows its message in red. "Clear errors" removes them.
  - Keyboard: Tab reaches every control. Arrow keys move between radios. Space toggles checkboxes. Clicking a label focuses or toggles its control.

## AGENTS.md updates
In **Stack**, after the Forms bullet: "Form UI: build fields with `@/components/form` (`InputField`, `SelectField`, `RadioGroupField`, `CheckboxField`, `CheckboxGroupField`). Each takes `label`, `value`/`checked`, `onChange(value)`, `error`, `description`, `required`, `disabled`. Don't hand-assemble `Label` + control + error markup in pages. New field types go in `components/form/` following the same pattern on shadcn `field`."

## Result
Built as planned. `frontend/src/components/form/` holds the five fields plus helpers (`types.ts`, `use-field-ids.ts`, `field-label-text.tsx`, and `option-label.tsx` for radio and checkbox option labels, which wasn't in the plan). shadcn `field`, `separator`, `select`, `radio-group` and `checkbox` were added, and `label.tsx` was kept as it was. `select.tsx` got `[data-slot=icon]` selectors on the trigger and items. Deviation: `InputField` and `SelectField` add `text-foreground` to the control, because shadcn's `data-invalid` styling otherwise turns the typed value red too. Home uses `InputField` for the greeting and has a "Form fields" demo card. Checked with build, lint (oxlint) and a headless Chromium run of every Verification flow. `ruff format --check` fails on an unrelated missing comma in `config/settings.py`.
