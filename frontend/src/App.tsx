import { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Home from './components/Home';
import Ensenanzas from './components/Ensenanzas';
import Login from './pages/Login';
import Profile from './pages/Profile';
import OracionPage from './pages/OracionPage';
import EventsPage from './pages/EventsPage';
import EventDetailPage from './pages/EventDetailPage';
import PastorDashboard from './pages/PastorDashboard';
import PastorUnidadPage from './pages/pastor/PastorUnidadPage';
import PastorEventsPage from './pages/pastor/PastorEventsPage';
import CreatePastorEventPage from './pages/pastor/CreatePastorEventPage';
import EditPastorEventPage from './pages/pastor/EditPastorEventPage';
import UsersPage from './pages/admin/UsersPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import MembersPage from './pages/admin/MembersPage';
import UnitsPage from './pages/admin/UnitsPage';
import AdminPrayerPage from './pages/admin/AdminPrayerPage';
import AdminEventsPage from './pages/admin/AdminEventsPage';
import CreateEventPage from './pages/admin/CreateEventPage';
import { supabase } from './lib/supabase';
import './index.css';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  const navigate = useNavigate();

  // ── Recuperar sesión al recargar (F5) ────────────────────────────────────
  useEffect(() => {
    const loadSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user?.email) {
        const email = session.user.email;
        setIsAuthenticated(true);
        setUserEmail(email);
        const { data } = await supabase
          .from('members')
          .select('role')
          .eq('email', email)
          .single();
        setUserRole(data?.role || 'miembro');
      }
      setSessionLoading(false);
    };
    loadSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_OUT') {
        setIsAuthenticated(false);
        setUserEmail(null);
        setUserRole(null);
        navigate('/');
      } else if (session) {
        setIsAuthenticated(true);
        setUserEmail(session.user.email || null);
        // El rol se actualizará en las rutas o mediante un efecto separado si es necesario
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);


  const handleLoginSuccess = async (email?: string) => {
    setIsAuthenticated(true);
    setUserEmail(email || null);

    if (email) {
      const { data } = await supabase
        .from('members')
        .select('role')
        .eq('email', email)
        .single();
      setUserRole(data?.role || 'miembro');
    }

    navigate('/');
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setIsAuthenticated(false);
    setUserEmail(null);
    setUserRole(null);
    navigate('/');
  };

  const canAccessAdmin = userRole === 'admin' || userRole === 'pastor' || userRole === 'lider';

  if (sessionLoading) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center">
        <svg className="animate-spin h-8 w-8 text-[#C9A94D]" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<Home isAuthenticated={isAuthenticated} userEmail={userEmail} userRole={userRole} onLogout={handleLogout} />} />
      
      <Route path="/ensenanzas" element={<Ensenanzas userRole={userRole} />} />

      <Route path="/oracion" element={<OracionPage isAuthenticated={isAuthenticated} userEmail={userEmail} userRole={userRole} onLogout={handleLogout} />} />

      <Route path="/eventos" element={<EventsPage />} />

      <Route path="/eventos/:slug" element={<EventDetailPage />} />

      {/* Panel Exclusivo para Pastores */}
      <Route path="/pastor" element={
        isAuthenticated && userRole === 'pastor' ? (
          <PastorDashboard />
        ) : (
          <Navigate to="/" />
        )
      } />

      {/* Gestión de Eventos del Pastor */}
      <Route path="/pastor/eventos" element={
        isAuthenticated && userRole === 'pastor' ? (
          <PastorEventsPage />
        ) : (
          <Navigate to="/" />
        )
      } />

      {/* Gestión de Unidad del Pastor */}
      <Route path="/pastor/unidad" element={
        isAuthenticated && userRole === 'pastor' ? (
          <PastorUnidadPage />
        ) : (
          <Navigate to="/" />
        )
      } />

      {/* Crear Evento (Pastor) */}
      <Route path="/pastor/eventos/nuevo" element={
        isAuthenticated && userRole === 'pastor' ? (
          <CreatePastorEventPage />
        ) : (
          <Navigate to="/" />
        )
      } />

      {/* Editar Evento (Pastor) */}
      <Route path="/pastor/eventos/:id/editar" element={
        isAuthenticated && userRole === 'pastor' ? (
          <EditPastorEventPage />
        ) : (
          <Navigate to="/" />
        )
      } />

      <Route path="/login" element={
        isAuthenticated ? <Navigate to="/" /> : <Login onLoginSuccess={handleLoginSuccess} initialMode="login" />
      } />

      <Route path="/registro" element={
        isAuthenticated ? <Navigate to="/" /> : <Login onLoginSuccess={handleLoginSuccess} initialMode="signup" />
      } />

      <Route path="/perfil" element={
        isAuthenticated && userEmail ? (
          <Profile userEmail={userEmail} onLogout={handleLogout} userRole={userRole} />
        ) : (
          <Navigate to="/login" />
        )
      } />

      {/* Admin Dashboard — Centro de Operaciones */}
      <Route path="/admin" element={
        isAuthenticated && canAccessAdmin ? (
          <AdminDashboard userRole={userRole} onLogout={handleLogout} />
        ) : (
          <Navigate to="/login" />
        )
      } />

      {/* Gestión de Unidades */}
      <Route path="/unidades" element={
        isAuthenticated && canAccessAdmin ? (
          <UnitsPage userRole={userRole} onLogout={handleLogout} />
        ) : (
          <Navigate to="/login" />
        )
      } />

      {/* Lista de Miembros Independiente */}
      <Route path="/miembros" element={
        isAuthenticated && canAccessAdmin ? (
          <MembersPage userRole={userRole} onLogout={handleLogout} />
        ) : (
          <Navigate to="/login" />
        )
      } />

      {/* Gestión de Usuarios */}
      <Route path="/admin/usuarios" element={
        isAuthenticated && userRole === 'admin' ? (
          <UsersPage />
        ) : (
          <Navigate to="/login" />
        )
      } />

      {/* Gestión de Peticiones de Oración */}
      <Route path="/admin/oracion" element={
        isAuthenticated && canAccessAdmin ? (
          <AdminPrayerPage />
        ) : (
          <Navigate to="/login" />
        )
      } />

      {/* Gestión de Eventos */}
      <Route path="/admin/eventos" element={
        isAuthenticated && canAccessAdmin ? (
          <AdminEventsPage />
        ) : (
          <Navigate to="/login" />
        )
      } />

      {/* Crear Evento */}
      <Route path="/admin/eventos/nuevo" element={
        isAuthenticated && canAccessAdmin ? (
          <CreateEventPage />
        ) : (
          <Navigate to="/login" />
        )
      } />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default App;
