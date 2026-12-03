import { api } from '@/lib/api'

/** What was reported. */
export type ReportTargetType = 'reel_comment' | 'review' | 'reel' | 'product' | 'shop' | 'message'

export type ReportStatus = 'open' | 'actioned' | 'dismissed'

export type ModerationReport = {
  id: string
  reporter_type: 'customer' | 'seller'
  reporter_id: string
  target_type: ReportTargetType
  target_id: string
  /** Whose content it is. Absent when the author could not be told. */
  reported_user_type?: 'customer' | 'seller' | 'guest'
  reported_user_id?: string
  reason: string
  details?: string
  /** The content as it read when it was reported (kept out of alert emails for chat messages). */
  content_snapshot?: string
  /** `block` when it came from someone blocking the author. */
  source: 'report' | 'block'
  status: ReportStatus
  removed_content: boolean
  suspended_user: boolean
  resolution_note?: string
  resolved_by?: string
  resolved_at?: string
  created_at: string
  reporter_name?: string
  reported_user_name?: string
  reported_user_status?: string
}

export type ModerationReportDetails = ModerationReport & {
  /** The content's live state: visible, published, hidden, removed, deleted… */
  content_status?: string
  /** The content as it reads now. */
  content_now?: string
  product_id?: string
  shop_id?: string
  reel_id?: string
  conversation_id?: string
  /** Open reports on the same content, this one included. */
  open_reports_on_target: number
  /** Every report ever made against this author. */
  reports_against_user: number
  can_remove: boolean
  can_suspend: boolean
}

export type ModerationReportList = {
  items: ModerationReport[]
  next_cursor?: string
  open_count: number
}

export async function listAdminReports(
  status: ReportStatus | 'all' = 'open',
  cursor?: string,
  limit = 25,
) {
  const params = new URLSearchParams({ status, limit: String(limit) })
  if (cursor) params.set('cursor', cursor)
  const res = await api<ModerationReportList>(`/admin/reports?${params.toString()}`)
  return { ...res, items: res.items ?? [] }
}

export function getAdminReport(id: string) {
  return api<ModerationReportDetails>(`/admin/reports/${id}`)
}

export type ResolveReportInput = {
  /** `remove` takes the content down; `keep` leaves it up. */
  action: 'remove' | 'keep'
  suspend_user: boolean
  note?: string
}

/** Decides a report. Every other open report on the same content closes with it. */
export function resolveAdminReport(id: string, input: ResolveReportInput) {
  return api<ModerationReportDetails>(`/admin/reports/${id}/resolve`, {
    method: 'POST',
    body: input,
  })
}

/** Suspends a customer (signs them out everywhere) or lets them back in. */
export function setAdminCustomerStatus(id: string, status: 'active' | 'suspended') {
  return api<{ status: string }>(`/admin/customers/${id}/status`, {
    method: 'PATCH',
    body: { status },
  })
}

export const reportReasonLabels: Record<string, string> = {
  spam: 'Spam or misleading',
  harassment: 'Harassment or bullying',
  hate: 'Hate speech',
  sexual: 'Nudity or sexual content',
  violence: 'Violence or dangerous acts',
  scam: 'Scam or fraud',
  illegal: 'Illegal or prohibited item',
  other: 'Something else',
  blocked: 'Blocked by a customer',
}

export const reportTargetLabels: Record<ReportTargetType, string> = {
  reel_comment: 'Reel comment',
  review: 'Review',
  reel: 'Reel',
  product: 'Gift',
  shop: 'Shop',
  message: 'Chat message',
}
