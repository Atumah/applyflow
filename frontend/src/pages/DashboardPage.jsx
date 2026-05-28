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
        <StatCard label="Total applications" value={stats?.total ?? '—'} />
        <StatCard
          label="Avg match score"
          value={stats?.avgMatchScore != null ? `${Math.round(stats.avgMatchScore * 100)}%` : '—'}
        />
        <StatCard label="Overdue follow-ups" value={stats?.overdueFollowUps ?? '—'} />
        <StatCard label="Pending auto-apply" value={stats?.pendingAutoApply ?? '—'} />
      </div>

      {stats?.byStatus && (
        <section className="mb-8">
          <h2 className="text-sm font-medium text-ink-muted mb-3">Pipeline breakdown</h2>
          <div className="flex flex-wrap gap-3">
            {STAGES.map((s) => (
              <div
                key={s}
                className="rounded-xl border border-paper-3 bg-card px-4 py-3 min-w-[120px]"
              >
                <p className="text-xs text-ink-muted uppercase">{s}</p>
                <p className="text-2xl font-bold text-ink font-serif">{stats.byStatus[s] ?? 0}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="grid lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-paper-3 bg-card p-6">
          <h2 className="font-serif font-semibold text-ink mb-4">Priority follow-ups</h2>
          {reminders.length === 0 ? (
            <p className="text-ink-muted text-sm">No pending reminders</p>
          ) : (
            <ul className="space-y-3">
              {reminders.map((r) => (
                <li key={r.id} className="flex justify-between items-start gap-2 text-sm">
                  <div>
                    <p className="text-ink">{r.application?.job?.company}</p>
                    <p className="text-ink-muted">{r.message}</p>
                  </div>
                  <span className="text-accent font-mono text-xs shrink-0">
                    {new Date(r.dueAt).toLocaleDateString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="rounded-2xl border border-paper-3 bg-accent-light/50 p-6">
          <h2 className="font-serif font-semibold text-ink mb-2">Quick actions</h2>
          <p className="text-ink-muted text-sm mb-4">Manage your hunt from one place.</p>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/pipeline"
              className="px-4 py-2 rounded-lg bg-accent text-white text-sm font-medium hover:opacity-90"
            >
              Open pipeline
            </Link>
            <Link
              to="/dossier"
              className="px-4 py-2 rounded-lg border border-brand/40 text-brand text-sm font-medium hover:bg-brand/5"
            >
              Build dossier
            </Link>
            <Link
              to="/auto-apply"
              className="px-4 py-2 rounded-lg border border-paper-3 text-ink text-sm font-medium hover:bg-paper-2"
            >
              Review auto-apply
            </Link>
          </div>
        </div>
      </section>
    </AppShell>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="rounded-xl border border-paper-3 bg-card p-5">
      <p className="text-xs text-ink-muted uppercase tracking-wide">{label}</p>
      <p className="text-3xl font-bold text-ink mt-1 font-serif">{value}</p>
    </div>
  );
}
