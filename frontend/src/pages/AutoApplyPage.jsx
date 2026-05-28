import { useEffect, useState } from 'react';
import AppShell from '../components/AppShell.jsx';
import { api } from '../api/client.js';

const MODES = [
  { value: 'OFF', label: 'Off', desc: 'No automated applications' },
  { value: 'ASSIST', label: 'Assist', desc: 'Queue applications for your approval' },
  { value: 'AUTO', label: 'Auto', desc: 'Apply when all rules pass (still audited)' },
];

export default function AutoApplyPage() {
  const [consent, setConsent] = useState({ mode: 'OFF' });
  const [audits, setAudits] = useState([]);

  const load = () => {
    api.getConsent().then((d) => setConsent(d.consent || { mode: 'OFF' }));
    api.audits().then((d) => setAudits(d.audits || []));
  };

  useEffect(() => {
    load();
  }, []);

  async function setMode(mode) {
    await api.setConsent(mode);
    load();
  }

  async function approve(id) {
    await api.approveAudit(id);
    load();
  }

  async function reject(id) {
    await api.rejectAudit(id, 'User declined');
    load();
  }

  return (
    <AppShell title="Auto-apply agent">
      <section className="mb-8">
        <h2 className="text-sm font-medium text-slate-400 mb-3">Consent & mode</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {MODES.map((m) => (
            <button
              key={m.value}
              type="button"
              onClick={() => setMode(m.value)}
              className={`text-left rounded-xl border p-4 transition ${
                consent.mode === m.value
                  ? 'border-violet-500 bg-violet-500/10'
                  : 'border-slate-700 bg-slate-900 hover:border-slate-600'
              }`}
            >
              <p className="font-semibold text-white">{m.label}</p>
              <p className="text-slate-500 text-xs mt-1">{m.desc}</p>
            </button>
          ))}
        </div>
        <p className="text-xs text-slate-500 mt-3">
          Safeguards: daily rate limits, minimum match score, domain allowlist, human approval in
          assist mode, full audit trail.
        </p>
      </section>

      <section>
        <h2 className="text-sm font-medium text-slate-400 mb-3">Audit trail</h2>
        <div className="rounded-2xl border border-slate-700 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-900 text-slate-500 text-left">
              <tr>
                <th className="p-3">Job</th>
                <th className="p-3">Action</th>
                <th className="p-3">Status</th>
                <th className="p-3">Reason</th>
                <th className="p-3" />
              </tr>
            </thead>
            <tbody>
              {audits.map((a) => (
                <tr key={a.id} className="border-t border-slate-800">
                  <td className="p-3 text-white">
                    {a.application?.job?.title || '—'}
                    <span className="text-slate-500 block text-xs">
                      {a.application?.job?.company}
                    </span>
                  </td>
                  <td className="p-3 text-coral-400">{a.action}</td>
                  <td className="p-3">{a.status}</td>
                  <td className="p-3 text-slate-500 text-xs max-w-xs truncate">{a.reason}</td>
                  <td className="p-3">
                    {a.status === 'PENDING' && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => approve(a.id)}
                          className="text-xs text-violet-400 hover:underline"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => reject(a.id)}
                          className="text-xs text-coral-400 hover:underline"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {audits.length === 0 && (
            <p className="p-6 text-slate-500 text-sm">No audit entries yet.</p>
          )}
        </div>
      </section>
    </AppShell>
  );
}
