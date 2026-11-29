import { Bell, X } from 'lucide-react';
import type { Notification } from '../../types';

interface NotificationsScreenProps {
  notifications: Notification[];
  onMarkAllRead: () => void;
  onDismiss: (id: string) => void;
  onClearAll: () => void;
}

export function NotificationsScreen({
  notifications,
  onMarkAllRead,
  onDismiss,
  onClearAll,
}: NotificationsScreenProps) {
  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-extrabold text-[#1E3A5F]">Notifications</h2>
        <div className="flex items-center gap-2">
          <button
            onClick={onMarkAllRead}
            className="px-2.5 py-1.5 rounded-lg text-xs font-bold text-[#DC4C3E] hover:bg-[#F8FAFC] cursor-pointer"
          >
            Mark all read
          </button>
          <button
            onClick={onClearAll}
            className="px-2.5 py-1.5 rounded-lg bg-[#F8FAFC] hover:bg-[#E2E8F0] text-xs font-bold text-[#1E3A5F] cursor-pointer"
          >
            Clear all
          </button>
        </div>
      </div>

      {notifications.length === 0 ? (
        <div className="p-8 rounded-2xl bg-white border border-[#E2E8F0] text-center">
          <Bell className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <p className="text-xs font-bold text-[#1E3A5F]">No alerts right now</p>
          <p className="text-[11px] text-slate-500 mt-1">New SmartMatch and pickup updates will appear here.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`w-full p-3.5 rounded-2xl border flex items-start gap-3 transition ${
                n.read
                  ? 'bg-white border-[#E2E8F0]'
                  : 'bg-[#DBEAFE]/40 border-[#3B6EA5]/40'
              }`}
            >
              <Bell
                className={`w-4 h-4 shrink-0 mt-0.5 ${
                  n.read ? 'text-slate-400' : 'text-[#3B6EA5]'
                }`}
              />
              <div className="min-w-0 flex-1">
                <div className="flex justify-between items-start gap-2 mb-1">
                  <span className="text-xs font-extrabold text-[#1E3A5F]">{n.title}</span>
                  <span className="text-[10px] text-slate-400 shrink-0">{n.time}</span>
                </div>
                <p className="text-[11px] text-slate-600 leading-snug">{n.message}</p>
              </div>
              <button
                onClick={() => onDismiss(n.id)}
                aria-label={`Dismiss ${n.title}`}
                title="Dismiss"
                className="shrink-0 p-1 rounded-lg text-slate-400 hover:bg-[#F8FAFC] hover:text-[#1E3A5F] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
