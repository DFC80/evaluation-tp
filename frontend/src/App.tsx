import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth/AuthContext';
import { ProtectedRoute } from './auth/ProtectedRoute';
import { LoginPage } from './auth/LoginPage';
import { AppLayout } from './layout/AppLayout';
import { TitresPage } from './pages/admin/TitresPage';
import { TitreDetailPage } from './pages/admin/TitreDetailPage';
import { ApprenantsPage } from './pages/admin/ApprenantsPage';
import { UsersPage } from './pages/admin/UsersPage';
import { SessionsPage } from './pages/admin/SessionsPage';
import { SessionCcpSelectionPage } from './pages/admin/SessionCcpSelectionPage';
import { MesSessionsPage } from './pages/jury/MesSessionsPage';
import { SessionDetailPage } from './pages/jury/SessionDetailPage';
import { EvaluationGridPage } from './pages/jury/EvaluationGridPage';

function HomeRedirect() {
  const { isAdmin, isJury } = useAuth();
  if (isAdmin) return <Navigate to="/admin/titres" replace />;
  if (isJury) return <Navigate to="/mes-sessions" replace />;
  return <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<HomeRedirect />} />

          <Route path="mes-sessions" element={<ProtectedRoute requireRole="ROLE_JURY"><MesSessionsPage /></ProtectedRoute>} />
          <Route path="mes-sessions/:id" element={<ProtectedRoute requireRole="ROLE_JURY"><SessionDetailPage /></ProtectedRoute>} />
          <Route
            path="mes-sessions/:id/apprenants/:apprenantId"
            element={
              <ProtectedRoute requireRole="ROLE_JURY">
                <EvaluationGridPage />
              </ProtectedRoute>
            }
          />

          <Route path="admin/titres" element={<ProtectedRoute requireRole="ROLE_ADMIN"><TitresPage /></ProtectedRoute>} />
          <Route path="admin/titres/:id" element={<ProtectedRoute requireRole="ROLE_ADMIN"><TitreDetailPage /></ProtectedRoute>} />
          <Route path="admin/sessions" element={<ProtectedRoute requireRole="ROLE_ADMIN"><SessionsPage /></ProtectedRoute>} />
          <Route
            path="admin/sessions/:id/ccps"
            element={
              <ProtectedRoute requireRole="ROLE_ADMIN">
                <SessionCcpSelectionPage />
              </ProtectedRoute>
            }
          />
          <Route path="admin/apprenants" element={<ProtectedRoute requireRole="ROLE_ADMIN"><ApprenantsPage /></ProtectedRoute>} />
          <Route path="admin/utilisateurs" element={<ProtectedRoute requireRole="ROLE_ADMIN"><UsersPage /></ProtectedRoute>} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
