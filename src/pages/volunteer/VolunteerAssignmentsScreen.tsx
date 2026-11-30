import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { StatusBadge } from '../../components/StatusBadge';
import { PhotoEvidenceInput } from '../../components/PhotoEvidenceInput';
import { getVolunteerTaskError } from '../../utils/donationForm';
import { formatDateTime } from '../../utils/dateTime';
import { isVolunteerTaskAwaitingSignOff } from '../../utils/volunteerTasks';
import type { Donation, User, VolunteerTask } from '../../types';

interface VolunteerAssignmentsScreenProps {
  volunteer: User | undefined;
  donations: Donation[];
  tasks: VolunteerTask[];
  onAcceptTask: (id: string) => void;
  onAttachDeliveryPhoto: (taskId: string, photoUrl: string) => void;
  onAttachHandoverPhoto: (donationId: string, photoUrl: string) => void;
  onViewDetail: (id: string) => void;
}

const TASK_STATUS_LABEL: Record<VolunteerTask['status'], string> = {
  Assigned: 'Waiting for pickup',
  PickedUp: 'Picked up',
  Returned: 'Awaiting sign-off',
  Submitted: 'Awaiting sign-off',
  Completed: 'Verified',
  Cancelled: 'Cancelled',
};

const TASK_STATUS_TONE: Record<VolunteerTask['status'], string> = {
  Assigned: 'bg-[#DBEAFE] text-[#1E3A5F]',
  PickedUp: 'bg-[var(--success-soft)] text-[var(--success)]',
  Returned: 'bg-[var(--warning-soft)] text-[var(--warning)]',
  Submitted: 'bg-[var(--warning-soft)] text-[var(--warning)]',
  Completed: 'bg-[var(--success-soft)] text-[var(--success)]',
  Cancelled: 'bg-[var(--danger-soft)] text-[var(--danger-deep)]',
};

/** Photo proof staged locally, then sent to the organization. */
function PhotoSubmit({ label, hint, submitLabel, onSubmit }: {
  label: string;
  hint?: string;
  submitLabel: string;
  onSubmit: (photoUrl: string) => void;
}) {
  const [photo, setPhoto] = useState<string | null>(null);
  return (
    <div className="space-y-2">
      <PhotoEvidenceInput label={label} value={photo} onChange={setPhoto} hint={hint} required />
      <button
        type="button"
        disabled={!photo}
        onClick={() => {
          if (!photo) return;
          onSubmit(photo);
          setPhoto(null);
        }}
        className="btn-success min-h-11 w-full py-2 text-xs disabled:cursor-not-allowed disabled:opacity-50"
      >
        {submitLabel}
      </button>
    </div>
  );
}

function PhotoProof({ src, caption }: { src: string; caption: string }) {
  return (
    <figure className="space-y-1">
      <img src={src} alt={caption} className="h-36 w-full rounded-xl border border-[var(--line)] object-cover" />
      <figcaption className="text-xs text-[var(--muted)]">{caption}</figcaption>
    </figure>
  );
}

