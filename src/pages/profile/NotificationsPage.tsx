import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { profileApi } from '../../services/endpoints';
import { PageHeader, StatusPill, SurfaceCard } from '../../components/common/Cards';

export function NotificationsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const id = { user_id: user?.id, email: user?.email || '' };

  const notifQ = useQuery({
    queryKey: ['notifications', user?.id],
    queryFn: () => profileApi.getNotifications(id).then((r) => r.data),
    enabled: Boolean(user?.email),
  });

  const list = notifQ.data?.notifications ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        subtitle={`${notifQ.data?.unread_count ?? 0} unread alerts`}
        backTo={() => navigate('/profile')}
        action={
          list.length > 0 && (
            <button
              type="button"
              onClick={async () => {
                await profileApi.handleNotification({ ...id, action: 'mark_all_read' });
                void qc.invalidateQueries({ queryKey: ['notifications'] });
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--vs-border)] text-xs font-semibold"
            >
              <CheckCheck className="w-4 h-4" /> Mark All Read
            </button>
          )
        }
      />

      <SurfaceCard>
        {list.length === 0 ? (
          <p className="text-sm text-[var(--vs-text-muted)]">You&apos;re all caught up. No notifications right now.</p>
        ) : (
          <div className="divide-y divide-[var(--vs-border)]">
            {list.map((n) => (
              <div
                key={n.id}
                onClick={async () => {
                  if (!n.is_read) {
                    await profileApi.handleNotification({ ...id, action: 'mark_read', id: n.id });
                    void qc.invalidateQueries({ queryKey: ['notifications'] });
                  }
                }}
                className="py-3.5 flex items-start justify-between gap-3 cursor-pointer"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm">{n.title}</span>
                    {!n.is_read && <StatusPill label="Unread" tone="optimal" />}
                  </div>
                  <p className="text-xs text-[var(--vs-text-muted)] mt-1">{n.description}</p>
                </div>
                <span className="text-[11px] text-[var(--vs-text-muted)] shrink-0">{n.time_ago || n.created_at}</span>
              </div>
            ))}
          </div>
        )}
      </SurfaceCard>
    </div>
  );
}
