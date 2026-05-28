import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const NAV = [
  { to: '/', label: 'Dashboard' },
  { to: '/pipeline', label: 'Pipeline' },
  { to: '/resume', label: 'Resume' },
  { to: '/auto-apply', label: 'Auto-apply' },
];

export default function AppShell({ children, title }) {
  const { user, logout } = useAuth();
  const loc = useLocation();

  return (
    <div className="min-h-screen flex">
      <aside className="w-56 shrink-0 border-r border-slate-800 bg-slate-900/80 flex flex-col">
        <div className="p-5 border-b border-slate-800">
          <div className="text-lg font-bold bg-gradient-to-r from-coral-400 to-violet-400 bg-clip-text text-transparent">
            ApplyFlow
          </div>
          <p className="text-xs text-slate-400 mt-1">Job hunt copilot</p>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`block px-3 py-2 rounded-lg text-sm font-medium transition ${
                loc.pathname === item.to
                  ? 'bg-gradient-to-r from-coral-500/20 to-violet-500/20 text-white border border-violet-500/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-800 text-sm">
          <p className="text-slate-300 truncate">{user?.name}</p>
          <button
            type="button"
            onClick={logout}
            className="text-coral-400 hover:text-coral-300 text-xs mt-2"
          >
            Sign out
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-auto">
        <header className="sticky top-0 z-10 border-b border-slate-800 bg-slate-950/90 backdrop-blur px-8 py-4">
          <h1 className="text-xl font-semibold text-white">{title}</h1>
        </header>
        <div className="p-8">{children}</div>
      </main>
    </div>
  );
}
