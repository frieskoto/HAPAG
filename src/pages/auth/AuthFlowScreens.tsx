import { useState, type Dispatch, type SetStateAction } from 'react';
import {
  Heart,
  Sparkles,
  ShieldCheck,
  Truck,
  ChevronLeft,
  Mail,
  Lock,
  Store,
  Building2,
} from 'lucide-react';
import type { AuthScreen, Role, User } from '../../types';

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
  onRegisterComplete: (newUser: User) => void;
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
}: AuthFlowScreensProps) {
  const [loginEmail, setLoginEmail] = useState('nena.bautista@panaderya-demo.ph');
  const [loginPass, setLoginPass] = useState('••••••••••••');
  const [resetEmail, setResetEmail] = useState('');
  const [otpCode, setOtpCode] = useState(['4', '8', '2', '9']);

  if (authScreen === 'splash') {
    return (
      <div className="flex-1 bg-gradient-to-b from-[#1E3A5F] via-[#2A4A6E] to-[#1E3A5F] text-white flex flex-col items-center justify-center p-8 text-center">
        <div className="mb-5 flex h-24 w-24 items-center justify-center overflow-hidden rounded-3xl bg-white p-1.5 shadow-2xl">
          <img src="/hapag-mark.png" alt="HAPAG logo" className="h-full w-full object-contain" />
        </div>
        <h1 className="text-3xl font-black tracking-tight mb-1">HAPAG</h1>
        <p className="text-xs font-medium text-[#DBEAFE] tracking-wide mb-6">
          Every Donation Finds a Table.
        </p>
        <div className="px-4 py-2 rounded-full bg-white/10 text-[11px] text-[#FFFFFF] italic">
          "Walang Sobrang Pagkain Kung May Nangangailangan."
        </div>
      </div>
    );
  }

  if (authScreen === 'welcome') {
    return (
      <div className="flex-1 bg-[#FFFFFF] flex flex-col justify-between p-6 max-w-xl mx-auto w-full overflow-y-auto">
        <div className="pt-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#DBEAFE] text-[#1E3A5F] text-xs font-bold mb-4">
            <Heart className="w-3.5 h-3.5 text-[#DC4C3E] fill-[#DC4C3E]" />
            <span>Bayanihan Food Rescue Network</span>
          </div>
          <img
            src="/hapag-lockup.png"
            alt="HAPAG — Smart Food Donation"
            className="mb-4 h-28 w-auto"
          />
          <h1 className="text-2xl font-extrabold text-[#1E3A5F] leading-tight mb-2">
            Walang Sobrang Pagkain Kung May Nangangailangan.
          </h1>
          <p className="text-xs text-slate-600 leading-relaxed mb-5">
            HAPAG connects bakeries, restaurants, and groceries across the Philippines with verified community kitchens, churches, and NGOs using intelligent SmartMatch routing.
          </p>

          <div className="space-y-2.5 mb-6">
            {[
              { icon: Sparkles, title: 'SmartMatch Prioritization', desc: 'Offers reach every verified organization; SmartMatch ranks them by capacity, storage & deadline.' },
              { icon: ShieldCheck, title: 'Verified & Food-Safe', desc: 'DTI/DSWD document screening & strict shelf-life validation.' },
              { icon: Truck, title: 'Coordinated Bayanihan Delivery', desc: 'Real-time tracking from shop counter to community table.' },
            ].map((f, idx) => (
              <div key={idx} className="p-3 rounded-2xl bg-white border border-[#E2E8F0] flex items-start gap-3 shadow-sm">
                <div className="p-2 rounded-xl bg-[#DBEAFE]/60 text-[#1E3A5F]">
                  <f.icon className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-[#1E3A5F]">{f.title}</h3>
                  <p className="text-[11px] text-slate-500">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-2.5">
          <button
            onClick={() => setAuthScreen('role-select')}
            className="w-full py-3.5 rounded-2xl bg-[#DC4C3E] hover:bg-[#C43F32] text-white font-bold text-sm shadow-lg transition cursor-pointer"
          >
            Create an Account
          </button>
          <button
            onClick={() => setAuthScreen('login')}
            className="w-full py-3.5 rounded-2xl bg-[#1E3A5F] hover:bg-[#3B6EA5] text-white font-bold text-sm transition cursor-pointer"
          >
            Log In
          </button>
          <button
            onClick={() => setAuthScreen('app')}
            className="w-full py-2 text-xs font-bold text-[#3B6EA5] hover:underline cursor-pointer"
          >
            Return to Interactive Demo Dashboard →
          </button>
        </div>
      </div>
    );
  }

  if (authScreen === 'login') {
    return (
      <div className="flex-1 bg-[#FFFFFF] p-6 max-w-xl mx-auto w-full flex flex-col justify-between overflow-y-auto">
        <div>
          <button
            onClick={() => setAuthScreen('welcome')}
            className="p-2 rounded-xl bg-[#F8FAFC] text-[#1E3A5F] mb-5 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <h2 className="text-2xl font-extrabold text-[#1E3A5F] mb-1">Welcome Back</h2>
          <p className="text-xs text-slate-500 mb-6">Sign in to continue sharing surplus food with communities.</p>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#1E3A5F] mb-1">Email Address</label>
              <div className="flex items-center gap-2 px-3.5 py-3 rounded-2xl bg-white border border-[#E2E8F0]">
                <Mail className="w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full text-xs focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E3A5F] mb-1">Password</label>
              <div className="flex items-center gap-2 px-3.5 py-3 rounded-2xl bg-white border border-[#E2E8F0]">
                <Lock className="w-4 h-4 text-slate-400" />
                <input
                  type="password"
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  className="w-full text-xs focus:outline-none"
                />
              </div>
              <div className="text-right mt-1.5">
                <button
                  onClick={() => setAuthScreen('forgot-password')}
                  className="text-[11px] font-bold text-[#DC4C3E] hover:underline cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>
            </div>

            <button
              onClick={() => {
                if (!loginEmail.includes('@')) {
                  showToast('Please enter a valid email address.', 'error');
                  return;
                }
                showToast('Signed in successfully!', 'success');
                setAuthScreen('app');
              }}
              className="w-full py-3.5 rounded-2xl bg-[#1E3A5F] text-white font-bold text-sm shadow-md hover:bg-[#3B6EA5] transition cursor-pointer"
            >
              Sign In to HAPAG
            </button>

            <div className="pt-3 border-t border-[#E2E8F0]">
              <p className="text-[11px] font-bold text-slate-500 mb-2 text-center">Quick Demo Role Login</p>
              <div className="grid grid-cols-2 gap-2">
                {([
                  { role: 'donor', label: 'Panaderya (Shop)' },
                  { role: 'organization', label: 'Pasay Kitchen (Org)' },
                  { role: 'volunteer', label: 'Kuya Marco (Rider)' },
                  { role: 'admin', label: 'Ate Clarissa (Admin)' },
                ] as const).map((item) => (
                  <button
                    key={item.role}
                    onClick={() => switchRole(item.role)}
                    className="py-2 px-3 rounded-xl bg-[#F8FAFC] hover:bg-[#DBEAFE] text-[#1E3A5F] text-[11px] font-bold transition cursor-pointer"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-slate-500 pt-4">
          New to HAPAG?{' '}
          <button
            onClick={() => setAuthScreen('role-select')}
            className="font-bold text-[#DC4C3E] underline cursor-pointer"
          >
            Register Account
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
      <div className="flex-1 bg-[#FFFFFF] p-6 max-w-xl mx-auto w-full overflow-y-auto">
        <button
          onClick={() => setAuthScreen('welcome')}
          className="p-2 rounded-xl bg-[#F8FAFC] text-[#1E3A5F] mb-4 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <h2 className="text-xl font-extrabold text-[#1E3A5F] mb-1">Choose Your Account Type</h2>
        <p className="text-xs text-slate-500 mb-5">
          All Shops and Organizations undergo document verification to ensure food safety & trust.
        </p>

        <div className="space-y-3 mb-6">
          {roles.map((r) => {
            const Icon = r.icon;
            const selected = regRole === r.id;
            return (
              <div
                key={r.id}
                onClick={() => setRegRole(r.id)}
                className={`p-4 rounded-2xl border-2 transition cursor-pointer ${
                  selected
                    ? 'border-[#DC4C3E] bg-white shadow-md'
                    : 'border-[#E2E8F0] bg-white/70 hover:border-[#3B6EA5]'
                }`}
              >
                <div className="flex items-center gap-3 mb-1.5">
                  <div className={`p-2.5 rounded-xl ${selected ? 'bg-[#DC4C3E] text-white' : 'bg-[#DBEAFE] text-[#1E3A5F]'}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-[#1E3A5F]">{r.title}</h3>
                    <p className="text-[11px] font-semibold text-[#3B6EA5]">{r.subtitle}</p>
                  </div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{r.desc}</p>
              </div>
            );
          })}
        </div>

        <button
          onClick={() => setAuthScreen('register')}
          className="w-full py-3.5 rounded-2xl bg-[#1E3A5F] text-white font-bold text-sm shadow-md hover:bg-[#3B6EA5] transition cursor-pointer"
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
          onClick={() => setAuthScreen('role-select')}
          className="p-2 rounded-xl bg-[#F8FAFC] text-[#1E3A5F] mb-4 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <h2 className="text-xl font-extrabold text-[#1E3A5F] mb-1">
          {regRole === 'donor'
            ? 'Shop Registration'
            : regRole === 'organization'
            ? 'Organization Registration'
            : 'Volunteer Registration'}
        </h2>
        <p className="text-xs text-slate-500 mb-4">Complete your profile details for admin verification.</p>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-[#1E3A5F] mb-1">Representative Full Name *</label>
            <input
              type="text"
              placeholder="e.g., Juan Dela Cruz"
              value={regData.name}
              onChange={(e) => setRegData({ ...regData, name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2E8F0] text-xs"
            />
          </div>

          {regRole !== 'volunteer' && (
            <>
              <div>
                <label className="block text-xs font-bold text-[#1E3A5F] mb-1">
                  {regRole === 'donor' ? 'Business / Establishment Name *' : 'Organization / Kitchen Name *'}
                </label>
                <input
                  type="text"
                  placeholder={regRole === 'donor' ? 'e.g., Panaderya sa Kanto' : 'e.g., San Isidro Community Kitchen'}
                  value={regData.entityName}
                  onChange={(e) => setRegData({ ...regData, entityName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2E8F0] text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1E3A5F] mb-1">
                  {regRole === 'donor' ? 'Business Type' : 'Organization Type'}
                </label>
                <select
                  value={regData.entityType}
                  onChange={(e) => setRegData({ ...regData, entityType: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2E8F0] text-xs"
                >
                  {regRole === 'donor' ? (
                    <>
                      <option>Bakery</option>
                      <option>Restaurant</option>
                      <option>Grocery Store</option>
                      <option>Hotel</option>
                      <option>Food Establishment</option>
                    </>
                  ) : (
                    <>
                      <option>Community Kitchen</option>
                      <option>Church</option>
                      <option>NGO / Foundation</option>
                      <option>Charitable Institution</option>
                    </>
                  )}
                </select>
              </div>
            </>
          )}

          {regRole === 'organization' && (
            <div>
              <label className="block text-xs font-bold text-[#1E3A5F] mb-1">Estimated People Served Daily</label>
              <input
                type="number"
                value={regData.peopleServed}
                onChange={(e) => setRegData({ ...regData, peopleServed: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2E8F0] text-xs"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-bold text-[#1E3A5F] mb-1">City *</label>
              <select
                value={regData.city}
                onChange={(e) => setRegData({ ...regData, city: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#E2E8F0] text-xs"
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
              <label className="block text-xs font-bold text-[#1E3A5F] mb-1">Mobile Number *</label>
              <input
                type="text"
                placeholder="+63 917 000 0000"
                value={regData.phone}
                onChange={(e) => setRegData({ ...regData, phone: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#E2E8F0] text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1E3A5F] mb-1">Email Address *</label>
            <input
              type="email"
              placeholder="name@domain.ph"
              value={regData.email}
              onChange={(e) => setRegData({ ...regData, email: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2E8F0] text-xs"
            />
          </div>

          <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-dashed border-[#3B6EA5]">
            <p className="text-xs font-bold text-[#1E3A5F] mb-1">
              {regRole === 'donor'
                ? 'Verification Documents (DTI/SEC + Sanitary Permit)'
                : regRole === 'organization'
                ? 'Verification Documents (DSWD / SEC / Barangay Endorsement)'
                : 'Valid Government ID and Drivers License'}
            </p>
            <button
              type="button"
              onClick={() => setRegData({ ...regData, docUploaded: true })}
              className={`mt-1 w-full py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                regData.docUploaded
                  ? 'bg-[#3B6EA5] text-white'
                  : 'bg-white text-[#1E3A5F] border border-[#E2E8F0]'
              }`}
            >
              {regData.docUploaded ? '✓ Verification PDF Attached' : '+ Attach Verification Documents'}
            </button>
          </div>

          <button
            onClick={() => {
              if (!regData.name || !regData.email) {
                showToast('Please enter your name and email address.', 'error');
                return;
              }
              onRegisterComplete({
                id: `user-new-${Date.now()}`,
                role: regRole,
                name: regData.name,
                businessName: regRole === 'donor' ? regData.entityName || `${regData.name}'s Shop` : undefined,
                orgName: regRole === 'organization' ? regData.entityName || `${regData.name} Foundation` : undefined,
                email: regData.email,
                phone: regData.phone || '+63 917 555 0199',
                city: regData.city,
                barangay: `Brgy. Central, ${regData.city}`,
                exactAddress: `123 Main St., ${regData.city}`,
                coords: { x: 50, y: 50 },
                verified: false,
                verificationStatus: 'Pending',
                peopleServed: Number(regData.peopleServed) || 80,
                urgency: 'Moderate',
                acceptedCategories: ['Bread and Bakery', 'Prepared Meals', 'Canned Goods'],
                maxCapacity: 150,
                currentLoad: 20,
                storageFacilities: ['Ambient', 'Chilled'],
                hasTransport: true,
                documents: ['Submitted Online Permit Package 2026'],
                joinedDate: '2026-11-29',
                suspended: false,
              });
            }}
            className="w-full py-3.5 rounded-2xl bg-[#DC4C3E] text-white font-bold text-sm shadow-md hover:bg-[#C43F32] transition cursor-pointer"
          >
            Submit Registration
          </button>
        </div>
      </div>
    );
  }

  if (authScreen === 'forgot-password') {
    return (
      <div className="flex-1 bg-[#FFFFFF] p-6 max-w-xl mx-auto w-full">
        <button
          onClick={() => setAuthScreen('login')}
          className="p-2 rounded-xl bg-[#F8FAFC] text-[#1E3A5F] mb-5 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <h2 className="text-xl font-extrabold text-[#1E3A5F] mb-1">Reset Password</h2>
        <p className="text-xs text-slate-500 mb-5">
          Enter your registered email address and we will send a password recovery link.
        </p>
        <input
          type="email"
          placeholder="Enter your email..."
          value={resetEmail}
          onChange={(e) => setResetEmail(e.target.value)}
          className="w-full px-3.5 py-3 rounded-2xl bg-white border border-[#E2E8F0] text-xs mb-4"
        />
        <button
          onClick={() => {
            showToast('Password reset link sent to your email!', 'success');
            setAuthScreen('login');
          }}
          className="w-full py-3.5 rounded-2xl bg-[#1E3A5F] text-white font-bold text-sm cursor-pointer"
        >
          Send Reset Link
        </button>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-[#FFFFFF] p-6 max-w-xl mx-auto w-full flex flex-col justify-between">
      <div>
        <div className="w-14 h-14 rounded-2xl bg-[#DBEAFE] text-[#1E3A5F] flex items-center justify-center mb-4">
          <Mail className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-extrabold text-[#1E3A5F] mb-1">Verify Your Email</h2>
        <p className="text-xs text-slate-600 leading-relaxed mb-5">
          We sent a 4-digit verification code to <span className="font-bold">{regData.email || 'your email'}</span>. Your account is also queued for HAPAG Admin verification.
        </p>

        <div className="flex gap-3 justify-center mb-6">
          {otpCode.map((digit, i) => (
            <input
              key={i}
              type="text"
              maxLength={1}
              value={digit}
              onChange={(e) => {
                const next = [...otpCode];
                next[i] = e.target.value;
                setOtpCode(next);
              }}
              className="w-12 h-14 text-center text-lg font-extrabold rounded-2xl bg-white border-2 border-[#3B6EA5] text-[#1E3A5F]"
            />
          ))}
        </div>

        <button
          onClick={() => {
            showToast('Email verified! Pending admin permit review.', 'success');
            setAuthScreen('app');
          }}
          className="w-full py-3.5 rounded-2xl bg-[#DC4C3E] text-white font-bold text-sm shadow-md cursor-pointer"
        >
          Verify & Continue to App
        </button>
      </div>
    </div>
  );
}
