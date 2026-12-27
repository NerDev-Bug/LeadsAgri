// Vue proxies cannot be structured-cloned. Keep one JSON snapshot helper for
// editable drafts, previews, and undo history.
export function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value))
}
