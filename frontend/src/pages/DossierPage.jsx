import { useEffect, useState } from 'react';
import AppShell from '../components/AppShell.jsx';
import { api } from '../api/client.js';

export default function DossierPage() {
  const [applications, setApplications] = useState([]);
  const [applicationId, setApplicationId] = useState('');
  const [jobUrl, setJobUrl] = useState('');
  const [pasteText, setPasteText] = useState('');
  const [showPaste, setShowPaste] = useState(false);
  const [importing, setImporting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadApps = () => {
    api.applications().then((d) => setApplications(d.applications || [])).catch(console.error);
  };

  useEffect(() => {
    loadApps();
  }, []);

  async function handleImportUrl(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    setImporting(true);
    try {
      const { application } = await api.importJob({ url: jobUrl });
      setApplicationId(application.id);
      setJobUrl('');
      setShowPaste(false);
      setPasteText('');
      setMessage('Job imported from URL');
      loadApps();
    } catch (err) {
      if (err.code === 'URL_IMPORT_FAILED') {
        setShowPaste(true);
        setError('Could not fetch that URL. Paste the job description below.');
      } else {
        setError(err.message);
      }
    } finally {
      setImporting(false);
    }
  }

  async function handleImportText(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    setImporting(true);
    try {
      const { application } = await api.importJob({ text: pasteText });
      setApplicationId(application.id);
      setPasteText('');
      setShowPaste(false);
      setMessage('Job imported from pasted text');
      loadApps();
    } catch (err) {
      setError(err.message);
    } finally {
      setImporting(false);
    }
  }

  async function handleUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      await api.uploadResume(file, true);
      setMessage('Resume uploaded and set as primary');
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  async function handleGenerate() {
    if (!applicationId) {
      setError('Select an application first');
      return;
    }
    setGenerating(true);
    setError('');
    setMessage('');
    try {
      const result = await api.generateDossier(applicationId);
      const exportId = result.export?.id;
      const company = applications.find((a) => a.id === applicationId)?.job?.company || 'job';
      const safe = company.replace(/[^\w.-]+/g, '_');
      await api.downloadDossier(applicationId, exportId, `dossier-${safe}.zip`);
      setMessage('Dossier generated and downloaded');
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  }

  return (
    <AppShell title="Application dossier">
      <p className="text-sm text-ink-muted mb-6 max-w-2xl">
        Import a job, upload your CV, pick an application, then generate a ZIP with tailored cover
        letter, motivation letter, and match summary.
      </p>

      {error && (
        <p className="mb-4 text-sm text-brand bg-brand/10 border border-brand/20 rounded-lg px-4 py-2">
          {error}
        </p>
      )}
      {message && (
        <p className="mb-4 text-sm text-accent bg-accent-light border border-accent/20 rounded-lg px-4 py-2">
          {message}
        </p>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        <section className="rounded-2xl border border-paper-3 bg-card p-6">
          <h2 className="font-serif font-semibold text-ink mb-4">Import job</h2>
          <form onSubmit={handleImportUrl} className="space-y-3">
            <label className="block text-xs text-ink-muted">Job posting URL</label>
            <input
              type="url"
              value={jobUrl}
              onChange={(e) => setJobUrl(e.target.value)}
              placeholder="https://…"
              className="w-full rounded-lg border border-paper-3 bg-paper px-3 py-2 text-sm text-ink"
            />
            <button
              type="submit"
              disabled={importing || !jobUrl.trim()}
              className="px-4 py-2 rounded-lg bg-brand text-white text-sm font-medium hover:bg-brand-dark disabled:opacity-50"
            >
              {importing ? 'Importing…' : 'Import from URL'}
            </button>
          </form>

          {showPaste && (
            <form onSubmit={handleImportText} className="mt-6 pt-6 border-t border-paper-3 space-y-3">
              <p className="text-xs text-ink-muted">
                Paste the full job description (title, company, requirements).
              </p>
              <textarea
                value={pasteText}
                onChange={(e) => setPasteText(e.target.value)}
                rows={8}
                className="w-full rounded-lg border border-paper-3 bg-paper px-3 py-2 text-sm text-ink"
                placeholder="Job title, company, description…"
              />
              <button
                type="submit"
                disabled={importing || pasteText.length < 40}
                className="px-4 py-2 rounded-lg bg-accent text-white text-sm font-medium hover:opacity-90 disabled:opacity-50"
              >
                Import from text
              </button>
            </form>
          )}
        </section>

        <section className="rounded-2xl border border-paper-3 bg-card p-6">
          <h2 className="font-serif font-semibold text-ink mb-4">Resume (CV)</h2>
          <p className="text-sm text-ink-muted mb-3">Upload PDF or DOCX to use as your primary profile.</p>
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-paper-3 bg-paper text-sm cursor-pointer hover:bg-paper-2">
            <input type="file" accept=".pdf,.doc,.docx" className="sr-only" onChange={handleUpload} />
            {uploading ? 'Uploading…' : 'Choose file'}
          </label>
        </section>

        <section className="rounded-2xl border border-paper-3 bg-card p-6 lg:col-span-2">
          <h2 className="font-serif font-semibold text-ink mb-4">Generate dossier</h2>
          <label className="block text-xs text-ink-muted mb-1">Application</label>
          <select
            value={applicationId}
            onChange={(e) => setApplicationId(e.target.value)}
            className="w-full max-w-md rounded-lg border border-paper-3 bg-paper px-3 py-2 text-sm text-ink mb-4"
          >
            <option value="">Select application…</option>
            {applications.map((app) => (
              <option key={app.id} value={app.id}>
                {app.job?.title} @ {app.job?.company} ({app.status})
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleGenerate}
            disabled={generating || !applicationId}
            className="px-5 py-2.5 rounded-lg bg-accent text-white text-sm font-medium hover:opacity-90 disabled:opacity-50"
          >
            {generating ? 'Generating…' : 'Generate & download ZIP'}
          </button>
        </section>
      </div>
    </AppShell>
  );
}
