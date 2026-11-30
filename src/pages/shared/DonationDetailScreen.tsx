import { useState } from 'react';
import { Ban, Calendar, Camera, CheckCircle2, ClipboardList, Flag, Radio, ShieldCheck, Trash2, UtensilsCrossed } from 'lucide-react';
import { StatusBadge } from '../../components/StatusBadge';
import { PhotoEvidenceInput } from '../../components/PhotoEvidenceInput';
import type { Donation, Role, User, VolunteerTask } from '../../types';
import { getWorkflowError } from '../../utils/donationWorkflow';
import {
  getDonationCompletionError,
  getShopPickupConfirmError,
  getVolunteerHandoverPhotoError,
  getVolunteerTaskVerifyError,
  type VolunteerTaskDraft,
} from '../../utils/volunteerTasks';
import { formatDateTime } from '../../utils/dateTime';

const TASK_STATUS_TEXT: Record<VolunteerTask['status'], string> = {
  Assigned: 'Waiting for the shop pickup photo',
  PickedUp: 'Picked up · waiting for delivery photo',
  Returned: 'Delivery photo sent · awaiting your confirmation',
  Submitted: 'Delivery photo sent · awaiting your confirmation',
  Completed: 'Delivery confirmed',
  Cancelled: 'Cancelled',
};

interface DonationDetailScreenProps {
  donation: Donation | undefined;
  activeRole: Role;
  currentUser: User | undefined;
  claimError?: string | null;
  /** Organization task linked to this donation, when one exists. */
  task?: VolunteerTask;
  /** Other claimable offers surfaced inside the claimed task. */
  discoverOffers?: Donation[];
  onClaimOffer?: (donationId: string) => void;
  onConfirmShopPickup?: (donationId: string, photoUrl: string) => void;
  onAttachHandoverPhoto?: (donationId: string, photoUrl: string) => void;
  /** Verified volunteers from the organization's team who are online right now. */
  onlineVolunteers?: User[];
  /** Organization assigns one of its online volunteers to this task. */
  onAssignTask?: (draft: VolunteerTaskDraft) => boolean;
  /** Organization confirms the delivery after reviewing both photos. */
  onVerifyTask?: (taskId: string) => void;
  /** Shop removes one of its own offers. */
  onDeleteOffer?: (donationId: string) => void;
  /** Organization releases an offer it claimed. */
  onCancelOffer?: (donationId: string) => void;
  onBack?: () => void;
  onOpenSchedule: (id: string) => void;
  onAcceptOffer: (id: string) => void;
  onDeclineOffer: (id: string) => void;
  onAdvanceStatus: (id: string, nextStatus: Donation['status'], note: string) => void;
  onReportIssue: (refNumber: string) => void;
}

