import {
  Crown,
  Flag,
  Gamepad2,
  Gift,
  Globe2,
  LayoutDashboard,
  Medal,
  Megaphone,
  MessageSquare,
  Power,
  ShieldCheck,
  Store,
  Trophy,
  UserCircle,
  Users,
  type LucideIcon,
} from 'lucide-react'

import type { UserRole } from '@/lib/auth'

export type AdminNavItem = {
  /** Only these roles see the item; everyone in the console when unset. */
  roles?: UserRole[]
  to: string
  label: string
  icon: LucideIcon
  end?: boolean
  /** Section has no backend endpoints yet. Renders a placeholder screen. */
  soon?: boolean
  /** Shows the unread-messages count beside the label. */
  showsUnread?: boolean
  /** Shows how many reports are waiting for a decision. */
  showsOpenReports?: boolean
}

export type AdminNavGroup = {
  label: string
  items: AdminNavItem[]
}

export const adminNavGroups: AdminNavGroup[] = [
  {
    label: 'Overview',
    items: [
      { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    ],
  },
  {
    label: 'Support',
    items: [
      { to: '/admin/inbox', label: 'Inbox', icon: MessageSquare, showsUnread: true },
      { to: '/admin/reports', label: 'Reports', icon: Flag, showsOpenReports: true },
    ],
  },
  {
    label: 'Marketplace',
    items: [
      { to: '/admin/sellers', label: 'Sellers', icon: Store },
      { to: '/admin/customers', label: 'Customers', icon: Users },
      { to: '/admin/advertising', label: 'Advertising packages', icon: Megaphone },
      { to: '/admin/free-gifts', label: 'Free gifts', icon: Gift },
      { to: '/admin/memberships', label: 'Memberships', icon: Crown },
    ],
  },
  {
    label: 'Games',
    items: [
      { to: '/admin/games', label: 'Games & scores', icon: Gamepad2 },
      { to: '/admin/competitions', label: 'Competitions', icon: Trophy },
      { to: '/admin/games-control', label: 'Games control', icon: Power },
      { to: '/admin/competition-points', label: 'Membership approvals', icon: Medal },
    ],
  },
  {
    label: 'Configuration',
    items: [
      { to: '/admin/countries', label: 'Countries', icon: Globe2 },
      { to: '/admin/admins', label: 'Admin team', icon: ShieldCheck, soon: true },
    ],
  },
  {
    label: 'Account',
    items: [{ to: '/admin/account', label: 'Profile', icon: UserCircle }],
  },
]
