// Only declaration values from these small grammars can enter the page's
// stylesheet. Validate both on Apply and when reading a published draft.
const color = /^#(?:[a-f\d]{3}|[a-f\d]{6}|[a-f\d]{8})$/i
const size = /^(?:0|\d{1,2}(?:\.\d{1,2})?(?:px|em|rem|%))$/
const border = /^(?:[1-9]|1[0-6])px (?:solid|dashed|dotted|double) #(?:[a-f\d]{3}|[a-f\d]{6})$/i
const rules: Record<string, RegExp> = {
  color,
  'background-color': color,
  'border-color': color,
  'border-radius': size,
  border,
  outline: border,
  'letter-spacing': /^(?:0|-?[0-9](?:\.\d{1,2})?(?:px|em))$/,
  'word-spacing': size,
  'font-style': /^(?:normal|italic)$/,
  'font-weight': /^(?:normal|bold|[1-9]00)$/,
  'text-transform': /^(?:uppercase|lowercase|capitalize|none)$/,
  'text-decoration': /^(?:underline|line-through|none)$/,
}

export const studioCodeProperties = Object.keys(rules)

export function checkStudioCode(source: string) {
  const values: Record<string, string> = {}
  if (typeof source !== 'string' || source.length > 1500) return { error: 'Use up to 1,500 characters.', values }
  for (const line of source.split(';')) {
    if (!line.trim()) continue
    const [property, raw, ...rest] = line.trim().split(':')
    const name = property?.trim().toLowerCase() || ''
    const value = raw?.trim() || ''
    if (!Object.hasOwn(rules, name)) return { error: 'Use a property from the list below. Remove selectors and braces.', values }
    if (rest.length || !rules[name]!.test(value)) return { error: 'Check the value for ' + name + '.', values }
    values[name] = value
  }
  return { values, error: '' }
}
