import type { FlashData } from '@inertiajs/core'
import { toast } from 'sonner'

type FlashMessage = NonNullable<FlashData['messages']>[number]

const toastByLevel: Record<FlashMessage['level'], (message: string) => void> = {
  success: (message) => toast.success(message),
  info: (message) => toast.info(message),
  warning: (message) => toast.warning(message),
  // Errors stay until the user closes them.
  error: (message) => toast.error(message, { duration: Infinity }),
  debug: (message) => toast.message(message),
}

/** Show Django messages (inertia-django's `flash.messages`) as toasts. */
export function showFlashToasts(flash: FlashData) {
  for (const { level, message } of flash.messages ?? []) {
    ;(toastByLevel[level] ?? toastByLevel.debug)(message)
  }
}
