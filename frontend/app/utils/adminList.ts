// 'to' is the final position, after the source item leaves the list.
export function moveItem<T>(items: T[], from: number, to: number) {
  if (from === to || !Number.isInteger(from) || !Number.isInteger(to)
    || from < 0 || from >= items.length || to < 0 || to >= items.length) return false
  const [item] = items.splice(from, 1)
  items.splice(to, 0, item!)
  return true
}
