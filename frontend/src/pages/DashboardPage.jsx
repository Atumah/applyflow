import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AppShell from '../components/AppShell.jsx';
import { api } from '../api/client.js';

const STAGES = ['WISHLIST', 'APPLIED', 'INTERVIEW', 'OFFER', 'REJECTED'];

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [reminders, setReminders] = useState([]);

  useEffect(() => {
    api.stats().then(setStats).catch(console.error);
    api.followUps().then((d) => setReminders(d.reminders?.slice(0, 5) || [])).catch(console.error);
  }, []);

  return (
    <AppShell title="Dashboard">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total applications" value={stats?.total ?? '—'} accent="coral" />
        <StatCard
          label="Avg match score"
          value={stats?.avgMatchScore != null ? `${Math.round(stats.avgMatchScore * 100)}%` : '—'}
          accent="violet"
        />
        <StatCard label="Overdue follow-ups" value={stats?.overdueFollowUps ?? '—'} accent="coral" />
        <StatCard label="Pending auto-apply" value={stats?.pendingAutoApply ?? '—'} accent="violet" />
      </div>

      {stats?.byStatus && (
        <section className="mb-8">
          <h2 className="text-sm font-medium text-slate-400 mb-3">Pipeline breakdown</h2>
          <div className="flex flex-wrap gap-3">
            {STAGES.map((s) => (
              <div
                key={s}
                className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 min-w-[120px]"
              >
                <p className="text-xs text-slate-500 uppercase">{s}</p>
                <p className="text-2xl font-bold text-white">{stats.byStatus[s] ?? 0}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="grid lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-700 bg-slate-900 p-6">
          <h2 className="font-semibold text-white mb-4">Priority follow-ups</h2>
          {reminders.length === 0 ? (
            <p className="text-slate-500 text-sm">No pending reminders</p>
          ) : (
            <ul className="space-y-3">
              {reminders.map((r) => (
                <li key={r.id} className="flex justify-between items-start gap-2 text-sm">
                  <div>
                    <p className="text-white">{r.application?.job?.company}</p>
                    <p className="text-slate-500">{r.message}</p>
                  </div>
                  <span className="text-violet-400 font-mono text-xs shrink-0">
                    {new Date(r.dueAt).toLocaleDateString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="rounded-2xl border border-slate-700 bg-gradient-to-br from-coral-500/10 to-violet-500/10 p-6">
          <h2 className="font-semibold text-white mb-2">Quick actions</h2>
          <p className="text-slate-400 text-sm mb-4">Manage your hunt from one place.</p>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/pipeline"
              className="px-4 py-2 rounded-lg bg-violet-600 text-white text-sm font-medium hover:bg-violet-500"
            >
              Open pipeline
            </Link>
            <Link
              to="/auto-apply"
              className="px-4 py-2 rounded-lg border border-coral-500/50 text-coral-400 text-sm font-medium hover:bg-coral-500/10"
            >
              Review auto-apply
            </Link>
          </div>
        </div>
      </section>
    </AppShell>
  );
}

function StatCard({ label, value, accent }) {
  const border = accent === 'coral' ? 'border-coral-500/30' : 'border-violet-500/30';
  return (
    <div className={`rounded-xl border ${border} bg-slate-900 p-5`}>
      <p className="text-xs text-slate-500 uppercase tracking-wide">{label}</p>
      <p className="text-3xl font-bold text-white mt-1">{value}</p>
    </div>
  );
}
