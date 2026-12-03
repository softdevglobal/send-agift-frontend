import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { ExternalLink, ShieldAlert, ShieldCheck } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'

import {
  getAdminReport,
  reportReasonLabels,
  reportTargetLabels,
  resolveAdminReport,
  type ModerationReportDetails,
} from '@/api/moderation'
import { BackLink } from '@/components/common/back-link'
import { ConfirmDialog } from '@/components/common/confirm-dialog'
import { FormAlert } from '@/components/common/form-alert'
import { Button } from '@/components/ui/button'
import { AdminPageHeader, formatDate } from '@/features/admin'
import { AdminFacts, AdminRecordSection, readable } from '@/features/admin/admin-record'
import { Loading, StatusPill } from '@/features/admin/games-ui'
import { reportDeadline, reportStatusPill } from '@/features/admin/reports'
import { getErrorMessage } from '@/lib/api'
import { textareaClassName } from '@/lib/form-styles'
import { cn } from '@/lib/utils'

type Decision = 'remove' | 'keep'

export function AdminReportDetailPage() {
  const { reportId = '' } = useParams()
  const [report, setReport] = useState<ModerationReportDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [decision, setDecision] = useState<Decision | null>(null)
  const [suspend, setSuspend] = useState(false)
  const [note, setNote] = useState('')
  const [confirming, setConfirming] = useState(false)
  const [saving, setSaving] = useState(false)
  const [now] = useState(() => Date.now())

  const load = useCallback(async () => {
    const record = await getAdminReport(reportId)
    setReport(record)
    setError(null)
  }, [reportId])

  useEffect(() => {
    if (!reportId) return
    let cancelled = false
    setLoading(true)
    load()
      .catch((err) => {
        if (!cancelled) setError(getErrorMessage(err, 'Could not load this report.'))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [reportId, load])

  const isShop = report?.target_type === 'shop'
  // A shop comes down only with its seller's suspension.
  const suspendForced = isShop && decision === 'remove'
  const willSuspend = suspendForced || suspend
  const author = report?.reported_user_name?.trim() || 'the author'
  const targetLabel = report ? (reportTargetLabels[report.target_type] ?? readable(report.target_type)) : ''

  async function resolve() {
    if (!report || !decision) return
    setSaving(true)
    setNotice(null)
    try {
      const updated = await resolveAdminReport(report.id, {
        action: decision,
        suspend_user: willSuspend,
        note: note.trim() || undefined,
      })
      setReport(updated)
      setNotice(outcomeNotice(decision, willSuspend, targetLabel, author, updated.open_reports_on_target))
      setDecision(null)
      setSuspend(false)
      setNote('')
    } catch (err) {
      setError(getErrorMessage(err, 'Could not save the decision.'))
    } finally {
      setSaving(false)
      setConfirming(false)
    }
  }

  const deadline = report?.status === 'open' ? reportDeadline(report.created_at, now) : null
  const authorLink =
    report?.reported_user_id && report.reported_user_type === 'customer'
      ? `/admin/customers/${report.reported_user_id}`
      : report?.reported_user_id && report.reported_user_type === 'seller'
        ? `/admin/sellers/${report.reported_user_id}`
        : null
  const contentLink = report?.product_id
    ? `/products/${report.product_id}`
    : report?.shop_id && report.reported_user_type === 'seller' && report.reported_user_id
      ? `/sellers/${report.reported_user_id}/shops/${report.shop_id}`
      : null
  const changed =
    report?.content_now?.trim() && report.content_now.trim() !== report.content_snapshot?.trim()

  return (
    <>
      <BackLink to="/admin/reports" label="All reports" className="mb-4" />

      {loading ? <Loading /> : null}
      <FormAlert error={error} notice={notice} className="mb-4" />

      {report ? (
        <div className="space-y-5">
          <AdminPageHeader
            eyebrow="Report"
            title={`${targetLabel}: ${reportReasonLabels[report.reason] ?? readable(report.reason)}`}
            description={`${report.source === 'block' ? 'Sent when a customer blocked the author' : 'Reported'} on ${formatDate(report.created_at)}.`}
            action={
              deadline ? <StatusPill tone={deadline.tone}>{deadline.label}</StatusPill> : reportStatusPill(report)
            }
          />

          <AdminRecordSection title="What was reported">
            <div className="space-y-3">
              <blockquote className="rounded-lg border-l-4 border-brand-violet bg-accent/60 px-4 py-3 text-sm whitespace-pre-wrap">
                {report.content_snapshot?.trim() || 'No text: the report is about the item itself.'}
              </blockquote>
              {changed ? (
                <div>
                  <p className="mb-1 text-[10px] font-bold tracking-[0.14em] text-brand-ink/55 uppercase">
                    Reads now
                  </p>
                  <blockquote className="rounded-lg border-l-4 border-brand-ink/20 px-4 py-3 text-sm whitespace-pre-wrap">
                    {report.content_now}
                  </blockquote>
                </div>
              ) : null}
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span>Now:</span>
                <StatusPill tone={report.can_remove ? 'warn' : 'neutral'}>
                  {readable(report.content_status) || 'unknown'}
                </StatusPill>
                {contentLink ? (
                  <a
                    href={contentLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-brand-violet hover:underline"
                  >
                    Open on the site <ExternalLink className="size-3" />
                  </a>
                ) : null}
              </div>
            </div>
          </AdminRecordSection>

          <AdminRecordSection title="The report">
            <AdminFacts
              items={[
                { label: 'Reason', value: reportReasonLabels[report.reason] ?? readable(report.reason) },
                { label: 'Their words', value: report.details?.trim() || 'None given' },
                {
                  label: 'Reported by',
                  value: `${report.reporter_name || 'Unnamed'} (${report.reporter_type})`,
                },
                { label: 'Open reports on this', value: String(report.open_reports_on_target) },
              ]}
            />
          </AdminRecordSection>

          <AdminRecordSection title="Who posted it">
            <AdminFacts
              items={[
                {
                  label: 'Author',
                  value: authorLink ? (
                    <Link to={authorLink} className="font-semibold text-brand-violet hover:underline">
                      {report.reported_user_name || 'Open account'}
                    </Link>
                  ) : (
                    report.reported_user_name || 'Unknown'
                  ),
                },
                { label: 'Account type', value: readable(report.reported_user_type) || 'Unknown' },
                { label: 'Account status', value: readable(report.reported_user_status) || '-' },
                { label: 'Reports against them', value: String(report.reports_against_user) },
              ]}
            />
          </AdminRecordSection>

          {report.status === 'open' ? (
            <AdminRecordSection title="Decision">
              <div className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <DecisionCard
                    selected={decision === 'remove'}
                    disabled={isShop ? !report.can_suspend : !report.can_remove}
                    icon={<ShieldAlert className="size-5" />}
                    title={isShop ? 'Take the shop down' : `Remove the ${targetLabel.toLowerCase()}`}
                    description={
                      isShop
                        ? report.can_suspend
                          ? 'Suspends the seller, so all their shops leave the catalog.'
                          : 'The seller is already suspended or closed.'
                        : report.can_remove
                          ? 'Hidden from everyone at once. The author can no longer edit it.'
                          : 'Already removed or deleted.'
                    }
                    onSelect={() => setDecision('remove')}
                  />
                  <DecisionCard
                    selected={decision === 'keep'}
                    icon={<ShieldCheck className="size-5" />}
                    title="Keep it up"
                    description="It does not break the rules. The report closes with nothing removed."
                    onSelect={() => setDecision('keep')}
                  />
                </div>

                {report.can_suspend && !suspendForced ? (
                  <label className="flex items-start gap-3 rounded-lg border-2 border-brand-ink/15 px-4 py-3 text-sm">
                    <input
                      type="checkbox"
                      className="mt-0.5 size-4 accent-destructive"
                      checked={suspend}
                      onChange={(event) => setSuspend(event.target.checked)}
                    />
                    <span>
                      <span className="block font-semibold">Also suspend {author}</span>
                      <span className="block text-muted-foreground">
                        {report.reported_user_type === 'seller'
                          ? 'They are signed out, cannot sign in, and their shops leave the catalog.'
                          : 'They are signed out everywhere, cannot sign in, and their comments and reviews are hidden.'}
                      </span>
                    </span>
                  </label>
                ) : null}

                <div>
                  <label htmlFor="report-note" className="mb-1.5 block text-sm font-semibold">
                    Note for the team (optional)
                  </label>
                  <textarea
                    id="report-note"
                    className={textareaClassName}
                    rows={3}
                    maxLength={1000}
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    placeholder="Why you decided this"
                  />
                </div>

                <div className="flex justify-end">
                  <Button
                    type="button"
                    className="h-10 rounded-full px-5"
                    disabled={!decision || saving}
                    onClick={() => setConfirming(true)}
                  >
                    Save decision
                  </Button>
                </div>
              </div>
            </AdminRecordSection>
          ) : (
            <AdminRecordSection title="Decision">
              <AdminFacts
                items={[
                  { label: 'Outcome', value: reportStatusPill(report) },
                  { label: 'Decided', value: report.resolved_at ? formatDate(report.resolved_at) : '-' },
                  { label: 'Note', value: report.resolution_note?.trim() || 'None' },
                ]}
              />
            </AdminRecordSection>
          )}
        </div>
      ) : null}

      <ConfirmDialog
        open={confirming}
        onOpenChange={(open) => {
          if (!open && !saving) setConfirming(false)
        }}
        tone={decision === 'remove' || willSuspend ? 'danger' : 'default'}
        title={decision === 'keep' && !willSuspend ? 'Keep it up?' : 'Act on this report?'}
        description={confirmText(decision, willSuspend, targetLabel, author, isShop)}
        confirmLabel="Save decision"
        busy={saving}
        onConfirm={() => void resolve()}
      />
    </>
  )
}

function DecisionCard({
  selected,
  disabled = false,
  icon,
  title,
  description,
  onSelect,
}: {
  selected: boolean
  disabled?: boolean
  icon: ReactNode
  title: string
  description: string
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      onClick={onSelect}
      className={cn(
        'flex items-start gap-3 rounded-lg border-2 px-4 py-3.5 text-left transition-colors',
        selected ? 'border-brand-ink bg-accent' : 'border-brand-ink/15 hover:border-brand-ink/40',
        disabled && 'cursor-not-allowed opacity-50 hover:border-brand-ink/15',
      )}
    >
      <span
        className={cn(
          'flex size-9 shrink-0 items-center justify-center rounded-md',
          selected ? 'bg-brand-ink text-white' : 'bg-accent text-brand-ink',
        )}
      >
        {icon}
      </span>
      <span>
        <span className="block text-sm font-extrabold">{title}</span>
        <span className="mt-0.5 block text-xs text-muted-foreground">{description}</span>
      </span>
    </button>
  )
}

function confirmText(
  decision: Decision | null,
  suspend: boolean,
  target: string,
  author: string,
  isShop: boolean,
) {
  const parts: string[] = []
  if (decision === 'remove') {
    parts.push(isShop ? 'The shop leaves the catalog.' : `The ${target.toLowerCase()} is hidden from everyone.`)
  } else {
    parts.push(`The ${target.toLowerCase()} stays up.`)
  }
  if (suspend) parts.push(`${author} is suspended and signed out.`)
  parts.push('Every open report on this closes with this decision.')
  return parts.join(' ')
}

function outcomeNotice(
  decision: Decision,
  suspend: boolean,
  target: string,
  author: string,
  stillOpen: number,
) {
  const done =
    decision === 'remove' ? `The ${target.toLowerCase()} was removed.` : `The ${target.toLowerCase()} stays up.`
  const suspended = suspend ? ` ${author} is suspended.` : ''
  const rest = stillOpen > 0 ? ` ${stillOpen} other report${stillOpen === 1 ? '' : 's'} on it are still open.` : ''
  return `${done}${suspended}${rest}`
}
