import { LogOut, Menu as MenuIcon, Moon, Search, Settings, Sun, UserRound } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, useTheme } from '../../hooks/useAuth';
import { profileService } from '../../services';
import { Avatar, Menu, MenuItem } from '../ui';
import { NotificationsMenu } from './NotificationsMenu';

function UserMenu() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const go = (path) => {
    setOpen(false);
    navigate(path);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-full p-0.5 transition hover:ring-4 hover:ring-subtle"
        aria-label="Account menu"
      >
        <Avatar name={user.name} src={user.avatarUrl} size="sm" />
      </button>
      <Menu open={open} onClose={() => setOpen(false)} className="w-56">
        <div className="border-b border-line px-3 py-2.5">
          <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
          <p className="truncate text-xs text-muted">{user.email}</p>
        </div>
        <div className="pt-1">
          <MenuItem icon={UserRound} onClick={() => go('/app/profile')}>
            Profile
          </MenuItem>
          <MenuItem icon={Settings} onClick={() => go('/app/settings')}>
            Settings
          </MenuItem>
          <MenuItem
            icon={LogOut}
            danger
            onClick={async () => {
              setOpen(false);
              await logout();
              navigate('/login');
            }}
          >
            Log out
          </MenuItem>
        </div>
      </Menu>
    </div>
  );
}

export function Navbar({ onOpenMenu, onOpenSearch }) {
  const { theme, setTheme } = useTheme();
  const { setUser } = useAuth();
  const isDark = theme === 'dark' || (theme === 'system' && document.documentElement.classList.contains('dark'));

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-canvas/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onOpenMenu}
          className="rounded-lg p-2 text-muted hover:bg-subtle hover:text-ink lg:hidden"
          aria-label="Open menu"
        >
          <MenuIcon className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={onOpenSearch}
          className="flex h-10 w-full max-w-md items-center gap-2 rounded-xl border border-line bg-surface px-3 text-sm text-muted transition hover:border-emerald-400"
        >
          <Search className="h-4 w-4" />
          <span className="flex-1 text-left">Search your vault…</span>
          <kbd className="hidden rounded-md border border-line bg-subtle px-1.5 py-0.5 text-[10px] font-medium sm:inline">Ctrl K</kbd>
        </button>

        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              const next = isDark ? 'light' : 'dark';
              setTheme(next);
              // Persist on the account so the choice follows the user across reloads/devices.
              profileService.updatePreferences({ theme: next }).then(setUser).catch(() => {});
            }}
            className="rounded-lg p-2 text-muted transition hover:bg-subtle hover:text-ink"
            aria-label="Toggle theme"
          >
            {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
          <NotificationsMenu />
          <div className="ml-2">
            <UserMenu />
          </div>
        </div>
      </div>
    </header>
  );
}