export function VolunteerAssignmentsScreen({
  volunteer,
  donations,
  tasks,
  onAcceptTask,
  onAttachDeliveryPhoto,
  onAttachHandoverPhoto,
  onViewDetail,
}: VolunteerAssignmentsScreenProps) {
  // A donation already handed over as an organization task is only shown once, as that task.
  const linkedDonationIds = new Set(tasks.map((task) => task.donationId).filter(Boolean));
  const relevant = donations.filter(
    (d) =>
      !linkedDonationIds.has(d.id) &&
      ((volunteer && d.volunteerId === volunteer.id) ||
        (['Accepted', 'Scheduled for Pickup'].includes(d.status) && d.matchedOrgId && !d.volunteerId))
  );
  const verifiedVolunteer = Boolean(volunteer?.verified && volunteer.verificationStatus === 'Verified' && !volunteer.suspended);

  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <div>
          <h2 className="text-lg font-semibold text-[#1E3A5F]">Your organization tasks</h2>
          <p className="text-xs text-slate-500">
            The shop confirms pickup with a photo. When you reach the organization, send your own delivery photo — only the organization marks the task complete.
          </p>
        </div>
        {tasks.length === 0 ? (
          <div className="surface p-5 text-sm text-slate-600">
            No organization task has been assigned to you yet. Go online so your team can send you work.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {tasks.map((task) => {
              const awaitingSignOff = isVolunteerTaskAwaitingSignOff(task);
              const pickupConfirmed = Boolean(task.pickupConfirmedAt);
              const canSendDeliveryPhoto = pickupConfirmed && !awaitingSignOff && !task.deliveryPhotoUrl && task.status !== 'Completed' && task.status !== 'Cancelled';

              return (
                <article key={task.id} className="surface space-y-2 p-3.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      {task.refNumber && <span className="text-xs font-bold text-slate-400">{task.refNumber}</span>}
                      <h3 className="text-sm font-semibold text-[#1E3A5F]">{task.title}</h3>
                      <p className="text-xs text-slate-600">{task.orgName} · {task.kind}</p>
                    </div>
                    <span className={`inline-flex shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${TASK_STATUS_TONE[task.status]}`}>
                      {TASK_STATUS_LABEL[task.status]}
                    </span>
                  </div>

                  {verifiedVolunteer && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--success-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--success)]">
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      Verified volunteer
                    </span>
                  )}

                  <p className="text-xs text-slate-600">Due {formatDateTime(task.dueDateTime)}</p>
                  {task.notes && <p className="text-xs leading-relaxed text-slate-600">{task.notes}</p>}

                  {task.pickupPhotoUrl && (
                    <PhotoProof
                      src={task.pickupPhotoUrl}
                      caption={`Pickup confirmed by ${task.pickupConfirmedBy || task.donorName || 'the shop'}${task.pickupConfirmedAt ? ` · ${formatDateTime(task.pickupConfirmedAt)}` : ''}`}
                    />
                  )}

                  {task.status === 'Assigned' && !pickupConfirmed && (
                    <p className="text-xs leading-relaxed text-[var(--warning)]">
                      Waiting for {task.donorName || 'the shop'} to confirm the pickup with a photo. You can send the delivery photo once they do.
                    </p>
                  )}

                  {canSendDeliveryPhoto && (
                    <PhotoSubmit
                      label={`Delivery photo at ${task.orgName}`}
                      hint="Take a photo of the food handed over at the organization. It is attached to this task for the organization to review."
                      submitLabel="Send delivery photo"
                      onSubmit={(photoUrl) => onAttachDeliveryPhoto(task.id, photoUrl)}
                    />
                  )}

                  {awaitingSignOff && (
                    <>
                      {task.deliveryPhotoUrl && (
                        <PhotoProof
                          src={task.deliveryPhotoUrl}
                          caption={`Delivery photo sent${task.returnedAt ? ` · ${formatDateTime(task.returnedAt)}` : ''}`}
                        />
                      )}
                      <p className="text-xs text-[var(--warning)]">
                        Delivery photo sent. {task.orgName} will review it and mark the task complete.
                      </p>
                    </>
                  )}

                  {task.status === 'Completed' && (
                    <p className="text-xs text-[var(--success)]">
                      Completed and verified {formatDateTime(task.verifiedAt)}{task.verifiedBy ? ` by ${task.verifiedBy}` : ''}.
                    </p>
                  )}
                  {task.status === 'Cancelled' && (
                    <p className="text-xs text-[var(--danger)]">Cancelled by {task.orgName}.</p>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-[#1E3A5F]">Pickup assignments</h2>
        <p className="text-xs text-slate-500">
          Exact street addresses are revealed only after accepting an assignment to protect privacy.
        </p>
        {relevant.length === 0 && <div className="surface p-5 text-sm text-slate-600">No pickups are ready for assignment. Donations appear here once an Organization has claimed them.</div>}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {relevant.map((d) => {
            const isMine = volunteer ? d.volunteerId === volunteer.id : false;
            const acceptError = getVolunteerTaskError(d, volunteer);
            const pickupConfirmed = Boolean(d.pickupConfirmedAt);
            return (
              <div key={d.id} className="surface p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold text-slate-400">{d.refNumber}</span>
                    <h3 className="text-sm font-semibold text-[#1E3A5F]">{d.foodName}</h3>
                    <p className="text-xs text-slate-600">
                      {isMine ? d.exactPickupAddress : d.approxLocation} → {d.matchedOrgName || 'Matched Kitchen'}
                    </p>
                  </div>
                  <StatusBadge status={d.status} />
                </div>

                <p className="text-xs text-slate-600">Collect by {formatDateTime(d.collectionDeadline)}</p>
                {d.scheduledTime && <p className="text-xs text-slate-600">Pickup: {formatDateTime(d.scheduledTime)}</p>}
                {!isMine && acceptError && <p className="text-xs text-[var(--danger)]">{acceptError}</p>}

                {isMine && d.pickupPhotoUrl && (
                  <PhotoProof
                    src={d.pickupPhotoUrl}
                    caption={`Pickup confirmed by ${d.donorName}${d.pickupConfirmedAt ? ` · ${formatDateTime(d.pickupConfirmedAt)}` : ''}`}
                  />
                )}

                {isMine && d.status === 'Scheduled for Pickup' && !pickupConfirmed && (
                  <p className="text-xs leading-relaxed text-[var(--warning)]">
                    Waiting for {d.donorName} to confirm the pickup with a photo.
                  </p>
                )}

                {isMine && d.status === 'Scheduled for Pickup' && pickupConfirmed && !d.handoverPhotoUrl && (
                  <PhotoSubmit
                    label={`Delivery photo at ${d.matchedOrgName || 'the organization'}`}
                    hint="Photo proof that the food arrived. The organization confirms the delivery after reviewing it."
                    submitLabel="Send delivery photo"
                    onSubmit={(photoUrl) => onAttachHandoverPhoto(d.id, photoUrl)}
                  />
                )}

                {isMine && d.handoverPhotoUrl && (
                  <PhotoProof
                    src={d.handoverPhotoUrl}
                    caption={`Delivery photo sent${d.handoverAt ? ` · ${formatDateTime(d.handoverAt)}` : ''}. ${d.matchedOrgName || 'The organization'} confirms the delivery.`}
                  />
                )}

                <button
                  onClick={() => onViewDetail(d.id)}
                  className="btn-secondary min-h-11 w-full py-2 text-xs cursor-pointer"
                >
                  Details
                </button>

                {!isMine && (
                  <button
                    disabled={Boolean(acceptError)}
                    onClick={() => onAcceptTask(d.id)}
                    className="btn-success min-h-11 w-full py-2 text-xs"
                  >
                    Accept task
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
