import { useCallback, useEffect, useState } from 'react';
import AppShell from '../components/AppShell.jsx';
import PipelineCard from '../components/PipelineCard.jsx';
import { api } from '../api/client.js';

const COLUMNS = [
  { key: 'WISHLIST', label: 'Wishlist', color: 'border-paper-3' },
  { key: 'APPLIED', label: 'Applied', color: 'border-brand/30' },
  { key: 'INTERVIEW', label: 'Interview', color: 'border-accent/30' },
  { key: 'OFFER', label: 'Offer', color: 'border-emerald-400/40' },
  { key: 'REJECTED', label: 'Rejected', color: 'border-paper-3' },
];

export default function PipelinePage() {
  const [pipeline, setPipeline] = useState({});
  const [selected, setSelected] = useState(null);
  const [dragId, setDragId] = useState(null);

  const load = useCallback(() => {
    api.pipeline().then((d) => setPipeline(d.pipeline || {})).catch(console.error);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleDrop(status) {
    if (!dragId) return;
    try {
      await api.updateStatus(dragId, { status });
      setDragId(null);
      load();
    } catch (e) {
      console.error(e);
    }
  }

  async function handleGenerateCover() {
    if (!selected) return;
    try {
      await api.generateCoverLetter(selected.id);
      alert('Cover letter draft created');
    } catch (e) {
      alert(e.message);
    }
  }

  return (
    <AppShell title="Job pipeline">
      <div className="flex gap-4 overflow-x-auto pb-4">
        {COLUMNS.map((col) => (
          <div
            key={col.key}
            className={`min-w-[220px] flex-1 rounded-2xl border-2 ${col.color} bg-card/80 p-3`}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => handleDrop(col.key)}
          >
            <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-muted mb-3 px-1">
              {col.label} ({(pipeline[col.key] || []).length})
            </h2>
            <div className="space-y-3 min-h-[120px]">
              {(pipeline[col.key] || []).map((app) => (
                <div key={app.id} onClick={() => setSelected(app)}>
                  <PipelineCard application={app} onDragStart={setDragId} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {selected && (
        <aside className="mt-6 rounded-2xl border border-accent/20 bg-card p-6 max-w-xl">
          <h3 className="font-serif text-lg font-semibold text-ink">
            {selected.job?.title} @ {selected.job?.company}
          </h3>
          <p className="text-ink-muted text-sm mt-2 line-clamp-3">{selected.job?.description}</p>
          <div className="flex flex-wrap gap-2 mt-4">
            <button
              type="button"
              onClick={handleGenerateCover}
              className="px-3 py-1.5 rounded-lg bg-accent text-white text-sm"
            >
              Draft cover letter
            </button>
            <button
              type="button"
              onClick={() => api.refreshMatch(selected.id).then(load)}
              className="px-3 py-1.5 rounded-lg border border-paper-3 text-ink text-sm hover:bg-paper-2"
            >
              Refresh match
            </button>
            <button
              type="button"
              onClick={() =>
                api.queueAutoApply(selected.id).then(() => {
                  alert('Queued for auto-apply review');
                  load();
                })
              }
              className="px-3 py-1.5 rounded-lg border border-brand/40 text-brand text-sm"
            >
              Queue auto-apply
            </button>
          </div>
        </aside>
      )}
    </AppShell>
  );
}
