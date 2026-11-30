import { RotateCcw, Bell, LogOut, Moon, Sun } from 'lucide-react';
import type { User } from '../../types';
import { followAppLink } from '../../data/navigation';

interface SettingsScreenProps {
  currentUser: User | undefined;
  darkMode: boolean;
  onUpdatePreferences: (enabled: boolean) => void;
  onUpdateDarkMode: (enabled: boolean) => void;
  onLogout: () => void;
  onResetDemo: () => void;
}
export function SettingsScreen({ currentUser, darkMode, onUpdatePreferences, onUpdateDarkMode, onLogout, onResetDemo }: SettingsScreenProps) {
  return <div className="single-panel page-stack">
    <div><h1 className="text-xl font-semibold">Account settings</h1><p className="mt-1 text-sm text-[var(--muted)]">Preferences are saved for this account on this browser.</p></div>
    <section className="surface p-5">
      <h2 className="mb-4 flex items-center gap-2 text-base font-semibold"><Bell className="h-4 w-4" />Alerts</h2>
      <label htmlFor="alert-badges" className="flex min-h-11 cursor-pointer items-start justify-between gap-5">
        <span><span className="block text-sm font-medium">Show unread alert badges</span><span className="mt-1 block text-xs leading-relaxed text-[var(--muted)]">Hide navigation counts without removing alerts from your inbox.</span></span>
        <input id="alert-badges" type="checkbox" checked={currentUser?.showAlertBadges !== false} onChange={e => onUpdatePreferences(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-[var(--sapphire)]" />
      </label>
    </section>
    <section className="surface p-5">
      <h2 className="mb-4 flex items-center gap-2 text-base font-semibold">{darkMode ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}Appearance</h2>
      <label htmlFor="dark-mode" className="flex min-h-11 cursor-pointer items-start justify-between gap-5">
        <span><span className="block text-sm font-medium">Dark mode</span><span className="mt-1 block text-xs leading-relaxed text-[var(--muted)]">Use a darker color scheme across the app.</span></span>
        <input id="dark-mode" type="checkbox" checked={darkMode} onChange={e => onUpdateDarkMode(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-[var(--sapphire)]" />
      </label>
    </section>
    <section className="surface p-5">
      <h2 className="text-base font-semibold">Demo account</h2>
      <p className="mt-2 text-sm text-[var(--muted)]">{currentUser?.email}</p>
      <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">This prototype stores changes locally. Email, push notifications, and authentication services are not connected.</p>
      <a href="/welcome" onClick={event => followAppLink(event, onLogout)} className="btn-danger mt-4 w-full px-4 py-3 text-sm"><LogOut className="h-4 w-4" />Leave demo account</a>
    </section>
    <section className="surface p-5">
      <h2 className="text-base font-semibold">Reset this demo</h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">Replace local edits across all roles with the original sample data.</p>
      <button onClick={onResetDemo} className="btn-danger mt-3 px-3 py-2 text-sm"><RotateCcw className="h-4 w-4" />Reset demo data</button>
    </section>
  </div>;
}
