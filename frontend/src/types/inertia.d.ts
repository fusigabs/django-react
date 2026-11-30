import '@inertiajs/core'

// Types for data every page receives from Django.
declare module '@inertiajs/core' {
  export interface InertiaConfig {
    // Props shared by core.middleware.inertia_share
    sharedPageProps: {
      app_name: string
    }
    // Django messages, exposed by inertia-django as top-level flash data
    flashDataType: {
      messages?: { level: 'debug' | 'info' | 'success' | 'warning' | 'error'; message: string }[]
    }
  }
}
