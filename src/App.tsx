import React, { useState, useEffect, useMemo } from 'react';
import { Heart, MapPin, Clock, CheckCircle2, AlertTriangle, Plus, Search, Bell, Home, Package, Sparkles, Truck, ShieldCheck, Building2, Store, Users, BarChart3, Settings, ChevronRight, ChevronLeft, Calendar, Filter, HelpCircle, LogOut, FileText, Navigation, Phone, Check, Scale, Lock, Mail, Flag, Utensils, User, Compass } from 'lucide-react';
import {
  FOOD_CATEGORIES,
  STORAGE_TYPES,
  ALLERGEN_OPTIONS,
  FOOD_IMAGE_PRESETS,
  INITIAL_USERS,
  ROAD_DISTANCE_MATRIX,
  INITIAL_DONATIONS,
  INITIAL_NOTIFICATIONS,
  INITIAL_ISSUES,
} from './data/fixtures';

// ============================================================================
// TRANSPARENT RULE-BASED SMARTMATCH ENGINE
// ============================================================================
function calculateSmartMatches(donation, organizations, maxRadiusKm = 10) {
  if (!donation) return [];

  const verifiedOrgs = organizations.filter((u) => u.role === 'organization' && u.verified && !u.suspended);

  const scored = verifiedOrgs.map((org) => {
    const key = `${donation.donorCity}->${org.city}`;
    const route = ROAD_DISTANCE_MATRIX[key] || { km: 4.5, mins: 18 };
    const distanceKm = route.km;
    const travelMins = route.mins;

    // Step 2: Hard Eligibility Filters
    const categoryMatch = org.acceptedCategories.includes(donation.category);
    const remainingCapacity = Math.max(0, org.maxCapacity - org.currentLoad);
    const capacitySufficient = remainingCapacity >= donation.quantity;
    const storageCompatible = org.storageFacilities.includes(donation.storageReq);
    const withinRadius = distanceKm <= maxRadiusKm;

    // Step 3: Transparent Rule-Based Scoring Breakdown (Total = 100 pts)
    // 1. Urgency of Need (30 pts)
    const urgencyScore = org.urgency === 'Urgent' ? 30 : org.urgency === 'Moderate' ? 20 : 8;

    // 2. People Served & Community Impact Scale (25 pts)
    const peopleScore = org.peopleServed >= 250 ? 25 : org.peopleServed >= 120 ? 23 : org.peopleServed >= 50 ? 15 : 7;

    // 3. Distance & Travel Time Efficiency (20 pts) - Not purely closest, balanced with deadlines
    const distanceScore = distanceKm <= 1.5 ? 20 : distanceKm <= 3.5 ? 17 : distanceKm <= 6.0 ? 13 : 8;

    // 4. Storage & Category Compatibility (15 pts)
    const compatibilityScore = (categoryMatch ? 8 : 0) + (storageCompatible ? 7 : 0);

    // 5. Quantity Fit & Collection Readiness / Transport (10 pts)
    const readinessScore = (capacitySufficient ? 6 : 1) + (org.hasTransport ? 4 : 2);

    let totalScore = urgencyScore + peopleScore + distanceScore + compatibilityScore + readinessScore;
    if (!categoryMatch || !storageCompatible || !capacitySufficient) {
      totalScore = Math.min(totalScore, 45);
    }

    // Generate clear human-readable explanation
    const reasons = [];
    if (org.urgency === 'Urgent') reasons.push('High urgency food need');
    if (org.peopleServed >= 100) reasons.push(`Serves ${org.peopleServed} beneficiaries`);
    if (storageCompatible && categoryMatch) reasons.push(`${donation.storageReq} storage & category fit`);
    if (distanceKm <= 2.0) reasons.push(`Very close (${distanceKm} km)`);
    else reasons.push(`${distanceKm} km (${travelMins} mins travel)`);
    if (!capacitySufficient) reasons.push(`Low remaining capacity (${remainingCapacity} max)`);

    return {
      org,
      distanceKm,
      travelMins,
      remainingCapacity,
      categoryMatch,
      storageCompatible,
      capacitySufficient,
      withinRadius,
      totalScore: Math.min(99, totalScore),
      breakdown: {
        urgency: { score: urgencyScore, max: 30, label: 'Urgency of Need' },
        people: { score: peopleScore, max: 25, label: 'People Served' },
        distance: { score: distanceScore, max: 20, label: 'Distance & Travel Time' },
        compatibility: { score: compatibilityScore, max: 15, label: 'Category & Storage Fit' },
        readiness: { score: readinessScore, max: 10, label: 'Capacity & Collection Readiness' },
      },
      recommendationReason: reasons.join(' • '),
    };
  });

  // Sort eligible within radius first by score descending
  return scored.sort((a, b) => {
    if (a.withinRadius !== b.withinRadius) return a.withinRadius ? -1 : 1;
    return b.totalScore - a.totalScore;
  });
}

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  // Navigation & Auth State
  const [authScreen, setAuthScreen] = useState('app'); // 'splash' | 'welcome' | 'login' | 'role-select' | 'register' | 'forgot-password' | 'verify-email' | 'app'
  const [showSplashFirst, setShowSplashFirst] = useState(true);
  const [activeRole, setActiveRole] = useState('donor'); // 'donor' | 'organization' | 'volunteer' | 'admin'
  const [activeTab, setActiveTab] = useState('home');
  const [subScreen, setSubScreen] = useState<{ name: string; [k: string]: any } | null>(null); // e.g., { name: 'post-donation' } | { name: 'donation-detail', id } | { name: 'schedule-pickup', id } | { name: 'org-detail', id } | { name: 'impact' } | { name: 'faqs' } | { name: 'settings' } | { name: 'org-needs' } | { name: 'vol-nav', id } | { name: 'verify-docs', userId }

  // Core App Data State
  const [users, setUsers] = useState(INITIAL_USERS);
  const [donations, setDonations] = useState(INITIAL_DONATIONS);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [issues, setIssues] = useState(INITIAL_ISSUES);

  // Active Demo Account per Role
  const currentUser = useMemo(() => {
    if (activeRole === 'donor') return users.find((u) => u.id === 'user-donor-1') || users[0];
    if (activeRole === 'organization') return users.find((u) => u.id === 'user-org-1');
    if (activeRole === 'volunteer') return users.find((u) => u.id === 'user-vol-1');
    return users.find((u) => u.id === 'user-admin-1');
  }, [activeRole, users]);

  // SmartMatch & System Settings State
  const [selectedSmartDonationId, setSelectedSmartDonationId] = useState('don-101');
  const [radiusSteps, setRadiusSteps] = useState([3, 5, 10]);
  const [currentRadiusIndex, setCurrentRadiusIndex] = useState(2); // Default 10 km so all 3 demo orgs show immediately, user can test 3km -> 5km -> 10km expansion!
  const [impactPeriod, setImpactPeriod] = useState('Monthly'); // 'Daily' | 'Weekly' | 'Monthly' | 'Yearly'

  // UI Feedback State
  const [toast, setToast] = useState(null);
  const [confirmModal, setConfirmModal] = useState(null);
  const [isLoadingTransition, setIsLoadingTransition] = useState(false);

  // Registration Form State
  const [regRole, setRegRole] = useState('donor');
  const [regData, setRegData] = useState({
    name: '',
    entityName: '',
    entityType: 'Bakery',
    email: '',
    phone: '',
    city: 'Makati',
    barangay: '',
    peopleServed: '100',
    docUploaded: false,
  });

  // Splash Screen Auto-handler on Initial Mount
  useEffect(() => {
    if (showSplashFirst) {
      setAuthScreen('splash');
      const timer = setTimeout(() => {
        setShowSplashFirst(false);
        setAuthScreen('app'); // Starts ready in interactive app with full Auth flow accessible via header/profile
      }, 1800);
      return () => clearTimeout(timer);
    }
  }, [showSplashFirst]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3400);
  };

  const triggerTransition = (callback) => {
    setIsLoadingTransition(true);
    setTimeout(() => {
      callback();
      setIsLoadingTransition(false);
    }, 220);
  };

  const switchRole = (newRole) => {
    triggerTransition(() => {
      setActiveRole(newRole);
      setSubScreen(null);
      setActiveTab(newRole === 'admin' ? 'dashboard' : 'home');
      setAuthScreen('app');
      const labels = {
        donor: 'Food Donor (Panaderya ni Aling Nena)',
        organization: 'Partner Org (Pasay Community Kitchen)',
        volunteer: 'Volunteer (Kuya Marco Santos)',
        admin: 'Administrator (Ate Clarissa Reyes)',
      };
      showToast(`Switched to ${labels[newRole]}`, 'info');
    });
  };

  const unreadNotifCount = useMemo(() => {
    return notifications.filter((n) => !n.read && (n.targetRole === 'all' || n.targetRole === activeRole)).length;
  }, [notifications, activeRole]);

  const addNotification = (targetRole, type, title, message) => {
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

  // ==========================================================================
  // CORE WORKFLOW ACTIONS
  // ==========================================================================

  const handleCreateDonation = (newDonationPayload) => {
    const newId = `don-${Date.now()}`;
    const refNumber = `HPG-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const created = {
      ...newDonationPayload,
      id: newId,
      refNumber,
      donorId: currentUser.id,
      donorName: currentUser.businessName || currentUser.name,
      donorCity: currentUser.city,
      approxLocation: currentUser.barangay,
      exactPickupAddress: currentUser.exactAddress,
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
          actor: `${currentUser.name} (${currentUser.businessName})`,
          note: `${newDonationPayload.quantity} ${newDonationPayload.unit} of ${newDonationPayload.foodName} posted.`,
        },
        {
          status: 'SmartMatch Completed',
          time: 'Just now',
          actor: 'HAPAG SmartMatch Engine',
          note: 'Ranked verified organizations by need, capacity, distance & safety.',
        },
      ],
    };

    setDonations((prev) => [created, ...prev]);
    setSelectedSmartDonationId(newId);
    addNotification(
      'organization',
      'offer',
      `New Food Match: ${created.foodName}`,
      `${created.donorName} (${created.donorCity}) posted ${created.quantity} ${created.unit}.`
    );
    setSubScreen(null);
    setActiveTab('smartmatch');
    showToast(`Donation ${refNumber} posted! Running SmartMatch...`, 'success');
  };

  const handleSendSmartMatchOffer = (donationId, org) => {
    setDonations((prev) =>
      prev.map((d) => {
        if (d.id !== donationId) return d;
        if (d.status !== 'Available' && d.status !== 'Offered') return d;
        return {
          ...d,
          status: 'Offered',
          matchedOrgId: org.id,
          matchedOrgName: org.orgName,
          timeline: [
            ...d.timeline,
            {
              status: 'Organization Notified',
              time: 'Just now',
              actor: 'HAPAG SmartMatch',
              note: `Priority donation offer sent to ${org.orgName} (${org.city}).`,
            },
          ],
        };
      })
    );
    addNotification(
      'organization',
      'offer',
      `Priority Offer from ${currentUser.businessName || 'Food Donor'}`,
      `You have been matched for a donation! Review and accept before the collection deadline.`
    );
    showToast(`Offer sent to ${org.orgName}!`, 'success');
  };

  const handleOrgAcceptDonation = (donationId) => {
    const target = donations.find((d) => d.id === donationId);
    if (!target) return;
    if (['Accepted', 'Scheduled for Pickup', 'Picked Up', 'Delivered', 'Distributed'].includes(target.status)) {
      showToast('This donation has already been claimed by an organization.', 'error');
      return;
    }

    const orgUser = activeRole === 'organization' ? currentUser : users.find((u) => u.id === 'user-org-1');

    setDonations((prev) =>
      prev.map((d) =>
        d.id === donationId
          ? {
              ...d,
              status: 'Accepted',
              matchedOrgId: orgUser.id,
              matchedOrgName: orgUser.orgName,
              timeline: [
                ...d.timeline,
                {
                  status: 'Donation Accepted',
                  time: 'Just now',
                  actor: `${orgUser.name} (${orgUser.orgName})`,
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
      `Offer Accepted by ${orgUser.orgName}!`,
      `${orgUser.orgName} accepted ${target.foodName} (${target.refNumber}). Ready for pickup scheduling.`
    );
    addNotification(
      'volunteer',
      'pickup',
      `New Delivery Assignment Available`,
      `${target.donorCity} → ${orgUser.city} (${target.foodName}).`
    );
    showToast(`Donation ${target.refNumber} accepted & reserved!`, 'success');
  };

  const handleOrgDeclineDonation = (donationId) => {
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
                  actor: currentUser.orgName || 'Partner Organization',
                  note: 'Offer declined; SmartMatch automatically opened donation to next eligible organization.',
                },
              ],
            }
          : d
      )
    );
    showToast('Offer declined. SmartMatch re-opened listing for next match.', 'info');
  };

  const handleSchedulePickup = (donationId, scheduleInfo) => {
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

  const handleVolunteerAcceptTask = (donationId) => {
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
                  note: 'Volunteer accepted pickup & delivery task. Exact addresses unlocked.',
                },
              ],
            }
          : d
      )
    );
    showToast('Delivery task accepted! Exact addresses unlocked.', 'success');
  };

  const handleAdvanceDeliveryStatus = (donationId, nextStatus, noteText) => {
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
    if (nextStatus === 'Delivered') {
      addNotification('organization', 'delivery', 'Food Donation Arrived!', 'Please inspect food condition and confirm distribution.');
    }
    if (nextStatus === 'Distributed') {
      addNotification('donor', 'impact', 'Community Distribution Confirmed!', noteText);
    }
    showToast(`Status updated to: ${nextStatus}`, 'success');
  };

  const handleAdminVerifyUser = (userId, approve) => {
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
    showToast(approve ? 'Account verified & approved!' : 'Verification rejected.', approve ? 'success' : 'info');
  };

  const handleToggleSuspendUser = (userId) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, suspended: !u.suspended } : u))
    );
    showToast('User account status updated.', 'info');
  };

  // ==========================================================================
  // RENDER WEB VIEWPORT SHELL
  // ==========================================================================
  return (
    <div className="min-h-screen w-full bg-[#F5EFE4] flex flex-col items-center font-sans text-[#1B4332]">
      {/* Web App Container */}
      <div className="relative w-full max-w-2xl min-h-screen bg-[#FDFBF7] sm:shadow-sm sm:border-x sm:border-[#E5DAC7] flex flex-col">
        {/* Toast Notification Banner */}
        {toast && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-md z-50 animate-bounce">
            <div
              className={`px-4 py-3 rounded-2xl shadow-xl text-xs font-semibold flex items-center gap-2.5 border ${
                toast.type === 'error'
                  ? 'bg-red-600 text-white border-red-400'
                  : toast.type === 'info'
                  ? 'bg-[#1B4332] text-[#FDFBF7] border-[#2D6A4F]'
                  : 'bg-[#2D6A4F] text-white border-[#D8F3DC]'
              }`}
            >
              {toast.type === 'error' ? <AlertTriangle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 text-[#F48C06] shrink-0" />}
              <span className="leading-snug">{toast.message}</span>
            </div>
          </div>
        )}

        {/* Confirmation Dialog Modal */}
        {confirmModal && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-5">
            <div className="bg-white rounded-3xl p-5 w-full max-w-[340px] shadow-2xl border border-[#F3ECE1]">
              <div className="w-11 h-11 rounded-2xl bg-[#F48C06]/15 text-[#E85D04] flex items-center justify-center mb-3">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-[#1B4332] mb-1">{confirmModal.title}</h3>
              <p className="text-xs text-stone-600 leading-relaxed mb-4">{confirmModal.message}</p>
              <div className="flex gap-2.5">
                <button
                  onClick={() => setConfirmModal(null)}
                  className="flex-1 py-2.5 rounded-xl bg-[#F3ECE1] text-[#1B4332] text-xs font-bold hover:bg-[#E7DEC8] transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    confirmModal.onConfirm();
                    setConfirmModal(null);
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-[#E85D04] text-white text-xs font-bold hover:bg-[#D05304] transition cursor-pointer"
                >
                  {confirmModal.confirmText || 'Confirm'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================== */}
        {/* AUTHENTICATION & ONBOARDING SCREENS                                */}
        {/* ================================================================== */}
        {authScreen !== 'app' ? (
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
        ) : (
          <>
            {/* ============================================================== */}
            {/* STICKY APP HEADER & DEMO ROLE SWITCHER                         */}
            {/* ============================================================== */}
            <header className="sticky top-0 bg-[#1B4332] text-[#FDFBF7] px-4 pt-3 pb-3 shrink-0 shadow-md z-20">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  {subScreen ? (
                    <button
                      onClick={() => setSubScreen(null)}
                      className="p-1.5 rounded-xl bg-[#2D6A4F] hover:bg-[#3A8363] text-white transition cursor-pointer"
                      aria-label="Back"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                  ) : (
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#F48C06] to-[#E85D04] flex items-center justify-center shadow-sm">
                      <Utensils className="w-4 h-4 text-white" />
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-extrabold text-base tracking-tight text-white">HAPAG</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#2D6A4F] text-[#D8F3DC] font-semibold">
                        PH
                      </span>
                    </div>
                    <p className="text-[10px] text-[#D8F3DC]/80 leading-none truncate max-w-[190px]">
                      {currentUser?.businessName || currentUser?.orgName || currentUser?.name}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setAuthScreen('welcome')}
                    className="px-2 py-1 rounded-lg bg-[#2D6A4F]/80 hover:bg-[#2D6A4F] text-[10px] font-semibold text-[#D8F3DC] transition cursor-pointer"
                    title="Open Login / Registration Flow"
                  >
                    Auth Flow
                  </button>
                  <button
                    onClick={() => {
                      setSubScreen(null);
                      setActiveTab(activeRole === 'admin' ? 'reports' : 'notifications');
                    }}
                    className="relative p-2 rounded-xl bg-[#2D6A4F]/70 hover:bg-[#2D6A4F] transition cursor-pointer"
                  >
                    <Bell className="w-4 h-4 text-[#FDFBF7]" />
                    {unreadNotifCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#E85D04] text-white text-[9px] font-bold flex items-center justify-center">
                        {unreadNotifCount}
                      </span>
                    )}
                  </button>
                </div>
              </div>

              {/* Demo Role Switcher Pill Bar */}
              <div className="bg-[#122E22] p-1 rounded-xl flex items-center justify-between gap-1">
                {[
                  { id: 'donor', label: 'Donor' },
                  { id: 'organization', label: 'Partner Org' },
                  { id: 'volunteer', label: 'Volunteer' },
                  { id: 'admin', label: 'Admin' },
                ].map((r) => (
                  <button
                    key={r.id}
                    onClick={() => switchRole(r.id)}
                    className={`flex-1 py-1 rounded-lg text-[10px] font-bold transition cursor-pointer ${
                      activeRole === r.id
                        ? 'bg-[#E85D04] text-white shadow-sm'
                        : 'text-[#D8F3DC]/75 hover:text-white'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </header>

            {/* ============================================================== */}
            {/* MAIN SCROLLABLE CONTENT AREA                                   */}
            {/* ============================================================== */}
            <main className="flex-1 overflow-y-auto px-4 py-3.5 space-y-4 bg-[#FDFBF7]">
              {isLoadingTransition ? (
                <div className="space-y-3 animate-pulse pt-4">
                  <div className="h-28 bg-[#F3ECE1] rounded-2xl" />
                  <div className="grid grid-cols-2 gap-3">
                    <div className="h-20 bg-[#F3ECE1] rounded-2xl" />
                    <div className="h-20 bg-[#F3ECE1] rounded-2xl" />
                  </div>
                  <div className="h-44 bg-[#F3ECE1] rounded-2xl" />
                </div>
              ) : (
                <>
                  {/* SUB-SCREENS OVERRIDE TAB VIEW */}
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
                      onOpenSmartMatch={(id) => {
                        setSelectedSmartDonationId(id);
                        setSubScreen(null);
                        setActiveTab('smartmatch');
                      }}
                      onOpenSchedule={(id) => setSubScreen({ name: 'schedule-pickup', id })}
                      onAcceptOffer={handleOrgAcceptDonation}
                      onDeclineOffer={handleOrgDeclineDonation}
                      onAdvanceStatus={handleAdvanceDeliveryStatus}
                      onReportIssue={(refNumber) => {
                        setIssues((prev) => [
                          {
                            id: `iss-${Date.now()}`,
                            refNumber,
                            reporter: currentUser.orgName || currentUser.businessName || currentUser.name,
                            subject: 'Food handling / safety inquiry submitted by user',
                            severity: 'Medium',
                            status: 'Open',
                            date: 'Today',
                            notes: 'Flagged for immediate Admin Food Safety review.',
                          },
                          ...prev,
                        ]);
                        showToast('Safety/issue report submitted to HAPAG Admins.', 'info');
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

                  {subScreen?.name === 'org-detail' && (
                    <RecipientOrgDetailScreen
                      org={users.find((u) => u.id === subScreen.id)}
                      donation={donations.find((d) => d.id === selectedSmartDonationId)}
                      onBack={() => setSubScreen(null)}
                      onSendOffer={(org) => {
                        handleSendSmartMatchOffer(selectedSmartDonationId, org);
                        setSubScreen(null);
                      }}
                    />
                  )}

                  {/* TODO: Extract screens to separate components */}
                  {/* {subScreen?.name === 'impact' && (
                    <ImpactDashboardScreen
                      donations={donations}
                      period={impactPeriod}
                      setPeriod={setImpactPeriod}
                      onBack={() => setSubScreen(null)}
                    />
                  )} */}

                  {/* {subScreen?.name === 'org-needs' && (
                    <OrganizationNeedsScreen
                      org={currentUser}
                      onBack={() => setSubScreen(null)}
                      onSave={(updatedFields) => {
                        setUsers((prev) =>
                          prev.map((u) => (u.id === currentUser.id ? { ...u, ...updatedFields } : u))
                        );
                        setSubScreen(null);
                        showToast('Organization food needs & capacity updated!', 'success');
                      }}
                    />
                  )} */}

                  {/* {subScreen?.name === 'faqs' && <HelpFaqScreen onBack={() => setSubScreen(null)} />} */}

                  {/* {subScreen?.name === 'settings' && (
                    <SettingsScreen
                      currentUser={currentUser}
                      radiusSteps={radiusSteps}
                      setRadiusSteps={setRadiusSteps}
                      onBack={() => setSubScreen(null)}
                      onLogout={() => setAuthScreen('welcome')}
                    />
                  )} */}

                  {/* PRIMARY ROLE VIEWS WHEN NO SUBSCREEN IS OPEN */}
                  {!subScreen && (
                    <>
                      {/* ==================================================== */}
                      {/* ROLE 1: FOOD DONOR SCREENS                           */}
                      {/* ==================================================== */}
                      {activeRole === 'donor' && activeTab === 'home' && (
                        <DonorDashboard
                          user={currentUser}
                          donations={donations.filter((d) => d.donorId === currentUser.id)}
                          onPostDonation={() => setSubScreen({ name: 'post-donation' })}
                          onViewDonation={(id) => setSubScreen({ name: 'donation-detail', id })}
                          onOpenSmartMatch={(id) => {
                            setSelectedSmartDonationId(id);
                            setActiveTab('smartmatch');
                          }}
                          onOpenImpact={() => setSubScreen({ name: 'impact' })}
                        />
                      )}

                      {activeRole === 'donor' && activeTab === 'donations' && (
                        <MyDonationsScreen
                          donations={donations.filter((d) => d.donorId === currentUser.id)}
                          onPostDonation={() => setSubScreen({ name: 'post-donation' })}
                          onSelectDonation={(id) => setSubScreen({ name: 'donation-detail', id })}
                          onOpenSchedule={(id) => setSubScreen({ name: 'schedule-pickup', id })}
                        />
                      )}

                      {activeRole === 'donor' && activeTab === 'smartmatch' && (
                        <SmartMatchScreen
                          donations={donations.filter((d) => d.donorId === currentUser.id)}
                          selectedDonationId={selectedSmartDonationId}
                          setSelectedDonationId={setSelectedSmartDonationId}
                          organizations={users}
                          radiusSteps={radiusSteps}
                          currentRadiusIndex={currentRadiusIndex}
                          setCurrentRadiusIndex={setCurrentRadiusIndex}
                          onViewOrg={(orgId) => setSubScreen({ name: 'org-detail', id: orgId })}
                          onSendOffer={handleSendSmartMatchOffer}
                        />
                      )}

                      {/* ==================================================== */}
                      {/* ROLE 2: PARTNER ORGANIZATION SCREENS                 */}
                      {/* ==================================================== */}
                      {activeRole === 'organization' && activeTab === 'home' && (
                        <OrganizationDashboard
                          org={currentUser}
                          donations={donations}
                          onUpdateUrgency={(newUrgency) => {
                            setUsers((prev) =>
                              prev.map((u) => (u.id === currentUser.id ? { ...u, urgency: newUrgency } : u))
                            );
                            showToast(`Food need urgency set to ${newUrgency}`, 'info');
                          }}
                          onOpenNeeds={() => setSubScreen({ name: 'org-needs' })}
                          onOpenOffers={() => setActiveTab('offers')}
                          onViewDonation={(id) => setSubScreen({ name: 'donation-detail', id })}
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

                      {activeRole === 'organization' && activeTab === 'offers' && (
                        <OrgOffersAndScheduleScreen
                          org={currentUser}
                          donations={donations}
                          onAcceptOffer={handleOrgAcceptDonation}
                          onDeclineOffer={handleOrgDeclineDonation}
                          onAdvanceStatus={handleAdvanceDeliveryStatus}
                          onViewDonation={(id) => setSubScreen({ name: 'donation-detail', id })}
                        />
                      )}

                      {/* ==================================================== */}
                      {/* ROLE 3: VOLUNTEER / DELIVERY PARTNER SCREENS         */}
                      {/* ==================================================== */}
                      {activeRole === 'volunteer' && activeTab === 'home' && (
                        <VolunteerDashboard
                          volunteer={currentUser}
                          donations={donations}
                          onToggleAvailability={() => {
                            setUsers((prev: any) =>
                              prev.map((u: any) =>
                                u.id === currentUser.id ? { ...u, available: !u.available } : u
                              )
                            );
                            showToast(
                              !currentUser.available ? 'You are now Online for pickups!' : 'Status set to Offline',
                              'info'
                            );
                          }}
                          onAcceptTask={handleVolunteerAcceptTask}
                          onViewAssignment={(id) => setSubScreen({ name: 'donation-detail', id })}
                          onOpenAssignments={() => setActiveTab('assignments')}
                        />
                      )}

                      {activeRole === 'volunteer' && activeTab === 'assignments' && (
                        <VolunteerAssignmentsScreen
                          volunteer={currentUser}
                          donations={donations}
                          onAcceptTask={handleVolunteerAcceptTask}
                          onAdvanceStatus={handleAdvanceDeliveryStatus}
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

                      {/* ==================================================== */}
                      {/* ROLE 4: ADMINISTRATOR SCREENS                        */}
                      {/* ==================================================== */}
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



                      {/* ==================================================== */}
                      {/* SHARED NOTIFICATIONS & PROFILE SCREENS               */}
                      {/* ==================================================== */}
                      {activeTab === 'notifications' && (
                        <NotificationsScreen
                          notifications={notifications.filter(
                            (n) => n.targetRole === 'all' || n.targetRole === activeRole
                          )}
                          onMarkAllRead={() => {
                            setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
                            showToast('All notifications marked as read.', 'info');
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

              {/* Persistent Demo & Food Safety Footer Note */}
              <div className="pt-2 pb-4">
                <div className="p-3 rounded-2xl bg-[#F3ECE1]/80 border border-[#E5DAC7] text-[10px] text-stone-600 leading-relaxed">
                  <span className="font-bold text-[#1B4332]">Demo & Food Safety Notice:</span> Sample establishments and NGOs shown are fictional demonstration entities. HAPAG facilitates matching in alignment with Philippine food safety guidance and does not guarantee food safety; donors and receiving organizations must verify food condition upon turnover.
                </div>
              </div>
            </main>

            {/* ============================================================== */}
            {/* ROLE-SPECIFIC BOTTOM NAVIGATION BAR                            */}
            {/* ============================================================== */}
            <BottomNavBar
              activeRole={activeRole}
              activeTab={activeTab}
              unreadNotifCount={unreadNotifCount}
              onSelectTab={(tabId) => {
                setSubScreen(null);
                setActiveTab(tabId);
              }}
            />
          </>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// BOTTOM NAVIGATION COMPONENT
// ============================================================================
function BottomNavBar({ activeRole, activeTab, unreadNotifCount, onSelectTab }) {
  const navConfigs = {
    donor: [
      { id: 'home', label: 'Home', icon: Home },
      { id: 'donations', label: 'My Donations', icon: Package },
      { id: 'smartmatch', label: 'SmartMatch', icon: Sparkles },
      { id: 'notifications', label: 'Alerts', icon: Bell, badge: unreadNotifCount },
      { id: 'profile', label: 'Profile', icon: User },
    ],
    organization: [
      { id: 'home', label: 'Home', icon: Home },
      { id: 'discover', label: 'Discover', icon: Compass },
      { id: 'offers', label: 'Offers', icon: Heart },
      { id: 'notifications', label: 'Alerts', icon: Bell, badge: unreadNotifCount },
      { id: 'profile', label: 'Profile', icon: User },
    ],
    volunteer: [
      { id: 'home', label: 'Home', icon: Home },
      { id: 'assignments', label: 'Assignments', icon: Truck },
      { id: 'activities', label: 'Activities', icon: CheckCircle2 },
      { id: 'notifications', label: 'Alerts', icon: Bell, badge: unreadNotifCount },
      { id: 'profile', label: 'Profile', icon: User },
    ],
    admin: [
      { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
      { id: 'users', label: 'Users', icon: Users },
      { id: 'donations', label: 'Donations', icon: Package },
      { id: 'reports', label: 'Reports', icon: FileText },
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
  };

  const items = navConfigs[activeRole] || navConfigs.donor;

  return (
    <nav className="sticky bottom-0 bg-white border-t border-[#F3ECE1] px-2 py-2 flex items-center justify-around shrink-0 shadow-[0_-4px_16px_rgba(27,67,50,0.06)] z-20">
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onSelectTab(item.id)}
            className={`relative flex flex-col items-center justify-center py-1 px-2 rounded-2xl transition min-w-[60px] cursor-pointer ${
              isActive ? 'text-[#E85D04] bg-[#F48C06]/10' : 'text-stone-500 hover:text-[#1B4332]'
            }`}
          >
            <div className="relative">
              <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.4px]' : 'stroke-[1.9px]'}`} />
              {item.badge > 0 && (
                <span className="absolute -top-1.5 -right-2 w-4 h-4 rounded-full bg-[#E85D04] text-white text-[9px] font-bold flex items-center justify-center">
                  {item.badge}
                </span>
              )}
            </div>
            <span className={`text-[10px] mt-0.5 font-semibold ${isActive ? 'text-[#1B4332]' : ''}`}>
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}

// ============================================================================
// AUTHENTICATION & ONBOARDING FLOW SCREENS (Splash, Welcome, Login, Register, etc.)
// ============================================================================
function AuthFlowScreens({
  authScreen,
  setAuthScreen,
  regRole,
  setRegRole,
  regData,
  setRegData,
  switchRole,
  showToast,
  onRegisterComplete,
}) {
  const [loginEmail, setLoginEmail] = useState('nena.bautista@panaderya-demo.ph');
  const [loginPass, setLoginPass] = useState('••••••••••••');
  const [resetEmail, setResetEmail] = useState('');
  const [otpCode, setOtpCode] = useState(['4', '8', '2', '9']);

  if (authScreen === 'splash') {
    return (
      <div className="flex-1 bg-gradient-to-b from-[#1B4332] via-[#23543F] to-[#1B4332] text-white flex flex-col items-center justify-center p-8 text-center">
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-[#F48C06] to-[#E85D04] flex items-center justify-center shadow-2xl mb-5 animate-pulse">
          <Utensils className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-3xl font-black tracking-tight mb-1">HAPAG</h1>
        <p className="text-xs font-medium text-[#D8F3DC] tracking-wide mb-6">
          Every Donation Finds a Table.
        </p>
        <div className="px-4 py-2 rounded-full bg-white/10 text-[11px] text-[#FDFBF7] italic">
          "Walang Sobrang Pagkain Kung May Nangangailangan."
        </div>
      </div>
    );
  }

  if (authScreen === 'welcome') {
    return (
      <div className="flex-1 bg-[#FDFBF7] flex flex-col justify-between p-6 overflow-y-auto">
        <div className="pt-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D8F3DC] text-[#1B4332] text-xs font-bold mb-4">
            <Heart className="w-3.5 h-3.5 text-[#E85D04] fill-[#E85D04]" />
            <span>Bayanihan Food Rescue Network</span>
          </div>
          <div className="w-16 h-16 rounded-2xl bg-[#1B4332] flex items-center justify-center shadow-lg mb-4">
            <Utensils className="w-8 h-8 text-[#F48C06]" />
          </div>
          <h1 className="text-2xl font-extrabold text-[#1B4332] leading-tight mb-2">
            Walang Sobrang Pagkain Kung May Nangangailangan.
          </h1>
          <p className="text-xs text-stone-600 leading-relaxed mb-5">
            HAPAG connects bakeries, restaurants, and groceries across the Philippines with verified community kitchens, churches, and NGOs using intelligent SmartMatch routing.
          </p>

          <div className="space-y-2.5 mb-6">
            {[
              { icon: Sparkles, title: 'SmartMatch Prioritization', desc: 'Matches food by urgency, capacity, storage & safety—not just distance.' },
              { icon: ShieldCheck, title: 'Verified & Food-Safe', desc: 'DTI/DSWD document screening & strict shelf-life validation.' },
              { icon: Truck, title: 'Coordinated Bayanihan Delivery', desc: 'Real-time tracking from donor counter to community table.' },
            ].map((f, idx) => (
              <div key={idx} className="p-3 rounded-2xl bg-white border border-[#F3ECE1] flex items-start gap-3 shadow-sm">
                <div className="p-2 rounded-xl bg-[#D8F3DC]/60 text-[#1B4332]">
                  <f.icon className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-[#1B4332]">{f.title}</h3>
                  <p className="text-[11px] text-stone-500">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-2.5">
          <button
            onClick={() => setAuthScreen('role-select')}
            className="w-full py-3.5 rounded-2xl bg-[#E85D04] hover:bg-[#D05304] text-white font-bold text-sm shadow-lg transition cursor-pointer"
          >
            Create an Account
          </button>
          <button
            onClick={() => setAuthScreen('login')}
            className="w-full py-3.5 rounded-2xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white font-bold text-sm transition cursor-pointer"
          >
            Log In
          </button>
          <button
            onClick={() => setAuthScreen('app')}
            className="w-full py-2 text-xs font-bold text-[#2D6A4F] hover:underline cursor-pointer"
          >
            Return to Interactive Demo Dashboard →
          </button>
        </div>
      </div>
    );
  }

  if (authScreen === 'login') {
    return (
      <div className="flex-1 bg-[#FDFBF7] p-6 flex flex-col justify-between overflow-y-auto">
        <div>
          <button
            onClick={() => setAuthScreen('welcome')}
            className="p-2 rounded-xl bg-[#F3ECE1] text-[#1B4332] mb-5 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <h2 className="text-2xl font-extrabold text-[#1B4332] mb-1">Welcome Back</h2>
          <p className="text-xs text-stone-500 mb-6">Sign in to continue sharing surplus food with communities.</p>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#1B4332] mb-1">Email Address</label>
              <div className="flex items-center gap-2 px-3.5 py-3 rounded-2xl bg-white border border-[#E5DAC7]">
                <Mail className="w-4 h-4 text-stone-400" />
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full text-xs focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1B4332] mb-1">Password</label>
              <div className="flex items-center gap-2 px-3.5 py-3 rounded-2xl bg-white border border-[#E5DAC7]">
                <Lock className="w-4 h-4 text-stone-400" />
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
                  className="text-[11px] font-bold text-[#E85D04] hover:underline cursor-pointer"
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
              className="w-full py-3.5 rounded-2xl bg-[#1B4332] text-white font-bold text-sm shadow-md hover:bg-[#2D6A4F] transition cursor-pointer"
            >
              Sign In to HAPAG
            </button>

            <div className="pt-3 border-t border-[#F3ECE1]">
              <p className="text-[11px] font-bold text-stone-500 mb-2 text-center">Quick Demo Role Login</p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { role: 'donor', label: 'Panaderya (Donor)' },
                  { role: 'organization', label: 'Pasay Kitchen (Org)' },
                  { role: 'volunteer', label: 'Kuya Marco (Rider)' },
                  { role: 'admin', label: 'Ate Clarissa (Admin)' },
                ].map((item) => (
                  <button
                    key={item.role}
                    onClick={() => switchRole(item.role)}
                    className="py-2 px-3 rounded-xl bg-[#F3ECE1] hover:bg-[#D8F3DC] text-[#1B4332] text-[11px] font-bold transition cursor-pointer"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-stone-500 pt-4">
          New to HAPAG?{' '}
          <button
            onClick={() => setAuthScreen('role-select')}
            className="font-bold text-[#E85D04] underline cursor-pointer"
          >
            Register Account
          </button>
        </p>
      </div>
    );
  }

  if (authScreen === 'role-select') {
    const roles = [
      {
        id: 'donor',
        title: 'Food Donor',
        subtitle: 'Bakeries, Restaurants, Groceries, Hotels',
        desc: 'Post safe surplus food, get SmartMatch recipient recommendations, and track community impact.',
        icon: Store,
      },
      {
        id: 'organization',
        title: 'Partner Organization',
        subtitle: 'Churches, NGOs, Community Kitchens, Foundations',
        desc: 'Specify your community food needs, storage capacity, and receive SmartMatch donation offers.',
        icon: Building2,
      },
      {
        id: 'volunteer',
        title: 'Volunteer / Delivery Partner',
        subtitle: 'Community Riders & Transport Volunteers',
        desc: 'Accept nearby pickup & delivery tasks to bridge surplus food to partner kitchens.',
        icon: Truck,
      },
    ];

    return (
      <div className="flex-1 bg-[#FDFBF7] p-6 overflow-y-auto">
        <button
          onClick={() => setAuthScreen('welcome')}
          className="p-2 rounded-xl bg-[#F3ECE1] text-[#1B4332] mb-4 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <h2 className="text-xl font-extrabold text-[#1B4332] mb-1">Choose Your Account Type</h2>
        <p className="text-xs text-stone-500 mb-5">
          All Food Donors and Partner Organizations undergo document verification to ensure food safety & trust.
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
                    ? 'border-[#E85D04] bg-white shadow-md'
                    : 'border-[#F3ECE1] bg-white/70 hover:border-[#2D6A4F]'
                }`}
              >
                <div className="flex items-center gap-3 mb-1.5">
                  <div className={`p-2.5 rounded-xl ${selected ? 'bg-[#E85D04] text-white' : 'bg-[#D8F3DC] text-[#1B4332]'}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-[#1B4332]">{r.title}</h3>
                    <p className="text-[11px] font-semibold text-[#2D6A4F]">{r.subtitle}</p>
                  </div>
                </div>
                <p className="text-xs text-stone-600 leading-relaxed">{r.desc}</p>
              </div>
            );
          })}
        </div>

        <button
          onClick={() => setAuthScreen('register')}
          className="w-full py-3.5 rounded-2xl bg-[#1B4332] text-white font-bold text-sm shadow-md hover:bg-[#2D6A4F] transition cursor-pointer"
        >
          Continue as {regRole === 'donor' ? 'Food Donor' : regRole === 'organization' ? 'Partner Organization' : 'Volunteer'}
        </button>
      </div>
    );
  }

  if (authScreen === 'register') {
    return (
      <div className="flex-1 bg-[#FDFBF7] p-6 overflow-y-auto">
        <button
          onClick={() => setAuthScreen('role-select')}
          className="p-2 rounded-xl bg-[#F3ECE1] text-[#1B4332] mb-4 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <h2 className="text-xl font-extrabold text-[#1B4332] mb-1">
          {regRole === 'donor'
            ? 'Food Donor Registration'
            : regRole === 'organization'
            ? 'Partner Organization Registration'
            : 'Volunteer Registration'}
        </h2>
        <p className="text-xs text-stone-500 mb-4">Complete your profile details for admin verification.</p>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-[#1B4332] mb-1">Representative Full Name *</label>
            <input
              type="text"
              placeholder="e.g., Juan Dela Cruz"
              value={regData.name}
              onChange={(e) => setRegData({ ...regData, name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E5DAC7] text-xs"
            />
          </div>

          {regRole !== 'volunteer' && (
            <>
              <div>
                <label className="block text-xs font-bold text-[#1B4332] mb-1">
                  {regRole === 'donor' ? 'Business / Establishment Name *' : 'Organization / Kitchen Name *'}
                </label>
                <input
                  type="text"
                  placeholder={regRole === 'donor' ? 'e.g., Panaderya sa Kanto' : 'e.g., San Isidro Community Kitchen'}
                  value={regData.entityName}
                  onChange={(e) => setRegData({ ...regData, entityName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E5DAC7] text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1B4332] mb-1">
                  {regRole === 'donor' ? 'Business Type' : 'Organization Type'}
                </label>
                <select
                  value={regData.entityType}
                  onChange={(e) => setRegData({ ...regData, entityType: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E5DAC7] text-xs"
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
              <label className="block text-xs font-bold text-[#1B4332] mb-1">Estimated People Served Daily</label>
              <input
                type="number"
                value={regData.peopleServed}
                onChange={(e) => setRegData({ ...regData, peopleServed: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E5DAC7] text-xs"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-bold text-[#1B4332] mb-1">City *</label>
              <select
                value={regData.city}
                onChange={(e) => setRegData({ ...regData, city: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#E5DAC7] text-xs"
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
              <label className="block text-xs font-bold text-[#1B4332] mb-1">Mobile Number *</label>
              <input
                type="text"
                placeholder="+63 917 000 0000"
                value={regData.phone}
                onChange={(e) => setRegData({ ...regData, phone: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#E5DAC7] text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1B4332] mb-1">Email Address *</label>
            <input
              type="email"
              placeholder="name@domain.ph"
              value={regData.email}
              onChange={(e) => setRegData({ ...regData, email: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E5DAC7] text-xs"
            />
          </div>

          <div className="p-3.5 rounded-2xl bg-[#F3ECE1] border border-dashed border-[#2D6A4F]">
            <p className="text-xs font-bold text-[#1B4332] mb-1">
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
                  ? 'bg-[#2D6A4F] text-white'
                  : 'bg-white text-[#1B4332] border border-[#E5DAC7]'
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
                pickupAvailability: '8:00 AM - 6:00 PM',
                hasTransport: true,
                documents: ['Submitted Online Permit Package 2026'],
                joinedDate: '2026-11-29',
                suspended: false,
              });
            }}
            className="w-full py-3.5 rounded-2xl bg-[#E85D04] text-white font-bold text-sm shadow-md hover:bg-[#D05304] transition cursor-pointer"
          >
            Submit Registration
          </button>
        </div>
      </div>
    );
  }

  if (authScreen === 'forgot-password') {
    return (
      <div className="flex-1 bg-[#FDFBF7] p-6">
        <button
          onClick={() => setAuthScreen('login')}
          className="p-2 rounded-xl bg-[#F3ECE1] text-[#1B4332] mb-5 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <h2 className="text-xl font-extrabold text-[#1B4332] mb-1">Reset Password</h2>
        <p className="text-xs text-stone-500 mb-5">
          Enter your registered email address and we will send a password recovery link.
        </p>
        <input
          type="email"
          placeholder="Enter your email..."
          value={resetEmail}
          onChange={(e) => setResetEmail(e.target.value)}
          className="w-full px-3.5 py-3 rounded-2xl bg-white border border-[#E5DAC7] text-xs mb-4"
        />
        <button
          onClick={() => {
            showToast('Password reset link sent to your email!', 'success');
            setAuthScreen('login');
          }}
          className="w-full py-3.5 rounded-2xl bg-[#1B4332] text-white font-bold text-sm cursor-pointer"
        >
          Send Reset Link
        </button>
      </div>
    );
  }

  // Email Verification Screen
  return (
    <div className="flex-1 bg-[#FDFBF7] p-6 flex flex-col justify-between">
      <div>
        <div className="w-14 h-14 rounded-2xl bg-[#D8F3DC] text-[#1B4332] flex items-center justify-center mb-4">
          <Mail className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-extrabold text-[#1B4332] mb-1">Verify Your Email</h2>
        <p className="text-xs text-stone-600 leading-relaxed mb-5">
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
              className="w-12 h-14 text-center text-lg font-extrabold rounded-2xl bg-white border-2 border-[#2D6A4F] text-[#1B4332]"
            />
          ))}
        </div>

        <button
          onClick={() => {
            showToast('Email verified! Pending admin permit review.', 'success');
            setAuthScreen('app');
          }}
          className="w-full py-3.5 rounded-2xl bg-[#E85D04] text-white font-bold text-sm shadow-md cursor-pointer"
        >
          Verify & Continue to App
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// ROLE 1: FOOD DONOR SCREENS
// ============================================================================
function DonorDashboard({ user, donations, onPostDonation, onViewDonation, onOpenSmartMatch, onOpenImpact }) {
  const activeCount = donations.filter((d) => !['Distributed', 'Cancelled'].includes(d.status)).length;
  const completedCount = donations.filter((d) => d.status === 'Distributed').length;
  const pendingReqCount = donations.filter((d) => ['Available', 'Offered'].includes(d.status)).length;

  return (
    <div className="space-y-4">
      {/* Hero Greeting Card */}
      <div className="p-4 rounded-3xl bg-gradient-to-br from-[#1B4332] to-[#2D6A4F] text-white shadow-lg relative overflow-hidden">
        <div className="flex items-center justify-between mb-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/15 text-[#D8F3DC] text-[10px] font-bold">
            <ShieldCheck className="w-3 h-3 text-[#F48C06]" />
            {user.verificationStatus} Donor • {user.city}
          </span>
          <button
            onClick={onOpenImpact}
            className="text-[11px] font-bold text-[#F48C06] hover:underline flex items-center gap-0.5 cursor-pointer"
          >
            Impact Report <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <h1 className="text-lg font-extrabold leading-snug">{user.businessName}</h1>
        <p className="text-[11px] text-[#D8F3DC]/90 mb-4 italic">
          "Walang Sobrang Pagkain Kung May Nangangailangan."
        </p>

        <button
          onClick={onPostDonation}
          className="w-full py-3 rounded-2xl bg-[#E85D04] hover:bg-[#F48C06] text-white font-extrabold text-xs shadow-md flex items-center justify-center gap-2 transition cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[2.5px]" />
          Post Surplus Food Donation
        </button>
      </div>

      {/* 4 Key Metrics Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1] shadow-sm">
          <p className="text-[11px] text-stone-500 font-semibold">Total Posted</p>
          <p className="text-xl font-extrabold text-[#1B4332] mt-0.5">{donations.length}</p>
          <span className="text-[10px] text-[#2D6A4F] font-semibold">Listings created</span>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1] shadow-sm">
          <p className="text-[11px] text-stone-500 font-semibold">Active Donations</p>
          <p className="text-xl font-extrabold text-[#E85D04] mt-0.5">{activeCount}</p>
          <span className="text-[10px] text-stone-500">In matching / transit</span>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1] shadow-sm">
          <p className="text-[11px] text-stone-500 font-semibold">Completed</p>
          <p className="text-xl font-extrabold text-[#2D6A4F] mt-0.5">{completedCount}</p>
          <span className="text-[10px] text-stone-500">Confirmed distributed</span>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1] shadow-sm">
          <p className="text-[11px] text-stone-500 font-semibold">Needs Match / Pickup</p>
          <p className="text-xl font-extrabold text-[#1B4332] mt-0.5">{pendingReqCount}</p>
          <span className="text-[10px] text-[#E85D04] font-semibold">Actionable now</span>
        </div>
      </div>

      {/* SmartMatch Spotlight Banner */}
      <div className="p-3.5 rounded-2xl bg-[#D8F3DC]/65 border border-[#B7E4C7] flex items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div className="p-2 rounded-xl bg-[#1B4332] text-[#F48C06] shrink-0 mt-0.5">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-extrabold text-[#1B4332]">SmartMatch Ready for Assorted Bread</h3>
            <p className="text-[11px] text-stone-700 leading-snug mt-0.5">
              3 verified organizations evaluated. <span className="font-bold">Pasay Community Kitchen (94%)</span> is top match!
            </p>
          </div>
        </div>
        <button
          onClick={() => onOpenSmartMatch('don-101')}
          className="px-3 py-2 rounded-xl bg-[#1B4332] text-white text-[11px] font-bold shrink-0 hover:bg-[#2D6A4F] transition cursor-pointer"
        >
          View
        </button>
      </div>

      {/* Recent Donation Activities */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm font-extrabold text-[#1B4332]">Recent Donation Activities</h2>
        </div>
        <div className="space-y-2.5">
          {donations.map((don) => (
            <DonationCard
              key={don.id}
              donation={don}
              onClick={() => onViewDonation(don.id)}
              actionLabel={don.status === 'Available' ? 'Run SmartMatch' : 'Track Status'}
              onAction={(e) => {
                e.stopPropagation();
                if (don.status === 'Available') onOpenSmartMatch(don.id);
                else onViewDonation(don.id);
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function PostDonationScreen({ currentUser, onCancel, onSubmit, showToast }) {
  const [foodName, setFoodName] = useState('');
  const [category, setCategory] = useState('Bread and Bakery');
  const [description, setDescription] = useState('');
  const [quantity, setQuantity] = useState('50');
  const [unit, setUnit] = useState('pieces');
  const [imagePreset, setImagePreset] = useState('bread');
  const [prepDateTime, setPrepDateTime] = useState('2026-11-29T07:00');
  const [expiryDateTime, setExpiryDateTime] = useState('2026-11-30T18:00');
  const [collectionDeadline, setCollectionDeadline] = useState('6:00 PM Today');
  const [storageReq, setStorageReq] = useState('Ambient');
  const [allergens, setAllergens] = useState(['Gluten / Wheat']);
  const [pickupWindow, setPickupWindow] = useState('2:00 PM - 6:00 PM');
  const [instructions, setInstructions] = useState('');
  const [safetyConfirmed, setSafetyConfirmed] = useState(false);
  const [validationError, setValidationError] = useState('');

  // Food Safety Validation (Blocks expired items)
  const isExpired = useMemo(() => {
    if (!expiryDateTime) return false;
    const exp = new Date(expiryDateTime);
    const currentRef = new Date('2026-11-29T13:11');
    return exp <= currentRef;
  }, [expiryDateTime]);

  const toggleAllergen = (item) => {
    setAllergens((prev) => (prev.includes(item) ? prev.filter((a) => a !== item) : [...prev, item]));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setValidationError('');

    if (!foodName.trim() || !description.trim() || Number(quantity) <= 0) {
      setValidationError('Please fill in the food name, description, and a valid quantity greater than 0.');
      return;
    }
    if (isExpired) {
      setValidationError(
        'FOOD SAFETY BLOCK: The expiration / best-before timestamp has already passed. HAPAG strictly prohibits posting expired food.'
      );
      showToast('Expired food cannot be donated under HAPAG Food Safety Rules.', 'error');
      return;
    }
    if (!safetyConfirmed) {
      setValidationError('Please confirm the Food Safety & Handling Checklist before posting.');
      return;
    }

    const qtyNum = Number(quantity);
    // Defensible serving calculation
    const estimatedServings =
      unit === 'meal boxes' || unit === 'kg'
        ? qtyNum
        : unit === 'packs'
        ? qtyNum * 2
        : Math.max(1, Math.round(qtyNum / 3));

    onSubmit({
      foodName: foodName.trim(),
      category,
      description: description.trim(),
      quantity: qtyNum,
      unit,
      estimatedServings,
      estimatedValuePhp: qtyNum * 20,
      imagePreset,
      prepDateTime: prepDateTime.replace('T', ' '),
      expiryDateTime: expiryDateTime.replace('T', ' '),
      collectionDeadline,
      storageReq,
      allergens,
      pickupWindow,
      instructions: instructions.trim() || 'Standard front-desk donor turnover.',
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5 pb-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-extrabold text-[#1B4332]">Post Food Donation</h2>
          <p className="text-[11px] text-stone-500">All fields screened against HAPAG food safety rules.</p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="text-xs font-bold text-stone-500 hover:text-[#1B4332] cursor-pointer"
        >
          Cancel
        </button>
      </div>

      {validationError && (
        <div className="p-3 rounded-2xl bg-red-50 border border-red-300 text-red-800 text-xs font-semibold flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Image Preset Selector */}
      <div className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1]">
        <label className="block text-xs font-bold text-[#1B4332] mb-2">Food Photo / Visual Preview</label>
        <div className="grid grid-cols-5 gap-1.5">
          {FOOD_IMAGE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setImagePreset(preset.id);
                setCategory(preset.category);
              }}
              className={`p-2 rounded-xl flex flex-col items-center justify-center border-2 transition cursor-pointer ${
                imagePreset === preset.id ? 'border-[#E85D04] bg-[#FDFBF7]' : 'border-transparent bg-[#F3ECE1]/60'
              }`}
            >
              <span className="text-xl">{preset.emoji}</span>
              <span className="text-[9px] font-bold text-stone-600 mt-1 truncate w-full text-center">
                {preset.id}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1] space-y-3">
        <div>
          <label className="block text-xs font-bold text-[#1B4332] mb-1">Food Name *</label>
          <input
            type="text"
            placeholder="e.g., Freshly Baked Pandesal & Monay"
            value={foodName}
            onChange={(e) => setFoodName(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-[#FDFBF7] border border-[#E5DAC7] text-xs"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#1B4332] mb-1">Food Category *</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-[#FDFBF7] border border-[#E5DAC7] text-xs"
          >
            {FOOD_CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs font-bold text-[#1B4332] mb-1">Quantity *</label>
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#FDFBF7] border border-[#E5DAC7] text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#1B4332] mb-1">Unit *</label>
            <select
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#FDFBF7] border border-[#E5DAC7] text-xs"
            >
              <option value="pieces">pieces</option>
              <option value="meal boxes">meal boxes</option>
              <option value="packs">packs</option>
              <option value="kg">kg</option>
              <option value="trays">trays</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#1B4332] mb-1">Description & Packaging *</label>
          <textarea
            rows={2}
            placeholder="Describe condition, packaging, and ingredients..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[#FDFBF7] border border-[#E5DAC7] text-xs"
          />
        </div>
      </div>

      {/* Timestamps & Food Safety Expiration Check */}
      <div className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1] space-y-3">
        <h3 className="text-xs font-extrabold text-[#1B4332] flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-[#E85D04]" /> Timestamps & Shelf-Life Validation
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[11px] font-bold text-stone-600 mb-1">Preparation Time</label>
            <input
              type="datetime-local"
              value={prepDateTime}
              onChange={(e) => setPrepDateTime(e.target.value)}
              className="w-full px-2.5 py-2 rounded-xl bg-[#FDFBF7] border border-[#E5DAC7] text-[11px]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-stone-600 mb-1">Best-Before / Expiry *</label>
            <input
              type="datetime-local"
              value={expiryDateTime}
              onChange={(e) => setExpiryDateTime(e.target.value)}
              className={`w-full px-2.5 py-2 rounded-xl border text-[11px] ${
                isExpired ? 'bg-red-50 border-red-500 text-red-700 font-bold' : 'bg-[#FDFBF7] border-[#E5DAC7]'
              }`}
            />
          </div>
        </div>
        {isExpired && (
          <p className="text-[11px] text-red-600 font-bold">
            ⚠ Warning: Selected best-before time is in the past. Update to a valid future time or discard food safely.
          </p>
        )}

        <div>
          <label className="block text-xs font-bold text-[#1B4332] mb-1">Latest Safe Collection Deadline *</label>
          <input
            type="text"
            value={collectionDeadline}
            onChange={(e) => setCollectionDeadline(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[#FDFBF7] border border-[#E5DAC7] text-xs"
          />
        </div>
      </div>

      {/* Storage & Allergens */}
      <div className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1] space-y-3">
        <div>
          <label className="block text-xs font-bold text-[#1B4332] mb-1.5">Storage Requirements *</label>
          <div className="grid grid-cols-2 gap-2">
            {STORAGE_TYPES.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setStorageReq(st.id)}
                className={`p-2.5 rounded-xl border text-left text-xs font-semibold flex items-center gap-2 transition cursor-pointer ${
                  storageReq === st.id
                    ? 'border-[#1B4332] bg-[#D8F3DC]/60 text-[#1B4332]'
                    : 'border-[#E5DAC7] bg-[#FDFBF7] text-stone-600'
                }`}
              >
                <span>{st.icon}</span>
                <span className="text-[11px]">{st.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#1B4332] mb-1.5">Allergen Information</label>
          <div className="flex flex-wrap gap-1.5">
            {ALLERGEN_OPTIONS.map((al) => {
              const active = allergens.includes(al);
              return (
                <button
                  key={al}
                  type="button"
                  onClick={() => toggleAllergen(al)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition cursor-pointer ${
                    active ? 'bg-[#E85D04] text-white' : 'bg-[#F3ECE1] text-stone-600'
                  }`}
                >
                  {al}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs font-bold text-[#1B4332] mb-1">Pickup Location</label>
            <input
              type="text"
              readOnly
              value={currentUser.barangay}
              className="w-full px-3 py-2 rounded-xl bg-[#F3ECE1]/60 border border-[#E5DAC7] text-xs text-stone-600"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#1B4332] mb-1">Pickup Availability</label>
            <input
              type="text"
              value={pickupWindow}
              onChange={(e) => setPickupWindow(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#FDFBF7] border border-[#E5DAC7] text-xs"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#1B4332] mb-1">Additional Pickup Instructions</label>
          <input
            type="text"
            placeholder="e.g., Ask for duty manager at rear entrance"
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[#FDFBF7] border border-[#E5DAC7] text-xs"
          />
        </div>
      </div>

      {/* Mandatory Food Safety Declaration */}
      <label className="p-3.5 rounded-2xl bg-[#D8F3DC]/60 border border-[#2D6A4F]/30 flex items-start gap-2.5 cursor-pointer">
        <input
          type="checkbox"
          checked={safetyConfirmed}
          onChange={(e) => setSafetyConfirmed(e.target.checked)}
          className="mt-1 accent-[#1B4332] w-4 h-4"
        />
        <span className="text-[11px] text-[#1B4332] leading-snug">
          I certify that this food is wholesome, unspoiled, properly stored, and safe for human consumption in accordance with Philippine food safety regulations.
        </span>
      </label>

      <button
        type="submit"
        className="w-full py-3.5 rounded-2xl bg-[#E85D04] hover:bg-[#D05304] text-white font-extrabold text-sm shadow-lg flex items-center justify-center gap-2 transition cursor-pointer"
      >
        <Sparkles className="w-4 h-4" />
        Post Donation & Run SmartMatch
      </button>
    </form>
  );
}

function MyDonationsScreen({ donations, onPostDonation, onSelectDonation, onOpenSchedule }) {
  const [filter, setFilter] = useState('All');

  const filtered = donations.filter((d) => {
    if (filter === 'Active') return !['Distributed', 'Cancelled'].includes(d.status);
    if (filter === 'Completed') return d.status === 'Distributed';
    return true;
  });

  return (
    <div className="space-y-3.5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-extrabold text-[#1B4332]">My Donations</h2>
          <p className="text-[11px] text-stone-500">Manage listings, requests & pickup schedules</p>
        </div>
        <button
          onClick={onPostDonation}
          className="px-3 py-2 rounded-xl bg-[#E85D04] text-white text-xs font-bold flex items-center gap-1 shadow-sm cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" /> New
        </button>
      </div>

      <div className="flex gap-1.5 bg-[#F3ECE1] p-1 rounded-xl">
        {['All', 'Active', 'Completed'].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              filter === tab ? 'bg-white text-[#1B4332] shadow-sm' : 'text-stone-600'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="p-8 rounded-3xl bg-white border border-[#F3ECE1] text-center">
          <Package className="w-10 h-10 text-stone-300 mx-auto mb-2" />
          <p className="text-xs font-bold text-[#1B4332]">No donations in this filter</p>
          <p className="text-[11px] text-stone-500 mt-1">Post surplus food to match with nearby communities.</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((don) => (
            <DonationCard
              key={don.id}
              donation={don}
              onClick={() => onSelectDonation(don.id)}
              actionLabel={don.status === 'Accepted' ? 'Schedule Pickup' : 'View Tracking'}
              onAction={(e) => {
                e.stopPropagation();
                if (don.status === 'Accepted') onOpenSchedule(don.id);
                else onSelectDonation(don.id);
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// SIGNATURE FEATURE: SMARTMATCH ENGINE, RADIUS EXPANSION & METRO MANILA MAP
// ============================================================================
function SmartMatchScreen({
  donations,
  selectedDonationId,
  setSelectedDonationId,
  organizations,
  radiusSteps,
  currentRadiusIndex,
  setCurrentRadiusIndex,
  onViewOrg,
  onSendOffer,
}) {
  const activeDonation = donations.find((d) => d.id === selectedDonationId) || donations[0];
  const currentRadiusKm = radiusSteps[currentRadiusIndex] || 10;

  const matches = useMemo(() => {
    return calculateSmartMatches(activeDonation, organizations, currentRadiusKm);
  }, [activeDonation, organizations, currentRadiusKm]);

  const [expandedScoreId, setExpandedScoreId] = useState(null);

  if (!activeDonation) {
    return (
      <div className="p-6 rounded-3xl bg-white text-center border border-[#F3ECE1]">
        <p className="text-xs font-bold text-[#1B4332]">No donations available for matching.</p>
      </div>
    );
  }

  const eligibleMatchesInRadius = matches.filter((m) => m.withinRadius);

  return (
    <div className="space-y-3.5">
      {/* Header */}
      <div>
        <div className="flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-[#E85D04]" />
          <h2 className="text-lg font-extrabold text-[#1B4332]">SmartMatch Engine</h2>
        </div>
        <p className="text-[11px] text-stone-600 leading-snug">
          Ranks verified recipients by <span className="font-bold">need urgency, people served, capacity & food safety</span>—not just proximity.
        </p>
      </div>

      {/* Donation Selector */}
      <div className="p-3 rounded-2xl bg-white border border-[#F3ECE1] shadow-sm">
        <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-1">
          Select Active Donation to Match
        </label>
        <select
          value={activeDonation.id}
          onChange={(e) => setSelectedDonationId(e.target.value)}
          className="w-full px-3 py-2 rounded-xl bg-[#FDFBF7] border border-[#E5DAC7] text-xs font-bold text-[#1B4332]"
        >
          {donations.map((d) => (
            <option key={d.id} value={d.id}>
              {d.refNumber} • {d.foodName} ({d.quantity} {d.unit})
            </option>
          ))}
        </select>
      </div>

      {/* Smart Radius Expansion Interactive Control */}
      <div className="p-3.5 rounded-2xl bg-[#1B4332] text-white shadow-md">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-[#F48C06]" />
            <span className="text-xs font-bold">Smart Radius Expansion</span>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-[#E85D04] text-[10px] font-extrabold">
            Active: {currentRadiusKm} km
          </span>
        </div>
        <p className="text-[10px] text-[#D8F3DC] mb-2.5">
          Automatically expands search radius ({radiusSteps.join(' km → ')} km) when food safety deadlines permit to find high-impact recipients.
        </p>
        <div className="grid grid-cols-3 gap-1.5">
          {radiusSteps.map((km, idx) => (
            <button
              key={km}
              onClick={() => setCurrentRadiusIndex(idx)}
              className={`py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                currentRadiusIndex === idx
                  ? 'bg-[#F48C06] text-white shadow-sm'
                  : 'bg-[#2D6A4F] text-[#D8F3DC] hover:bg-[#388060]'
              }`}
            >
              Within {km} km
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Stylized Metro Manila Matching Map */}
      <div className="p-3 rounded-2xl bg-white border border-[#F3ECE1] shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-extrabold text-[#1B4332] flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#E85D04]" /> Location & Route Match Map
          </span>
          <span className="text-[10px] text-stone-500">Approx. Privacy Zones</span>
        </div>

        <div className="relative w-full h-48 rounded-xl bg-[#EAE5D9] overflow-hidden border border-[#DED5C3]">
          <svg viewBox="0 0 100 100" className="w-full h-full">
            {/* Stylized Manila Bay & Pasig River */}
            <path d="M 0,35 Q 15,65 18,100 L 0,100 Z" fill="#CBE3EE" />
            <path d="M 12,35 Q 45,30 85,38" stroke="#CBE3EE" strokeWidth="3.5" fill="none" />
            {/* Major Roads (EDSA / C5 / SLEX) */}
            <path d="M 28,10 L 46,49 L 35,75" stroke="#FFFFFF" strokeWidth="1.5" fill="none" />
            <path d="M 65,10 L 72,52 L 66,85" stroke="#FFFFFF" strokeWidth="1.3" fill="none" />
            <path d="M 20,55 L 85,48" stroke="#FFFFFF" strokeWidth="1.2" fill="none" />

            {/* City Labels */}
            <text x="41" y="40" fontSize="3.4" fill="#6B7280" fontWeight="bold">MAKATI</text>
            <text x="23" y="75" fontSize="3.4" fill="#6B7280" fontWeight="bold">PASAY</text>
            <text x="69" y="58" fontSize="3.4" fill="#6B7280" fontWeight="bold">TAGUIG</text>

            {/* Expanding Radius Ring centered on Donor */}
            <circle
              cx="42"
              cy="44"
              r={currentRadiusIndex === 0 ? 14 : currentRadiusIndex === 1 ? 24 : 36}
              fill="rgba(232, 93, 4, 0.08)"
              stroke="#E85D04"
              strokeWidth="0.7"
              strokeDasharray="2,1.5"
            />

            {/* Route Lines to Eligible Organizations */}
            {eligibleMatchesInRadius.map((m, idx) => (
              <line
                key={m.org.id}
                x1="42"
                y1="44"
                x2={m.org.coords.x}
                y2={m.org.coords.y}
                stroke={idx === 0 ? '#1B4332' : '#9CA3AF'}
                strokeWidth={idx === 0 ? '1.4' : '0.8'}
                strokeDasharray={idx === 0 ? 'none' : '1.5,1.5'}
              />
            ))}

            {/* Donor Pin */}
            <circle cx="42" cy="44" r="3.4" fill="#E85D04" stroke="#FFFFFF" strokeWidth="1" />

            {/* Organization Pins */}
            {matches.map((m, idx) => (
              <g key={m.org.id} opacity={m.withinRadius ? 1 : 0.35}>
                <circle
                  cx={m.org.coords.x}
                  cy={m.org.coords.y}
                  r={idx === 0 && m.withinRadius ? '3.6' : '2.8'}
                  fill={idx === 0 && m.withinRadius ? '#1B4332' : '#2D6A4F'}
                  stroke="#FFFFFF"
                  strokeWidth="0.9"
                />
                <text
                  x={m.org.coords.x}
                  y={m.org.coords.y - 4.2}
                  fontSize="3.1"
                  textAnchor="middle"
                  fill="#1B4332"
                  fontWeight="bold"
                >
                  {m.totalScore}%
                </text>
              </g>
            ))}
          </svg>

          {/* Map Legend */}
          <div className="absolute bottom-2 left-2 right-2 bg-white/90 backdrop-blur-xs px-2.5 py-1.5 rounded-lg flex items-center justify-between text-[10px]">
            <span className="flex items-center gap-1 font-bold text-[#1B4332]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#E85D04] inline-block" /> Donor
            </span>
            <span className="flex items-center gap-1 font-bold text-[#1B4332]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#1B4332] inline-block" /> Top Match
            </span>
            <span className="text-stone-600">{eligibleMatchesInRadius.length} orgs in {currentRadiusKm}km</span>
          </div>
        </div>
      </div>

      {/* Ranked SmartMatch Cards */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-stone-500">
            Ranked Recipient Matches ({eligibleMatchesInRadius.length})
          </h3>
          {currentRadiusIndex < 2 && (
            <button
              onClick={() => setCurrentRadiusIndex((prev) => Math.min(2, prev + 1))}
              className="text-[11px] font-bold text-[#E85D04] underline cursor-pointer"
            >
              Expand to {radiusSteps[currentRadiusIndex + 1]} km →
            </button>
          )}
        </div>

        {matches.map((match, idx) => {
          const isTop = idx === 0 && match.withinRadius;
          const isExpanded = expandedScoreId === match.org.id;

          return (
            <div
              key={match.org.id}
              className={`p-3.5 rounded-2xl border transition ${
                !match.withinRadius
                  ? 'bg-stone-100/70 border-stone-200 opacity-65'
                  : isTop
                  ? 'bg-white border-2 border-[#1B4332] shadow-md'
                  : 'bg-white border-[#F3ECE1] shadow-sm'
              }`}
            >
              {/* Top Rank Badge */}
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {isTop && (
                      <span className="px-2 py-0.5 rounded-full bg-[#E85D04] text-white text-[10px] font-extrabold">
                        ★ #1 BEST SMARTMATCH
                      </span>
                    )}
                    {!match.withinRadius && (
                      <span className="px-2 py-0.5 rounded-full bg-stone-300 text-stone-700 text-[10px] font-bold">
                        Outside {currentRadiusKm} km ({match.distanceKm} km)
                      </span>
                    )}
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        match.org.urgency === 'Urgent'
                          ? 'bg-red-100 text-red-700'
                          : match.org.urgency === 'Moderate'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-stone-100 text-stone-600'
                      }`}
                    >
                      {match.org.urgency} Need
                    </span>
                  </div>
                  <h4 className="text-sm font-extrabold text-[#1B4332] mt-1">{match.org.orgName}</h4>
                  <p className="text-[11px] text-stone-500">
                    {match.org.city} • {match.distanceKm} km ({match.travelMins} mins) • Serves{' '}
                    <span className="font-bold text-[#1B4332]">{match.org.peopleServed} people</span>
                  </p>
                </div>

                {/* Suitability Score Circle */}
                <div
                  className={`w-12 h-12 rounded-2xl flex flex-col items-center justify-center shrink-0 ${
                    isTop ? 'bg-[#1B4332] text-white' : 'bg-[#D8F3DC] text-[#1B4332]'
                  }`}
                >
                  <span className="text-sm font-black leading-none">{match.totalScore}%</span>
                  <span className="text-[8px] uppercase font-bold mt-0.5">Match</span>
                </div>
              </div>

              {/* Transparent Reason Explanation */}
              <div className="p-2.5 rounded-xl bg-[#FDFBF7] border border-[#F3ECE1] text-[11px] text-stone-700 mb-2.5">
                <span className="font-bold text-[#1B4332]">Why recommended: </span>
                {match.recommendationReason}
              </div>

              {/* Capacity & Storage Quick Pills */}
              <div className="flex items-center justify-between text-[11px] text-stone-600 mb-2.5">
                <span>
                  Available Capacity: <strong className="text-[#1B4332]">{match.remainingCapacity} units</strong>
                </span>
                <button
                  onClick={() => setExpandedScoreId(isExpanded ? null : match.org.id)}
                  className="text-[#2D6A4F] font-bold underline cursor-pointer"
                >
                  {isExpanded ? 'Hide Score Math' : 'Score Breakdown'}
                </button>
              </div>

              {/* Rule-Based Scoring Breakdown Bars */}
              {isExpanded && (
                <div className="p-3 rounded-xl bg-[#F3ECE1]/60 space-y-2 mb-3">
                  {Object.values(match.breakdown).map((b: any) => (
                    <div key={b.label}>
                      <div className="flex justify-between text-[10px] font-bold text-[#1B4332] mb-0.5">
                        <span>{b.label}</span>
                        <span>
                          {b.score} / {b.max} pts
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-white rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#2D6A4F] rounded-full"
                          style={{ width: `${(b.score / b.max) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-2">
                <button
                  onClick={() => onViewOrg(match.org.id)}
                  className="flex-1 py-2 rounded-xl bg-[#F3ECE1] hover:bg-[#E6DEC8] text-[#1B4332] text-xs font-bold transition cursor-pointer"
                >
                  Org Details
                </button>
                <button
                  disabled={!match.withinRadius || activeDonation.status !== 'Available'}
                  onClick={() => onSendOffer(activeDonation.id, match.org)}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    !match.withinRadius || activeDonation.status !== 'Available'
                      ? 'bg-stone-200 text-stone-400 cursor-not-allowed'
                      : 'bg-[#E85D04] hover:bg-[#D05304] text-white shadow-sm'
                  }`}
                >
                  {activeDonation.matchedOrgId === match.org.id
                    ? 'Offer Sent ✓'
                    : activeDonation.status !== 'Available'
                    ? 'Already Reserved'
                    : 'Send Offer'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function RecipientOrgDetailScreen({ org, donation, onBack, onSendOffer }) {
  if (!org) return null;
  return (
    <div className="space-y-4">
      <div className="p-4 rounded-3xl bg-white border border-[#F3ECE1] shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <span className="px-2.5 py-0.5 rounded-full bg-[#D8F3DC] text-[#1B4332] text-[10px] font-bold">
            ✓ Verified {org.orgType}
          </span>
          <span className="text-xs font-bold text-[#E85D04]">{org.urgency} Priority</span>
        </div>
        <h2 className="text-lg font-extrabold text-[#1B4332]">{org.orgName}</h2>
        <p className="text-xs text-stone-500 mb-3">
          {org.barangay} • Managed by {org.name}
        </p>

        <div className="p-3 rounded-2xl bg-[#FDFBF7] border border-[#F3ECE1] text-xs text-stone-700 mb-3">
          <span className="font-bold text-[#1B4332] block mb-0.5">Current Community Need:</span>
          {org.currentNeedsText}
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-xs mb-3">
          <div className="p-2.5 rounded-xl bg-[#F3ECE1]/60">
            <span className="text-[10px] text-stone-500 block">People Served</span>
            <strong className="text-[#1B4332]">{org.peopleServed} Beneficiaries</strong>
          </div>
          <div className="p-2.5 rounded-xl bg-[#F3ECE1]/60">
            <span className="text-[10px] text-stone-500 block">Remaining Capacity</span>
            <strong className="text-[#1B4332]">{org.maxCapacity - org.currentLoad} units</strong>
          </div>
          <div className="p-2.5 rounded-xl bg-[#F3ECE1]/60">
            <span className="text-[10px] text-stone-500 block">Storage Facilities</span>
            <strong className="text-[#1B4332]">{org.storageFacilities.join(', ')}</strong>
          </div>
          <div className="p-2.5 rounded-xl bg-[#F3ECE1]/60">
            <span className="text-[10px] text-stone-500 block">Collection Window</span>
            <strong className="text-[#1B4332]">{org.pickupAvailability}</strong>
          </div>
        </div>

        <div className="mb-4">
          <span className="text-[11px] font-bold text-[#1B4332] block mb-1">Accepted Food Categories:</span>
          <div className="flex flex-wrap gap-1">
            {org.acceptedCategories.map((c) => (
              <span key={c} className="px-2 py-0.5 rounded-full bg-[#D8F3DC] text-[#1B4332] text-[10px] font-semibold">
                {c}
              </span>
            ))}
          </div>
        </div>

        {donation && donation.status === 'Available' && (
          <button
            onClick={() => onSendOffer(org)}
            className="w-full py-3 rounded-2xl bg-[#E85D04] text-white font-bold text-xs shadow-md cursor-pointer"
          >
            Send Donation Offer to {org.orgName}
          </button>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// DONATION DETAILS, TRACKING TIMELINE & PICKUP SCHEDULING SCREENS
// ============================================================================
function DonationDetailScreen({
  donation,
  activeRole,
  currentUser,
  onBack,
  onOpenSmartMatch,
  onOpenSchedule,
  onAcceptOffer,
  onDeclineOffer,
  onAdvanceStatus,
  onReportIssue,
}) {
  const [distNote, setDistNote] = useState('Distributed safely to community families.');

  if (!donation) return null;
  const preset = FOOD_IMAGE_PRESETS.find((p) => p.id === donation.imagePreset) || FOOD_IMAGE_PRESETS[0];

  // Privacy rule: Exact addresses only shown to authorized parties (Donor, Matched Org, Assigned Volunteer, or Admin)
  const canSeeExactAddress =
    activeRole === 'admin' ||
    donation.donorId === currentUser.id ||
    donation.matchedOrgId === currentUser.id ||
    donation.volunteerId === currentUser.id;

  return (
    <div className="space-y-3.5 pb-4">
      {/* Header Image & Status Banner */}
      <div className={`p-4 rounded-3xl bg-gradient-to-br ${preset.bg} border border-[#E5DAC7]`}>
        <div className="flex items-center justify-between mb-2">
          <span className="px-2.5 py-1 rounded-full bg-white/90 text-[#1B4332] text-[10px] font-extrabold shadow-xs">
            REF: {donation.refNumber}
          </span>
          <StatusBadge status={donation.status} />
        </div>
        <div className="flex items-center gap-3 mt-2">
          <div className="w-14 h-14 rounded-2xl bg-white/90 flex items-center justify-center text-3xl shadow-sm shrink-0">
            {preset.emoji}
          </div>
          <div>
            <h2 className="text-base font-extrabold text-[#1B4332] leading-snug">{donation.foodName}</h2>
            <p className="text-xs font-semibold text-stone-700">
              {donation.quantity} {donation.unit} • ~{donation.estimatedServings} servings
            </p>
            <p className="text-[11px] text-stone-600">Donor: {donation.donorName}</p>
          </div>
        </div>
      </div>

      {/* Role-Specific Action Box */}
      {activeRole === 'donor' && donation.status === 'Available' && (
        <button
          onClick={() => onOpenSmartMatch(donation.id)}
          className="w-full py-3 rounded-2xl bg-[#E85D04] text-white font-bold text-xs shadow-md flex items-center justify-center gap-2 cursor-pointer"
        >
          <Sparkles className="w-4 h-4" /> Find Best Recipient via SmartMatch
        </button>
      )}

      {activeRole === 'donor' && donation.status === 'Accepted' && (
        <button
          onClick={() => onOpenSchedule(donation.id)}
          className="w-full py-3 rounded-2xl bg-[#1B4332] text-white font-bold text-xs shadow-md flex items-center justify-center gap-2 cursor-pointer"
        >
          <Calendar className="w-4 h-4 text-[#F48C06]" /> Schedule Pickup & Assign Volunteer
        </button>
      )}

      {activeRole === 'organization' && ['Available', 'Offered'].includes(donation.status) && (
        <div className="p-3.5 rounded-2xl bg-white border-2 border-[#E85D04] space-y-2">
          <p className="text-xs font-extrabold text-[#1B4332]">Respond to Donation Offer</p>
          <p className="text-[11px] text-stone-600">
            Accepting reserves this donation exclusively for {currentUser.orgName}.
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => onDeclineOffer(donation.id)}
              className="flex-1 py-2.5 rounded-xl bg-[#F3ECE1] text-stone-700 text-xs font-bold cursor-pointer"
            >
              Decline
            </button>
            <button
              onClick={() => onAcceptOffer(donation.id)}
              className="flex-1 py-2.5 rounded-xl bg-[#1B4332] text-white text-xs font-bold cursor-pointer"
            >
              Accept Donation
            </button>
          </div>
        </div>
      )}

      {activeRole === 'organization' && donation.status === 'Delivered' && (
        <div className="p-3.5 rounded-2xl bg-[#D8F3DC]/70 border border-[#2D6A4F] space-y-2">
          <p className="text-xs font-extrabold text-[#1B4332]">Confirm Community Distribution</p>
          <input
            type="text"
            value={distNote}
            onChange={(e) => setDistNote(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-white text-xs border border-[#B7E4C7]"
          />
          <button
            onClick={() => onAdvanceStatus(donation.id, 'Distributed', distNote)}
            className="w-full py-2.5 rounded-xl bg-[#1B4332] text-white text-xs font-bold cursor-pointer"
          >
            Confirm Food Distributed to Beneficiaries
          </button>
        </div>
      )}

      {activeRole === 'volunteer' && donation.volunteerId === currentUser.id && (
        <div className="p-3.5 rounded-2xl bg-[#1B4332] text-white space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#F48C06]">Active Delivery Controls</span>
            <span className="text-[10px] bg-white/15 px-2 py-0.5 rounded-full">{donation.status}</span>
          </div>
          {donation.status === 'Scheduled for Pickup' && (
            <button
              onClick={() =>
                onAdvanceStatus(
                  donation.id,
                  'Picked Up',
                  'Food collected from donor; temperature & packaging verified.'
                )
              }
              className="w-full py-2.5 rounded-xl bg-[#E85D04] text-white text-xs font-bold cursor-pointer"
            >
              Confirm Food Picked Up from Donor
            </button>
          )}
          {donation.status === 'Picked Up' && (
            <button
              onClick={() =>
                onAdvanceStatus(
                  donation.id,
                  'Delivered',
                  `Delivered safely to ${donation.matchedOrgName}.`
                )
              }
              className="w-full py-2.5 rounded-xl bg-[#2D6A4F] border border-[#D8F3DC] text-white text-xs font-bold cursor-pointer"
            >
              Confirm Delivered to Partner Organization
            </button>
          )}
        </div>
      )}

      {/* Food Safety & Logistics Specs */}
      <div className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1] space-y-2.5 text-xs">
        <h3 className="font-extrabold text-[#1B4332]">Food Safety & Handling Details</h3>
        <p className="text-stone-600 leading-relaxed">{donation.description}</p>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <div className="p-2.5 rounded-xl bg-[#FDFBF7] border border-[#F3ECE1]">
            <span className="text-[10px] text-stone-400 block">Storage Requirement</span>
            <strong className="text-[#1B4332]">{donation.storageReq}</strong>
          </div>
          <div className="p-2.5 rounded-xl bg-[#FDFBF7] border border-[#F3ECE1]">
            <span className="text-[10px] text-stone-400 block">Collection Deadline</span>
            <strong className="text-[#E85D04]">{donation.collectionDeadline}</strong>
          </div>
          <div className="p-2.5 rounded-xl bg-[#FDFBF7] border border-[#F3ECE1]">
            <span className="text-[10px] text-stone-400 block">Prepared</span>
            <strong className="text-stone-700">{donation.prepDateTime}</strong>
          </div>
          <div className="p-2.5 rounded-xl bg-[#FDFBF7] border border-[#F3ECE1]">
            <span className="text-[10px] text-stone-400 block">Best Before</span>
            <strong className="text-stone-700">{donation.expiryDateTime}</strong>
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-[#F3ECE1]/60">
          <span className="text-[10px] font-bold text-stone-500 block">
            {canSeeExactAddress ? 'Exact Pickup Location (Authorized):' : 'Approximate Area (Privacy Protected):'}
          </span>
          <span className="font-bold text-[#1B4332]">
            {canSeeExactAddress ? donation.exactPickupAddress : donation.approxLocation}
          </span>
        </div>

        {donation.allergens?.length > 0 && (
          <p className="text-[11px] text-stone-600">
            <strong className="text-[#1B4332]">Allergens:</strong> {donation.allergens.join(', ')}
          </p>
        )}
      </div>

      {/* Complete Audit Trail / Donation Tracking Timeline */}
      <div className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1]">
        <h3 className="text-xs font-extrabold text-[#1B4332] mb-3">Live Donation Tracking & Audit Log</h3>
        <div className="space-y-3 border-l-2 border-[#2D6A4F] ml-2 pl-3.5">
          {donation.timeline.map((step, index) => (
            <div key={index} className="relative">
              <span className="w-2.5 h-2.5 rounded-full bg-[#E85D04] absolute -left-[19px] top-1 ring-4 ring-white" />
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#1B4332]">{step.status}</span>
                <span className="text-[10px] text-stone-400">{step.time}</span>
              </div>
              <p className="text-[10px] font-semibold text-[#2D6A4F]">{step.actor}</p>
              <p className="text-[11px] text-stone-600 mt-0.5">{step.note}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Report Food Safety / Issue Button */}
      <button
        onClick={() => onReportIssue(donation.refNumber)}
        className="w-full py-2.5 rounded-xl border border-red-200 text-red-700 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-red-50 transition cursor-pointer"
      >
        <Flag className="w-3.5 h-3.5" /> Report Food Safety or Delivery Concern
      </button>
    </div>
  );
}

function PickupSchedulingScreen({ donation, volunteers, onBack, onConfirmSchedule }) {
  const [date, setDate] = useState('Today, Nov 29');
  const [time, setTime] = useState('3:30 PM');
  const [selectedVolId, setSelectedVolId] = useState(volunteers[0]?.id || 'user-vol-1');
  const [instructions, setInstructions] = useState(donation?.instructions || '');

  if (!donation) return null;
  const selectedVol = volunteers.find((v) => v.id === selectedVolId) || volunteers[0];

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-extrabold text-[#1B4332]">Schedule Food Pickup</h2>
        <p className="text-[11px] text-stone-500">
          {donation.refNumber} • {donation.foodName} → {donation.matchedOrgName || 'Partner Kitchen'}
        </p>
      </div>

      <div className="p-4 rounded-2xl bg-white border border-[#F3ECE1] space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs font-bold text-[#1B4332] mb-1">Pickup Date</label>
            <select
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#FDFBF7] border border-[#E5DAC7] text-xs"
            >
              <option>Today, Nov 29</option>
              <option>Tomorrow, Nov 30</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-[#1B4332] mb-1">Pickup Time</label>
            <select
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#FDFBF7] border border-[#E5DAC7] text-xs"
            >
              <option>2:30 PM</option>
              <option>3:30 PM</option>
              <option>4:30 PM</option>
              <option>5:15 PM</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#1B4332] mb-1">Assign Volunteer / Delivery Partner</label>
          <select
            value={selectedVolId}
            onChange={(e) => setSelectedVolId(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-[#FDFBF7] border border-[#E5DAC7] text-xs"
          >
            {volunteers.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name} ({v.vehicleType})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#1B4332] mb-1">Pickup Notes & Handling</label>
          <textarea
            rows={2}
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[#FDFBF7] border border-[#E5DAC7] text-xs"
          />
        </div>

        <button
          onClick={() =>
            onConfirmSchedule(donation.id, {
              date,
              time,
              volunteerId: selectedVol.id,
              volunteerName: selectedVol.name,
              instructions,
            })
          }
          className="w-full py-3 rounded-2xl bg-[#E85D04] text-white font-bold text-xs shadow-md cursor-pointer"
        >
          Confirm Pickup Schedule
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// ROLE 2: PARTNER ORGANIZATION SCREENS
// ============================================================================
function OrganizationDashboard({ org, donations, onUpdateUrgency, onOpenNeeds, onOpenOffers, onViewDonation }) {
  const newOffers = donations.filter((d) => ['Available', 'Offered'].includes(d.status));
  const pendingPickups = donations.filter(
    (d) => d.matchedOrgId === org.id && ['Accepted', 'Scheduled for Pickup', 'Picked Up', 'Delivered'].includes(d.status)
  );
  const completed = donations.filter((d) => d.matchedOrgId === org.id && d.status === 'Distributed');

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-3xl bg-gradient-to-br from-[#1B4332] to-[#2D6A4F] text-white shadow-lg">
        <div className="flex items-center justify-between mb-1.5">
          <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[#D8F3DC] text-[10px] font-bold">
            ✓ Verified Partner • {org.city}
          </span>
          <button
            onClick={onOpenNeeds}
            className="text-[11px] font-bold text-[#F48C06] underline cursor-pointer"
          >
            Edit Needs Profile
          </button>
        </div>
        <h1 className="text-lg font-extrabold">{org.orgName}</h1>
        <p className="text-[11px] text-[#D8F3DC] mb-3">
          Serving {org.peopleServed} beneficiaries • Storage: {org.storageFacilities.join(', ')}
        </p>

        {/* Urgency Quick Toggle */}
        <div className="bg-[#122E22] p-2 rounded-2xl">
          <span className="block text-[10px] text-[#D8F3DC]/80 font-semibold mb-1.5 px-1">
            Current Community Food Need Urgency (Updates SmartMatch):
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {['Low', 'Moderate', 'Urgent'].map((lvl) => (
              <button
                key={lvl}
                onClick={() => onUpdateUrgency(lvl)}
                className={`py-1.5 rounded-xl text-[11px] font-extrabold transition cursor-pointer ${
                  org.urgency === lvl
                    ? lvl === 'Urgent'
                      ? 'bg-[#E85D04] text-white'
                      : 'bg-[#D8F3DC] text-[#1B4332]'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-3 gap-2">
        <div
          onClick={onOpenOffers}
          className="p-3 rounded-2xl bg-white border border-[#F3ECE1] shadow-sm cursor-pointer"
        >
          <p className="text-[10px] font-bold text-stone-500">New Offers</p>
          <p className="text-xl font-extrabold text-[#E85D04] mt-0.5">{newOffers.length}</p>
        </div>
        <div className="p-3 rounded-2xl bg-white border border-[#F3ECE1] shadow-sm">
          <p className="text-[10px] font-bold text-stone-500">In Transit</p>
          <p className="text-xl font-extrabold text-[#1B4332] mt-0.5">{pendingPickups.length}</p>
        </div>
        <div className="p-3 rounded-2xl bg-white border border-[#F3ECE1] shadow-sm">
          <p className="text-[10px] font-bold text-stone-500">Distributed</p>
          <p className="text-xl font-extrabold text-[#2D6A4F] mt-0.5">{completed.length}</p>
        </div>
      </div>

      {/* Priority SmartMatch Offers */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm font-extrabold text-[#1B4332]">SmartMatch Offers & Nearby Food</h2>
          <button onClick={onOpenOffers} className="text-xs font-bold text-[#E85D04] cursor-pointer">
            See All
          </button>
        </div>
        <div className="space-y-2.5">
          {newOffers.map((don) => (
            <DonationCard
              key={don.id}
              donation={don}
              onClick={() => onViewDonation(don.id)}
              actionLabel="Review Offer"
              onAction={(e) => {
                e.stopPropagation();
                onViewDonation(don.id);
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function DiscoverDonationsScreen({ org, donations, onViewDonation, onAcceptOffer }) {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');

  const available = donations.filter((d) => {
    const matchesStatus = ['Available', 'Offered'].includes(d.status);
    const matchesSearch =
      d.foodName.toLowerCase().includes(search.toLowerCase()) ||
      d.donorCity.toLowerCase().includes(search.toLowerCase());
    const matchesCat = catFilter === 'All' || d.category === catFilter;
    return matchesStatus && matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-3.5">
      <div>
        <h2 className="text-lg font-extrabold text-[#1B4332]">Discover Nearby Donations</h2>
        <p className="text-[11px] text-stone-500">Approximate zones shown until donation offer is accepted.</p>
      </div>

      <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-white border border-[#E5DAC7]">
        <Search className="w-4 h-4 text-stone-400" />
        <input
          type="text"
          placeholder="Search bread, meals, Makati, Taguig..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full text-xs focus:outline-none"
        />
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {['All', 'Bread and Bakery', 'Prepared Meals', 'Fruits and Vegetables'].map((cat) => (
          <button
            key={cat}
            onClick={() => setCatFilter(cat)}
            className={`px-3 py-1.5 rounded-full text-[11px] font-bold shrink-0 cursor-pointer ${
              catFilter === cat ? 'bg-[#1B4332] text-white' : 'bg-[#F3ECE1] text-stone-700'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="space-y-2.5">
        {available.map((don) => (
          <DonationCard
            key={don.id}
            donation={don}
            onClick={() => onViewDonation(don.id)}
            actionLabel="Accept Food"
            onAction={(e) => {
              e.stopPropagation();
              onAcceptOffer(don.id);
            }}
          />
        ))}
      </div>
    </div>
  );
}

function OrgOffersAndScheduleScreen({
  org,
  donations,
  onAcceptOffer,
  onDeclineOffer,
  onAdvanceStatus,
  onViewDonation,
}) {
  const offers = donations.filter((d) => ['Available', 'Offered'].includes(d.status));
  const activeSchedules = donations.filter(
    (d) => d.matchedOrgId === org.id && ['Accepted', 'Scheduled for Pickup', 'Picked Up', 'Delivered'].includes(d.status)
  );

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-extrabold text-[#1B4332]">Offers & Collection Schedule</h2>

      <div className="space-y-2.5">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-stone-500">
          Incoming SmartMatch Offers ({offers.length})
        </h3>
        {offers.map((don) => (
          <div key={don.id} className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1] shadow-sm space-y-2.5">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] font-bold text-[#E85D04]">{don.donorName} • {don.donorCity}</span>
                <h4 className="text-sm font-extrabold text-[#1B4332]">{don.foodName}</h4>
                <p className="text-xs text-stone-600">
                  {don.quantity} {don.unit} • Deadline: <strong>{don.collectionDeadline}</strong>
                </p>
              </div>
              <StatusBadge status={don.status} />
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => onDeclineOffer(don.id)}
                className="flex-1 py-2 rounded-xl bg-[#F3ECE1] text-stone-700 text-xs font-bold cursor-pointer"
              >
                Decline
              </button>
              <button
                onClick={() => onAcceptOffer(don.id)}
                className="flex-1 py-2 rounded-xl bg-[#1B4332] text-white text-xs font-bold cursor-pointer"
              >
                Accept Offer
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-2.5">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-stone-500">
          Scheduled Collections & Distribution ({activeSchedules.length})
        </h3>
        {activeSchedules.map((don) => (
          <div key={don.id} className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1] shadow-sm space-y-2">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="text-xs font-extrabold text-[#1B4332]">{don.foodName}</h4>
                <p className="text-[11px] text-stone-500">
                  {don.scheduledTime || 'Awaiting volunteer pickup slot'}
                </p>
              </div>
              <StatusBadge status={don.status} />
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => onViewDonation(don.id)}
                className="flex-1 py-2 rounded-xl bg-[#F3ECE1] text-[#1B4332] text-xs font-bold cursor-pointer"
              >
                View Details
              </button>
              {don.status === 'Delivered' && (
                <button
                  onClick={() =>
                    onAdvanceStatus(
                      don.id,
                      'Distributed',
                      `Confirmed distributed to beneficiaries by ${org.orgName}.`
                    )
                  }
                  className="flex-1 py-2 rounded-xl bg-[#2D6A4F] text-white text-xs font-bold cursor-pointer"
                >
                  Confirm Distributed
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function OrganizationNeedsScreen({ org, onBack, onSave }) {
  const [peopleServed, setPeopleServed] = useState(org.peopleServed || 150);
  const [maxCapacity, setMaxCapacity] = useState(org.maxCapacity || 250);
  const [urgency, setUrgency] = useState(org.urgency || 'Urgent');
  const [needsText, setNeedsText] = useState(org.currentNeedsText || '');

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-extrabold text-[#1B4332]">Organization Needs Profile</h2>
      <div className="p-4 rounded-2xl bg-white border border-[#F3ECE1] space-y-3">
        <div>
          <label className="block text-xs font-bold text-[#1B4332] mb-1">Beneficiaries Served Daily</label>
          <input
            type="number"
            value={peopleServed}
            onChange={(e) => setPeopleServed(Number(e.target.value))}
            className="w-full px-3 py-2.5 rounded-xl bg-[#FDFBF7] border border-[#E5DAC7] text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-[#1B4332] mb-1">Max Donation Storage Capacity (units)</label>
          <input
            type="number"
            value={maxCapacity}
            onChange={(e) => setMaxCapacity(Number(e.target.value))}
            className="w-full px-3 py-2.5 rounded-xl bg-[#FDFBF7] border border-[#E5DAC7] text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-[#1B4332] mb-1">Urgency Level</label>
          <select
            value={urgency}
            onChange={(e) => setUrgency(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-[#FDFBF7] border border-[#E5DAC7] text-xs"
          >
            <option>Urgent</option>
            <option>Moderate</option>
            <option>Low</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-[#1B4332] mb-1">Current Food Requirements Note</label>
          <textarea
            rows={2}
            value={needsText}
            onChange={(e) => setNeedsText(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[#FDFBF7] border border-[#E5DAC7] text-xs"
          />
        </div>
        <button
          onClick={() => onSave({ peopleServed, maxCapacity, urgency, currentNeedsText: needsText })}
          className="w-full py-3 rounded-2xl bg-[#1B4332] text-white font-bold text-xs cursor-pointer"
        >
          Save Organization Profile
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// ROLE 3: VOLUNTEER / DELIVERY PARTNER SCREENS
// ============================================================================
function VolunteerDashboard({
  volunteer,
  donations,
  onToggleAvailability,
  onAcceptTask,
  onViewAssignment,
  onOpenAssignments,
}) {
  const openTasks = donations.filter((d) => ['Accepted', 'Available'].includes(d.status) && !d.volunteerId);
  const myActive = donations.filter(
    (d) => d.volunteerId === volunteer.id && ['Scheduled for Pickup', 'Picked Up'].includes(d.status)
  );

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-3xl bg-gradient-to-br from-[#1B4332] to-[#2D6A4F] text-white shadow-lg">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-bold text-[#D8F3DC]">Bayanihan Delivery Partner</span>
          <button
            onClick={onToggleAvailability}
            className={`px-3 py-1 rounded-full text-[11px] font-extrabold transition cursor-pointer ${
              volunteer.available ? 'bg-[#D8F3DC] text-[#1B4332]' : 'bg-stone-600 text-stone-200'
            }`}
          >
            {volunteer.available ? '● Online & Available' : '○ Offline'}
          </button>
        </div>
        <h1 className="text-lg font-extrabold">{volunteer.name}</h1>
        <p className="text-[11px] text-[#D8F3DC] mt-0.5">
          {volunteer.vehicleType} • {volunteer.completedDeliveries} deliveries completed
        </p>
      </div>

      {/* Active Delivery Card */}
      {myActive.length > 0 && (
        <div className="p-4 rounded-2xl bg-white border-2 border-[#E85D04] shadow-md space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="px-2.5 py-0.5 rounded-full bg-[#E85D04] text-white text-[10px] font-extrabold">
              ACTIVE DELIVERY TASK
            </span>
            <span className="text-[11px] font-bold text-[#1B4332]">{myActive[0].scheduledTime}</span>
          </div>
          <h3 className="text-sm font-extrabold text-[#1B4332]">{myActive[0].foodName}</h3>
          <div className="p-2.5 rounded-xl bg-[#FDFBF7] border border-[#F3ECE1] text-xs space-y-1">
            <p>
              <strong className="text-[#1B4332]">Pickup:</strong> {myActive[0].exactPickupAddress}
            </p>
            <p>
              <strong className="text-[#E85D04]">Drop-off:</strong> {myActive[0].matchedOrgName}
            </p>
          </div>
          <button
            onClick={() => onViewAssignment(myActive[0].id)}
            className="w-full py-2.5 rounded-xl bg-[#1B4332] text-white text-xs font-bold cursor-pointer"
          >
            Open Navigation & Update Delivery Status
          </button>
        </div>
      )}

      {/* Available Assignments */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm font-extrabold text-[#1B4332]">Available Pickup Requests ({openTasks.length})</h2>
          <button onClick={onOpenAssignments} className="text-xs font-bold text-[#E85D04] cursor-pointer">
            View All
          </button>
        </div>
        <div className="space-y-2.5">
          {openTasks.map((task) => (
            <div key={task.id} className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1] shadow-sm space-y-2">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] font-bold text-[#2D6A4F]">
                    {task.donorCity} → {task.matchedOrgName || 'Pending Match'}
                  </span>
                  <h4 className="text-xs font-extrabold text-[#1B4332]">{task.foodName}</h4>
                  <p className="text-[11px] text-stone-500">
                    {task.quantity} {task.unit} • Deadline: {task.collectionDeadline}
                  </p>
                </div>
                <StatusBadge status={task.status} />
              </div>
              <button
                onClick={() => onAcceptTask(task.id)}
                className="w-full py-2 rounded-xl bg-[#E85D04] text-white text-xs font-bold cursor-pointer"
              >
                Accept Delivery Task
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function VolunteerAssignmentsScreen({ volunteer, donations, onAcceptTask, onAdvanceStatus, onViewDetail }) {
  const relevant = donations.filter(
    (d) =>
      d.volunteerId === volunteer.id ||
      (['Accepted', 'Available'].includes(d.status) && !d.volunteerId)
  );

  return (
    <div className="space-y-3.5">
      <h2 className="text-lg font-extrabold text-[#1B4332]">Delivery Assignments</h2>
      <p className="text-[11px] text-stone-500">
        Exact street addresses are revealed only after accepting an assignment to protect privacy.
      </p>
      {relevant.map((d) => {
        const isMine = d.volunteerId === volunteer.id;
        return (
          <div key={d.id} className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1] shadow-sm space-y-2.5">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] font-bold text-stone-400">{d.refNumber}</span>
                <h3 className="text-sm font-extrabold text-[#1B4332]">{d.foodName}</h3>
                <p className="text-xs text-stone-600">
                  {isMine ? d.exactPickupAddress : d.approxLocation} → {d.matchedOrgName || 'Matched Kitchen'}
                </p>
              </div>
              <StatusBadge status={d.status} />
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => onViewDetail(d.id)}
                className="flex-1 py-2 rounded-xl bg-[#F3ECE1] text-[#1B4332] text-xs font-bold cursor-pointer"
              >
                Details
              </button>
              {!isMine ? (
                <button
                  onClick={() => onAcceptTask(d.id)}
                  className="flex-1 py-2 rounded-xl bg-[#E85D04] text-white text-xs font-bold cursor-pointer"
                >
                  Accept Task
                </button>
              ) : d.status === 'Scheduled for Pickup' ? (
                <button
                  onClick={() =>
                    onAdvanceStatus(d.id, 'Picked Up', 'Picked up from donor by volunteer.')
                  }
                  className="flex-1 py-2 rounded-xl bg-[#1B4332] text-white text-xs font-bold cursor-pointer"
                >
                  Confirm Pickup
                </button>
              ) : d.status === 'Picked Up' ? (
                <button
                  onClick={() =>
                    onAdvanceStatus(d.id, 'Delivered', 'Delivered to partner organization.')
                  }
                  className="flex-1 py-2 rounded-xl bg-[#2D6A4F] text-white text-xs font-bold cursor-pointer"
                >
                  Confirm Delivery
                </button>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function VolunteerHistoryScreen({ volunteer, donations, onViewDetail }) {
  const completed = donations.filter((d) => d.volunteerId === volunteer.id && ['Delivered', 'Distributed'].includes(d.status));
  return (
    <div className="space-y-3.5">
      <h2 className="text-lg font-extrabold text-[#1B4332]">Completed Volunteer Activities</h2>
      {completed.map((d) => (
        <DonationCard
          key={d.id}
          donation={d}
          onClick={() => onViewDetail(d.id)}
          actionLabel="View Log"
          onAction={(e) => {
            e.stopPropagation();
            onViewDetail(d.id);
          }}
        />
      ))}
    </div>
  );
}

// ============================================================================
// ROLE 4: ADMINISTRATOR SCREENS
// ============================================================================
function AdminDashboardScreen({ users, donations, issues, onGoToUsers, onGoToDonations, onGoToReports }) {
  const donors = users.filter((u) => u.role === 'donor');
  const orgs = users.filter((u) => u.role === 'organization');
  const pendingVerifications = users.filter((u) => u.verificationStatus === 'Pending');
  const openIssues = issues.filter((i) => i.status === 'Open');

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-3xl bg-[#1B4332] text-white shadow-lg">
        <span className="px-2.5 py-0.5 rounded-full bg-[#E85D04] text-[10px] font-extrabold">
          PLATFORM GOVERNANCE
        </span>
        <h1 className="text-lg font-extrabold mt-1.5">HAPAG Command Center</h1>
        <p className="text-[11px] text-[#D8F3DC]">
          Overseeing donor verification, food safety compliance & SmartMatch activity.
        </p>
      </div>

      {/* Pending Verification Alert */}
      {pendingVerifications.length > 0 && (
        <div
          onClick={onGoToUsers}
          className="p-3.5 rounded-2xl bg-amber-50 border border-amber-300 flex items-center justify-between cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#E85D04]" />
            <div>
              <p className="text-xs font-extrabold text-[#1B4332]">
                {pendingVerifications.length} Account Verifications Pending
              </p>
              <p className="text-[11px] text-stone-600">Review business & NGO permits before granting access.</p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#1B4332]" />
        </div>
      )}

      {/* Platform KPI Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        <div onClick={onGoToUsers} className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1] cursor-pointer">
          <p className="text-[11px] text-stone-500 font-semibold">Registered Donors</p>
          <p className="text-xl font-extrabold text-[#1B4332]">{donors.length}</p>
        </div>
        <div onClick={onGoToUsers} className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1] cursor-pointer">
          <p className="text-[11px] text-stone-500 font-semibold">Partner Orgs</p>
          <p className="text-xl font-extrabold text-[#2D6A4F]">{orgs.length}</p>
        </div>
        <div onClick={onGoToDonations} className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1] cursor-pointer">
          <p className="text-[11px] text-stone-500 font-semibold">Total Donations</p>
          <p className="text-xl font-extrabold text-[#E85D04]">{donations.length}</p>
        </div>
        <div onClick={onGoToDonations} className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1] cursor-pointer">
          <p className="text-[11px] text-stone-500 font-semibold">Open Safety Issues</p>
          <p className="text-xl font-extrabold text-red-600">{openIssues.length}</p>
        </div>
      </div>

      <button
        onClick={onGoToReports}
        className="w-full py-3 rounded-2xl bg-[#2D6A4F] text-white font-bold text-xs shadow-sm cursor-pointer"
      >
        Open Full Impact Analytics & Reports →
      </button>
    </div>
  );
}

function AdminUsersVerificationScreen({ users, onVerifyUser, onToggleSuspend }) {
  const [roleFilter, setRoleFilter] = useState('all');

  const filtered = users.filter((u) => {
    if (u.role === 'admin') return false;
    if (roleFilter === 'pending') return u.verificationStatus === 'Pending';
    if (roleFilter === 'all') return true;
    return u.role === roleFilter;
  });

  return (
    <div className="space-y-3.5">
      <h2 className="text-lg font-extrabold text-[#1B4332]">User & Document Verification</h2>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {[
          { id: 'all', label: 'All Users' },
          { id: 'pending', label: 'Pending Review' },
          { id: 'donor', label: 'Donors' },
          { id: 'organization', label: 'Orgs' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setRoleFilter(t.id)}
            className={`px-3 py-1.5 rounded-full text-[11px] font-bold shrink-0 cursor-pointer ${
              roleFilter === t.id ? 'bg-[#1B4332] text-white' : 'bg-[#F3ECE1] text-stone-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="space-y-2.5">
        {filtered.map((u) => (
          <div key={u.id} className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1] shadow-sm space-y-2">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase text-[#2D6A4F]">{u.role} • {u.city}</span>
                <h3 className="text-sm font-extrabold text-[#1B4332]">
                  {u.businessName || u.orgName || u.name}
                </h3>
                <p className="text-[11px] text-stone-500">Rep: {u.name} • {u.email}</p>
              </div>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  u.suspended
                    ? 'bg-red-100 text-red-700'
                    : u.verificationStatus === 'Verified'
                    ? 'bg-[#D8F3DC] text-[#1B4332]'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {u.suspended ? 'Suspended' : u.verificationStatus}
              </span>
            </div>

            {u.documents && (
              <div className="p-2 rounded-xl bg-[#FDFBF7] border border-[#F3ECE1] text-[10px] text-stone-600">
                <strong>Submitted Docs:</strong> {u.documents.join(' • ')}
              </div>
            )}

            <div className="flex gap-2">
              {u.verificationStatus === 'Pending' && (
                <>
                  <button
                    onClick={() => onVerifyUser(u.id, false)}
                    className="flex-1 py-1.5 rounded-xl bg-red-50 text-red-700 text-xs font-bold cursor-pointer"
                  >
                    Reject
                  </button>
                  <button
                    onClick={() => onVerifyUser(u.id, true)}
                    className="flex-1 py-1.5 rounded-xl bg-[#1B4332] text-white text-xs font-bold cursor-pointer"
                  >
                    Approve & Verify
                  </button>
                </>
              )}
              <button
                onClick={() => onToggleSuspend(u.id)}
                className="px-3 py-1.5 rounded-xl bg-[#F3ECE1] text-stone-700 text-[11px] font-bold cursor-pointer"
              >
                {u.suspended ? 'Reinstate' : 'Suspend'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AdminDonationsIssuesScreen({ donations, issues, onViewDonation, onResolveIssue }) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-extrabold text-[#1B4332]">Donations & Safety Monitoring</h2>

      <div className="space-y-2">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-stone-500">
          Reported Issues ({issues.length})
        </h3>
        {issues.map((iss) => (
          <div key={iss.id} className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1] space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-[#E85D04]">{iss.refNumber} • {iss.date}</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  iss.status === 'Open' ? 'bg-red-100 text-red-700' : 'bg-[#D8F3DC] text-[#1B4332]'
                }`}
              >
                {iss.status}
              </span>
            </div>
            <p className="text-xs font-extrabold text-[#1B4332]">{iss.subject}</p>
            <p className="text-[11px] text-stone-600">{iss.notes}</p>
            {iss.status === 'Open' && (
              <button
                onClick={() => onResolveIssue(iss.id)}
                className="mt-1 px-3 py-1.5 rounded-xl bg-[#1B4332] text-white text-[11px] font-bold cursor-pointer"
              >
                Mark Issue Resolved
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="space-y-2">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-stone-500">
          All Platform Donations ({donations.length})
        </h3>
        {donations.map((d) => (
          <DonationCard
            key={d.id}
            donation={d}
            onClick={() => onViewDonation(d.id)}
            actionLabel="Audit Log"
            onAction={(e) => {
              e.stopPropagation();
              onViewDonation(d.id);
            }}
          />
        ))}
      </div>
    </div>
  );
}

function AdminSystemSettingsScreen({ radiusSteps, setRadiusSteps, showToast }) {
  const [r1, setR1] = useState(radiusSteps[0]);
  const [r2, setR2] = useState(radiusSteps[1]);
  const [r3, setR3] = useState(radiusSteps[2]);

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-extrabold text-[#1B4332]">Platform & SmartMatch Settings</h2>
      <div className="p-4 rounded-2xl bg-white border border-[#F3ECE1] space-y-3">
        <h3 className="text-xs font-extrabold text-[#1B4332]">Smart Radius Expansion Thresholds (km)</h3>
        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="text-[10px] font-bold text-stone-500">Tier 1 (km)</label>
            <input
              type="number"
              value={r1}
              onChange={(e) => setR1(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl bg-[#FDFBF7] border border-[#E5DAC7] text-xs font-bold"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold text-stone-500">Tier 2 (km)</label>
            <input
              type="number"
              value={r2}
              onChange={(e) => setR2(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl bg-[#FDFBF7] border border-[#E5DAC7] text-xs font-bold"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold text-stone-500">Tier 3 (km)</label>
            <input
              type="number"
              value={r3}
              onChange={(e) => setR3(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl bg-[#FDFBF7] border border-[#E5DAC7] text-xs font-bold"
            />
          </div>
        </div>
        <button
          onClick={() => {
            setRadiusSteps([r1, r2, r3]);
            showToast('SmartMatch radius expansion rules updated!', 'success');
          }}
          className="w-full py-3 rounded-2xl bg-[#1B4332] text-white font-bold text-xs cursor-pointer"
        >
          Save Configuration
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// IMPACT DASHBOARD, NOTIFICATIONS, PROFILE & HELP SCREENS
// ============================================================================
function ImpactDashboardScreen({ donations, period, setPeriod, isAdmin }) {
  const multiplier = period === 'Daily' ? 1 : period === 'Weekly' ? 4 : period === 'Monthly' ? 14 : 156;
  const completedBase = donations.filter((d) => d.status === 'Distributed').length;
  const totalCompleted = completedBase * multiplier;
  const totalServings = donations.reduce((acc, d) => acc + d.estimatedServings, 0) * multiplier;
  const totalValuePhp = donations.reduce((acc, d) => acc + d.estimatedValuePhp, 0) * multiplier;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-extrabold text-[#1B4332]">
          {isAdmin ? 'Platform Impact & Analytics' : 'Community Impact Dashboard'}
        </h2>
        <p className="text-[11px] text-stone-500">Transparent, defensible food rescue metrics</p>
      </div>

      {/* Time Filter */}
      <div className="grid grid-cols-4 gap-1 bg-[#F3ECE1] p-1 rounded-xl">
        {['Daily', 'Weekly', 'Monthly', 'Yearly'].map((p) => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            className={`py-1.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
              period === p ? 'bg-[#1B4332] text-white shadow-xs' : 'text-stone-600'
            }`}
          >
            {p}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1]">
          <span className="text-[11px] text-stone-500 font-semibold">Completed Donations</span>
          <p className="text-2xl font-black text-[#1B4332] mt-0.5">{totalCompleted}</p>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1]">
          <span className="text-[11px] text-stone-500 font-semibold">Est. Servings Reached</span>
          <p className="text-2xl font-black text-[#E85D04] mt-0.5">{totalServings.toLocaleString()}</p>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1]">
          <span className="text-[11px] text-stone-500 font-semibold">Organizations Helped</span>
          <p className="text-2xl font-black text-[#2D6A4F] mt-0.5">{period === 'Daily' ? 2 : 3}</p>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1]">
          <span className="text-[11px] text-stone-500 font-semibold">Est. Food Value Saved</span>
          <p className="text-xl font-black text-[#1B4332] mt-0.5">₱{totalValuePhp.toLocaleString()}</p>
        </div>
      </div>

      {/* Category Distribution Bar Chart */}
      <div className="p-4 rounded-2xl bg-white border border-[#F3ECE1] space-y-2.5">
        <h3 className="text-xs font-extrabold text-[#1B4332]">Food Rescued by Category ({period})</h3>
        {[
          { label: 'Bread & Bakery', pct: 48, color: 'bg-[#E85D04]' },
          { label: 'Prepared Meals', pct: 32, color: 'bg-[#1B4332]' },
          { label: 'Fruits & Vegetables', pct: 20, color: 'bg-[#2D6A4F]' },
        ].map((bar) => (
          <div key={bar.label}>
            <div className="flex justify-between text-[11px] font-bold mb-1">
              <span>{bar.label}</span>
              <span>{bar.pct}%</span>
            </div>
            <div className="w-full h-2.5 bg-[#F3ECE1] rounded-full overflow-hidden">
              <div className={`h-full ${bar.color} rounded-full`} style={{ width: `${bar.pct}%` }} />
            </div>
          </div>
        ))}
      </div>

      {/* Methodology Note */}
      <div className="p-3 rounded-2xl bg-[#D8F3DC]/60 border border-[#B7E4C7] text-[10px] text-[#1B4332] leading-relaxed">
        <strong>Measurement Methodology:</strong> HAPAG calculates estimated servings conservatively using standardized portion ratios (e.g., 1 full packed meal = 1 serving; 3 bread pieces = 1 snack/breakfast serving) rather than assuming every single food piece equals a full meal.
      </div>
    </div>
  );
}

function NotificationsScreen({ notifications, onMarkAllRead }) {
  return (
    <div className="space-y-3.5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-extrabold text-[#1B4332]">Notifications</h2>
        <button onClick={onMarkAllRead} className="text-xs font-bold text-[#E85D04] cursor-pointer">
          Mark all read
        </button>
      </div>
      <div className="space-y-2">
        {notifications.map((n) => (
          <div
            key={n.id}
            className={`p-3.5 rounded-2xl border ${
              n.read ? 'bg-white border-[#F3ECE1]' : 'bg-[#D8F3DC]/40 border-[#2D6A4F]/40'
            }`}
          >
            <div className="flex justify-between items-start mb-1">
              <span className="text-xs font-extrabold text-[#1B4332]">{n.title}</span>
              <span className="text-[10px] text-stone-400 shrink-0 ml-2">{n.time}</span>
            </div>
            <p className="text-[11px] text-stone-600 leading-snug">{n.message}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProfileScreen({ user, activeRole, onOpenImpact, onOpenOrgNeeds, onOpenFaqs, onOpenSettings, onLogout }) {
  return (
    <div className="space-y-4">
      <div className="p-4 rounded-3xl bg-white border border-[#F3ECE1] shadow-sm flex items-center gap-3.5">
        <div className="w-14 h-14 rounded-2xl bg-[#1B4332] text-[#F48C06] flex items-center justify-center text-xl font-black shrink-0">
          {(user.businessName || user.orgName || user.name).charAt(0)}
        </div>
        <div>
          <span className="px-2 py-0.5 rounded-full bg-[#D8F3DC] text-[#1B4332] text-[10px] font-bold">
            ✓ {user.verificationStatus} {activeRole.toUpperCase()}
          </span>
          <h2 className="text-base font-extrabold text-[#1B4332] mt-1">
            {user.businessName || user.orgName || user.name}
          </h2>
          <p className="text-[11px] text-stone-500">{user.email} • {user.city}</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#F3ECE1] divide-y divide-[#F3ECE1]">
        {activeRole === 'organization' && (
          <button
            onClick={onOpenOrgNeeds}
            className="w-full p-3.5 flex items-center justify-between text-xs font-bold text-[#1B4332] cursor-pointer"
          >
            <span className="flex items-center gap-2.5">
              <Building2 className="w-4 h-4 text-[#E85D04]" /> Organization Needs & Capacity
            </span>
            <ChevronRight className="w-4 h-4 text-stone-400" />
          </button>
        )}
        <button
          onClick={onOpenImpact}
          className="w-full p-3.5 flex items-center justify-between text-xs font-bold text-[#1B4332] cursor-pointer"
        >
          <span className="flex items-center gap-2.5">
            <BarChart3 className="w-4 h-4 text-[#2D6A4F]" /> Impact Reports & Analytics
          </span>
          <ChevronRight className="w-4 h-4 text-stone-400" />
        </button>
        <button
          onClick={onOpenFaqs}
          className="w-full p-3.5 flex items-center justify-between text-xs font-bold text-[#1B4332] cursor-pointer"
        >
          <span className="flex items-center gap-2.5">
            <HelpCircle className="w-4 h-4 text-[#2D6A4F]" /> Help, Food Safety Rules & FAQs
          </span>
          <ChevronRight className="w-4 h-4 text-stone-400" />
        </button>
        <button
          onClick={onOpenSettings}
          className="w-full p-3.5 flex items-center justify-between text-xs font-bold text-[#1B4332] cursor-pointer"
        >
          <span className="flex items-center gap-2.5">
            <Settings className="w-4 h-4 text-[#2D6A4F]" /> Account Settings
          </span>
          <ChevronRight className="w-4 h-4 text-stone-400" />
        </button>
      </div>

      <button
        onClick={onLogout}
        className="w-full py-3 rounded-2xl bg-[#F3ECE1] text-red-700 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
      >
        <LogOut className="w-4 h-4" /> Sign Out / Switch Auth Screen
      </button>
    </div>
  );
}

function HelpFaqScreen() {
  const faqs = [
    {
      q: 'How does SmartMatch select recipient organizations?',
      a: 'SmartMatch evaluates distance, urgency of food need, number of people served, food category compatibility, storage capacity (Ambient/Chilled/Frozen), and collection deadlines rather than simply picking the nearest neighbor.',
    },
    {
      q: 'What food items are prohibited on HAPAG?',
      a: 'Expired food, spoiled/unsealed items, food left outside safe temperature zones, and unverified home-cooked items without safety clearance are strictly blocked.',
    },
    {
      q: 'How is address privacy protected?',
      a: 'Public discovery views only display barangay/city zones. Exact street pickup addresses are unlocked solely for the matched recipient organization and assigned delivery volunteer.',
    },
  ];
  return (
    <div className="space-y-3">
      <h2 className="text-lg font-extrabold text-[#1B4332]">Help, Food Safety & FAQs</h2>
      {faqs.map((f, idx) => (
        <div key={idx} className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1]">
          <h3 className="text-xs font-extrabold text-[#1B4332] mb-1">{f.q}</h3>
          <p className="text-[11px] text-stone-600 leading-relaxed">{f.a}</p>
        </div>
      ))}
    </div>
  );
}

function SettingsScreen({ currentUser, onLogout }) {
  const [notifAlerts, setNotifAlerts] = useState(true);
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-extrabold text-[#1B4332]">Account Settings</h2>
      <div className="p-4 rounded-2xl bg-white border border-[#F3ECE1] space-y-3 text-xs">
        <div className="flex items-center justify-between">
          <span className="font-bold text-[#1B4332]">Push & SmartMatch Alerts</span>
          <input
            type="checkbox"
            checked={notifAlerts}
            onChange={(e) => setNotifAlerts(e.target.checked)}
            className="w-4 h-4 accent-[#1B4332]"
          />
        </div>
        <div className="pt-2 border-t border-[#F3ECE1]">
          <span className="text-stone-500 block">Registered Phone</span>
          <strong className="text-[#1B4332]">{currentUser.phone}</strong>
        </div>
      </div>
      <button
        onClick={onLogout}
        className="w-full py-3 rounded-2xl bg-[#1B4332] text-white font-bold text-xs cursor-pointer"
      >
        Open Login / Registration Screen
      </button>
    </div>
  );
}

// ============================================================================
// REUSABLE UI CARDS & BADGES
// ============================================================================
function DonationCard({ donation, onClick, actionLabel, onAction }) {
  const preset = FOOD_IMAGE_PRESETS.find((p) => p.id === donation.imagePreset) || FOOD_IMAGE_PRESETS[0];
  return (
    <div
      onClick={onClick}
      className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1] shadow-sm hover:border-[#2D6A4F] transition cursor-pointer"
    >
      <div className="flex items-start gap-3">
        <div
          className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${preset.bg} flex items-center justify-center text-2xl shrink-0`}
        >
          {preset.emoji}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-1 mb-0.5">
            <span className="text-[10px] font-bold text-stone-400">{donation.refNumber}</span>
            <StatusBadge status={donation.status} />
          </div>
          <h3 className="text-xs font-extrabold text-[#1B4332] truncate">{donation.foodName}</h3>
          <p className="text-[11px] text-stone-600 mt-0.5">
            <strong>
              {donation.quantity} {donation.unit}
            </strong>{' '}
            • {donation.donorCity} • Until {donation.collectionDeadline}
          </p>
          {donation.matchedOrgName && (
            <p className="text-[10px] font-bold text-[#2D6A4F] mt-1">
              → Matched: {donation.matchedOrgName}
            </p>
          )}
        </div>
      </div>
      {actionLabel && (
        <div className="mt-2.5 pt-2 border-t border-[#F3ECE1] flex items-center justify-between">
          <span className="text-[10px] text-stone-500">Storage: {donation.storageReq}</span>
          <button
            onClick={onAction}
            className="px-3 py-1 rounded-xl bg-[#F3ECE1] hover:bg-[#1B4332] hover:text-white text-[#1B4332] text-[11px] font-bold transition cursor-pointer"
          >
            {actionLabel}
          </button>
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    Available: 'bg-[#D8F3DC] text-[#1B4332]',
    Offered: 'bg-amber-100 text-amber-800',
    Accepted: 'bg-blue-100 text-blue-800',
    'Scheduled for Pickup': 'bg-orange-100 text-[#E85D04]',
    'Picked Up': 'bg-purple-100 text-purple-800',
    Delivered: 'bg-teal-100 text-teal-800',
    Distributed: 'bg-[#1B4332] text-white',
    Cancelled: 'bg-red-100 text-red-700',
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold shrink-0 ${styles[status] || 'bg-stone-100 text-stone-700'}`}>
      {status}
    </span>
  );
}
