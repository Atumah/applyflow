import { useState } from 'react';

const EXT_PATH =
  import.meta.env.VITE_EXTENSION_PATH ||
  '/path/to/ai-jobseeker-copilot/extension';

export default function ExtensionInstallModal({ open, onClose }) {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  async function copyPath() {
    try {
      await navigator.clipboard.writeText(EXT_PATH);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ext-install-title"
    >
      <div className="w-full max-w-lg rounded-2xl bg-card border border-paper-3 shadow-xl p-6">
        <h2 id="ext-install-title" className="font-serif text-xl font-semibold text-ink">
          Install Chrome extension (unpacked)
        </h2>
        <p className="text-sm text-ink-muted mt-2">
          ApplyFlow is not on the Chrome Web Store. Load the extension from your local project folder.
        </p>

        <ol className="mt-4 space-y-3 text-sm text-ink list-decimal list-inside">
          <li>Open Chrome and go to <strong>chrome://extensions</strong></li>
          <li>Enable <strong>Developer mode</strong> (top right)</li>
          <li>Click <strong>Load unpacked</strong></li>
          <li>Select the extension folder below</li>
          <li>Pin the extension and sign in with your ApplyFlow token from the popup</li>
        </ol>

        <div className="mt-4 flex gap-2 items-stretch">
          <code className="flex-1 text-xs bg-paper-2 border border-paper-3 rounded-lg px-3 py-2 break-all text-ink">
            {EXT_PATH}
          </code>
          <button
            type="button"
            onClick={copyPath}
            className="shrink-0 px-3 py-2 rounded-lg bg-accent text-white text-sm font-medium hover:opacity-90"
          >
            {copied ? 'Copied' : 'Copy path'}
          </button>
        </div>

        <p className="text-xs text-ink-muted mt-4">
          Set <code className="text-brand">VITE_EXTENSION_PATH</code> in{' '}
          <code>frontend/.env</code> to your absolute extension path.
        </p>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-paper-3 text-ink text-sm hover:bg-paper-2"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
