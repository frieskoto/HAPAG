import { useState, useEffect, useMemo } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Bell,
  ChevronLeft,
} from 'lucide-react';
import {
  INITIAL_USERS,
  INITIAL_DONATIONS,
  INITIAL_NOTIFICATIONS,
  INITIAL_ISSUES,
} from './data/fixtures';
import { usePersistentState, resetHapagDemoData } from './hooks/usePersistentState';
import { BottomNavBar, SidebarNav } from './components';
import {
  AuthFlowScreens,
  DonorDashboard,
  PostDonationScreen,
  MyDonationsScreen,
  SmartMatchScreen,
  PickupSchedulingScreen,
  OrganizationDashboard,
  DiscoverDonationsScreen,
  OrganizationNeedsScreen,
  VolunteerDashboard,
  VolunteerAssignmentsScreen,
  VolunteerHistoryScreen,
  AdminDashboardScreen,
  AdminUsersVerificationScreen,
  AdminDonationsIssuesScreen,
  AdminSystemSettingsScreen,
  DonationDetailScreen,
  ImpactDashboardScreen,
  NotificationsScreen,
  ProfileScreen,
  HelpFaqScreen,
  SettingsScreen,
  type RegistrationFormData,
} from './pages';
import type {
  AuthScreen,
  Donation,
  Issue,
  Notification,
  Role,
  SubScreen,
  User,
} from './types';

interface ToastState {
  message: string;
  type: 'success' | 'error' | 'info';
}

interface ConfirmModalState {
  title: string;
  message: string;
  confirmText?: string;
  onConfirm: () => void;
}

