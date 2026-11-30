import { useState } from 'react';
import type { User } from '../../types';

const ROLE_LABELS: Record<string, string> = {
  donor: 'Shop',
  organization: 'Organization',
  volunteer: 'Volunteer',
  admin: 'Admin',
};

interface AdminUsersVerificationScreenProps {
  users: User[];
  onVerifyUser: (userId: string, approve: boolean) => void;
  onToggleSuspend: (userId: string) => void;
}

export function AdminUsersVerificationScreen({
  users,
  onVerifyUser,
  onToggleSuspend,
}: AdminUsersVerificationScreenProps) {
  const [roleFilter, setRoleFilter] = useState('all');

  const filtered = users.filter((u) => {
    if (u.role === 'admin') return false;
    if (roleFilter === 'pending') return u.verificationStatus === 'Pending';
    if (roleFilter === 'all') return true;
    return u.role === roleFilter;
  });

  return (
    <div className="space-y-5">
      <h2 className="text-lg font-semibold text-[#1E3A5F]">User & document verification</h2>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {[
          { id: 'all', label: 'All users' },
          { id: 'pending', label: 'Pending review' },
          { id: 'donor', label: 'Shops' },
          { id: 'organization', label: 'Organizations' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setRoleFilter(t.id)}
            className={`min-h-11 px-3 py-2 rounded-xl text-xs font-semibold shrink-0 cursor-pointer ${
              roleFilter === t.id ? 'bg-[#1E3A5F] text-white' : 'bg-[#F8FAFC] text-slate-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {filtered.map((u) => (
          <div key={u.id} className="surface p-4 space-y-4 min-w-0">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1 basis-44">
                <h3 className="text-sm font-semibold text-[#1E3A5F]">
                  {u.businessName || u.orgName || u.name}
                </h3>
                <p className="text-xs text-slate-600 mt-1">{ROLE_LABELS[u.role] || u.role}</p>
                <p className="text-xs text-slate-600">{u.city}</p>
                <p className="text-xs text-slate-600 mt-2">Representative: {u.name}</p>
                <p className="text-xs text-slate-600 break-all">{u.email}</p>
              </div>
              <span
                className={`px-2 py-1 rounded-full text-xs font-semibold ${
                  u.suspended
                    ? 'bg-[var(--danger-soft)] text-[var(--danger-deep)]'
                    : u.verificationStatus === 'Verified'
                    ? 'bg-[var(--success-soft)] text-[var(--success)]'
                    : 'bg-[#FFFBEB] text-[#8A5A0A]'
                }`}
              >
                {u.suspended ? 'Suspended' : u.verificationStatus}
              </span>
            </div>

            {u.documents && (
              <div className="pt-3 border-t border-[#E2E8F0] text-xs text-slate-600">
                <strong className="font-semibold">Submitted documents:</strong>
                <ul className="mt-1 space-y-1">
                  {u.documents.map((document, index) => <li key={`${document}-${index}`}>{document}</li>)}
                </ul>
              </div>
            )}

            <div className="flex flex-wrap gap-2 pt-1">
              {u.verificationStatus === 'Pending' && (
                <>
                  <button
                    onClick={() => onVerifyUser(u.id, false)}
                    className="btn-danger flex-1 px-3 py-2 text-xs"
                  >
                    Reject
                  </button>
                  <button
                    onClick={() => onVerifyUser(u.id, true)}
                    className="btn-success flex-1 px-3 py-2 text-xs"
                  >
                    Approve & verify
                  </button>
                </>
              )}
              <button
                onClick={() => onToggleSuspend(u.id)}
                className={u.suspended ? 'btn-success min-h-11 px-3 py-2 text-xs' : 'btn-danger min-h-11 px-3 py-2 text-xs'}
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
