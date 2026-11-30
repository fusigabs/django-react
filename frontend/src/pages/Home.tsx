import { Head, router, useForm, usePage } from '@inertiajs/react'
import type { FormEvent } from 'react'

import {
  CheckboxField,
  CheckboxGroupField,
  ComboboxField,
  FormSubmit,
  InputField,
  RadioGroupField,
  SelectField,
  type ComboboxOption,
  type FieldOption,
} from '@/components/form'
import { Icon } from '@/components/icon'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

type HomeProps = {
  django_version: string
  greeting_name: string | null
}

const buttonVariants = [
  'default',
  'secondary',
  'outline',
  'ghost',
  'link',
  'destructive',
  'success',
  'warning',
  'info',
] as const

const badgeVariants = [
  'default',
  'secondary',
  'outline',
  'destructive',
  'success',
  'warning',
  'info',
] as const

const countries: FieldOption[] = [
  { value: 'ar', label: 'Argentina' },
  { value: 'br', label: 'Brazil' },
  { value: 'ca', label: 'Canada' },
  { value: 'cm', label: 'Cameroon' },
  { value: 'eg', label: 'Egypt' },
  { value: 'fr', label: 'France' },
  { value: 'in', label: 'India' },
  { value: 'jp', label: 'Japan' },
  { value: 'ke', label: 'Kenya' },
  { value: 'mx', label: 'Mexico' },
  { value: 'ng', label: 'Nigeria' },
  { value: 'za', label: 'South Africa' },
]

const allCountries: ComboboxOption[] = Object.entries({
  af: 'Afghanistan', al: 'Albania', dz: 'Algeria', ar: 'Argentina', au: 'Australia',
  at: 'Austria', bd: 'Bangladesh', be: 'Belgium', bj: 'Benin', bo: 'Bolivia',
  br: 'Brazil', bf: 'Burkina Faso', cm: 'Cameroon', ca: 'Canada', cl: 'Chile',
  cn: 'China', co: 'Colombia', cd: 'DR Congo', dk: 'Denmark', eg: 'Egypt',
  et: 'Ethiopia', fi: 'Finland', fr: 'France', de: 'Germany', gh: 'Ghana',
  gr: 'Greece', in: 'India', id: 'Indonesia', ie: 'Ireland', it: 'Italy',
  jp: 'Japan', ke: 'Kenya', mx: 'Mexico', ma: 'Morocco', np: 'Nepal',
  nl: 'Netherlands', ng: 'Nigeria', no: 'Norway', pe: 'Peru', ph: 'Philippines',
  pt: 'Portugal', sn: 'Senegal', za: 'South Africa', es: 'Spain', se: 'Sweden',
}).map(([value, label]) => ({ value, label }))

const plans: FieldOption[] = [
  { value: 'basic', label: 'Basic', description: 'Up to 3 projects.' },
  { value: 'team', label: 'Team', description: 'Unlimited projects and 10 members.' },
  { value: 'org', label: 'Organisation', description: 'Everything, plus single sign-on.', disabled: true },
]

const interests: FieldOption[] = [
  { value: 'culture', label: 'Culture' },
  { value: 'education', label: 'Education' },
  { value: 'science', label: 'Natural sciences' },
]

const flashLevels = [
  { level: 'success', label: 'Success', variant: 'success' },
  { level: 'info', label: 'Info', variant: 'info' },
  { level: 'warning', label: 'Warning', variant: 'warning' },
  { level: 'error', label: 'Error', variant: 'destructive' },
] as const

const alerts = [
  { variant: 'primary', icon: 'info', title: 'Primary' },
  { variant: 'info', icon: 'lightbulb', title: 'Info' },
  { variant: 'warning', icon: 'warning', title: 'Warning' },
  { variant: 'destructive', icon: 'error', title: 'Danger' },
] as const