export function DonationDetailScreen({
  donation,
  activeRole,
  currentUser,
  claimError,
  task,
  discoverOffers = [],
  onClaimOffer,
  onConfirmShopPickup,
  onAttachHandoverPhoto,
  onlineVolunteers = [],
  onAssignTask,
  onVerifyTask,
  onDeleteOffer,
  onCancelOffer,
  onOpenSchedule,
  onAcceptOffer,
  onDeclineOffer,
  onAdvanceStatus,
  onReportIssue,
}: DonationDetailScreenProps) {
  const [distNote, setDistNote] = useState('Distributed safely to community families.');
  const [pickupPhoto, setPickupPhoto] = useState<string | null>(null);
  const [handoverPhoto, setHandoverPhoto] = useState<string | null>(null);
  const [volunteerId, setVolunteerId] = useState('');
  const [taskNotes, setTaskNotes] = useState('');
  const [assignError, setAssignError] = useState('');

  if (!donation) return null;
  const linkedTask = task && task.donationId === donation.id && task.status !== 'Cancelled' ? task : undefined;
  const canSchedule = currentUser && !getWorkflowError('schedule', currentUser, donation);
  const canComplete = currentUser && !getWorkflowError('complete', currentUser, donation);
  const pickupAssigned = Boolean(donation.volunteerId || linkedTask);
  const pickupConfirmedAt = donation.pickupConfirmedAt || linkedTask?.pickupConfirmedAt;
  const pickupPhotoUrl = donation.pickupPhotoUrl || linkedTask?.pickupPhotoUrl;
  const deliveryPhotoUrl = donation.handoverPhotoUrl || linkedTask?.deliveryPhotoUrl;
  const deliverySentAt = donation.handoverAt || linkedTask?.returnedAt;
  const assignedPickupName = linkedTask?.volunteerName || donation.volunteerName || null;
  const shopPickupError = getShopPickupConfirmError(donation, currentUser, linkedTask);
  const handoverError = getVolunteerHandoverPhotoError(donation, currentUser);
  const completionError = getDonationCompletionError(donation, currentUser, linkedTask);
  const isMyShop = Boolean(currentUser && donation.donorId === currentUser.id);
  const taskVerifyError =
    linkedTask && currentUser ? getVolunteerTaskVerifyError(linkedTask, currentUser.id) : 'Task not found.';
  const selectedVolunteerId = onlineVolunteers.some((volunteer) => volunteer.id === volunteerId)
    ? volunteerId
    : onlineVolunteers[0]?.id ?? '';
  const assignVolunteer = () => {
    if (!selectedVolunteerId) { setAssignError('Choose an online volunteer from your team.'); return; }
    const assigned = onAssignTask?.({ volunteerId: selectedVolunteerId, donationId: donation.id, notes: taskNotes });
    if (!assigned) {
      setAssignError('That task could not be assigned. Check the volunteer is still online and this offer is active.');
      return;
    }
    setAssignError('');
    setTaskNotes('');
  };
  const canCancelOffer =
    activeRole === 'organization' &&
    donation.matchedOrgId === currentUser?.id &&
    ['Accepted', 'Scheduled for Pickup'].includes(donation.status) &&
    !pickupConfirmedAt;

  const canSeeExactAddress =
    activeRole === 'admin' ||
    (currentUser &&
      (donation.donorId === currentUser.id ||
        donation.matchedOrgId === currentUser.id ||
        donation.volunteerId === currentUser.id));

  return (
    <div className="single-panel space-y-5 pb-4 max-w-3xl">
      <div className="surface p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <span className="ref text-xs font-semibold text-slate-600">
            Reference: {donation.refNumber}
          </span>
          <StatusBadge status={donation.status} />
        </div>
        <div className="flex items-center gap-3 mt-2">
          <div className="w-12 h-12 rounded-xl bg-[#EFF6FF] text-[#3B6EA5] flex items-center justify-center shrink-0">
            <UtensilsCrossed className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-[#1E3A5F] leading-snug break-words">{donation.foodName}</h2>
            <p className="text-sm font-semibold text-slate-700">{donation.quantity} {donation.unit}</p>
            <p className="text-xs text-slate-600">Approximately {donation.estimatedServings} servings</p>
            <p className="text-xs text-slate-600 mt-1">Shop: {donation.donorName}</p>
          </div>
        </div>
      </div>

      {activeRole === 'donor' && donation.status === 'Available' && (
        <div className="surface p-4">
          <p className="text-xs font-semibold text-[#1E3A5F] flex items-center gap-1.5">
            <Radio className="w-4 h-4" aria-hidden="true" /> Shared with all verified organizations
          </p>
          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
            This offer was broadcast to every eligible organization. The first organization to accept
            reserves it for pickup—SmartMatch ranks it for them, not the other way around.
          </p>
        </div>
      )}

      {activeRole === 'organization' && ['Available', 'Offered'].includes(donation.status) && (
        <div className="surface p-4 space-y-3">
          <p className="text-xs font-semibold text-[#1E3A5F]">Respond to donation offer</p>
          <p className="text-xs text-slate-600">
            Accepting reserves this donation exclusively for {currentUser?.orgName || 'your organization'}.
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => onDeclineOffer(donation.id)}
              className="btn-danger flex-1 px-3 py-2.5 text-sm"
            >
              Skip offer
            </button>
            <button
              onClick={() => onAcceptOffer(donation.id)}
              disabled={Boolean(claimError)}
              className="btn-success flex-1 px-3 py-2.5 text-sm"
            >
              Claim donation
            </button>
          </div>
          {claimError && <p className="text-xs leading-relaxed text-[var(--danger)]">Cannot claim: {claimError}</p>}
        </div>
      )}

      {/* Shop verifies that the volunteer collected the food, attaching photo proof. */}
      {activeRole === 'donor' && isMyShop && ['Accepted', 'Scheduled for Pickup'].includes(donation.status) && (
        <div className="surface p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-bold text-[#1E3A5F]">Pickup verification</p>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DBEAFE] px-2 py-0.5 text-xs font-semibold text-[#1E3A5F]">
              <Camera className="h-3.5 w-3.5" aria-hidden="true" /> Shop confirms with photo
            </span>
          </div>

          <p className="flex items-start gap-1.5 text-xs leading-relaxed text-slate-600">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {assignedPickupName
              ? <span>Pickup by <strong className="text-[#1E3A5F]">{assignedPickupName}</strong> — assigned by {donation.matchedOrgName || 'the organization'}. The shop only accepts the pickup.</span>
              : <span>Waiting for {donation.matchedOrgName || 'the organization'} to assign a verified volunteer. They will appear here.</span>}
          </p>

          {!pickupAssigned ? null : pickupConfirmedAt && pickupPhotoUrl ? (
            <figure className="space-y-1">
              <img src={pickupPhotoUrl} alt="Pickup photo proof" className="h-40 w-full rounded-xl border border-[var(--line)] object-cover" />
              <figcaption className="text-xs text-[var(--success)]">
                Pickup confirmed {formatDateTime(pickupConfirmedAt)}. The volunteer and organization can see this photo.
              </figcaption>
            </figure>
          ) : shopPickupError ? (
            <p className="text-xs leading-relaxed text-[var(--muted)]">{shopPickupError}</p>
          ) : (
            <>
              <p className="text-xs leading-relaxed text-slate-600">
                Confirm only after the volunteer has collected the food. This photo is shared with the volunteer and the organization.
              </p>
              <PhotoEvidenceInput
                label="Pickup photo"
                value={pickupPhoto}
                onChange={setPickupPhoto}
                hint="Show the collected food with the volunteer or vehicle in frame when possible."
                required
              />
              <button
                type="button"
                disabled={!pickupPhoto}
                onClick={() => {
                  if (!pickupPhoto) return;
                  onConfirmShopPickup?.(donation.id, pickupPhoto);
                  setPickupPhoto(null);
                }}
                className="btn-success w-full px-3 py-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-50"
              >
                Confirm pickup with photo
              </button>
            </>
          )}
        </div>
      )}

      {/* The shop sees the rider's delivery proof; only the organization confirms the delivery. */}
      {activeRole === 'donor' && isMyShop && (pickupConfirmedAt || deliveryPhotoUrl) && (
        <div className="surface space-y-3 p-4">
          <p className="text-xs font-semibold text-[#1E3A5F]">Delivery proof</p>
          {deliveryPhotoUrl ? (
            <figure className="space-y-1">
              <img src={deliveryPhotoUrl} alt="Delivery photo at the organization" className="h-40 w-full rounded-xl border border-[var(--line)] object-cover" />
              <figcaption className="text-xs text-slate-600">
                Delivered to {donation.matchedOrgName || 'the organization'} by {assignedPickupName || 'the rider'}
                {deliverySentAt ? ` · ${formatDateTime(deliverySentAt)}` : ''}.
              </figcaption>
            </figure>
          ) : (
            <p className="text-xs leading-relaxed text-[var(--warning)]">
              Waiting for {assignedPickupName || 'the rider'} to send the delivery photo at {donation.matchedOrgName || 'the organization'}.
            </p>
          )}
          <p className="text-xs leading-relaxed text-slate-600">
            The organization confirms the delivery once the pickup photo and the rider&apos;s delivery photo are both on file.
          </p>
        </div>
      )}

      {/* The organization assigns one of its online volunteers directly from the task. */}
      {activeRole === 'organization' && donation.matchedOrgId === currentUser?.id && !linkedTask && !donation.volunteerId &&
        ['Accepted', 'Scheduled for Pickup'].includes(donation.status) && (
        <div className="surface space-y-3 p-4">
          <div>
            <p className="text-sm font-bold text-[#1E3A5F]">Assign a volunteer</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Only verified volunteers from your team who are online right now can be assigned. The shop only accepts the pickup.
            </p>
          </div>
          {onlineVolunteers.length === 0 ? (
            <p className="text-xs leading-relaxed text-[var(--warning)]">
              No verified volunteer from your team is online right now. They appear here as soon as they go online.
            </p>
          ) : (
            <>
              <label className="block">
                <span className="form-label">Volunteer *</span>
                <select
                  className="form-field"
                  value={selectedVolunteerId}
                  onChange={(event) => setVolunteerId(event.target.value)}
                >
                  {onlineVolunteers.map((volunteer) => (
                    <option key={volunteer.id} value={volunteer.id}>
                      {volunteer.name}{volunteer.vehicleType ? ` · ${volunteer.vehicleType}` : ''}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="form-label">Instructions</span>
                <textarea
                  rows={3}
                  className="form-field"
                  value={taskNotes}
                  onChange={(event) => setTaskNotes(event.target.value)}
                  placeholder="Meeting point, handling notes or contacts for the volunteer"
                />
              </label>
              {assignError && <p role="alert" className="form-error">{assignError}</p>}
              <button type="button" onClick={assignVolunteer} className="btn-success w-full px-4 py-3 text-sm">
                <ClipboardList className="h-4 w-4" /> Assign task and notify volunteer
              </button>
            </>
          )}
        </div>
      )}

      {activeRole === 'organization' && canComplete && !linkedTask && (
        <div className="surface p-4 space-y-3">
          <p className="text-xs font-semibold text-[#1E3A5F]">Confirm delivery</p>
          {completionError && (
            <p className="text-xs leading-relaxed text-[var(--warning)]">{completionError}</p>
          )}
          <input
            type="text"
            value={distNote}
            onChange={(e) => setDistNote(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-white text-xs border border-[#BFDBFE]"
          />
          <button
            onClick={() => onAdvanceStatus(donation.id, 'Distributed', distNote)}
            disabled={Boolean(completionError)}
            title={completionError ?? undefined}
            className="btn-success w-full px-3 py-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-50"
          >
            Confirm delivery
          </button>
        </div>
      )}

      {/* The organization reviews the photos and confirms the delivery from this task. */}
      {activeRole === 'organization' && linkedTask && (
        <div className="surface p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#1E3A5F]">Pickup and delivery proof</p>
            <span className="rounded-full bg-[#DBEAFE] px-2 py-0.5 text-xs font-semibold text-[#1E3A5F]">
              {TASK_STATUS_TEXT[linkedTask.status]}
            </span>
          </div>
          <p className="text-xs text-slate-600">Rider: {linkedTask.volunteerName}</p>
          {linkedTask.pickupPhotoUrl ? (
            <figure className="space-y-1">
              <img src={linkedTask.pickupPhotoUrl} alt="Pickup photo from the shop" className="h-36 w-full rounded-xl border border-[var(--line)] object-cover" />
              <figcaption className="text-xs text-slate-600">
                Shop pickup{linkedTask.pickupConfirmedAt ? ` · ${formatDateTime(linkedTask.pickupConfirmedAt)}` : ''}
              </figcaption>
            </figure>
          ) : (
            <p className="text-xs leading-relaxed text-[var(--warning)]">Waiting for the shop to send pickup photo proof.</p>
          )}
          {linkedTask.deliveryPhotoUrl ? (
            <figure className="space-y-1">
              <img src={linkedTask.deliveryPhotoUrl} alt="Delivery photo at the organization" className="h-36 w-full rounded-xl border border-[var(--line)] object-cover" />
              <figcaption className="text-xs text-slate-600">
                Delivered by {linkedTask.volunteerName}{linkedTask.returnedAt ? ` · ${formatDateTime(linkedTask.returnedAt)}` : ''}
              </figcaption>
            </figure>
          ) : (
            <p className="text-xs leading-relaxed text-[var(--warning)]">
              Waiting for {linkedTask.volunteerName} to send the delivery photo.
            </p>
          )}
          {linkedTask.status === 'Completed' ? (
            <p className="text-xs text-[var(--success)]">
              Delivery confirmed{linkedTask.verifiedAt ? ` ${formatDateTime(linkedTask.verifiedAt)}` : ''}
              {linkedTask.verifiedBy ? ` by ${linkedTask.verifiedBy}` : ''}.
            </p>
          ) : (
            <>
              <p className="text-xs leading-relaxed text-slate-600">
                Confirm the delivery only after reviewing the shop pickup photo and the rider&apos;s delivery photo.
              </p>
              <button
                type="button"
                onClick={() => onVerifyTask?.(linkedTask.id)}
                disabled={Boolean(taskVerifyError)}
                title={taskVerifyError ?? undefined}
                className="btn-success w-full px-3 py-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-50"
              >
                <CheckCircle2 className="h-4 w-4" /> Confirm delivery
              </button>
              {taskVerifyError && <p className="text-xs leading-relaxed text-[var(--warning)]">{taskVerifyError}</p>}
            </>
          )}
        </div>
      )}

      {activeRole === 'volunteer' && currentUser && donation.volunteerId === currentUser.id && (
        <div className="surface p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-bold text-[#1E3A5F]">Active pickup controls</span>
            <StatusBadge status={donation.status} />
          </div>

          {pickupPhotoUrl ? (
            <figure className="space-y-1">
              <img src={pickupPhotoUrl} alt="Pickup photo from the shop" className="h-36 w-full rounded-xl border border-[var(--line)] object-cover" />
              <figcaption className="text-xs text-slate-600">
                Pickup confirmed by {donation.donorName}{pickupConfirmedAt ? ` · ${formatDateTime(pickupConfirmedAt)}` : ''}
              </figcaption>
            </figure>
          ) : (
            <p className="text-xs leading-relaxed text-[var(--warning)]">
              Waiting for {donation.donorName} to confirm the pickup with a photo.
            </p>
          )}

          {donation.handoverPhotoUrl ? (
            <figure className="space-y-1">
              <img src={donation.handoverPhotoUrl} alt="Delivery photo at the organization" className="h-36 w-full rounded-xl border border-[var(--line)] object-cover" />
              <figcaption className="text-xs text-slate-600">
                Delivery photo sent{donation.handoverAt ? ` · ${formatDateTime(donation.handoverAt)}` : ''}. {donation.matchedOrgName || 'The organization'} confirms the delivery.
              </figcaption>
            </figure>
          ) : handoverError ? (
            handoverError.includes('first') && (
              <p className="text-xs leading-relaxed text-[var(--muted)]">{handoverError}</p>
            )
          ) : (
            <>
              <PhotoEvidenceInput
                label={`Delivery photo at ${donation.matchedOrgName || 'the organization'}`}
                value={handoverPhoto}
                onChange={setHandoverPhoto}
                hint="Photo proof that the food arrived. The organization confirms the delivery after reviewing it."
                required
              />
              <button
                type="button"
                disabled={!handoverPhoto}
                onClick={() => {
                  if (!handoverPhoto) return;
                  onAttachHandoverPhoto?.(donation.id, handoverPhoto);
                  setHandoverPhoto(null);
                }}
                className="btn-success w-full px-3 py-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-50"
              >
                Send delivery photo
              </button>
            </>
          )}
        </div>
      )}

      {/* Browse other nearby offers without leaving the claimed task. */}
      {activeRole === 'organization' && donation.matchedOrgId === currentUser?.id && discoverOffers.length > 0 && (
        <div className="surface p-4 space-y-3">
          <div>
            <h3 className="text-sm font-semibold text-[#1E3A5F]">Discover more nearby offers</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Additional Shop offers you can claim from inside this task.
            </p>
          </div>
          <ul className="divide-y divide-[var(--line)]">
            {discoverOffers.map((offer) => (
              <li key={offer.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#1E3A5F]">{offer.foodName}</p>
                  <p className="text-xs text-slate-600">
                    {offer.quantity} {offer.unit} · {offer.donorName} · {offer.approxLocation}
                  </p>
                  <p className="text-xs text-[var(--warning)]">Collect by {offer.collectionDeadline}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onClaimOffer?.(offer.id)}
                  className="btn-success min-h-11 shrink-0 px-3 py-2 text-xs"
                >
                  Claim &amp; open task
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="surface p-4">
        <h3 className="text-xs font-semibold text-[#1E3A5F] mb-3">Live donation tracking & audit log</h3>
        <div className="space-y-3 border-l-2 border-[#3B6EA5] ml-2 pl-3.5">
          {donation.timeline.map((step, index) => (
            <div key={index} className="relative">
              <span className="w-2.5 h-2.5 rounded-full bg-[#3B6EA5] absolute -left-[19px] top-1 ring-4 ring-white" />
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                <span className="text-xs font-semibold text-[#1E3A5F]">{step.status}</span>
                <span className="text-xs text-slate-600">{formatDateTime(step.time)}</span>
              </div>
              <p className="text-xs font-semibold text-[#3B6EA5]">{step.actor}</p>
              <p className="text-xs text-slate-600 mt-0.5">{step.note}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2.5 text-xs">
        <h3 className="font-semibold text-[#1E3A5F]">Food safety & handling details</h3>
        <p className="text-slate-600 leading-relaxed">{donation.description}</p>

        <div className="grid gap-2 pt-1 sm:grid-cols-2">
          <div className="py-3 border-t border-[#E2E8F0]">
            <span className="text-xs text-slate-600 block">Storage requirement</span>
            <strong className="text-[#1E3A5F]">{donation.storageReq}</strong>
          </div>
          <div className="py-3 border-t border-[#E2E8F0]">
            <span className="text-xs text-slate-600 block">Collection deadline</span>
            <strong className="text-[var(--warning)]">{formatDateTime(donation.collectionDeadline)}</strong>
          </div>
          <div className="py-3 border-t border-[#E2E8F0]">
            <span className="text-xs text-slate-600 block">Prepared</span>
            <strong className="text-slate-700">{formatDateTime(donation.prepDateTime)}</strong>
          </div>
          <div className="py-3 border-t border-[#E2E8F0]">
            <span className="text-xs text-slate-600 block">Best before</span>
            <strong className="text-slate-700">{formatDateTime(donation.expiryDateTime)}</strong>
          </div>
        </div>

        <div className="py-3 border-t border-[#E2E8F0]">
          <span className="text-xs font-semibold text-slate-500 block">
            {canSeeExactAddress ? 'Exact pickup location (authorized):' : 'Approximate area (privacy protected):'}
          </span>
          <span className="font-bold text-[#1E3A5F]">
            {canSeeExactAddress ? donation.exactPickupAddress : donation.approxLocation}
          </span>
        </div>

        {donation.allergens?.length > 0 && (
          <p className="text-xs text-slate-600">
            <strong className="text-[#1E3A5F]">Allergens:</strong> {donation.allergens.join(', ')}
          </p>
        )}
      </div>

      {linkedTask && (
        <p className="flex items-start gap-1.5 text-xs text-[var(--muted)]">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Assigned to verified volunteer {linkedTask.volunteerName}. Only {linkedTask.orgName} confirms the delivery.
        </p>
      )}

      <button
        onClick={() => onReportIssue(donation.refNumber)}
        className="btn-secondary w-full px-3 py-2.5 text-xs"
      >
        <Flag className="w-3.5 h-3.5 shrink-0" /> Report food safety or delivery concern
      </button>

      {/* Pickup is scheduled from the shop's donation list; only a reschedule stays here. */}
      {canSchedule && donation.status === 'Scheduled for Pickup' && (
        <button
          onClick={() => onOpenSchedule(donation.id)}
          className="btn-danger w-full px-4 py-3 text-sm"
        >
          <Calendar className="w-4 h-4" /> Reschedule pickup
        </button>
      )}

      {canCancelOffer && (
        <div className="surface space-y-2 p-4">
          <p className="text-xs font-semibold text-[#1E3A5F]">No longer able to collect this offer?</p>
          <p className="text-xs leading-relaxed text-slate-600">
            Cancelling releases the offer back to the open board for other organizations and cancels the assigned rider task.
          </p>
          <button
            onClick={() => onCancelOffer?.(donation.id)}
            className="btn-danger w-full px-3 py-2.5 text-sm"
          >
            <Ban className="w-4 h-4" /> Cancel accepted offer
          </button>
        </div>
      )}

      {activeRole === 'donor' && isMyShop && donation.status !== 'Distributed' && (
        <button
          onClick={() => onDeleteOffer?.(donation.id)}
          className="btn-danger w-full px-4 py-3 text-sm"
        >
          <Trash2 className="w-4 h-4" /> Delete offer
        </button>
      )}
    </div>
  );
}
