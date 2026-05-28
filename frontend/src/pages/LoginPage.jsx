import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import ExtensionInstallModal from '../components/ExtensionInstallModal.jsx';

export default function LoginPage() {
  const [extOpen, setExtOpen] = useState(false);
  const { user, login } = useAuth();
  const [email, setEmail] = useState('alex@applyflow.demo');
  const [password, setPassword] = useState('Password123!');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/" replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-paper">
      <button
        type="button"
        onClick={() => setExtOpen(true)}
        className="mb-4 px-3 py-1.5 rounded-lg border border-paper-3 text-sm text-ink hover:bg-paper-2"
      >
        Install extension
      </button>
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl border border-paper-3 bg-card p-8 shadow-lg"
      >
        <h1 className="font-serif text-2xl font-semibold text-brand">ApplyFlow</h1>
        <p className="text-ink-muted text-sm mt-2 mb-6">Sign in to manage applications and dossiers</p>
        {error && <p className="text-brand text-sm mb-4">{error}</p>}
        <label className="block text-sm text-ink-muted mb-1">Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-lg bg-paper border border-paper-3 px-3 py-2 mb-4 text-ink"
        />
        <label className="block text-sm text-ink-muted mb-1">Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-lg bg-paper border border-paper-3 px-3 py-2 mb-6 text-ink"
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 rounded-lg font-medium bg-brand text-white hover:bg-brand-dark disabled:opacity-50"
        >
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
        <p className="text-xs text-ink-muted mt-4 text-center">
          Demo: alex@applyflow.demo / Password123!
        </p>
      </form>
      <ExtensionInstallModal open={extOpen} onClose={() => setExtOpen(false)} />
    </div>
  );
}
