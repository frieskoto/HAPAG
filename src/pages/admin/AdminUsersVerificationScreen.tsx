import { useState } from 'react';
import type { User } from '../../types';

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
    <div className="space-y-3.5">
      <h2 className="text-lg font-extrabold text-[#1E3A5F]">User & Document Verification</h2>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {[
          { id: 'all', label: 'All Users' },
          { id: 'pending', label: 'Pending Review' },
          { id: 'donor', label: 'Shops' },
          { id: 'organization', label: 'Orgs' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setRoleFilter(t.id)}
            className={`px-3 py-1.5 rounded-full text-[11px] font-bold shrink-0 cursor-pointer ${
              roleFilter === t.id ? 'bg-[#1E3A5F] text-white' : 'bg-[#F8FAFC] text-slate-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filtered.map((u) => (
          <div key={u.id} className="p-3.5 rounded-2xl bg-white border border-[#E2E8F0] shadow-sm space-y-2">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase text-[#3B6EA5]">
                  {u.role} • {u.city}
                </span>
                <h3 className="text-sm font-extrabold text-[#1E3A5F]">
                  {u.businessName || u.orgName || u.name}
                </h3>
                <p className="text-[11px] text-slate-500">
                  Rep: {u.name} • {u.email}
                </p>
              </div>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  u.suspended
                    ? 'bg-[#FEE2E2] text-[#A8372B]'
                    : u.verificationStatus === 'Verified'
                    ? 'bg-[#DBEAFE] text-[#1E3A5F]'
                    : 'bg-[#FFFBEB] text-[#8A5A0A]'
                }`}
              >
                {u.suspended ? 'Suspended' : u.verificationStatus}
              </span>
            </div>

            {u.documents && (
              <div className="p-2 rounded-xl bg-[#FFFFFF] border border-[#E2E8F0] text-[10px] text-slate-600">
                <strong>Submitted Docs:</strong> {u.documents.join(' • ')}
              </div>
            )}

            <div className="flex gap-2">
              {u.verificationStatus === 'Pending' && (
                <>
                  <button
                    onClick={() => onVerifyUser(u.id, false)}
                    className="flex-1 py-1.5 rounded-xl bg-[#FEF2F2] text-[#A8372B] text-xs font-bold cursor-pointer"
                  >
                    Reject
                  </button>
                  <button
                    onClick={() => onVerifyUser(u.id, true)}
                    className="flex-1 py-1.5 rounded-xl bg-[#1E3A5F] text-white text-xs font-bold cursor-pointer"
                  >
                    Approve & Verify
                  </button>
                </>
              )}
              <button
                onClick={() => onToggleSuspend(u.id)}
                className="px-3 py-1.5 rounded-xl bg-[#F8FAFC] text-slate-700 text-[11px] font-bold cursor-pointer"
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
