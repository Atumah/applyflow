import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import LoginPage from './pages/LoginPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import PipelinePage from './pages/PipelinePage.jsx';
import ResumePage from './pages/ResumePage.jsx';
import AutoApplyPage from './pages/AutoApplyPage.jsx';
import DossierPage from './pages/DossierPage.jsx';

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-ink-muted bg-paper">
        Loading…
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <PrivateRoute>
            <DashboardPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/pipeline"
        element={
          <PrivateRoute>
            <PipelinePage />
          </PrivateRoute>
        }
      />
      <Route
        path="/resume"
        element={
          <PrivateRoute>
            <ResumePage />
          </PrivateRoute>
        }
      />
      <Route
        path="/dossier"
        element={
          <PrivateRoute>
            <DossierPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/auto-apply"
        element={
          <PrivateRoute>
            <AutoApplyPage />
          </PrivateRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
