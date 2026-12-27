import type { StudioElementStyle, StudioStyleSet } from '~/data/content'

export const studioDevices = [
  { key: 'desktop', label: 'Desktop', width: 1440, query: '(width >= 1366px)' },
  { key: 'laptop', label: 'Laptop', width: 1280, query: '(1024px <= width < 1366px)' },
  { key: 'tablet', label: 'Tablet', width: 834, query: '(768px <= width < 1024px)' },
  { key: 'mobile', label: 'Mobile', width: 390, query: '(width < 768px)' },
] as const
export type StudioDevice = typeof studioDevices[number]['key']

export function deviceFrame(device: StudioDevice) {
  return studioDevices.find(frame => frame.key === device)!
}

// A missing property inherits. An explicit null clears a shared setting,
// e.g. choosing automatic height on mobile after setting a desktop height.
export function deviceStyle(style: StudioStyleSet, device: StudioDevice) {
  const { devices, ...base } = style
  const override = devices?.[device]
  if (!override) return base
  const result = { ...base }
  for (const [key, value] of Object.entries(override)) {
    if (value === null) delete result[key as keyof StudioElementStyle]
    else Object.assign(result, { [key]: value })
  }
  return result
}

export function updateDeviceStyle(style: StudioStyleSet, device: StudioDevice, next?: StudioElementStyle): StudioStyleSet {
  const { devices, ...base } = style
  if (device === 'desktop') return { ...next, ...(devices && { devices }) }
  const overrides = { ...devices }
  if (next) {
    const keys = new Set([...Object.keys(next), ...Object.keys(base)]) as Set<keyof StudioElementStyle>
    const differences = [...keys].filter(key => JSON.stringify(next[key]) !== JSON.stringify(base[key]))
    if (differences.length) overrides[device] = Object.fromEntries(differences.map(key => [key, next[key] ?? null]))
    else delete overrides[device]
  }
  else delete overrides[device]
  return Object.keys(overrides).length ? { ...base, devices: overrides } : base
}
