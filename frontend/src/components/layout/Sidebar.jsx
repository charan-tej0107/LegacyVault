import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BellRing,
  FolderLock,
  HardDrive,
  HeartPulse,
  History,
  LayoutDashboard,
  NotebookPen,
  Settings,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { dashboardService } from '../../services';
import { cn } from '../../utils/cn';
import { formatBytes } from '../../utils/format';
import { Logo } from '../ui';

export const NAV_SECTIONS = [
  {
    label: 'Overview',
    items: [{ to: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'Vault',
    items: [
      { to: '/app/vault', label: 'My Vault', icon: FolderLock },
      { to: '/app/trusted-circle', label: 'Trusted Circle', icon: Users },
      { to: '/app/medical', label: 'Medical Profile', icon: HeartPulse },
      { to: '/app/instructions', label: 'Instructions', icon: NotebookPen },
      { to: '/app/reminders', label: 'Reminders', icon: BellRing },
    ],
  },
  {
    label: 'Account',
    items: [
      { to: '/app/activity', label: 'Activity', icon: History },
      { to: '/app/profile', label: 'Profile', icon: UserRound },
      { to: '/app/settings', label: 'Settings', icon: Settings },
    ],
  },
];

function StorageWidget() {
  const { data } = useQuery({ queryKey: ['dashboard'], queryFn: dashboardService.summary });
  if (!data) return null;
  const { usedBytes, quotaBytes } = data.stats.storage;
  const pct = Math.min(100, (usedBytes / quotaBytes) * 100);

  return (
    <div className="rounded-xl bg-white/5 p-4">
      <div className="flex items-center gap-2 text-xs font-medium text-navy-100">
        <HardDrive className="h-3.5 w-3.5" /> Storage
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
        <div className="h-full rounded-full bg-emerald-400" style={{ width: `${Math.max(pct, 1)}%` }} />
      </div>
      <p className="mt-2 text-xs text-navy-300">
        {formatBytes(usedBytes)} of {formatBytes(quotaBytes)} used
      </p>
    </div>
  );
}

function SidebarContent({ onClose }) {
  return (
    <div className="flex h-full flex-col bg-navy-900 px-4 py-5 dark:bg-navy-950">
      <div className="flex items-center justify-between px-2">
        <Logo to="/app/dashboard" light />
        {onClose && (
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-navy-300 hover:bg-white/10 lg:hidden" aria-label="Close menu">
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <nav className="mt-8 flex-1 space-y-6 overflow-y-auto" aria-label="Main">
        {NAV_SECTIONS.map((section) => (
          <div key={section.label}>
            <p className="px-3 text-[11px] font-semibold tracking-wider text-navy-400 uppercase">{section.label}</p>
            <ul className="mt-2 space-y-0.5">
              {section.items.map(({ to, label, icon: Icon }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    className={({ isActive }) =>
                      cn(
                        'relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition',
                        isActive ? 'bg-white/10 text-white' : 'text-navy-200 hover:bg-white/5 hover:text-white',
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <motion.span layoutId="nav-indicator" className="absolute inset-y-1.5 left-0 w-1 rounded-full bg-emerald-400" />
                        )}
                        <Icon className={cn('h-4 w-4', isActive && 'text-emerald-400')} />
                        {label}
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <StorageWidget />
    </div>
  );
}

export function Sidebar({ mobileOpen, onClose }) {
  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">
        <SidebarContent />
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <motion.div
              className="absolute inset-0 bg-navy-950/60"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
            />
            <motion.aside
              className="absolute inset-y-0 left-0 w-72"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.22 }}
            >
              <SidebarContent onClose={onClose} />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
