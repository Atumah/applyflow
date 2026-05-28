export default function PipelineCard({ application, onDragStart }) {
  const { job, matchScore } = application;
  const pct = matchScore != null ? Math.round(matchScore * 100) : null;

  return (
    <article
      draggable
      onDragStart={() => onDragStart?.(application.id)}
      className="rounded-xl border border-paper-3 bg-card p-4 shadow-sm hover:border-accent/30 transition cursor-grab active:cursor-grabbing"
    >
      <h3 className="font-semibold text-ink text-sm">{job.title}</h3>
      <p className="text-ink-muted text-xs mt-1">{job.company}</p>
      {job.location && <p className="text-ink-muted text-xs mt-1">{job.location}</p>}
      {pct != null && (
        <div className="mt-3">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-ink-muted">Match</span>
            <span className="text-accent font-mono">{pct}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-paper-3 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand to-accent"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      )}
    </article>
  );
}
