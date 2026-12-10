const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/

function parseDate(value: string): Date {
  const dateOnly = DATE_ONLY.exec(value)
  if (dateOnly) {
    const [, year, month, day] = dateOnly
    return new Date(Number(year), Number(month) - 1, Number(day))
  }
  return new Date(value)
}

export function formatDate(value: string | null): string | null {
  if (!value) {
    return null
  }
  const date = parseDate(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('de-DE')
}

export function percent(part: number, total: number): number {
  return total === 0 ? 0 : Math.round((part / total) * 100)
}
