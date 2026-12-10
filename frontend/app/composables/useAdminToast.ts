export type AdminToastTone = 'success' | 'error' | 'info'

export interface AdminToastItem {
  id: number
  message: string
  tone: AdminToastTone
}

let counter = 0

export function useAdminToast() {
  const toasts = useState<AdminToastItem[]>('admin-toasts', () => [])

  function dismiss(id: number) {
    toasts.value = toasts.value.filter(toast => toast.id !== id)
  }

  function push(message: string, tone: AdminToastTone = 'success', duration = 3600) {
    const id = ++counter
    toasts.value = [...toasts.value, { id, message, tone }]

    if (import.meta.client) {
      setTimeout(() => dismiss(id), duration)
    }
  }

  return { toasts, push, dismiss }
}
