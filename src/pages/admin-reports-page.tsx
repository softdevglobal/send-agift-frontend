import { useCallback, useEffect, useState } from 'react'
import { Ban, ChevronRight, Flag, LoaderCircle } from 'lucide-react'
import { Link } from 'react-router-dom'

import {
  listAdminReports,
  reportReasonLabels,
  reportTargetLabels,
  type ModerationReport,
  type ReportStatus,
} from '@/api/moderation'
import { FormAlert } from '@/components/common/form-alert'
import { SlidingToggle } from '@/components/common/sliding-toggle'
import { Button } from '@/components/ui/button'
import { AdminEmptyState, AdminPageHeader, formatDate } from '@/features/admin'
import { Loading, StatusPill } from '@/features/admin/games-ui'
import {
  REPORT_DEADLINE_HOURS,
  reportDeadline,
  reportSnippet,
  reportStatusPill,
} from '@/features/admin/reports'
import { getErrorMessage } from '@/lib/api'

type Tab = ReportStatus | 'all'

const tabs: { id: Tab; label: string }[] = [
  { id: 'open', label: 'Open' },
  { id: 'actioned', label: 'Actioned' },
  { id: 'dismissed', label: 'Kept up' },
  { id: 'all', label: 'All' },
]

export function AdminReportsPage() {
  const [tab, setTab] = useState<Tab>('open')
  const [items, setItems] = useState<ModerationReport[]>([])
  const [cursor, setCursor] = useState<string | undefined>()
  const [openCount, setOpenCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000)
    return () => window.clearInterval(timer)
  }, [])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await listAdminReports(tab)
      setItems(res.items)
      setCursor(res.next_cursor)
      setOpenCount(res.open_count)
      setError(null)
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load reports.'))
    } finally {
      setLoading(false)
    }
  }, [tab])

  useEffect(() => {
    void load()
  }, [load])

  async function loadMore() {
    if (!cursor) return
    setLoadingMore(true)
    try {
      const res = await listAdminReports(tab, cursor)
      setItems((current) => {
        const seen = new Set(current.map((item) => item.id))
        return [...current, ...res.items.filter((item) => !seen.has(item.id))]
      })
      setCursor(res.next_cursor)
      setOpenCount(res.open_count)
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load more reports.'))
    } finally {
      setLoadingMore(false)
    }
  }

  return (
    <>
      <AdminPageHeader
        title="Reports"
        description={`Content customers and sellers flagged, and the people they blocked. Answer every report within ${REPORT_DEADLINE_HOURS} hours: remove what breaks the rules, and suspend whoever posted it if needed.`}
        action={
          <StatusPill tone={openCount > 0 ? 'warn' : 'good'} className="text-xs">
            {openCount} open
          </StatusPill>
        }
      />

      <div className="mb-4">
        <SlidingToggle
          label="Filter reports"
          value={tab}
          onChange={setTab}
          options={tabs.map((item) => ({
            id: item.id,
            label: item.label,
            count: item.id === 'open' ? openCount : undefined,
          }))}
        />
      </div>

      <FormAlert error={error} className="mb-4" />

      {loading ? (
        <Loading />
      ) : items.length === 0 ? (
        <AdminEmptyState
          icon={Flag}
          title={tab === 'open' ? 'Nothing to review' : 'No reports here'}
          description={
            tab === 'open'
              ? 'Every report has been answered. New ones arrive here and by email.'
              : 'No reports have been decided this way yet.'
          }
        />
      ) : (
        <>
          <ul className="space-y-2">
            {items.map((report) => {
              const deadline = report.status === 'open' ? reportDeadline(report.created_at, now) : null
              return (
                <li key={report.id}>
                  <Link
                    to={`/admin/reports/${report.id}`}
                    className="flex items-start gap-4 rounded-lg border-2 border-brand-ink/15 bg-card px-4 py-3.5 transition-colors hover:border-brand-ink hover:bg-accent/40"
                  >
                    <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand-violet text-white">
                      {report.source === 'block' ? <Ban className="size-4" /> : <Flag className="size-4" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <StatusPill tone="info">{reportTargetLabels[report.target_type] ?? report.target_type}</StatusPill>
                        <span className="text-sm font-extrabold">
                          {reportReasonLabels[report.reason] ?? report.reason}
                        </span>
                        {report.source === 'block' ? <StatusPill tone="neutral">Block</StatusPill> : null}
                      </span>
                      <span className="mt-1 block truncate text-sm text-muted-foreground">
                        {reportSnippet(report)}
                      </span>
                      <span className="mt-1 block text-xs text-muted-foreground">
                        {report.reported_user_name ? `By ${report.reported_user_name}` : 'Author unknown'}
                        {' · '}
                        Reported by {report.reporter_name || readableReporter(report)}
                        {' · '}
                        {formatDate(report.created_at)}
                      </span>
                    </span>
                    <span className="flex shrink-0 flex-col items-end gap-2">
                      {deadline ? <StatusPill tone={deadline.tone}>{deadline.label}</StatusPill> : reportStatusPill(report)}
                      <ChevronRight className="size-4 text-muted-foreground" />
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
          {cursor ? (
            <div className="mt-4 flex justify-center">
              <Button type="button" variant="outline" className="h-10" disabled={loadingMore} onClick={() => void loadMore()}>
                {loadingMore ? <LoaderCircle className="size-4 animate-spin" /> : null}
                Load more
              </Button>
            </div>
          ) : null}
        </>
      )}
    </>
  )
}

function readableReporter(report: ModerationReport) {
  return report.reporter_type === 'seller' ? 'a seller' : 'a customer'
}
