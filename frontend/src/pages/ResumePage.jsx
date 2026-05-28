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
          <div className="rounded-2xl border border-paper-3 bg-card p-6">
            <h2 className="font-serif text-lg font-semibold text-ink">{primary.title}</h2>
            <p className="text-ink-muted text-sm mt-4">{primary.summary}</p>
            <div className="mt-4">
              <h3 className="text-xs uppercase text-ink-muted mb-2">Skills</h3>
              <div className="flex flex-wrap gap-2">
                {primary.skills.map((s) => (
                  <span
                    key={s}
                    className="px-2 py-1 rounded-md bg-accent-light text-accent text-xs"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-paper-3 bg-card p-6">
            <h3 className="text-sm font-medium text-ink-muted mb-2">Experience</h3>
            <p className="text-ink text-sm whitespace-pre-wrap">{primary.experienceText}</p>
            <h3 className="text-sm font-medium text-ink-muted mt-4 mb-2">Education</h3>
            <p className="text-ink text-sm">{primary.educationText}</p>
          </div>
        </div>
      ) : (
        <p className="text-ink-muted">No resume on file. Upload one on the Dossier page or run the seed script.</p>
      )}
    </AppShell>
  );
}
