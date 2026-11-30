import { useState, type Dispatch, type SetStateAction } from 'react';
import {
  Heart,
  Compass,
  Check,
  Paperclip,
  ShieldCheck,
  Truck,
  ChevronLeft,
  Mail,
  Store,
  Building2,
} from 'lucide-react';
import type { AuthScreen, Role, User } from '../../types';
import { validateProfile } from '../../utils/account';

export interface RegistrationFormData {
  name: string;
  entityName: string;
  entityType: string;
  city: string;
  phone: string;
  email: string;
  peopleServed: string;
  docUploaded: boolean;
}

interface AuthFlowScreensProps {
  authScreen: AuthScreen;
  setAuthScreen: (screen: AuthScreen) => void;
  regRole: Role;
  setRegRole: (role: Role) => void;
  regData: RegistrationFormData;
  setRegData: Dispatch<SetStateAction<RegistrationFormData>>;
  switchRole: (role: Role) => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  onRegisterComplete: (newUser: User) => boolean;
  onDemoLogin: (email: string) => void;
}

export function AuthFlowScreens({
  authScreen,
  setAuthScreen,
  regRole,
  setRegRole,
  regData,
  setRegData,
  switchRole,
  showToast,
  onRegisterComplete,
  onDemoLogin,
}: AuthFlowScreensProps) {
  const [loginEmail, setLoginEmail] = useState('nena.bautista@panaderya-demo.ph');
  const [registrationError, setRegistrationError] = useState('');
  const entityTypes = regRole === 'donor'
    ? ['Bakery', 'Restaurant', 'Grocery Store', 'Hotel', 'Food Establishment']
    : ['Community Kitchen', 'Church', 'NGO / Foundation', 'Charitable Institution'];
  const entityType = entityTypes.includes(regData.entityType) ? regData.entityType : entityTypes[0];

  if (authScreen === 'splash') {
    return (
        <div className="flex-1 bg-[var(--sapphire-fill)] text-[var(--sapphire-fill-ink)] flex flex-col items-center justify-center p-8 text-center">
          <div className="mb-5 flex h-24 w-24 items-center justify-center overflow-hidden rounded-[14px] bg-[var(--paper)] p-1.5">
          <img src="/hapag-mark.png" alt="HAPAG logo" className="h-full w-full object-contain" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight mb-1">HAPAG</h1>
          <p className="text-xs font-medium text-[var(--ice)] tracking-wide mb-6">
          Every Donation Finds a Table.
        </p>
          <div className="px-4 py-2 rounded-full bg-white/10 text-xs text-white italic">
          "Walang Sobrang Pagkain Kung May Nangangailangan."
        </div>
      </div>
    );
  }

  if (authScreen === 'welcome') {
    return (
        <div className="flex-1 bg-[var(--card)] flex flex-col justify-between p-6 max-w-xl mx-auto w-full overflow-y-auto">
        <div className="pt-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--ice-soft)] text-[var(--sapphire)] text-xs font-bold mb-4">
            <Heart className="w-3.5 h-3.5" />
            <span>Bayanihan Food Rescue Network</span>
          </div>
          <img
            src="/hapag-lockup.png"
            alt="HAPAG — Smart Food Donation"
            className="mb-4 h-28 w-auto"
          />
            <h1 className="text-2xl font-semibold text-[var(--ink)] leading-tight mb-2">
            Walang Sobrang Pagkain Kung May Nangangailangan.
          </h1>
            <p className="text-xs text-[var(--muted)] leading-relaxed mb-5">
            HAPAG connects bakeries, restaurants, and groceries across the Philippines with verified community kitchens, churches, and NGOs using intelligent SmartMatch routing.
          </p>

          <div className="space-y-2.5 mb-6">
            {[
              { icon: Compass, title: 'SmartMatch recommendations', desc: 'Offers reach every verified organization; SmartMatch ranks them by capacity, storage & deadline.' },
              { icon: ShieldCheck, title: 'Verified partners & food safety', desc: 'DTI/DSWD document screening & strict shelf-life validation.' },
              { icon: Truck, title: 'Coordinated delivery', desc: 'Real-time tracking from shop counter to community table.' },
            ].map((f, idx) => (
              <div key={idx} className="surface p-3 flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-[var(--ice-soft)] text-[var(--sapphire)]">
                  <f.icon className="w-4 h-4" />
                </div>
                <div>
                    <h3 className="text-xs font-bold text-[var(--ink)]">{f.title}</h3>
                    <p className="text-xs text-[var(--muted)]">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-2.5">
          <button
            aria-label="Back"
          onClick={() => setAuthScreen('role-select')}
            className="btn-success w-full py-3.5 text-sm"
          >
            Create an Account
          </button>
          <button
            aria-label="Back"
          onClick={() => setAuthScreen('login')}
            className="btn-success w-full py-3.5 text-sm"
          >
            Log in
          </button>
          <button
            onClick={() => setAuthScreen('app')}
              className="min-h-11 w-full py-2 text-xs font-bold text-[var(--sapphire)] hover:underline cursor-pointer"
          >
            Return to demo
          </button>
        </div>
      </div>
    );
  }

  if (authScreen === 'login') {
    return (
        <div className="flex-1 bg-[var(--card)] p-6 max-w-xl mx-auto w-full flex flex-col justify-between overflow-y-auto">
        <div>
          <button
            aria-label="Back"
          onClick={() => setAuthScreen('welcome')}
            className="btn-secondary min-h-11 min-w-11 p-2 mb-5 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
            <h2 className="text-2xl font-semibold text-[var(--ink)] mb-1">Open a demo account</h2>
            <p className="text-xs text-[var(--muted)] mb-6">Use the email for a local sample or registered demo account.</p>

          <div className="space-y-4">
            <div>
                <label htmlFor="login-email" className="block text-xs font-bold text-[var(--ink)] mb-1">Email address</label>
                <div className="flex items-center gap-2 px-3.5 py-3 rounded-[14px] bg-[var(--paper)] border border-[var(--line)]">
                  <Mail className="w-4 h-4" />
                  <input
                    type="email"
                    id="login-email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full min-h-11 text-base focus:outline-none focus:ring-2 focus:ring-[var(--sapphire)] focus:ring-offset-2"
                  />
              </div>
            </div>

              <p className="text-sm leading-relaxed text-[var(--muted)]">Open an account saved in this browser. This demo does not verify passwords or connect to an authentication service.</p>
            <button onClick={() => onDemoLogin(loginEmail)} className="btn-success w-full px-4 py-3 text-sm">Open demo account</button>
              <button onClick={() => setAuthScreen('forgot-password')} className="min-h-11 text-sm text-[var(--sapphire)] underline cursor-pointer">About account access</button>

              <div className="pt-3 border-t border-[var(--line)]">
                <p className="text-xs font-bold text-[var(--muted)] mb-2 text-center">Switch demo role</p>
              <div className="grid grid-cols-2 gap-2">
                {([
                  { role: 'donor', label: 'Shop' },
                  { role: 'organization', label: 'Organization' },
                  { role: 'volunteer', label: 'Volunteer' },
                  { role: 'admin', label: 'Admin' },
                ] as const).map((item) => (
                  <button
                    key={item.role}
                    onClick={() => switchRole(item.role)}
                    className="btn-secondary min-h-11 py-2 px-3 text-xs transition cursor-pointer"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
                <p className="mt-2 text-center text-xs text-[var(--muted)]">Returns to the last account opened for that role.</p>
            </div>
          </div>
        </div>

          <p className="text-center text-xs text-[var(--muted)] pt-4">
          New to HAPAG?{' '}
          <button
          onClick={() => setAuthScreen('role-select')}
            className="min-h-11 font-bold text-[var(--terracotta)] underline cursor-pointer"
          >
            Register account
          </button>
        </p>
      </div>
    );
  }

  if (authScreen === 'role-select') {
    const roles: { id: Role; title: string; subtitle: string; desc: string; icon: typeof Store }[] = [
      {
        id: 'donor',
        title: 'Shop',
        subtitle: 'Bakeries, Restaurants, Groceries, Hotels',
        desc: 'Post safe surplus food to every verified organization in range, then track pickup and community impact.',
        icon: Store,
      },
      {
        id: 'organization',
        title: 'Organization',
        subtitle: 'Churches, NGOs, Community Kitchens, Foundations',
        desc: 'Publish your food needs and capacity, then claim Shop offers SmartMatch ranks for you.',
        icon: Building2,
      },
      {
        id: 'volunteer',
        title: 'Volunteer / Delivery Partner',
        subtitle: 'Community Riders & Transport Volunteers',
        desc: 'Accept nearby pickup & delivery tasks to bridge surplus food to community kitchens.',
        icon: Truck,
      },
    ];

    return (
        <div className="flex-1 bg-[var(--card)] p-6 max-w-xl mx-auto w-full overflow-y-auto">
        <button
          aria-label="Back"
          onClick={() => setAuthScreen('welcome')}
          className="btn-secondary min-h-11 min-w-11 p-2 mb-4 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
          <h2 className="text-xl font-semibold text-[var(--ink)] mb-1">Choose your account type</h2>
          <p className="text-xs text-[var(--muted)] mb-5">
          All Shops and Organizations undergo document verification to ensure food safety & trust.
        </p>

        <div className="space-y-3 mb-6">
          {roles.map((r) => {
            const Icon = r.icon;
            const selected = regRole === r.id;
            return (
              <button
                type="button"
                aria-pressed={selected}
                key={r.id}
                onClick={() => { setRegRole(r.id); setRegistrationError(''); setRegData(prev => ({ ...prev, entityType: r.id === 'donor' ? 'Bakery' : r.id === 'organization' ? 'Community Kitchen' : '' })); }}
                className={`w-full text-left p-4 rounded-[14px] border-2 transition cursor-pointer ${
                  selected
                      ? 'border-[var(--terracotta)] bg-[var(--paper)] '
                      : 'border-[var(--line)] bg-[var(--paper)] hover:border-[var(--sapphire)]'
                }`}
              >
                <div className="flex items-center gap-3 mb-1.5">
                    <div className={`p-2.5 rounded-xl ${selected ? 'bg-[var(--terracotta-fill)] text-[var(--terracotta-fill-ink)]' : 'bg-[var(--ice-soft)] text-[var(--sapphire)]'}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                      <h3 className="text-sm font-semibold text-[var(--ink)]">{r.title}</h3>
                      <p className="text-xs font-semibold text-[var(--sapphire)]">{r.subtitle}</p>
                  </div>
                </div>
                  <p className="text-xs text-[var(--muted)] leading-relaxed">{r.desc}</p>
              </button>
            );
          })}
        </div>

        <button
          onClick={() => setAuthScreen('register')}
          className="btn-success w-full py-3.5 text-sm"
        >
          Continue as {regRole === 'donor' ? 'Shop' : regRole === 'organization' ? 'Organization' : 'Volunteer'}
        </button>
      </div>
    );
  }

  if (authScreen === 'register') {
    return (
      <div className="flex-1 bg-[#FFFFFF] p-6 max-w-xl mx-auto w-full overflow-y-auto">
        <button
          aria-label="Back"
          onClick={() => setAuthScreen('role-select')}
          className="btn-secondary min-h-11 min-w-11 p-2 mb-4 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <h2 className="text-xl font-semibold text-[#1E3A5F] mb-1">
          {regRole === 'donor'
            ? 'Shop registration'
            : regRole === 'organization'
            ? 'Organization registration'
            : 'Volunteer registration'}
        </h2>
        <p className="text-xs text-slate-500 mb-4">Create a local demo profile for sample admin review. No email is sent.</p>

        <div className="space-y-3">
          <div>
            <label htmlFor="registration-name" className="block text-xs font-bold text-[#1E3A5F] mb-1">Representative full name *</label>
            <input
              type="text"
              placeholder="e.g., Juan Dela Cruz"
              id="registration-name"
                  value={regData.name}
              onChange={(e) => setRegData({ ...regData, name: e.target.value })}
              className="form-field w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2E8F0] text-xs"
            />
          </div>

          {regRole !== 'volunteer' && (
            <>
              <div>
                <label htmlFor="registration-entity" className="block text-xs font-bold text-[#1E3A5F] mb-1">
                  {regRole === 'donor' ? 'Business / establishment name *' : 'Organization / kitchen name *'}
                </label>
                <input
                  type="text"
                  placeholder={regRole === 'donor' ? 'e.g., Panaderya sa Kanto' : 'e.g., San Isidro Community Kitchen'}
                  id="registration-entity"
                  value={regData.entityName}
                  onChange={(e) => setRegData({ ...regData, entityName: e.target.value })}
                  className="form-field w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2E8F0] text-xs"
                />
              </div>

              <div>
                <label htmlFor="registration-type" className="block text-xs font-bold text-[#1E3A5F] mb-1">
                  {regRole === 'donor' ? 'Business type' : 'Organization type'}
                </label>
                <select
                  id="registration-type"
                  value={entityType}
                  onChange={(e) => setRegData({ ...regData, entityType: e.target.value })}
                  className="form-field w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2E8F0] text-xs"
                >
                  {entityTypes.map(type => <option key={type}>{type}</option>)}
                </select>
              </div>
            </>
          )}

          {regRole === 'organization' && (
            <div>
              <label htmlFor="registration-people" className="block text-xs font-bold text-[#1E3A5F] mb-1">Estimated people served daily</label>
              <input
                type="number"
                id="registration-people"
                  value={regData.peopleServed}
                onChange={(e) => setRegData({ ...regData, peopleServed: e.target.value })}
                className="form-field w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2E8F0] text-xs"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="registration-city" className="block text-xs font-bold text-[#1E3A5F] mb-1">City *</label>
              <select
                id="registration-city"
                  value={regData.city}
                onChange={(e) => setRegData({ ...regData, city: e.target.value })}
                className="form-field w-full px-3 py-2.5 rounded-xl bg-white border border-[#E2E8F0] text-xs"
              >
                <option>Makati</option>
                <option>Pasay</option>
                <option>Taguig</option>
                <option>Mandaluyong</option>
                <option>Manila</option>
                <option>Quezon City</option>
              </select>
            </div>
            <div>
              <label htmlFor="registration-phone" className="block text-xs font-bold text-[#1E3A5F] mb-1">Mobile number *</label>
              <input
                type="tel"
                placeholder="+63 917 000 0000"
                id="registration-phone"
                  value={regData.phone}
                onChange={(e) => setRegData({ ...regData, phone: e.target.value })}
                className="form-field w-full px-3 py-2.5 rounded-xl bg-white border border-[#E2E8F0] text-xs"
              />
            </div>
          </div>

          <div>
            <label htmlFor="registration-email" className="block text-xs font-bold text-[#1E3A5F] mb-1">Email address *</label>
            <input
              type="email"
              placeholder="name@domain.ph"
              id="registration-email"
                  value={regData.email}
              onChange={(e) => setRegData({ ...regData, email: e.target.value })}
              className="form-field w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2E8F0] text-xs"
            />
          </div>

          <div className="p-3.5 rounded-[14px] bg-[#F8FAFC] border border-dashed border-[#3B6EA5]">
            <p className="text-xs font-bold text-[#1E3A5F] mb-1">
              {regRole === 'donor'
                ? 'Sample shop verification documents'
                : regRole === 'organization'
                ? 'Sample organization verification documents'
                : 'Sample volunteer verification documents'}
            </p>
            <button
              type="button"
              onClick={() => setRegData({ ...regData, docUploaded: true })}
              className={`inline-flex items-center justify-center gap-2 min-h-11 mt-1 w-full py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                regData.docUploaded
                  ? 'bg-[#3B6EA5] text-white'
                  : 'bg-white text-[#1E3A5F] border border-[#E2E8F0]'
              }`}
            >
              {regData.docUploaded ? <Check className="h-4 w-4" aria-hidden="true" /> : <Paperclip className="h-4 w-4" aria-hidden="true" />}
              {regData.docUploaded ? 'Sample documents selected' : 'Use sample verification documents'}
            </button>
          </div>

          {registrationError && <p role="alert" className="form-error">{registrationError}</p>}
          <button
            onClick={() => {
              const profileError = validateProfile({
                name: regData.name, email: regData.email, phone: regData.phone, city: regData.city,
                ...(regRole === 'donor' ? { businessName: regData.entityName } : {}),
                ...(regRole === 'organization' ? { orgName: regData.entityName } : {}),
              });
              const peopleServed = Number(regData.peopleServed);
              const error = profileError || (!regData.docUploaded ? 'Select sample verification documents to continue.' : '') ||
                (regRole === 'organization' && (!Number.isFinite(peopleServed) || peopleServed < 0) ? 'Enter a valid non-negative number of people served.' : '');
              setRegistrationError(error);
              if (error) { showToast(error, 'error'); return; }
              onRegisterComplete({
                id: `user-new-${Date.now()}`,
                role: regRole,
                name: regData.name.trim(),
                businessName: regRole === 'donor' ? regData.entityName.trim() : undefined,
                businessType: regRole === 'donor' ? entityType : undefined,
                orgName: regRole === 'organization' ? regData.entityName.trim() : undefined,
                orgType: regRole === 'organization' ? entityType : undefined,
                email: regData.email.trim(),
                phone: regData.phone.trim(),
                city: regData.city.trim(),
                verified: false,
                verificationStatus: 'Pending',
                peopleServed: regRole === 'organization' ? peopleServed : undefined,
                urgency: 'Moderate',
                acceptedCategories: [],
                maxCapacity: 0,
                currentLoad: 0,
                storageFacilities: [],
                hasTransport: false,
                documents: ['Sample verification documents (demo only)'],
                joinedDate: new Date().toISOString(),
                suspended: false,
              });
            }}
            className="btn-success w-full py-3.5 text-sm"
          >
            Submit registration
          </button>
        </div>
      </div>
    );
  }

  if (authScreen === 'forgot-password') {
    return (
      <div className="flex-1 bg-white p-6 max-w-xl mx-auto w-full space-y-5">
        <button aria-label="Back to demo login" onClick={() => setAuthScreen('login')} className="btn-secondary min-w-11 p-2"><ChevronLeft className="h-4 w-4" /></button>
        <h2 className="text-xl font-semibold">About demo account access</h2>
        <p className="text-sm leading-relaxed text-slate-600">This prototype uses local demo profiles. It does not store passwords or send password reset emails. Open a saved account using its email address, or choose one of the sample roles.</p>
        <p className="text-sm leading-relaxed text-slate-600">Accounts are saved only in this browser and are removed when demo data is reset.</p>
        <button onClick={() => setAuthScreen('login')} className="btn-success w-full px-4 py-3 text-sm">Choose a demo account</button>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-white p-6 max-w-xl mx-auto w-full space-y-5">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#DBEAFE] text-[#1E3A5F]"><Check className="h-6 w-6" aria-hidden="true" /></div>
      <h2 className="text-xl font-semibold">Registration saved</h2>
      <p className="text-sm leading-relaxed text-slate-600">Your local demo profile for <strong>{regData.email}</strong> is saved and pending sample admin review. No verification email has been sent.</p>
      <p className="text-sm leading-relaxed text-slate-600">Open your profile to add contact and location details. Shops and organizations need admin approval before posting or claiming donations.</p>
      <button onClick={() => onDemoLogin(regData.email)} className="btn-success w-full px-4 py-3 text-sm">Open demo account</button>
    </div>
  );
}
