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
    <div className="single-panel space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-[#1E3A5F]">Notifications</h2>
        <div className="flex items-center gap-2">
          <button
            onClick={onMarkAllRead}
            className="btn-success px-3 py-2 text-xs"
          >
            Mark all read
          </button>
          <button
            onClick={onClearAll}
            className="btn-danger px-3 py-2 text-xs"
          >
            Clear all
          </button>
        </div>
      </div>

      {notifications.length === 0 ? (
        <div className="surface p-8 text-center">
          <Bell className="w-8 h-8 mx-auto mb-2" />
          <p className="text-xs font-bold text-[#1E3A5F]">No alerts right now</p>
          <p className="text-xs text-slate-500 mt-1">New SmartMatch and pickup updates will appear here.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`w-full p-4 rounded-[14px] border flex items-start gap-2 sm:gap-3 transition ${
                n.read
                  ? 'bg-white border-[#E2E8F0]'
                  : 'bg-[#DBEAFE]/40 border-[#3B6EA5]/40'
              }`}
            >
              <Bell className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-col gap-1 mb-1 sm:flex-row sm:justify-between sm:items-start sm:gap-2">
                  <span className="text-sm font-semibold text-[#1E3A5F]">{n.title}</span>
                  <span className="text-xs text-slate-500 shrink-0">{n.time}</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{n.message}</p>
              </div>
              <button
                onClick={() => onDismiss(n.id)}
                aria-label={`Dismiss ${n.title}`}
                title="Dismiss"
                className="btn-secondary min-h-11 -mr-2 -mt-2 inline-flex h-11 w-11 items-center justify-center shrink-0 text-slate-500 hover:text-[#1E3A5F] cursor-pointer"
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