export default function Home({ django_version, greeting_name }: HomeProps) {
  const { props } = usePage()
  const form = useForm({ name: '' })
  const demo = useForm({
    email: '',
    country: '',
    residence: '',
    plan: 'basic',
    interests: [] as string[],
    terms: false,
  })

  function showDemoErrors() {
    demo.setError({
      email: 'Enter a valid email address.',
      country: 'Choose a country.',
      residence: 'Choose where you live.',
      plan: 'This plan is not available in your region.',
      interests: 'Pick at least one interest.',
      terms: 'You must accept the terms.',
    })
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    form.post('/', { onSuccess: () => form.reset() })
  }

  return (
    <>
      <Head title="Home" />
      <main className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted p-6">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>{props.app_name}</CardTitle>
            <CardDescription>
              Django {django_version} · Inertia v3 · React · Tailwind · shadcn/ui
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              {greeting_name
                ? `Last greeted: ${greeting_name}`
                : 'Nobody greeted yet. Submit the form to round-trip through Django.'}
            </p>

            <form id="greet" onSubmit={submit} noValidate>
              <InputField
                id="name"
                name="name"
                label="Your name"
                value={form.data.name}
                onChange={(value) => form.setData('name', value)}
                error={form.errors.name}
              />
            </form>
          </CardContent>

          <CardFooter>
            <FormSubmit form="greet" loading={form.processing} loadingText="Sending…" className="w-full">
              Say hello
              <Icon name="send" />
            </FormSubmit>
          </CardFooter>
        </Card>

        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Flash messages</CardTitle>
            <CardDescription>
              Each button posts to Django, which calls messages.&lt;level&gt;() and redirects.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {flashLevels.map(({ level, label, variant }) => (
              <Button
                key={level}
                variant={variant}
                size="sm"
                onClick={() => router.post(`/flash/${level}/`, {}, { preserveScroll: true })}
              >
                {label}
              </Button>
            ))}
          </CardContent>
        </Card>

        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Form fields</CardTitle>
            <CardDescription>Reusable fields from @/components/form. Not submitted.</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="flex flex-col gap-6" noValidate onSubmit={(e) => e.preventDefault()}>
              <InputField
                type="email"
                label="Email"
                placeholder="you@example.org"
                autoComplete="email"
                description="We'll never share it."
                required
                value={demo.data.email}
                onChange={(value) => demo.setData('email', value)}
                error={demo.errors.email}
              />
              <SelectField
                label="Country"
                placeholder="Choose a country"
                options={countries}
                value={demo.data.country}
                onChange={(value) => demo.setData('country', value)}
                error={demo.errors.country}
              />
              <ComboboxField
                label="Country of residence"
                placeholder="Choose a country"
                searchPlaceholder="Search countries…"
                description="Searchable: for long lists."
                options={allCountries}
                value={demo.data.residence}
                onChange={(value) => demo.setData('residence', value)}
                error={demo.errors.residence}
              />
              <RadioGroupField
                label="Plan"
                options={plans}
                value={demo.data.plan}
                onChange={(value) => demo.setData('plan', value)}
                error={demo.errors.plan}
              />
              <CheckboxGroupField
                label="Interests"
                description="Pick any that apply."
                options={interests}
                value={demo.data.interests}
                onChange={(value) => demo.setData('interests', value)}
                error={demo.errors.interests}
              />
              <CheckboxField
                label="I accept the terms"
                required
                checked={demo.data.terms}
                onChange={(checked) => demo.setData('terms', checked)}
                error={demo.errors.terms}
              />
            </form>
          </CardContent>
          <CardFooter className="gap-2">
            <Button variant="outline" onClick={showDemoErrors}>
              Show errors
            </Button>
            <Button variant="ghost" onClick={() => demo.clearErrors()}>
              Clear errors
            </Button>
          </CardFooter>
        </Card>

        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Theme</CardTitle>
            <CardDescription>UNESCO style guide colours, Inter, Material Symbols.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {buttonVariants.map((variant) => (
                <Button key={variant} variant={variant} size="sm">
                  {variant}
                </Button>
              ))}
              <Button size="icon-sm" aria-label="Search">
                <Icon name="search" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {badgeVariants.map((variant) => (
                <Badge key={variant} variant={variant}>
                  {variant}
                </Badge>
              ))}
              <Badge variant="outline">
                tag
                <Icon name="close" />
              </Badge>
            </div>
            {alerts.map((a) => (
              <Alert key={a.variant} variant={a.variant}>
                <Icon name={a.icon} />
                <AlertTitle>{a.title}</AlertTitle>
                <AlertDescription>UNESCO {a.variant} alert.</AlertDescription>
              </Alert>
            ))}
          </CardContent>
        </Card>
      </main>
    </>
  )
}
