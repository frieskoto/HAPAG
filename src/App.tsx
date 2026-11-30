import { useState, useEffect, useMemo, useRef } from 'react';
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
  INITIAL_VOLUNTEER_TASKS,
} from './data/fixtures';
import { usePersistentState, resetHapagDemoData } from './hooks/usePersistentState';
import { useAppNavigation } from './hooks/useAppNavigation';
import { getRoleHomePath, getTabPath } from './routes/navigation';
import { followAppLink } from './data/navigation';
import { BottomNavBar, SidebarNav } from './components';
import { validateProfile, type ProfileUpdates } from './utils/account';
import { getRoleNotifications, markRoleNotificationsRead, dismissRoleNotifications } from './utils/notifications';
import { getWorkflowError } from './utils/donationWorkflow';
import { validateDonationSafety } from './utils/foodSafety';
import { validatePickupSchedule, getVolunteerTaskError } from './utils/donationForm';
import { getDonationClaimError } from './utils/donationEligibility';
import { getDonationOptionsError } from './utils/donationOptions';
import { getOrganizationNeedsError } from './pages/organization/OrganizationNeedsScreen';
import {
  validateVolunteerTask,
  getShopPickupConfirmError,
  getTaskDeliveryPhotoError,
  getVolunteerHandoverPhotoError,
  getVolunteerTaskVerifyError,
  getDonationCompletionError,
  getAssignableVolunteers,
  type VolunteerTaskDraft,
} from './utils/volunteerTasks';
import { calculateDonationMatches } from './utils/smartmatch';
import { formatDateTime } from './utils/dateTime';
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
  RecipientOrgDetailScreen,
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
  VolunteerTask,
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
  const [lastRole, setLastRole] = usePersistentState<Role>('active_role', 'donor');
  const { authScreen, setAuthScreen, activeRole, setActiveRole, activeTab, setActiveTab,
    subScreen, setSubScreen, regRole, setRegRole, notFound, goBack, navigate } = useAppNavigation(lastRole);
  useEffect(() => { setLastRole(activeRole); }, [activeRole, setLastRole]);
  const [selectedUserIds, setSelectedUserIds] = usePersistentState<Partial<Record<Role, string>>>('selected_user_ids', {});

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
  const [darkMode, setDarkMode] = usePersistentState<boolean>('dark_mode', false);
  const [volunteerTasks, setVolunteerTasks] = usePersistentState<VolunteerTask[]>(
    'volunteer_tasks',
    INITIAL_VOLUNTEER_TASKS as VolunteerTask[]
  );
  /** Set when a user clears the demo: sample offers must never be re-seeded after that. */
  const [demoCleared, setDemoCleared] = usePersistentState<boolean>('demo_cleared', false);
  // Merge newly added sample accounts (and their organization links) into browsers holding older demo data.
  useEffect(() => {
    const seeds = new Map<string, User>(INITIAL_USERS.map(seed => [seed.id, seed as User]));
    setUsers(prev => {
      let changed = false;
      const merged = prev.map(user => {
        const seed = seeds.get(user.id);
        if (user.role === 'volunteer' && seed?.volunteerOrgId && !user.volunteerOrgId) {
          changed = true;
          return { ...user, volunteerOrgId: seed.volunteerOrgId };
        }
        return user;
      });
      const missing = INITIAL_USERS.filter(seed => !prev.some(user => user.id === seed.id));
      return changed || missing.length ? [...merged, ...missing.map(seed => seed as User)] : prev;
    });
  }, [setUsers]);

  const donationsRef = useRef(donations);
  const commitDonations = (next: Donation[]) => {
    donationsRef.current = next;
    setDonations(next);
  };
  // Merge newly added sample donations into browsers holding older demo data.
  useEffect(() => {
    // A demo the user cleared on purpose starts empty and stays empty.
    if (demoCleared) return;
    const missing = (INITIAL_DONATIONS as Donation[]).filter(
      seed => !donationsRef.current.some(donation => donation.id === seed.id)
    );
    if (missing.length) commitDonations([...donationsRef.current, ...missing]);
    // Runs on mount (and after a reset) to migrate persisted demo data.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demoCleared]);

  const currentUser = useMemo<User>(() => {
    const defaults: Record<Role, string> = { donor: 'user-donor-1', organization: 'user-org-1', volunteer: 'user-vol-1', admin: 'user-admin-1' };
    return users.find(u => u.id === selectedUserIds[activeRole] && u.role === activeRole)
      || users.find(u => u.id === defaults[activeRole] && u.role === activeRole)
      || users.find(u => u.role === activeRole) || users[0];
  }, [activeRole, users, selectedUserIds]);

  const [radiusSteps, setRadiusSteps] = usePersistentState<number[]>('radius_steps', [3, 5, 10]);
  const [currentRadiusIndex, setCurrentRadiusIndex] = useState(2);
  const [impactPeriod, setImpactPeriod] = useState('Monthly');

  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [confirmModal, setConfirmModal] = useState<ConfirmModalState | null>(null);
  const confirmDialogRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = confirmDialogRef.current;
    if (confirmModal && dialog && !dialog.open) dialog.showModal();
    return () => { if (dialog?.open) dialog.close(); };
  }, [confirmModal]);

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

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ message, type });
    toastTimer.current = setTimeout(() => setToast(null), 3400);
  };
  useEffect(() => () => { if (toastTimer.current) clearTimeout(toastTimer.current); }, []);

  const handleSaveProfile = (updates: ProfileUpdates): boolean => {
    const error = validateProfile(updates);
    if (error) { showToast(error, 'error'); return false; }
    if (users.some(u => u.id !== currentUser.id && u.email.toLowerCase() === updates.email.trim().toLowerCase())) {
      showToast('That email is already used by another demo account.', 'error'); return false;
    }
    const clean = Object.fromEntries(Object.entries(updates).map(([key, value]) => [key, value?.trim()]));
    setUsers(prev => prev.map(u => u.id === currentUser.id ? { ...u, ...clean,
      ...(u.city !== updates.city.trim() ? { lat: undefined, lng: undefined, coords: undefined } : {}),
    } : u));
    showToast('Profile saved. Future donations use your updated details.');
    return true;
  };

  const handleDemoLogin = (email: string) => {
    const user = users.find(u => u.email.trim().toLowerCase() === email.trim().toLowerCase());
    if (!user || !['donor', 'organization', 'volunteer', 'admin'].includes(user.role)) {
      showToast('No local demo account uses that email. Register a demo profile or choose a sample account.', 'error'); return;
    }
    if (user.suspended) { showToast('This account is suspended. An Admin must restore access.', 'error'); return; }
    const role = user.role as Role;
    setSelectedUserIds(prev => ({ ...prev, [role]: user.id }));
    setActiveRole(role); setActiveTab(role === 'admin' ? 'dashboard' : 'home');
    setSubScreen(null); setAuthScreen('app');
    showToast(`Opened local demo account for ${user.businessName || user.orgName || user.name}.`, 'info');
  };

  const switchRole = (newRole: Role) => {
      setActiveRole(newRole);
      setSubScreen(null);
      setActiveTab(newRole === 'admin' ? 'dashboard' : 'home');
      setAuthScreen('app');
      const labels: Record<Role, string> = { donor: 'Shop', organization: 'Organization', volunteer: 'Volunteer', admin: 'Admin' };
      showToast(`Switched to ${labels[newRole]}`, 'info');
  };

  const handleResetDemo = () => {
    setConfirmModal({
      title: 'Clear all demo data?',
      message:
        'Every posted offer, assigned task and delivery record will be cleared to zero, and the historical delivery totals reset. Demo accounts stay so you can still sign in. This cannot be undone.',
      confirmText: 'Clear all data',
      onConfirm: () => {
        resetHapagDemoData();
        setDemoCleared(true);
        // Accounts remain for sign-in, but their seeded delivery history is cleared too.
        setUsers(
          INITIAL_USERS.map(user =>
            user.role === 'volunteer' ? { ...user, completedDeliveries: 0 } : user
          ) as User[]
        );
        commitDonations([]);
        setNotifications([]);
        setIssues([]);
        setVolunteerTasks([]);
        setRadiusSteps([3, 5, 10]);
        setDarkMode(false);
        setActiveRole('donor');
        setSelectedUserIds({});
        setActiveTab('home');
        setCurrentRadiusIndex(2);
        setSubScreen(null);
        showToast('Demo data cleared. Offers, tasks and deliveries now start at zero.', 'info');
      },
    });
  };

  const visibleNotifications = useMemo(() => getRoleNotifications(notifications, activeRole), [notifications, activeRole]);
  const unreadNotifCount = currentUser.showAlertBadges === false ? 0 : visibleNotifications.filter(n => !n.read).length;
  useEffect(() => {
    document.documentElement.dataset.theme = darkMode ? 'dark' : 'light';
  }, [darkMode]);
  const selectedRadiusKm = radiusSteps[Math.min(currentRadiusIndex, radiusSteps.length - 1)] ?? 10;
  const missingDonation = subScreen && ['donation-detail', 'schedule-pickup'].includes(subScreen.name) && 'id' in subScreen && !donations.some(d => d.id === subScreen.id);
  const missingOrganization = subScreen?.name === 'org-detail' && !users.some(u => u.id === subScreen.id && u.role === 'organization');
  const routeUnavailable = notFound || missingDonation || missingOrganization;
  const mainRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (authScreen === 'app') mainRef.current?.focus({ preventScroll: true });
  }, [activeRole, activeTab, authScreen, subScreen]);

  const addNotification = (
    targetRole: Notification['targetRole'],
    type: string,
    title: string,
    message: string
  ) => {
    setNotifications((prev) => [
      {
        id: `notif-${crypto.randomUUID()}`,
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
    const permissionError = getWorkflowError('post', currentUser);
    const optionsError = getDonationOptionsError(newDonationPayload);
    const safety = validateDonationSafety({ foodName: newDonationPayload.foodName, quantity: newDonationPayload.quantity,
      expiryDateTime: newDonationPayload.expiryDateTime ?? '', prepDateTime: newDonationPayload.prepDateTime ?? '',
      collectionDeadline: newDonationPayload.collectionDeadline ?? '', safetyConfirmed: newDonationPayload.safetyConfirmed === true });
    if (permissionError || optionsError || !safety.valid || !newDonationPayload.description?.trim() || !newDonationPayload.prepDateTime || !newDonationPayload.collectionDeadline || !newDonationPayload.exactPickupAddress?.trim() || !newDonationPayload.approxLocation?.trim()) {
      showToast(permissionError || optionsError || safety.error || 'Complete the description, addresses, and safe collection times.', 'error'); return;
    }
    const newId = `don-${crypto.randomUUID()}`;
    const refNumber = `HPG-${new Date().getFullYear()}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    const created: Donation = {
      id: newId,
      refNumber,
      donorId: currentUser.id,
      donorName: currentUser.businessName || currentUser.name,
      donorCity: newDonationPayload.donorCity || currentUser.city,
      approxLocation: newDonationPayload.approxLocation?.trim() || currentUser.barangay || currentUser.city,
      exactPickupAddress: newDonationPayload.exactPickupAddress?.trim() || currentUser.exactAddress || currentUser.city,
      foodName: newDonationPayload.foodName,
      category: newDonationPayload.category || 'Bread and Bakery',
      description: newDonationPayload.description || '',
      quantity: newDonationPayload.quantity,
      unit: newDonationPayload.unit || 'pieces',
      estimatedServings: newDonationPayload.estimatedServings ?? newDonationPayload.quantity,
      estimatedValuePhp: newDonationPayload.estimatedValuePhp ?? 0,
      imagePreset: newDonationPayload.imagePreset || 'bread',
      prepDateTime: newDonationPayload.prepDateTime || '',
      expiryDateTime: newDonationPayload.expiryDateTime || '',
      collectionDeadline: newDonationPayload.collectionDeadline || 'Today',
      storageReq: newDonationPayload.storageReq || 'Ambient',
      allergens: newDonationPayload.allergens || [],
      pickupWindow: newDonationPayload.pickupWindow?.trim() || '',
      instructions: newDonationPayload.instructions || 'Standard front-desk shop turnover.',
      status: 'Available',
      matchedOrgId: null,
      matchedOrgName: null,
      volunteerId: null,
      volunteerName: null,
      scheduledTime: null,
      createdAt: new Date().toISOString(),
      safetyConfirmed: true,
      timeline: [
        {
          status: 'Donation Posted',
          time: new Date().toISOString(),
          actor: `${currentUser.name} (${currentUser.businessName || currentUser.name})`,
          note: `${newDonationPayload.quantity} ${newDonationPayload.unit || 'pieces'} of ${newDonationPayload.foodName} posted.`,
        },
        {
          status: 'Organizations Notified',
          time: new Date().toISOString(),
          actor: 'HAPAG Broadcast',
          note: 'Offer broadcast to all verified organizations in range; any of them may claim it.',
        },
      ],
    };

    commitDonations([created, ...donationsRef.current]);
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

  const handleOrgAcceptDonation = (donationId: string): boolean => {
    const snapshot = donationsRef.current;
    const target = snapshot.find(d => d.id === donationId);
    const error = getDonationClaimError(currentUser, target, selectedRadiusKm, snapshot);
    if (error || !target) { showToast(error ?? 'Donation not found.', 'error'); return false; }
    commitDonations(snapshot.map(d => d.id === donationId ? {
      ...d, status: 'Accepted', matchedOrgId: currentUser.id, matchedOrgName: currentUser.orgName || currentUser.name,
      timeline: [...d.timeline, { status: 'Donation accepted', time: new Date().toISOString(), actor: currentUser.orgName || currentUser.name,
        note: `Reserved ${d.quantity} ${d.unit} for collection.` }],
    } : d));
    addNotification('donor', 'accepted', `Offer accepted by ${currentUser.orgName || currentUser.name}`, `${target.foodName} (${target.refNumber}) is ready for pickup scheduling.`);
    addNotification('volunteer', 'pickup', 'Pickup available', `${target.donorCity} to ${currentUser.city}: ${target.foodName}.`);
    showToast(`Donation ${target.refNumber} accepted and reserved.`);
    return true;
  };

  /** Claiming from SmartMatch takes the organization straight into the new task. */
  const handleClaimAndOpenTask = (donationId: string) => {
    if (!handleOrgAcceptDonation(donationId)) return;
    setSubScreen({ name: 'donation-detail', id: donationId });
  };

  const handleOrgDeclineDonation = (donationId: string) => {
    const target = donationsRef.current.find(d => d.id === donationId);
    if (activeRole !== 'organization' || !target || !['Available', 'Offered'].includes(target.status) || target.matchedOrgId) {
      showToast('This offer is no longer available to skip.', 'error'); return;
    }
    // Skipping an unclaimed broadcast must never release another organization's reservation.
    setSubScreen(null);
    showToast('Offer skipped. It remains available to other organizations.', 'info');
  };

  /** A Shop can remove its own offer; any task for it is cancelled with it. */
  const handleDeleteOffer = (donationId: string) => {
    const target = donationsRef.current.find(d => d.id === donationId);
    if (activeRole !== 'donor' || !target || target.donorId !== currentUser.id) {
      showToast('Only the Shop that posted this offer can delete it.', 'error'); return;
    }
    if (target.status === 'Distributed') {
      showToast('A distributed donation stays in your records.', 'error'); return;
    }
    setConfirmModal({
      title: 'Delete this offer?',
      message: `${target.foodName} (${target.refNumber}) will be removed from the board. Any volunteer task for it is cancelled.`,
      confirmText: 'Delete offer',
      onConfirm: () => {
        commitDonations(donationsRef.current.filter(d => d.id !== donationId));
        setVolunteerTasks(prev => prev.map(t =>
          t.donationId === donationId && t.status !== 'Completed' ? { ...t, status: 'Cancelled' } : t
        ));
        if (target.matchedOrgId) {
          addNotification('organization', 'offer', 'Offer withdrawn',
            `${target.donorName} deleted ${target.foodName} (${target.refNumber}).`);
        }
        if (target.volunteerId) {
          addNotification('volunteer', 'pickup', 'Pickup cancelled',
            `${target.donorName} deleted the offer for ${target.foodName}.`);
        }
        setSubScreen(null);
        setActiveTab('donations');
        showToast(`Offer ${target.refNumber} deleted.`, 'info');
      },
    });
  };

  /** An organization can release an offer it claimed until the shop confirms the pickup. */
  const handleOrgCancelOffer = (donationId: string) => {
    const snapshot = donationsRef.current;
    const target = snapshot.find(d => d.id === donationId);
    if (activeRole !== 'organization' || !target || target.matchedOrgId !== currentUser.id) {
      showToast('Only the organization holding this offer can cancel it.', 'error'); return;
    }
    if (!['Accepted', 'Scheduled for Pickup'].includes(target.status)) {
      showToast('Only an accepted offer can be cancelled.', 'error'); return;
    }
    const linkedTask = volunteerTasks.find(t => t.donationId === donationId && t.status !== 'Cancelled');
    if (target.pickupConfirmedAt || linkedTask?.pickupConfirmedAt) {
      showToast('The shop already confirmed the pickup with a photo, so this offer can no longer be cancelled.', 'error'); return;
    }
    const now = new Date().toISOString();
    const orgName = currentUser.orgName || currentUser.name;
    commitDonations(snapshot.map(d => d.id === donationId ? {
      ...d, status: 'Available', matchedOrgId: null, matchedOrgName: null,
      volunteerId: null, volunteerName: null, scheduledTime: null,
      timeline: [...d.timeline, { status: 'Offer cancelled by organization', time: now, actor: orgName,
        note: 'Released back to the open board for other organizations.' }],
    } : d));
    setVolunteerTasks(prev => prev.map(t =>
      t.donationId === donationId && t.status !== 'Completed' ? { ...t, status: 'Cancelled' } : t
    ));
    addNotification('donor', 'offer', 'Offer returned to the board',
      `${orgName} cancelled ${target.foodName} (${target.refNumber}). It is available to other organizations again.`);
    if (target.volunteerId || linkedTask) {
      addNotification('volunteer', 'pickup', 'Pickup cancelled',
        `${orgName} cancelled the pickup for ${target.foodName}.`);
    }
    setSubScreen(null);
    showToast(`Offer ${target.refNumber} cancelled and returned to the board.`, 'info');
  };

  const handleAssignVolunteerTask = (draft: VolunteerTaskDraft): boolean => {
    if (activeRole !== 'organization') {
      showToast('Only an Organization account can assign volunteer tasks.', 'error'); return false;
    }
    if (!currentUser.verified || currentUser.verificationStatus !== 'Verified' || currentUser.suspended) {
      showToast('A verified, active Organization account is required to assign tasks.', 'error'); return false;
    }
    const volunteer = users.find(u => u.id === draft.volunteerId && u.role === 'volunteer');
    const result = validateVolunteerTask(draft, users, currentUser.id, donationsRef.current, volunteerTasks);
    if (!result.valid || !result.activeTask || !volunteer) {
      showToast(result.error ?? 'Check the task details.', 'error'); return false;
    }
    const activeTask = result.activeTask;
    const task: VolunteerTask = {
      id: `task-${crypto.randomUUID()}`,
      orgId: currentUser.id,
      orgName: currentUser.orgName || currentUser.name,
      volunteerId: volunteer.id,
      volunteerName: volunteer.name,
      donationId: activeTask.donationId,
      refNumber: activeTask.refNumber,
      donorName: activeTask.donorName,
      title: activeTask.title,
      kind: activeTask.kind,
      dueDateTime: activeTask.dueDateTime,
      notes: draft.notes.trim(),
      status: 'Assigned',
      createdAt: new Date().toISOString(),
    };
    setVolunteerTasks(prev => [task, ...prev]);
    addNotification('volunteer', 'task', `New task: ${task.title}`,
      `${task.orgName} assigned a ${task.kind.toLowerCase()} task due ${formatDateTime(task.dueDateTime)}.`);
    showToast(`Task assigned to ${volunteer.name}. It now appears in their assignments.`, 'success');
    return true;
  };

  const handleConfirmShopPickup = (donationId: string, photoUrl: string) => {
    const snapshot = donationsRef.current;
    const target = snapshot.find(d => d.id === donationId);
    const linkedTask = volunteerTasks.find(t => t.donationId === donationId && t.status !== 'Cancelled');
    const error = target ? getShopPickupConfirmError(target, currentUser, linkedTask) : 'Donation not found.';
    if (error || !target) { showToast(error ?? 'Donation not found.', 'error'); return; }

    const now = new Date().toISOString();
    const shopName = currentUser.businessName || currentUser.name;
    commitDonations(snapshot.map(d => d.id === donationId ? {
      ...d, pickupConfirmedAt: now, pickupPhotoUrl: photoUrl,
      timeline: [...d.timeline, { status: 'Pickup confirmed by shop', time: now, actor: shopName,
        note: 'Photo proof of collection attached by the shop.' }],
    } : d));

    if (linkedTask) {
      setVolunteerTasks(prev => prev.map(t => t.id === linkedTask.id ? {
        ...t, status: 'PickedUp', pickupConfirmedAt: now, pickupConfirmedBy: shopName, pickupPhotoUrl: photoUrl,
      } : t));
      addNotification('volunteer', 'pickup', `Pickup confirmed: ${linkedTask.title}`,
        `${shopName} confirmed you collected the food with a photo. Send your delivery photo at ${linkedTask.orgName} when you arrive.`);
      addNotification('organization', 'task', `Volunteer collected: ${linkedTask.title}`,
        `${linkedTask.volunteerName} collected the donation. ${shopName} attached photo proof of pickup.`);
    } else {
      addNotification('volunteer', 'pickup', 'Pickup confirmed by the shop',
        `${shopName} confirmed collection of ${target.foodName} with photo proof.`);
    }
    showToast('Pickup confirmed with photo proof.', 'success');
  };

  /** Volunteers send photo proof only; the organization performs the sign-off. */
  const handleAttachTaskDeliveryPhoto = (taskId: string, photoUrl: string) => {
    const task = volunteerTasks.find(t => t.id === taskId);
    const error = task ? getTaskDeliveryPhotoError(task, currentUser) : 'Task not found.';
    if (error || !task) { showToast(error ?? 'Task not found.', 'error'); return; }

    const now = new Date().toISOString();
    setVolunteerTasks(prev => prev.map(t => t.id === taskId
      ? { ...t, status: 'Returned', returnedAt: now, deliveryPhotoUrl: photoUrl }
      : t));
    addNotification('organization', 'task', `Delivery photo sent: ${task.title}`,
      `${currentUser.name} reached ${task.orgName} and attached delivery photo proof. Review it and mark the task complete.`);
    showToast('Delivery photo sent. Your organization will mark the task complete.', 'success');
  };

  const handleAttachHandoverPhoto = (donationId: string, photoUrl: string) => {
    const snapshot = donationsRef.current;
    const target = snapshot.find(d => d.id === donationId);
    const error = target ? getVolunteerHandoverPhotoError(target, currentUser) : 'Donation not found.';
    if (error || !target) { showToast(error ?? 'Donation not found.', 'error'); return; }

    const now = new Date().toISOString();
    commitDonations(snapshot.map(d => d.id === donationId ? {
      ...d, handoverAt: now, handoverPhotoUrl: photoUrl,
      timeline: [...d.timeline, { status: 'Delivery photo sent', time: now, actor: `${currentUser.name} (Volunteer)`,
        note: `Photo proof of delivery at ${d.matchedOrgName || 'the organization'} attached. The organization confirms the delivery.` }],
    } : d));
    addNotification('organization', 'task', 'Delivery photo received',
      `${currentUser.name} sent delivery photo proof for ${target.foodName}. Confirm the delivery when ready.`);
    addNotification('donor', 'pickup', 'Volunteer delivered your donation',
      `${currentUser.name} sent delivery photo proof for ${target.refNumber}. The organization confirms it.`);
    showToast('Delivery photo sent. The organization confirms the delivery.', 'success');
  };

  const handleVerifyVolunteerTask = (taskId: string) => {
    if (activeRole !== 'organization') {
      showToast('Only an Organization account can verify task completion.', 'error'); return;
    }
    const task = volunteerTasks.find(t => t.id === taskId);
    const error = task ? getVolunteerTaskVerifyError(task, currentUser.id) : 'Task not found.';
    if (error || !task) { showToast(error ?? 'Task not found.', 'error'); return; }
    const now = new Date().toISOString();
    const orgName = currentUser.orgName || currentUser.name;
    setVolunteerTasks(prev => prev.map(t => t.id === taskId
      ? { ...t, status: 'Completed', verifiedAt: now, verifiedBy: orgName }
      : t));
    // Confirming the delivery also completes the donation this task was picked from.
    if (task.donationId) {
      commitDonations(donationsRef.current.map(d => d.id === task.donationId ? {
        ...d, status: 'Distributed', distributionNote: `Delivery confirmed by ${orgName}.`,
        timeline: [...d.timeline, { status: 'Delivery confirmed by organization', time: now, actor: orgName,
          note: `${task.volunteerName} delivered the food. Pickup and delivery photos verified.` }],
      } : d));
    }
    addNotification('volunteer', 'task', `Delivery confirmed: ${task.title}`,
      `${orgName} reviewed your delivery photo and confirmed the delivery.`);
    addNotification('donor', 'impact', 'Donation delivered',
      `${task.volunteerName} delivered ${task.title} to ${orgName}, confirmed with photos.`);
    showToast(`Delivery confirmed for ${task.volunteerName}.`, 'success');
  };

  /** The organization assigns the rider; scheduling only reads that assignment. */
  const getAssignedPickupVolunteer = (donationId: string): User | undefined => {
    const linkedTask = volunteerTasks.find(t => t.donationId === donationId && t.status !== 'Cancelled');
    const volunteerId = linkedTask?.volunteerId ?? donations.find(d => d.id === donationId)?.volunteerId;
    return volunteerId ? users.find(u => u.id === volunteerId && u.role === 'volunteer') : undefined;
  };

  const handleSchedulePickup = (donationId: string, scheduleInfo: {
    date: string; time: string; volunteerId: string; volunteerName: string; instructions: string;
  }) => {
    const snapshot = donationsRef.current;
    const target = snapshot.find(d => d.id === donationId);
    const permissionError = getWorkflowError('schedule', currentUser, target);
    if (permissionError || !target) { showToast(permissionError ?? 'Donation not found.', 'error'); return; }
    const result = validatePickupSchedule(scheduleInfo, target, users);
    if (!result.valid) { showToast(result.error ?? 'Check the pickup details.', 'error'); return; }
    const volunteer = users.find(u => u.id === scheduleInfo.volunteerId)!;
    const scheduledTime = new Date(`${scheduleInfo.date}T${scheduleInfo.time}`).toISOString();
    commitDonations(snapshot.map(d => d.id === donationId ? {
      ...d, status: 'Scheduled for Pickup', volunteerId: volunteer.id, volunteerName: volunteer.name, scheduledTime,
      instructions: scheduleInfo.instructions.trim() || d.instructions,
      timeline: [...d.timeline, { status: 'Pickup scheduled', time: new Date().toISOString(), actor: currentUser.name,
        note: `Pickup ${scheduleInfo.date} at ${scheduleInfo.time} confirmed with ${volunteer.name}.` }],
    } : d));
    addNotification('volunteer', 'pickup', 'Pickup scheduled', `Pickup on ${scheduleInfo.date} at ${scheduleInfo.time}, assigned to ${volunteer.name}.`);
    setSubScreen(null);
    showToast('Pickup scheduled and volunteer notified.');
  };

  const handleVolunteerAcceptTask = (donationId: string) => {
    const snapshot = donationsRef.current;
    const target = snapshot.find(d => d.id === donationId);
    const error = target ? getVolunteerTaskError(target, currentUser) : 'Donation not found.';
    if (error || !target) { showToast(error ?? 'Donation not found.', 'error'); return; }
    const suggested = new Date(Date.now() + 45 * 60 * 1000);
    const pickup = target.scheduledTime && Number.isFinite(Date.parse(target.scheduledTime)) ? new Date(target.scheduledTime) : suggested;
    const localDate = `${pickup.getFullYear()}-${String(pickup.getMonth() + 1).padStart(2, '0')}-${String(pickup.getDate()).padStart(2, '0')}`;
    const localTime = `${String(pickup.getHours()).padStart(2, '0')}:${String(pickup.getMinutes()).padStart(2, '0')}`;
    const scheduleCheck = validatePickupSchedule({ date: localDate, time: localTime, volunteerId: currentUser.id }, target, users);
    if (!scheduleCheck.valid) { showToast(scheduleCheck.error ?? 'This task can no longer be collected safely.', 'error'); return; }
    commitDonations(snapshot.map(d => d.id === donationId ? {
      ...d, status: 'Scheduled for Pickup', volunteerId: currentUser.id, volunteerName: currentUser.name,
      scheduledTime: pickup.toISOString(),
      timeline: [...d.timeline, { status: 'Volunteer assigned', time: new Date().toISOString(), actor: currentUser.name,
        note: 'Volunteer accepted the collection. Exact address is available to this volunteer.' }],
    } : d));
    showToast('Pickup accepted. Exact collection address is now available.');
  };

  const handleAdvanceDonationStatus = (donationId: string, nextStatus: Donation['status'], noteText: string) => {
    const snapshot = donationsRef.current;
    const target = snapshot.find(d => d.id === donationId);
    const linkedTask = volunteerTasks.find(t => t.donationId === donationId && t.status !== 'Cancelled');
    const error = nextStatus !== 'Distributed'
      ? 'This status transition is not supported.'
      : target
        ? getWorkflowError('complete', currentUser, target) ?? getDonationCompletionError(target, currentUser, linkedTask)
        : 'Donation not found.';
    if (error || !target || !noteText.trim()) { showToast(error ?? 'Enter a distribution note.', 'error'); return; }
    commitDonations(snapshot.map(d => d.id === donationId ? {
      ...d, status: 'Distributed', distributionNote: noteText.trim(),
      timeline: [...d.timeline, { status: 'Distributed', time: new Date().toISOString(), actor: currentUser.name, note: noteText.trim() }],
    } : d));
    addNotification('donor', 'impact', 'Community distribution confirmed', noteText.trim());
    showToast('Distribution recorded.');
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
      approve ? 'success' : 'error'
    );
  };

  const handleToggleSuspendUser = (userId: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, suspended: !u.suspended } : u))
    );
    showToast('User account status updated.', 'info');
  };

  return (
    <div className="min-h-dvh w-full bg-[var(--paper)] text-[var(--ink)]">
      {toast && (
        <div role={toast.type === 'error' ? 'alert' : 'status'} className="fixed top-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-md z-50">
          <div
            className={`px-4 py-3 rounded-2xl shadow-xl text-xs font-semibold flex items-center gap-2.5 border ${
              toast.type === 'error'
                ? 'bg-[var(--alert)] text-[var(--alert-ink)] border-[var(--alert-line)]'
                : toast.type === 'info'
                ? 'bg-[var(--sapphire-fill)] text-[var(--sapphire-fill-ink)] border-[var(--sapphire-fill-line)]'
                : 'bg-[var(--toast-success)] text-[var(--toast-success-ink)] border-[var(--toast-success-line)]'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            )}
            <span className="leading-snug">{toast.message}</span>
          </div>
        </div>
      )}

      {confirmModal && (
        <dialog ref={confirmDialogRef} onCancel={() => setConfirmModal(null)} aria-labelledby="reset-dialog-title" aria-describedby="reset-dialog-description" className="m-auto w-[calc(100%-2rem)] max-w-[400px] rounded-[14px] bg-transparent p-0 backdrop:bg-black/50">
          <div className="surface p-6 w-full">
            <div className="w-11 h-11 rounded-xl bg-[var(--danger-soft)] text-[var(--danger)] flex items-center justify-center mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 id="reset-dialog-title" className="text-base font-bold text-[var(--ink)] mb-1">{confirmModal.title}</h3>
            <p id="reset-dialog-description" className="text-sm text-[var(--muted)] leading-relaxed mb-5">{confirmModal.message}</p>
            <div className="flex flex-wrap gap-2.5">
              <button
                onClick={() => setConfirmModal(null)}
                autoFocus
                className="btn-danger flex-1 px-4 py-2.5 text-sm"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  confirmModal.onConfirm();
                  setConfirmModal(null);
                }}
                className="btn-danger flex-1 px-4 py-2.5 text-sm"
              >
                {confirmModal.confirmText || 'Confirm'}
              </button>
            </div>
          </div>
        </dialog>
      )}

      {authScreen !== 'app' ? (
        <div className="flex min-h-dvh w-full flex-col bg-[var(--paper)]">
          <AuthFlowScreens
            authScreen={authScreen}
            setAuthScreen={setAuthScreen}
            regRole={regRole}
            setRegRole={setRegRole}
            regData={authScreen === 'verify-email' && !regData.email ? { ...regData, email: currentUser.email } : regData}
            setRegData={setRegData}
            switchRole={switchRole}
            onDemoLogin={handleDemoLogin}
            showToast={showToast}
            onRegisterComplete={(newUser) => {
              const error = validateProfile(newUser);
              if (error || users.some(u => u.email.trim().toLowerCase() === newUser.email.trim().toLowerCase())) {
                showToast(error ?? 'That email already has a local demo account.', 'error'); return false;
              }
              setUsers((prev) => [...prev, newUser]);
              const role = newUser.role as Role;
              setSelectedUserIds(prev => ({ ...prev, [role]: newUser.id }));
              setActiveRole(role); setActiveTab(role === 'admin' ? 'dashboard' : 'home'); setSubScreen(null);
              setAuthScreen('verify-email');
              return true;
            }}
          />
        </div>
      ) : (
        <div className="w-full min-h-dvh bg-[#F8FAFC] lg:flex">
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

          <div className="relative flex-1 flex flex-col min-w-0 min-h-dvh">
            <header className="sticky top-0 z-20 shrink-0 bg-[var(--card)] px-4 pb-2.5 pt-3 text-[var(--ink)] lg:hidden border-b border-[var(--line)]">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  {subScreen ? (
                    <button
                      onClick={goBack}
                      className="p-1.5 rounded-xl bg-[#3B6EA5] hover:bg-[#2E5A87] text-white transition cursor-pointer"
                      aria-label="Back"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                  ) : (
                    <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-lg bg-[var(--paper)] p-0.5">
                      <img src="/hapag-mark.png" alt="HAPAG logo" className="h-full w-full object-contain" />
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-['Bricolage_Grotesque'] text-[17px] font-semibold leading-none tracking-tight text-[var(--ink)]">
                        HAPAG
                      </span>
                      <span className="rounded-full bg-[var(--wash)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--sapphire)]">
                        PH
                      </span>
                    </div>
                    <p className="mt-0.5 max-w-[190px] truncate text-[10.5px] leading-none text-[var(--muted)]">
                      {currentUser?.businessName || currentUser?.orgName || currentUser?.name}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <a
                    href="/welcome"
                    onClick={event => followAppLink(event, () => setAuthScreen('welcome'))}
                    className="rounded-md px-2 py-1 text-[10.5px] font-medium text-[var(--muted)] transition hover:bg-[var(--wash)] hover:text-[var(--ink)] cursor-pointer"
                      title="Open demo account selection"
                  >
                    Demo accounts
                  </a>
                  <a
                    href={getTabPath(activeRole, 'notifications')}
                    onClick={event => followAppLink(event, () => {
                      setSubScreen(null);
                      setActiveTab('notifications');
                    })}
                    aria-label="Open alerts"
                    className="relative inline-flex min-h-11 min-w-11 items-center justify-center rounded-md p-1.5 transition hover:bg-[var(--wash)] cursor-pointer"
                  >
                    <Bell className="w-4 h-4" />
                    {unreadNotifCount > 0 && (
                      <span className="num absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--alert)] px-1 text-[9px] font-bold text-[var(--alert-ink)] ring-2 ring-[var(--card)]">
                        {unreadNotifCount}
                      </span>
                    )}
                  </a>
                </div>
              </div>

              <div className="flex items-center justify-between gap-1 rounded-lg bg-[var(--wash)] p-1">
                {(
                  [
                    { id: 'donor', label: 'Shop' },
                    { id: 'organization', label: 'Organization' },
                    { id: 'volunteer', label: 'Volunteer' },
                    { id: 'admin', label: 'Admin' },
                  ] as const
                ).map((r) => (
                  <a
                    key={r.id}
                    href={getRoleHomePath(r.id)}
                    onClick={event => followAppLink(event, () => switchRole(r.id))}
                    className={`inline-flex items-center justify-center min-h-11 flex-1 rounded-md py-2 text-xs font-semibold transition cursor-pointer ${
                      activeRole === r.id
                        ? 'bg-[var(--paper)] text-[var(--ink)]'
                        : 'text-[var(--muted)] hover:bg-[var(--paper)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {r.label}
                  </a>
                ))}
              </div>
            </header>

            <main id="main-content" ref={mainRef} tabIndex={-1} className="app-main flex-1 space-y-5 bg-[#F8FAFC] px-4 pt-5 outline-none sm:px-6 lg:pt-6 2xl:px-8">
              {routeUnavailable ? <section className="single-panel surface max-w-3xl space-y-4 p-6 sm:p-8">
                <h1 className="text-xl font-semibold">{missingDonation || missingOrganization ? 'This record is unavailable' : 'Page not found'}</h1>
                <p className="max-w-prose text-sm leading-relaxed text-[var(--muted)]">{missingDonation || missingOrganization ? 'The link may refer to a record removed from this browser’s demo data.' : 'This address does not match a HAPAG page. Use the navigation or return to your role’s home.'}</p>
                <a href={getRoleHomePath(activeRole)} onClick={event => followAppLink(event, () => navigate(getRoleHomePath(activeRole)))} className="btn-secondary px-4 py-2 text-sm">Go to Home</a>
              </section> : <>
              {(!currentUser.verified || currentUser.suspended) && <div role="status" className="rounded-xl border border-[var(--line)] bg-[var(--cream)] p-4 text-sm text-[var(--ink)]">
                <strong>{currentUser.suspended ? 'Account suspended.' : 'Verification pending.'}</strong> You can update your profile. Posting, claiming, and pickup actions require a verified active account; an Admin can review this local demo account.
              </div>}
              {subScreen && (
                <div className="hidden lg:flex items-center">
                  <button
                    onClick={goBack}
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    <ChevronLeft className="w-4 h-4" /> Back
                  </button>
                </div>
              )}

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
                      key={subScreen.id}
                      donation={donations.find((d) => d.id === subScreen.id)}
                      activeRole={activeRole}
                      currentUser={currentUser}
                      claimError={activeRole === 'organization' ? getDonationClaimError(currentUser, donations.find(d => d.id === subScreen.id), selectedRadiusKm, donations) : null}
                      task={volunteerTasks.find(t => t.donationId === subScreen.id && t.status !== 'Cancelled')}
                      discoverOffers={activeRole === 'organization'
                        ? calculateDonationMatches(currentUser, donations, selectedRadiusKm)
                            .filter(match => match.claimable && match.donation.id !== subScreen.id)
                            .slice(0, 3)
                            .map(match => match.donation)
                        : []}
                      onClaimOffer={handleClaimAndOpenTask}
                      onConfirmShopPickup={handleConfirmShopPickup}
                      onAttachHandoverPhoto={handleAttachHandoverPhoto}
                      onDeleteOffer={handleDeleteOffer}
                      onCancelOffer={handleOrgCancelOffer}
                      onlineVolunteers={activeRole === 'organization' ? getAssignableVolunteers(users, currentUser.id) : []}
                      onAssignTask={handleAssignVolunteerTask}
                      onVerifyTask={handleVerifyVolunteerTask}
                      onBack={() => setSubScreen(null)}
                      onOpenSchedule={(id) => setSubScreen({ name: 'schedule-pickup', id })}
                      onAcceptOffer={handleOrgAcceptDonation}
                      onDeclineOffer={handleOrgDeclineDonation}
                      onAdvanceStatus={handleAdvanceDonationStatus}
                      onReportIssue={(refNum) => {
                        setIssues((prev) => [
                          {
                            id: `iss-${crypto.randomUUID()}`,
                            refNumber: refNum,
                            reporter: currentUser.name,
                            subject: 'Food Safety / Handling Inspection Requested',
                            severity: 'Medium',
                            status: 'Open',
                            date: new Date().toISOString(),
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
                      assignedVolunteer={getAssignedPickupVolunteer(subScreen.id)}
                      onBack={() => setSubScreen(null)}
                      onConfirmSchedule={handleSchedulePickup}
                    />
                  )}

                  {subScreen?.name === 'org-detail' && <RecipientOrgDetailScreen
                    org={users.find(u => u.id === subScreen.id && u.role === 'organization')}
                    donations={donations}
                    onBack={goBack}
                  />}

                  {subScreen?.name === 'impact' && (
                    <ImpactDashboardScreen
                      donations={donations.filter(d => activeRole === 'admin' || (activeRole === 'donor' ? d.donorId === currentUser.id : activeRole === 'organization' ? d.matchedOrgId === currentUser.id : d.volunteerId === currentUser.id))}
                      period={impactPeriod}
                      setPeriod={setImpactPeriod}
                    />
                  )}

                  {subScreen?.name === 'org-needs' && (
                    <OrganizationNeedsScreen
                      key={currentUser.id}
                      org={currentUser}
                      onBack={() => setSubScreen(null)}
                      onSave={(updates) => {
                        const error = getOrganizationNeedsError(updates);
                        if (activeRole !== 'organization' || error) { showToast(error ?? 'Open an Organization account to update needs.', 'error'); return; }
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
                      key={currentUser.id}
                      currentUser={currentUser}
                      darkMode={darkMode}
                      onUpdatePreferences={enabled => {
                        setUsers(prev => prev.map(u => u.id === currentUser.id ? { ...u, showAlertBadges: enabled } : u));
                        showToast(enabled ? 'Unread badges enabled.' : 'Unread badges hidden. Alerts remain in your inbox.', 'info');
                      }}
                      onUpdateDarkMode={enabled => {
                        setDarkMode(enabled);
                        setUsers(prev => prev.map(u => u.id === currentUser.id ? { ...u, darkMode: enabled } : u));
                        showToast(enabled ? 'Dark mode enabled.' : 'Light mode enabled.', 'info');
                      }}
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
                          onPostDonation={() => setSubScreen({ name: 'post-donation' })}
                          postError={getWorkflowError('post', currentUser)}
                          donations={donations.filter((d) => d.donorId === currentUser.id)}
                          onSelectDonation={(id) => setSubScreen({ name: 'donation-detail', id })}
                          onOpenSchedule={(id) => setSubScreen({ name: 'schedule-pickup', id })}
                        />
                      )}

                      {activeRole === 'organization' && activeTab === 'home' && (
                        <OrganizationDashboard
                          radiusKm={selectedRadiusKm}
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
                          onAcceptOffer={handleClaimAndOpenTask}
                          onViewDonation={(id) => setSubScreen({ name: 'donation-detail', id })}
                        />
                      )}

                      {activeRole === 'organization' && activeTab === 'discover' && (
                        <DiscoverDonationsScreen
                          org={currentUser}
                          donations={donations}
                          tasks={volunteerTasks}
                          radiusKm={selectedRadiusKm}
                          onViewDonation={(id) => setSubScreen({ name: 'donation-detail', id })}
                          onAdvanceStatus={handleAdvanceDonationStatus}
                          onCancelOffer={handleOrgCancelOffer}
                        />
                      )}

                      {activeRole === 'volunteer' && activeTab === 'home' && (
                        <VolunteerDashboard
                          volunteer={currentUser}
                          donations={donations}
                          users={users}
                          tasks={volunteerTasks.filter((task) => task.volunteerId === currentUser.id)}
                          onToggleAvailability={() => {
                            if (!currentUser.verified || currentUser.suspended) { showToast('A verified active account is required to go online.', 'error'); return; }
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
                          tasks={volunteerTasks.filter((task) => task.volunteerId === currentUser.id)}
                          onAcceptTask={handleVolunteerAcceptTask}
                          onAttachDeliveryPhoto={handleAttachTaskDeliveryPhoto}
                          onAttachHandoverPhoto={handleAttachHandoverPhoto}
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
                          tasks={volunteerTasks}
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
                          notifications={visibleNotifications}
                          onMarkAllRead={() => {
                            setNotifications(prev => markRoleNotificationsRead(prev, activeRole));
                            showToast('All notifications marked as read.', 'info');
                          }}
                          onDismiss={(id) => {
                            setNotifications(prev => dismissRoleNotifications(prev, activeRole, id));
                            showToast('Notification cleared.', 'info');
                          }}
                          onClearAll={() => {
                            setNotifications(prev => dismissRoleNotifications(prev, activeRole));
                            showToast('All alerts cleared for your role.', 'info');
                          }}
                        />
                      )}

                      {activeTab === 'profile' && (
                        <ProfileScreen
                          key={currentUser.id}
                          user={currentUser}
                          onSave={handleSaveProfile}
                          activeRole={activeRole}
                          onOpenImpact={() => setSubScreen({ name: 'impact' })}
                          onOpenOrgNeeds={() => setSubScreen({ name: 'org-needs' })}
                          onOpenFaqs={() => setSubScreen({ name: 'faqs' })}
                          onOpenSettings={() => setSubScreen({ name: 'settings' })}
                          onOpenPlatformSettings={() => setActiveTab('settings')}
                          onLogout={() => setAuthScreen('welcome')}
                        />
                      )}
                    </>
                  )}
                </>
              </>}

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
