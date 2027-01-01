export const inquiryStatuses = {
  unread: 'Unread',
  in_progress: 'In progress',
  resolved: 'Resolved',
} as const

export interface Inquiry {
  id: number
  name: string
  email: string
  topic: string
  message: string
  mobile: string
  province: string
  city: string
  created_at: string
  status: keyof typeof inquiryStatuses
  staff_note: string | null
  follow_up_on: string | null
  assigned_to: number | null
  assignee: string | null
  version: number
}

export interface Subscriber {
  id: number
  email: string
  created_at: string
  unsubscribed_at: string | null
}

const inboxTime = new Intl.DateTimeFormat('en-PH', {
  timeZone: 'Asia/Manila', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit',
})

export function inboxDate(value: string) {
  return inboxTime.format(new Date(value.replace(' ', 'T') + 'Z'))
}

export function senderInitials(name: string) {
  const parts = name.trim().split(/\s+/)
  return (parts[0]?.[0] || '').toUpperCase() + (parts.length > 1 ? parts.at(-1)?.[0]?.toUpperCase() || '' : '')
}
