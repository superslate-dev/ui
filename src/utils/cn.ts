export function cn(...values: Array<string | false | null | undefined>): string {
  let out = ''
  for (let i = 0; i < values.length; i += 1) {
    const value = values[i]
    if (!value) continue
    out = out ? `${out} ${value}` : value
  }
  return out
}
