import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import OllamaBadge from './OllamaBadge.jsx';
import ExtensionInstallModal from './ExtensionInstallModal.jsx';

const NAV = [
  { to: '/', label: 'Dashboard' },
  { to: '/pipeline', label: 'Pipeline' },
  { to: '/resume', label: 'Resume' },
  { to: '/dossier', label: 'Dossier' },
  { to: '/auto-apply', label: 'Auto-apply' },
];

export default function AppShell({ children, title }) {
  const { user, logout } = useAuth();
  const loc = useLocation();
  const [extOpen, setExtOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-paper">
      <aside className="w-56 shrink-0 border-r border-paper-3 bg-card flex flex-col">
        <div className="p-5 border-b border-paper-3">
          <div className="font-serif text-lg font-semibold text-brand">ApplyFlow</div>
          <p className="text-xs text-ink-muted mt-1">Application tracker</p>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`block px-3 py-2 rounded-lg text-sm font-medium transition ${
                loc.pathname === item.to
                  ? 'bg-accent-light text-accent border border-accent/20'
                  : 'text-ink-muted hover:text-ink hover:bg-paper-2'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-paper-3 text-sm">
          <p className="text-ink truncate">{user?.name}</p>
          <button
            type="button"
            onClick={logout}
            className="text-brand hover:text-brand-dark text-xs mt-2"
          >
            Sign out
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-auto">
        <header className="sticky top-0 z-10 border-b border-paper-3 bg-card/95 backdrop-blur px-8 py-4 flex items-center justify-between gap-4">
          <h1 className="font-serif text-xl font-semibold text-ink">{title}</h1>
          <div className="flex items-center gap-3">
            <OllamaBadge />
            <button
              type="button"
              onClick={() => setExtOpen(true)}
              className="px-3 py-1.5 rounded-lg border border-paper-3 text-sm text-ink hover:bg-paper-2"
            >
              Install extension
            </button>
          </div>
        </header>
        <div className="p-8">{children}</div>
      </main>
      <ExtensionInstallModal open={extOpen} onClose={() => setExtOpen(false)} />
    </div>
  );
}