export default function App() {
  const [authScreen, setAuthScreen] = useState<AuthScreen>('app');
  const [showSplashFirst, setShowSplashFirst] = useState(true);
  const [activeRole, setActiveRole] = usePersistentState<Role>('active_role', 'donor');
  const [activeTab, setActiveTab] = useState<string>(() =>
    activeRole === 'admin' ? 'dashboard' : 'home'
  );
  const [subScreen, setSubScreen] = useState<SubScreen>(null);

  const [users, setUsers] = usePersistentState<User[]>('users', INITIAL_USERS as User[]);
  const [donations, setDonations] = usePersistentState<Donation[]>(
    'donations',
    INITIAL_DONATIONS as Donation[]
  );
  const [notifications, setNotifications] = usePersistentState<Notification[]>(
    'notifications',
    INITIAL_NOTIFICATIONS as Notification[]
  );
  const [issues, setIssues] = usePersistentState<Issue[]>('issues', INITIAL_ISSUES as Issue[]);

  const currentUser = useMemo<User>(() => {
    if (activeRole === 'donor') return users.find((u) => u.id === 'user-donor-1') || users[0];
    if (activeRole === 'organization')
      return users.find((u) => u.id === 'user-org-1') || users[0];
    if (activeRole === 'volunteer')
      return users.find((u) => u.id === 'user-vol-1') || users[0];
    return users.find((u) => u.id === 'user-admin-1') || users[0];
  }, [activeRole, users]);

  const [radiusSteps, setRadiusSteps] = usePersistentState<number[]>('radius_steps', [3, 5, 10]);
  const [currentRadiusIndex, setCurrentRadiusIndex] = useState(2);
  const [impactPeriod, setImpactPeriod] = useState('Monthly');

  const [toast, setToast] = useState<ToastState | null>(null);
  const [confirmModal, setConfirmModal] = useState<ConfirmModalState | null>(null);
  const [isLoadingTransition, setIsLoadingTransition] = useState(false);

  const [regRole, setRegRole] = useState<Role>('donor');
  const [regData, setRegData] = useState<RegistrationFormData>({
    name: '',
    entityName: '',
    entityType: 'Bakery',
    email: '',
    phone: '',
    city: 'Makati',
    peopleServed: '100',
    docUploaded: false,
  });

  useEffect(() => {
    if (showSplashFirst) {
      setAuthScreen('splash');
      const timer = setTimeout(() => {
        setShowSplashFirst(false);
        setAuthScreen('app');
      }, 1800);
      return () => clearTimeout(timer);
    }
  }, [showSplashFirst]);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3400);
  };

  const triggerTransition = (callback: () => void) => {
    setIsLoadingTransition(true);
    setTimeout(() => {
      callback();
      setIsLoadingTransition(false);
    }, 220);
  };

  const switchRole = (newRole: Role) => {
    triggerTransition(() => {
      setActiveRole(newRole);
      setSubScreen(null);
      setActiveTab(newRole === 'admin' ? 'dashboard' : 'home');
      setAuthScreen('app');
      const labels: Record<Role, string> = {
        donor: 'Shop (Panaderya ni Aling Nena)',
        organization: 'Organization (Pasay Community Kitchen)',
        volunteer: 'Volunteer (Kuya Marco Santos)',
        admin: 'Administrator (Ate Clarissa Reyes)',
      };
      showToast(`Switched to ${labels[newRole]}`, 'info');
    });
  };

  const handleResetDemo = () => {
    setConfirmModal({
      title: 'Reset Demo Data?',
      message:
        'This restores all sample users, donations, notifications, and issues back to their original demo values.',
      confirmText: 'Reset Data',
      onConfirm: () => {
        resetHapagDemoData();
        setUsers(INITIAL_USERS as User[]);
        setDonations(INITIAL_DONATIONS as Donation[]);
        setNotifications(INITIAL_NOTIFICATIONS as Notification[]);
        setIssues(INITIAL_ISSUES as Issue[]);
        setRadiusSteps([3, 5, 10]);
        setActiveRole('donor');
        setActiveTab('home');
        setSubScreen(null);
        showToast('Demo data reset to initial fixtures.', 'info');
      },
    });
  };

  const unreadNotifCount = useMemo(() => {
    return notifications.filter(
      (n) => !n.read && (n.targetRole === 'all' || n.targetRole === activeRole)
    ).length;
  }, [notifications, activeRole]);

  const addNotification = (
    targetRole: Notification['targetRole'],
    type: string,
    title: string,
    message: string
  ) => {
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        targetRole,
        type,
        title,
        message,
        time: 'Just now',
        read: false,
      },
      ...prev,
    ]);
  };

  const handleCreateDonation = (
    newDonationPayload: Partial<Donation> & { foodName: string; quantity: number }
  ) => {
    const newId = `don-${Date.now()}`;
    const refNumber = `HPG-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const created: Donation = {
      id: newId,
      refNumber,
      donorId: currentUser.id,
      donorName: currentUser.businessName || currentUser.name,
      donorCity: currentUser.city,
      approxLocation: currentUser.barangay || currentUser.city,
      exactPickupAddress: currentUser.exactAddress || currentUser.city,
      foodName: newDonationPayload.foodName,
      category: newDonationPayload.category || 'Bread and Bakery',
      description: newDonationPayload.description || '',
      quantity: newDonationPayload.quantity,
      unit: newDonationPayload.unit || 'pieces',
      estimatedServings: newDonationPayload.estimatedServings || newDonationPayload.quantity,
      estimatedValuePhp: newDonationPayload.estimatedValuePhp || newDonationPayload.quantity * 20,
      imagePreset: newDonationPayload.imagePreset || 'bread',
      prepDateTime: newDonationPayload.prepDateTime || '',
      expiryDateTime: newDonationPayload.expiryDateTime || '',
      collectionDeadline: newDonationPayload.collectionDeadline || 'Today',
      storageReq: newDonationPayload.storageReq || 'Ambient',
      allergens: newDonationPayload.allergens || [],
      pickupWindow: newDonationPayload.pickupWindow || '2:00 PM - 6:00 PM',
      instructions: newDonationPayload.instructions || 'Standard front-desk shop turnover.',
      status: 'Available',
      matchedOrgId: null,
      matchedOrgName: null,
      volunteerId: null,
      volunteerName: null,
      scheduledTime: null,
      createdAt: 'Just now',
      timeline: [
        {
          status: 'Donation Posted',
          time: 'Just now',
          actor: `${currentUser.name} (${currentUser.businessName || currentUser.name})`,
          note: `${newDonationPayload.quantity} ${newDonationPayload.unit || 'pieces'} of ${newDonationPayload.foodName} posted.`,
        },
        {
          status: 'Organizations Notified',
          time: 'Just now',
          actor: 'HAPAG Broadcast',
          note: 'Offer broadcast to all verified organizations in range; any of them may claim it.',
        },
      ],
    };

    setDonations((prev) => [created, ...prev]);
    addNotification(
      'organization',
      'offer',
      `New Donation Offer: ${created.foodName}`,
      `${created.donorName} (${created.donorCity}) posted ${created.quantity} ${created.unit}. Open to all verified organizations — the first to accept reserves it.`
    );
    setSubScreen(null);
    setActiveTab('donations');
    showToast(`Donation ${refNumber} posted — all eligible organizations notified.`, 'success');
  };

  const handleOrgAcceptDonation = (donationId: string) => {
    const target = donations.find((d) => d.id === donationId);
    if (!target) return;
    if (
      ['Accepted', 'Scheduled for Pickup', 'Distributed'].includes(
        target.status
      )
    ) {
      showToast('This donation has already been claimed by an organization.', 'error');
      return;
    }

    const orgUser =
      activeRole === 'organization'
        ? currentUser
        : users.find((u) => u.id === 'user-org-1') || currentUser;

    setDonations((prev) =>
      prev.map((d) =>
        d.id === donationId
          ? {
              ...d,
              status: 'Accepted',
              matchedOrgId: orgUser.id,
              matchedOrgName: orgUser.orgName || orgUser.name,
              timeline: [
                ...d.timeline,
                {
                  status: 'Donation Accepted',
                  time: 'Just now',
                  actor: `${orgUser.name} (${orgUser.orgName || orgUser.name})`,
                  note: `Reserved donation (${d.quantity} ${d.unit}) to prevent duplicate claims.`,
                },
              ],
            }
          : d
      )
    );
    addNotification(
      'donor',
      'accepted',
      `Offer Accepted by ${orgUser.orgName || orgUser.name}!`,
      `${orgUser.orgName || orgUser.name} accepted ${target.foodName} (${target.refNumber}). Ready for pickup scheduling.`
    );
    addNotification(
      'volunteer',
      'pickup',
      'New Pickup Assignment Available',
      `${target.donorCity} → ${orgUser.city} (${target.foodName}).`
    );
    showToast(`Donation ${target.refNumber} accepted & reserved!`, 'success');
  };

  const handleOrgDeclineDonation = (donationId: string) => {
    const target = donations.find((d) => d.id === donationId);
    if (!target) return;

    setDonations((prev) =>
      prev.map((d) =>
        d.id === donationId
          ? {
              ...d,
              status: 'Available',
              matchedOrgId: null,
              matchedOrgName: null,
              timeline: [
                ...d.timeline,
                {
                  status: 'Offer Declined – Re-queued',
                  time: 'Just now',
                  actor: currentUser.orgName || 'Organization',
                  note: 'Offer declined; the listing is available to other organizations again.',
                },
              ],
            }
          : d
      )
    );
    showToast('Offer declined. The listing is available to other organizations again.', 'info');
  };

  const handleSchedulePickup = (
    donationId: string,
    scheduleInfo: {
      date: string;
      time: string;
      volunteerId: string;
      volunteerName: string;
      instructions: string;
    }
  ) => {
    setDonations((prev) =>
      prev.map((d) =>
        d.id === donationId
          ? {
              ...d,
              status: 'Scheduled for Pickup',
              volunteerId: scheduleInfo.volunteerId,
              volunteerName: scheduleInfo.volunteerName,
              scheduledTime: `${scheduleInfo.date} at ${scheduleInfo.time}`,
              instructions: scheduleInfo.instructions || d.instructions,
              timeline: [
                ...d.timeline,
                {
                  status: 'Pickup Scheduled',
                  time: 'Just now',
                  actor: currentUser.name,
                  note: `Scheduled for ${scheduleInfo.date}, ${scheduleInfo.time} with ${scheduleInfo.volunteerName}.`,
                },
              ],
            }
          : d
      )
    );
    addNotification(
      'volunteer',
      'pickup',
      'Pickup Confirmed on Your Schedule',
      `Scheduled pickup for ${scheduleInfo.date} at ${scheduleInfo.time}.`
    );
    setSubScreen(null);
    showToast('Pickup scheduled & volunteer notified!', 'success');
  };

  const handleVolunteerAcceptTask = (donationId: string) => {
    setDonations((prev) =>
      prev.map((d) =>
        d.id === donationId
          ? {
              ...d,
              status: d.status === 'Accepted' ? 'Scheduled for Pickup' : d.status,
              volunteerId: currentUser.id,
              volunteerName: currentUser.name,
              scheduledTime: d.scheduledTime || 'Today, Within 45 mins',
              timeline: [
                ...d.timeline,
                {
                  status: 'Volunteer Assigned',
                  time: 'Just now',
                  actor: currentUser.name,
                  note: 'Volunteer accepted the pickup & handover task. Exact addresses unlocked.',
                },
              ],
            }
          : d
      )
    );
    showToast('Pickup task accepted! Exact addresses unlocked.', 'success');
  };

  const handleAdvanceDonationStatus = (
    donationId: string,
    nextStatus: Donation['status'],
    noteText: string
  ) => {
    setDonations((prev) =>
      prev.map((d) =>
        d.id === donationId
          ? {
              ...d,
              status: nextStatus,
              distributionNote: nextStatus === 'Distributed' ? noteText : d.distributionNote,
              timeline: [
                ...d.timeline,
                {
                  status: nextStatus,
                  time: 'Just now',
                  actor: `${currentUser.name} (${activeRole.toUpperCase()})`,
                  note: noteText,
                },
              ],
            }
          : d
      )
    );
    if (nextStatus === 'Distributed') {
      addNotification('donor', 'impact', 'Community Distribution Confirmed!', noteText);
    }
    showToast(`Status updated to: ${nextStatus}`, 'success');
  };

  const handleAdminVerifyUser = (userId: string, approve: boolean) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? {
              ...u,
              verified: approve,
              verificationStatus: approve ? 'Verified' : 'Rejected',
            }
          : u
      )
    );
    showToast(
      approve ? 'Account verified & approved!' : 'Verification rejected.',
      approve ? 'success' : 'info'
    );
  };

  const handleToggleSuspendUser = (userId: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, suspended: !u.suspended } : u))
    );
    showToast('User account status updated.', 'info');
  };

  return (
    <div className="min-h-screen w-full bg-[#F8FAFC] font-sans text-[#1E3A5F]">
      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-md z-50 animate-bounce">
          <div
            className={`px-4 py-3 rounded-2xl shadow-xl text-xs font-semibold flex items-center gap-2.5 border ${
              toast.type === 'error'
                ? 'bg-[#C43F32] text-white border-[#E88A7F]'
                : toast.type === 'info'
                ? 'bg-[#1E3A5F] text-[#FFFFFF] border-[#3B6EA5]'
                : 'bg-[#3B6EA5] text-white border-[#DBEAFE]'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#DBEAFE] shrink-0" />
            )}
            <span className="leading-snug">{toast.message}</span>
          </div>
        </div>
      )}

      {confirmModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-5">
          <div className="bg-white rounded-3xl p-5 w-full max-w-[340px] shadow-2xl border border-[#E2E8F0]">
            <div className="w-11 h-11 rounded-2xl bg-[#E4655A]/15 text-[#DC4C3E] flex items-center justify-center mb-3">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-[#1E3A5F] mb-1">{confirmModal.title}</h3>
            <p className="text-xs text-slate-600 leading-relaxed mb-4">{confirmModal.message}</p>
            <div className="flex gap-2.5">
              <button
                onClick={() => setConfirmModal(null)}
                className="flex-1 py-2.5 rounded-xl bg-[#F8FAFC] text-[#1E3A5F] text-xs font-bold hover:bg-[#E2E8F0] transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  confirmModal.onConfirm();
                  setConfirmModal(null);
                }}
                className="flex-1 py-2.5 rounded-xl bg-[#DC4C3E] text-white text-xs font-bold hover:bg-[#C43F32] transition cursor-pointer"
              >
                {confirmModal.confirmText || 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}

      {authScreen !== 'app' ? (
        <div className="flex min-h-screen w-full flex-col bg-[#F8FAFC]">
          <AuthFlowScreens
            authScreen={authScreen}
            setAuthScreen={setAuthScreen}
            regRole={regRole}
            setRegRole={setRegRole}
            regData={regData}
            setRegData={setRegData}
            switchRole={switchRole}
            showToast={showToast}
            onRegisterComplete={(newUser) => {
              setUsers((prev) => [...prev, newUser]);
              setAuthScreen('verify-email');
            }}
          />
        </div>
      ) : (
        <div className="w-full min-h-screen bg-[#F8FAFC] md:flex">
          <SidebarNav
            activeRole={activeRole}
            activeTab={activeTab}
            currentUser={currentUser}
            unreadNotifCount={unreadNotifCount}
            onSelectTab={(tabId) => {
              setSubScreen(null);
              setActiveTab(tabId);
            }}
            onSwitchRole={switchRole}
            onOpenAuth={() => setAuthScreen('welcome')}
            onResetDemo={handleResetDemo}
          />

          <div className="relative flex-1 flex flex-col min-w-0 min-h-screen">
            <header className="sticky top-0 z-20 shrink-0 bg-[#16304F] px-4 pb-2.5 pt-3 text-[#F8FAFC] md:hidden">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  {subScreen ? (
                    <button
                      onClick={() => setSubScreen(null)}
                      className="p-1.5 rounded-xl bg-[#3B6EA5] hover:bg-[#2E5A87] text-white transition cursor-pointer"
                      aria-label="Back"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                  ) : (
                    <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-lg bg-white p-0.5">
                      <img src="/hapag-mark.png" alt="HAPAG logo" className="h-full w-full object-contain" />
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-['Bricolage_Grotesque'] text-[17px] font-semibold leading-none tracking-tight text-white">
                        HAPAG
                      </span>
                      <span className="rounded-full bg-[#24405F] px-1.5 py-0.5 text-[10px] font-semibold text-[#DBEAFE]">
                        PH
                      </span>
                    </div>
                    <p className="mt-0.5 max-w-[190px] truncate text-[10.5px] leading-none text-[#A9C6E4]">
                      {currentUser?.businessName || currentUser?.orgName || currentUser?.name}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setAuthScreen('welcome')}
                    className="rounded-md px-2 py-1 text-[10.5px] font-medium text-[#A9C6E4] transition hover:bg-white/10 hover:text-white cursor-pointer"
                    title="Open Login / Registration Flow"
                  >
                    Auth Flow
                  </button>
                  <button
                    onClick={() => {
                      setSubScreen(null);
                      setActiveTab(activeRole === 'admin' ? 'reports' : 'notifications');
                    }}
                    className="relative rounded-md p-1.5 transition hover:bg-white/10 cursor-pointer"
                  >
                    <Bell className="w-4 h-4 text-[#FFFFFF]" />
                    {unreadNotifCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#DC4C3E] text-white text-[9px] font-bold flex items-center justify-center">
                        {unreadNotifCount}
                      </span>
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-1 rounded-lg bg-[#132943] p-1">
                {(
                  [
                    { id: 'donor', label: 'Shop' },
                    { id: 'organization', label: 'Organization' },
                    { id: 'volunteer', label: 'Volunteer' },
                    { id: 'admin', label: 'Admin' },
                  ] as const
                ).map((r) => (
                  <button
                    key={r.id}
                    onClick={() => switchRole(r.id)}
                    className={`flex-1 rounded-md py-1 text-[10.5px] font-semibold transition cursor-pointer ${
                      activeRole === r.id
                        ? 'bg-[#F8FAFC] text-[#16304F]'
                        : 'text-[#A9C6E4] hover:text-white'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </header>

            <main className="flex-1 space-y-4 bg-[#F8FAFC] px-4 pb-24 pt-4 md:px-6 md:pb-16 md:pt-6">
              {subScreen && (
                <div className="hidden md:flex items-center">
                  <button
                    onClick={() => setSubScreen(null)}
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    <ChevronLeft className="w-4 h-4" /> Back
                  </button>
                </div>
              )}

              {isLoadingTransition ? (
                <div className="space-y-3 animate-pulse pt-4">
                  <div className="h-28 rounded-xl bg-[#E2E8F0]" />
                  <div className="h-20 rounded-xl bg-[#E2E8F0]" />
                  <div className="h-36 rounded-xl bg-[#E2E8F0]" />
                </div>
              ) : (
                <>
                  {subScreen?.name === 'post-donation' && (
                    <PostDonationScreen
                      currentUser={currentUser}
                      onCancel={() => setSubScreen(null)}
                      onSubmit={handleCreateDonation}
                      showToast={showToast}
                    />
                  )}

                  {subScreen?.name === 'donation-detail' && (
                    <DonationDetailScreen
                      donation={donations.find((d) => d.id === subScreen.id)}
                      activeRole={activeRole}
                      currentUser={currentUser}
                      onBack={() => setSubScreen(null)}
                      onOpenSchedule={(id) => setSubScreen({ name: 'schedule-pickup', id })}
                      onAcceptOffer={handleOrgAcceptDonation}
                      onDeclineOffer={handleOrgDeclineDonation}
                      onAdvanceStatus={handleAdvanceDonationStatus}
                      onReportIssue={(refNum) => {
                        setIssues((prev) => [
                          {
                            id: `iss-${Date.now()}`,
                            refNumber: refNum,
                            reporter: currentUser.name,
                            subject: 'Food Safety / Handling Inspection Requested',
                            severity: 'Medium',
                            status: 'Open',
                            date: '2026-11-29',
                            notes: 'Flagged by user via mobile app for admin review.',
                          },
                          ...prev,
                        ]);
                        showToast('Concern reported to HAPAG Food Safety Team.', 'info');
                      }}
                    />
                  )}

                  {subScreen?.name === 'schedule-pickup' && (
                    <PickupSchedulingScreen
                      donation={donations.find((d) => d.id === subScreen.id)}
                      volunteers={users.filter((u) => u.role === 'volunteer')}
                      onBack={() => setSubScreen(null)}
                      onConfirmSchedule={handleSchedulePickup}
                    />
                  )}

                  {subScreen?.name === 'impact' && (
                    <ImpactDashboardScreen
                      donations={donations}
                      period={impactPeriod}
                      setPeriod={setImpactPeriod}
                    />
                  )}

                  {subScreen?.name === 'org-needs' && (
                    <OrganizationNeedsScreen
                      org={currentUser}
                      onBack={() => setSubScreen(null)}
                      onSave={(updates) => {
                        setUsers((prev) =>
                          prev.map((u) => (u.id === currentUser.id ? { ...u, ...updates } : u))
                        );
                        setSubScreen(null);
                        showToast('Organization food needs & capacity updated!', 'success');
                      }}
                    />
                  )}

                  {subScreen?.name === 'faqs' && <HelpFaqScreen />}

                  {subScreen?.name === 'settings' && (
                    <SettingsScreen
                      currentUser={currentUser}
                      onLogout={() => setAuthScreen('welcome')}
                      onResetDemo={handleResetDemo}
                    />
                  )}

                  {!subScreen && (
                    <>
                      {activeRole === 'donor' && activeTab === 'home' && (
                        <DonorDashboard
                          user={currentUser}
                          donations={donations.filter((d) => d.donorId === currentUser.id)}
                          organizations={users.filter(
                            (u) => u.role === 'organization' && u.verified && !u.suspended
                          )}
                          onPostDonation={() => setSubScreen({ name: 'post-donation' })}
                          onOpenImpact={() => setSubScreen({ name: 'impact' })}
                        />
                      )}

                      {activeRole === 'donor' && activeTab === 'donations' && (
                        <MyDonationsScreen
                          donations={donations.filter((d) => d.donorId === currentUser.id)}
                          onSelectDonation={(id) => setSubScreen({ name: 'donation-detail', id })}
                          onOpenSchedule={(id) => setSubScreen({ name: 'schedule-pickup', id })}
                        />
                      )}

                      {activeRole === 'organization' && activeTab === 'home' && (
                        <OrganizationDashboard
                          org={currentUser}
                          donations={donations}
                          onOpenNeeds={() => setSubScreen({ name: 'org-needs' })}
                          onOpenSmartMatch={() => setActiveTab('smartmatch')}
                          onOpenDiscover={() => setActiveTab('discover')}
                          onViewDonation={(id) => setSubScreen({ name: 'donation-detail', id })}
                        />
                      )}

                      {activeRole === 'organization' && activeTab === 'smartmatch' && (
                        <SmartMatchScreen
                          org={currentUser}
                          donations={donations}
                          radiusSteps={radiusSteps}
                          currentRadiusIndex={currentRadiusIndex}
                          setCurrentRadiusIndex={setCurrentRadiusIndex}
                          onAcceptOffer={handleOrgAcceptDonation}
                          onViewDonation={(id) => setSubScreen({ name: 'donation-detail', id })}
                          onAdvanceStatus={handleAdvanceDonationStatus}
                        />
                      )}

                      {activeRole === 'organization' && activeTab === 'discover' && (
                        <DiscoverDonationsScreen
                          org={currentUser}
                          donations={donations}
                          onViewDonation={(id) => setSubScreen({ name: 'donation-detail', id })}
                          onAcceptOffer={handleOrgAcceptDonation}
                        />
                      )}

                      {activeRole === 'volunteer' && activeTab === 'home' && (
                        <VolunteerDashboard
                          volunteer={currentUser}
                          donations={donations}
                          users={users}
                          onToggleAvailability={() => {
                            setUsers((prev) =>
                              prev.map((u) =>
                                u.id === currentUser.id ? { ...u, available: !u.available } : u
                              )
                            );
                            showToast(
                              !currentUser.available
                                ? 'You are now Online for pickups!'
                                : 'Status set to Offline',
                              'info'
                            );
                          }}
                          onOpenAssignments={() => setActiveTab('assignments')}
                        />
                      )}

                      {activeRole === 'volunteer' && activeTab === 'assignments' && (
                        <VolunteerAssignmentsScreen
                          volunteer={currentUser}
                          donations={donations}
                          onAcceptTask={handleVolunteerAcceptTask}
                          onAdvanceStatus={handleAdvanceDonationStatus}
                          onViewDetail={(id) => setSubScreen({ name: 'donation-detail', id })}
                        />
                      )}

                      {activeRole === 'volunteer' && activeTab === 'activities' && (
                        <VolunteerHistoryScreen
                          volunteer={currentUser}
                          donations={donations}
                          onViewDetail={(id) => setSubScreen({ name: 'donation-detail', id })}
                        />
                      )}

                      {activeRole === 'admin' && activeTab === 'dashboard' && (
                        <AdminDashboardScreen
                          users={users}
                          donations={donations}
                          issues={issues}
                          onGoToUsers={() => setActiveTab('users')}
                          onGoToDonations={() => setActiveTab('donations')}
                          onGoToReports={() => setActiveTab('reports')}
                        />
                      )}

                      {activeRole === 'admin' && activeTab === 'users' && (
                        <AdminUsersVerificationScreen
                          users={users}
                          onVerifyUser={handleAdminVerifyUser}
                          onToggleSuspend={handleToggleSuspendUser}
                        />
                      )}

                      {activeRole === 'admin' && activeTab === 'donations' && (
                        <AdminDonationsIssuesScreen
                          donations={donations}
                          issues={issues}
                          onViewDonation={(id) => setSubScreen({ name: 'donation-detail', id })}
                          onResolveIssue={(issId) => {
                            setIssues((prev) =>
                              prev.map((i) =>
                                i.id === issId ? { ...i, status: 'Resolved' } : i
                              )
                            );
                            showToast('Issue marked as resolved.', 'success');
                          }}
                        />
                      )}

                      {activeRole === 'admin' && activeTab === 'reports' && (
                        <ImpactDashboardScreen
                          donations={donations}
                          period={impactPeriod}
                          setPeriod={setImpactPeriod}
                          isAdmin
                        />
                      )}

                      {activeRole === 'admin' && activeTab === 'settings' && (
                        <AdminSystemSettingsScreen
                          radiusSteps={radiusSteps}
                          setRadiusSteps={setRadiusSteps}
                          showToast={showToast}
                        />
                      )}

                      {activeTab === 'notifications' && (
                        <NotificationsScreen
                          notifications={notifications.filter(
                            (n) => n.targetRole === 'all' || n.targetRole === activeRole
                          )}
                          onMarkAllRead={() => {
                            setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
                            showToast('All notifications marked as read.', 'info');
                          }}
                          onDismiss={(id) => {
                            setNotifications((prev) => prev.filter((n) => n.id !== id));
                            showToast('Notification cleared.', 'info');
                          }}
                          onClearAll={() => {
                            setNotifications((prev) =>
                              prev.filter(
                                (n) => !(n.targetRole === 'all' || n.targetRole === activeRole)
                              )
                            );
                            showToast('All alerts cleared for your role.', 'info');
                          }}
                        />
                      )}

                      {activeTab === 'profile' && (
                        <ProfileScreen
                          user={currentUser}
                          activeRole={activeRole}
                          onOpenImpact={() => setSubScreen({ name: 'impact' })}
                          onOpenOrgNeeds={() => setSubScreen({ name: 'org-needs' })}
                          onOpenFaqs={() => setSubScreen({ name: 'faqs' })}
                          onOpenSettings={() => setSubScreen({ name: 'settings' })}
                          onLogout={() => setAuthScreen('welcome')}
                        />
                      )}
                    </>
                  )}
                </>
              )}

            </main>

            <BottomNavBar
              activeRole={activeRole}
              activeTab={activeTab}
              unreadNotifCount={unreadNotifCount}
              onSelectTab={(tabId) => {
                setSubScreen(null);
                setActiveTab(tabId);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
