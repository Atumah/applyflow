export default function PipelineCard({ application, onDragStart }) {
  const { job, matchScore, status } = application;
  const pct = matchScore != null ? Math.round(matchScore * 100) : null;

  return (
    <article
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('applicationId', application.id);
        onDragStart?.(application.id);
      }}
      className="rounded-xl border border-slate-700/80 bg-slate-900 p-4 shadow-lg hover:border-violet-500/40 transition cursor-grab active:cursor-grabbing"
    >
      <h3 className="font-semibold text-white text-sm">{job.title}</h3>
      <p className="text-slate-400 text-xs mt-1">{job.company}</p>
      {job.location && <p className="text-slate-500 text-xs mt-1">{job.location}</p>}
      {pct != null && (
        <div className="mt-3">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-500">Match</span>
            <span className="text-violet-400 font-mono">{pct}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-coral-500 to-violet-500"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      )}
      <span className="inline-block mt-2 text-[10px] uppercase tracking-wide text-slate-500">
        {status}
      </span>
    </article>
  );
}
