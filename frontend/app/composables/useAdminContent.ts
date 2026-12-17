import { applyContentOverrides } from '~/data/content'

export interface ContentRecord {
  key: string
  value: unknown
  updated_at: string | null
}

export interface ContentEntry {
  key: string
  value: unknown
}

export function useAdminContent() {
  const client = useSanctumClient()
  const saving = ref(false)

  async function saveMany(entries: ContentEntry[]) {
    saving.value = true

    try {
      const records = await Promise.all(entries.map(entry =>
        client<ContentRecord>(`/api/admin/content/${entry.key}`, {
          method: 'PUT',
          body: { value: entry.value },
        }),
      ))

      // Keep the admin preview and public pages in sync without a reload.
      applyContentOverrides(Object.fromEntries(records.map(record => [record.key, record.value])))

      return records
    }
    finally {
      saving.value = false
    }
  }

  async function save(key: string, value: unknown) {
    const [record] = await saveMany([{ key, value }])
    return record
  }

  async function index() {
    return await client<ContentRecord[]>('/api/admin/content')
  }

  return { save, saveMany, index, saving }
}
