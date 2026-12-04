import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { gymApi } from '../../services/endpoints';
import { PageHeader, SurfaceCard } from '../../components/common/Cards';

export function FitnessProgressPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const id = { user_id: user?.id, email: user?.email || '' };

  const analyticsQ = useQuery({
    queryKey: ['gym-analytics-progress', user?.id],
    queryFn: () => gymApi.getGymAnalytics(id).then((r) => r.data.data),
    enabled: Boolean(user?.email),
  });

  const a = analyticsQ.data;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Fitness Progress Dashboard"
        subtitle="Weekly training volume, streak consistency, and muscle split distribution"
        backTo={() => navigate('/gym')}
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <SurfaceCard>
          <p className="text-xs text-[var(--vs-text-muted)]">Weekly Workouts</p>
          <p className="text-3xl font-extrabold mt-1">{a?.weekly_workouts_completed ?? 0}</p>
        </SurfaceCard>
        <SurfaceCard>
          <p className="text-xs text-[var(--vs-text-muted)]">Weekly Volume</p>
          <p className="text-3xl font-extrabold mt-1">{Math.round(a?.total_weekly_volume_kg ?? 0)} kg</p>
        </SurfaceCard>
        <SurfaceCard>
          <p className="text-xs text-[var(--vs-text-muted)]">Calories Burned</p>
          <p className="text-3xl font-extrabold mt-1 text-[var(--vs-primary)]">{a?.total_weekly_calories_burned ?? 0}</p>
        </SurfaceCard>
        <SurfaceCard>
          <p className="text-xs text-[var(--vs-text-muted)]">Current Streak</p>
          <p className="text-3xl font-extrabold mt-1">{a?.current_streak_days ?? 0} days</p>
        </SurfaceCard>
      </div>

      <SurfaceCard>
        <h3 className="font-bold text-base mb-4">7-Day Training Volume (kg)</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={a?.last_7_days_comparison ?? []}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" vertical={false} />
              <XAxis dataKey="day_label" tick={{ fontSize: 11, fill: 'var(--vs-text-muted)' }} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--vs-text-muted)' }} />
              <Tooltip />
              <Bar dataKey="volume_kg" fill="#10A37F" radius={[8, 8, 2, 2]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </SurfaceCard>
    </div>
  );
}
