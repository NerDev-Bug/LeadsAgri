type AdminToastTone = 'success' | 'error' | 'danger' | 'pending' | 'info'

export interface AdminToastItem {
  id: number
  message: string
  tone: AdminToastTone
  duration: number
  inbox?: 'inquiries' | 'subscriptions'
}

let counter = 0

export function useAdminToast() {
  const toasts = useState<AdminToastItem[]>('admin-toasts', () => [])

  function dismiss(id: number) {
    toasts.value = toasts.value.filter(toast => toast.id !== id)
  }

  function clear() {
    toasts.value = []
  }

  function push(message: string, tone: AdminToastTone = 'success', duration = tone === 'error' ? 7500 : 4200,
    inbox?: AdminToastItem['inbox']) {
    const others = toasts.value.filter(item => item.message !== message || item.tone !== tone)
    toasts.value = [...others.slice(-2), { id: ++counter, message, tone, duration, inbox }]
  }

  return { toasts, push, dismiss, clear }
}
