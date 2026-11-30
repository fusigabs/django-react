import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const alertVariants = cva(
  "group/alert relative grid w-full gap-0.5 rounded-lg border px-2.5 py-2 text-left text-sm has-data-[slot=alert-action]:relative has-data-[slot=alert-action]:pr-18 has-[>svg]:grid-cols-[auto_1fr] has-[>svg]:gap-x-2 *:[svg]:row-span-2 *:[svg]:translate-y-0.5 *:[svg]:text-current *:[svg:not([class*='size-'])]:size-4 has-[>[data-slot=icon]]:grid-cols-[auto_1fr] has-[>[data-slot=icon]]:gap-x-2 *:data-[slot=icon]:row-span-2 *:data-[slot=icon]:text-xl *:data-[slot=icon]:leading-5",
  {
    variants: {
      variant: {
        default: "bg-card text-card-foreground",
        // UNESCO tinted alerts: subtle background, coloured icon, body text stays foreground for contrast
        primary:
          "border-primary/40 bg-primary-subtle text-foreground *:[svg]:text-primary *:data-[slot=icon]:text-primary",
        success:
          "border-success/40 bg-success-subtle text-foreground *:[svg]:text-success *:data-[slot=icon]:text-success",
        warning:
          "border-warning/40 bg-warning-subtle text-foreground *:[svg]:text-warning *:data-[slot=icon]:text-warning",
        info: "border-info/40 bg-info-subtle text-foreground *:[svg]:text-info *:data-[slot=icon]:text-info",
        destructive:
          "border-destructive/40 bg-destructive-subtle text-foreground *:[svg]:text-destructive *:data-[slot=icon]:text-destructive",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Alert({
  className,
  variant,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof alertVariants>) {
  return (
    <div
      data-slot="alert"
      role="alert"
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  )
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={cn(
        "font-medium group-has-[>svg]/alert:col-start-2 group-has-[>[data-slot=icon]]/alert:col-start-2 [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground",
        className
      )}
      {...props}
    />
  )
}

function AlertDescription({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        "text-sm text-balance text-muted-foreground md:text-pretty [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-4",
        className
      )}
      {...props}
    />
  )
}

function AlertAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-action"
      className={cn("absolute top-2 right-2", className)}
      {...props}
    />
  )
}

export { Alert, AlertTitle, AlertDescription, AlertAction }
