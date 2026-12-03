import type { ModerationReport } from '@/api/moderation'
import { StatusPill } from '@/features/admin/games-ui'

/** Every report is answered within this many hours. */
export const REPORT_DEADLINE_HOURS = 24

/** How long an open report has left, or how far past due it is. */
export function reportDeadline(createdAt: string, now: number) {
  const hour = 3_600_000
  const left = new Date(createdAt).getTime() + REPORT_DEADLINE_HOURS * hour - now
  if (left < 0) {
    return { tone: 'bad' as const, label: `Overdue by ${Math.max(1, Math.round(-left / hour))}h` }
  }
  if (left < hour) return { tone: 'bad' as const, label: 'Due within the hour' }
  const hours = Math.floor(left / hour)
  return { tone: hours <= 12 ? ('warn' as const) : ('neutral' as const), label: `Due in ${hours}h` }
}

export function reportStatusPill(report: ModerationReport) {
  if (report.status === 'open') return null
  if (report.status === 'dismissed') return <StatusPill tone="neutral">Kept up</StatusPill>
  const what = [report.removed_content ? 'Removed' : '', report.suspended_user ? 'Suspended' : '']
    .filter(Boolean)
    .join(' + ')
  return <StatusPill tone="good">{what || 'Actioned'}</StatusPill>
}

/** What the report is about, in one line. */
export function reportSnippet(report: ModerationReport) {
  return report.content_snapshot?.trim() || 'No text'
}
