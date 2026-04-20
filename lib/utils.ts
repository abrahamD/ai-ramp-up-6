import { formatDistanceToNow, format, isValid, parseISO } from 'date-fns'

export function relativeTime(dateStr: string): string {
  const date = parseISO(dateStr)
  if (!isValid(date)) return dateStr
  return formatDistanceToNow(date, { addSuffix: true })
}

export function formatDate(dateStr: string | null): string {
  if (!dateStr) return '—'
  const date = parseISO(dateStr)
  if (!isValid(date)) return dateStr
  return format(date, 'MMM d, yyyy')
}

export function toCSV(rows: Record<string, unknown>[]): string {
  if (rows.length === 0) return ''
  const headers = Object.keys(rows[0])
  const lines = [
    headers.join(','),
    ...rows.map((row) =>
      headers
        .map((h) => {
          const val = row[h] ?? ''
          const str = String(val).replace(/"/g, '""')
          return `"${str}"`
        })
        .join(',')
    ),
  ]
  return lines.join('\n')
}

export function downloadCSV(csv: string, filename: string): void {
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function startOfWeek(): Date {
  const now = new Date()
  const day = now.getDay()
  const diff = now.getDate() - day + (day === 0 ? -6 : 1)
  return new Date(now.setDate(diff))
}
