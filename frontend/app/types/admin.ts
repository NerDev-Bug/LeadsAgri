import type { StudioTheme } from '~/data/content'

export type StudioDrag =
  | { kind: 'move', index: number, label: string }
  | { kind: 'add', type: string, label: string }
  | { kind: 'theme', values: Partial<StudioTheme>, label: string }

export interface StudioLayer {
  id: string
  type: string
  index: number
  label: string
  detail?: string
  searchText?: string
  canCopy?: boolean
  thumbnail?: string
  icon: string
  hidden?: boolean
}

export interface AdminUser {
  id: number
  name: string
  email: string
  is_admin: boolean
  is_superadmin: boolean
}
