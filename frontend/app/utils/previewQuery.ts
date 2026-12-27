const previewKeys = ['studioPreview', 'studioNonce', 'previewPage']

// Preview belongs to the whole iframe session. Client-side links and search
// results replace the route query, but must never enable real submissions.
export function useStudioPreview() {
  return useState('studio:preview', () => {
    const { query } = useRoute()
    return query.studioPreview === '1' ? { nonce: String(query.studioNonce || '') } : null
  }).value
}

// Editor iframes carry draft-only query parameters. Remove them before treating
// the address as a public route.
export function clearPreviewQuery(url: URL) {
  for (const key of previewKeys) url.searchParams.delete(key)
  return url
}
