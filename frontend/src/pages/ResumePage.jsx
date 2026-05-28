import { useEffect, useState } from 'react';
import AppShell from '../components/AppShell.jsx';
import { api } from '../api/client.js';

export default function ResumePage() {
  const [resumes, setResumes] = useState([]);

  useEffect(() => {
    api.resumes().then((d) => setResumes(d.resumes || [])).catch(console.error);
  }, []);

  const primary = resumes.find((r) => r.isPrimary) || resumes[0];

  return (
    <AppShell title="Resume & profile">
      {primary ? (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-700 bg-slate-900 p-6">
            <h2 className="text-lg font-semibold text-white">{primary.title}</h2>
            <p className="text-slate-400 text-sm mt-4">{primary.summary}</p>
            <div className="mt-4">
              <h3 className="text-xs uppercase text-slate-500 mb-2">Skills</h3>
              <div className="flex flex-wrap gap-2">
                {primary.skills.map((s) => (
                  <span
                    key={s}
                    className="px-2 py-1 rounded-md bg-violet-500/20 text-violet-300 text-xs"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-slate-700 bg-slate-900 p-6">
            <h3 className="text-sm font-medium text-slate-400 mb-2">Experience</h3>
            <p className="text-slate-300 text-sm whitespace-pre-wrap">{primary.experienceText}</p>
            <h3 className="text-sm font-medium text-slate-400 mt-4 mb-2">Education</h3>
            <p className="text-slate-300 text-sm">{primary.educationText}</p>
          </div>
        </div>
      ) : (
        <p className="text-slate-500">No resume on file. Run seed script.</p>
      )}
      <p className="text-xs text-slate-500 mt-6">
        Match scoring uses cosine similarity between resume and job description term vectors (see
        backend algorithms).
      </p>
    </AppShell>
  );
}
