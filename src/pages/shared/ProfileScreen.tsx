import { useState, type FormEvent } from 'react';
import { Building2, BarChart3, HelpCircle, Settings, LogOut, ChevronRight, Pencil, ShieldCheck, ShieldAlert } from 'lucide-react';
import type { Role, User } from '../../types';
import { CITY_COORDS } from '../../data/locations';
import { validateProfile, type ProfileUpdates } from '../../utils/account';
import { getRoleHomePath, getTabPath } from '../../routes/navigation';
import { followAppLink } from '../../data/navigation';

interface ProfileScreenProps {
  user: User | undefined;
  activeRole: Role;
  onSave: (updates: ProfileUpdates) => boolean;
  onOpenImpact: () => void;
  onOpenOrgNeeds: () => void;
  onOpenFaqs: () => void;
  onOpenSettings: () => void;
  onOpenPlatformSettings?: () => void;
  onLogout: () => void;
}
const ROLE_LABELS: Record<Role, string> = { donor: 'Shop', organization: 'Organization', volunteer: 'Volunteer', admin: 'Admin' };
const CITIES = Object.keys(CITY_COORDS);

export function ProfileScreen({ user, activeRole, onSave, onOpenImpact, onOpenOrgNeeds, onOpenFaqs, onOpenSettings, onOpenPlatformSettings, onLogout }: ProfileScreenProps) {
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState('');
  const [draft, setDraft] = useState<ProfileUpdates>({ name: '', email: '', phone: '', city: '' });
  if (!user) return null;
  const displayName = user.businessName || user.orgName || user.name;
  const roleRoot = getRoleHomePath(activeRole).replace(/\/home$/, '');
  const verified = user.verified && !user.suspended;
  const StatusIcon = verified ? ShieldCheck : ShieldAlert;
  const startEditing = () => {
    setDraft({ name: user.name, email: user.email, phone: user.phone, city: user.city,
      barangay: user.barangay ?? '', exactAddress: user.exactAddress ?? '',
      ...(activeRole === 'donor' ? { businessName: user.businessName ?? '' } : {}),
      ...(activeRole === 'organization' ? { orgName: user.orgName ?? '' } : {}),
      ...(activeRole === 'volunteer' ? { vehicleType: user.vehicleType ?? '' } : {}),
    });
    setError(''); setEditing(true);
  };
  const setField = (field: keyof ProfileUpdates, value: string) => setDraft(prev => ({ ...prev, [field]: value }));
  const save = (event: FormEvent) => {
    event.preventDefault();
    const nextError = validateProfile(draft);
    setError(nextError ?? '');
    if (!nextError && onSave(draft)) setEditing(false);
  };
  const menu = [
    ...(activeRole === 'organization' ? [{ label: 'Needs and capacity', icon: Building2, action: onOpenOrgNeeds, href: `${roleRoot}/needs` }] : []),
    { label: 'Impact report', icon: BarChart3, action: onOpenImpact, href: `${roleRoot}/impact` },
    { label: 'Help and food safety', icon: HelpCircle, action: onOpenFaqs, href: `${roleRoot}/help` },
    { label: 'Account settings', icon: Settings, action: onOpenSettings, href: `${roleRoot}/settings` },
    ...(activeRole === 'admin' && onOpenPlatformSettings ? [{ label: 'Platform settings', icon: Settings, action: onOpenPlatformSettings, href: getTabPath('admin', 'settings') }] : []),
  ];
  return (
    <div className="single-panel page-stack">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><h1 className="text-xl font-semibold">Profile</h1><p className="mt-1 text-sm text-[var(--muted)]">Your contact details and account options.</p></div>
        {!editing && <button onClick={startEditing} className="btn-secondary px-4 py-2 text-sm"><Pencil className="h-4 w-4" />Edit profile</button>}
      </div>
      <section className="surface flex items-start gap-4 p-5">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--ice)] text-xl font-semibold">{displayName.charAt(0)}</div>
        <div className="min-w-0">
          <h2 className="break-words text-base font-semibold">{displayName}</h2>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]"><StatusIcon className="h-4 w-4" />{user.suspended ? 'Suspended' : user.verificationStatus} {ROLE_LABELS[activeRole]}</p>
          <p className="mt-3 break-all text-sm text-[var(--muted)]">{user.email}</p>
          <p className="mt-1 text-sm text-[var(--muted)]">{user.phone}</p>
          <p className="mt-1 text-sm text-[var(--muted)]">{[user.barangay, user.city].filter(Boolean).join(', ')}</p>
        </div>
      </section>
      {editing && <form onSubmit={save} className="surface space-y-5 p-5">
        <h2 className="text-base font-semibold">Edit contact details</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label htmlFor="profile-name" className="form-label">Contact name</label><input id="profile-name" className="form-field" required value={draft.name} onChange={e => setField('name', e.target.value)} /></div>
          {activeRole === 'donor' && <div><label htmlFor="profile-shop" className="form-label">Shop name</label><input id="profile-shop" required className="form-field" value={draft.businessName ?? ''} onChange={e => setField('businessName', e.target.value)} /></div>}
          {activeRole === 'organization' && <div><label htmlFor="profile-org" className="form-label">Organization name</label><input id="profile-org" required className="form-field" value={draft.orgName ?? ''} onChange={e => setField('orgName', e.target.value)} /></div>}
          <div><label htmlFor="profile-email" className="form-label">Email address</label><input id="profile-email" type="email" required className="form-field" value={draft.email} onChange={e => setField('email', e.target.value)} /></div>
          <div><label htmlFor="profile-phone" className="form-label">Phone number</label><input id="profile-phone" type="tel" required className="form-field" value={draft.phone} onChange={e => setField('phone', e.target.value)} /></div>
          <div><label htmlFor="profile-city" className="form-label">City</label><select id="profile-city" className="form-field" value={draft.city} onChange={e => setField('city', e.target.value)}>{!CITIES.includes(draft.city) && <option>{draft.city}</option>}{CITIES.map(city => <option key={city}>{city}</option>)}</select></div>
          <div><label htmlFor="profile-area" className="form-label">Barangay / area</label><input id="profile-area" className="form-field" value={draft.barangay ?? ''} onChange={e => setField('barangay', e.target.value)} /></div>
          <div className="sm:col-span-2"><label htmlFor="profile-address" className="form-label">Exact address</label><input id="profile-address" className="form-field" value={draft.exactAddress ?? ''} onChange={e => setField('exactAddress', e.target.value)} /><p className="mt-2 text-xs text-[var(--muted)]">Future posts use these details. Existing donation addresses stay as posted.</p></div>
          {activeRole === 'volunteer' && <div><label htmlFor="profile-vehicle" className="form-label">Vehicle type</label><input id="profile-vehicle" className="form-field" value={draft.vehicleType ?? ''} onChange={e => setField('vehicleType', e.target.value)} /></div>}
        </div>
        {error && <p role="alert" className="form-error">{error}</p>}
        <div className="flex flex-wrap justify-end gap-3"><button type="button" onClick={() => setEditing(false)} className="btn-danger px-4 py-2 text-sm">Cancel</button><button type="submit" className="btn-success px-4 py-2 text-sm">Save profile</button></div>
      </form>}
      <section className="surface overflow-hidden divide-y divide-[var(--line)]">
        {menu.map(item => <a key={item.label} href={item.href} onClick={event => followAppLink(event, item.action)} className="flex min-h-14 w-full items-center justify-between gap-3 p-4 text-left text-sm font-medium hover:bg-[var(--paper)] cursor-pointer"><span className="flex items-center gap-3"><item.icon className="h-4 w-4 shrink-0 text-[var(--muted)]" />{item.label}</span><ChevronRight className="h-4 w-4 shrink-0" /></a>)}
      </section>
      <a href="/welcome" onClick={event => followAppLink(event, onLogout)} className="btn-danger w-full px-4 py-3 text-sm"><LogOut className="h-4 w-4" />Leave demo account</a>
    </div>
  );
}
