import { useEffect, useState } from 'react'

import { listAdminReports } from '@/api/moderation'

/**
 * How many reports are waiting for a decision, for the sidebar badge. Read
 * again every minute and whenever [refreshKey] changes (the page), so the
 * count drops as soon as a report is decided.
 */
export function useOpenReportCount(refreshKey: string) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    let cancelled = false
    const read = () => {
      listAdminReports('open', undefined, 1)
        .then((res) => {
          if (!cancelled) setCount(res.open_count)
        })
        .catch(() => {
          // The badge is a hint; the Reports page shows its own errors.
        })
    }
    read()
    const timer = window.setInterval(read, 60_000)
    return () => {
      cancelled = true
      window.clearInterval(timer)
    }
  }, [refreshKey])

  return count
}
