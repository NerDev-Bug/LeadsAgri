import { applyContentOverrides, type FarmerReel } from '~/data/content'

interface ContentRecord {
  key: string
  value: unknown
  updated_at: string | null
  revision: number
  cropNotes?: unknown
}

interface ContentEntry {
  originalPaths?: string[]
  notes?: string[][][]
  key: string
  value: unknown
}

export function useAdminContent() {
  const activity = useAdminActivity()
  const client = useSanctumClient()
  const saving = ref(false)
  const revisions = useState<Record<string, number>>('content-revisions', () => ({}))

  async function saveMany(entries: ContentEntry[]) {
    saving.value = true

    try {
      const payload = Object.fromEntries(entries.map(({ key, ...entry }) =>
        [key, { ...entry, revision: revisions.value[key] }]))
      const first = entries[0]!
      await activity.flush()
      const records = entries.length === 1
        ? [await client<ContentRecord>('/api/admin/content/' + first.key, { method: 'PUT', body: payload[first.key] })]
        : await client<ContentRecord[]>('/api/admin/content', { method: 'PUT', body: { entries: payload } })
      const updates: Record<string, unknown> = {}
      for (const record of records) {
        updates[record.key] = record.value
        if (record.cropNotes) updates.cropNotes = record.cropNotes
        revisions.value[record.key] = record.revision
      }
      applyContentOverrides(updates)
      return records
    }
    finally {
      saving.value = false
    }
  }

  async function save(key: string, value: unknown, options: Pick<ContentEntry, 'originalPaths' | 'notes'> = {}) {
    const [record] = await saveMany([{ key, value, ...options }])
    return record
  }

  async function saveReels(fields: Record<string, string>, manualReels?: FarmerReel[]) {
    saving.value = true
    try {
      await activity.flush()
      const record = await client<Partial<ContentRecord> & { manualReels?: { items: FarmerReel[], revision: number } }>('/api/admin/content/reels', {
        method: 'PATCH', body: {
          ...(Object.keys(fields).length ? { fields, revision: revisions.value.studio } : {}),
          ...(manualReels ? { manualReels, manualRevision: revisions.value.manualReels ?? 0 } : {}),
        },
      })
      if (record.value && record.revision !== undefined) {
        applyContentOverrides({ studio: record.value })
        revisions.value.studio = record.revision
      }
      if (record.manualReels) {
        applyContentOverrides({ manualReels: record.manualReels.items })
        revisions.value.manualReels = record.manualReels.revision
      }
    }
    finally {
      saving.value = false
    }
  }

  return { save, saveMany, saveReels, saving }
}
