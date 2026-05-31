import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Toaster } from 'sonner';
import Login from './pages/Login';
import LandingPage from './pages/LandingPage';
import Layout from './components/Layout';
import LandlordPortal from './pages/landlord/LandlordPortal';
import ManagerPortal from './pages/manager/ManagerPortal';
import CaretakerPortal from './pages/caretaker/CaretakerPortal';
import TenantPortal from './pages/tenant/TenantPortal';
import { Button } from './components/ui/button';

const ProtectedRoute = ({ children, allowedRoles }: { children: React.ReactNode; allowedRoles?: string[] }) => {
  const { user, profile, loading, signOut } = useAuth();

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-[#f7f5f0] text-[#1a1a18] font-serif text-2xl animate-pulse">Loading Makao...</div>;
  
  if (!user) return <Navigate to="/login" replace />;
  
  // Check approval status (except for landlords who are auto-approved)
  if (profile && !profile.is_approved && profile.role !== 'landlord') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#f7f5f0] p-4 text-center">
        <div className="mb-8 flex items-center text-5xl font-serif">
          <span className="text-[#1a1a18] font-bold">Mak</span>
          <span className="text-[#c9a84c] font-bold">ao</span>
        </div>
        <div className="bg-white p-12 rounded-[2.5rem] shadow-2xl max-w-lg space-y-6">
          <h1 className="text-3xl font-serif text-[#1a1a18]">Account Pending Approval</h1>
          <p className="text-black/60 leading-relaxed text-lg">
            Your account for the <strong className="text-[#c9a84c] uppercase tracking-wider">{profile.role}</strong> portal is currently being reviewed by the administrator. 
            You will be able to access your dashboard once approved.
          </p>
          <div className="pt-4">
            <Button onClick={() => signOut()} variant="outline" className="h-12 px-8 rounded-xl border-black/10">Sign Out</Button>
          </div>
        </div>
      </div>
    );
  }

  if (allowedRoles && profile && !allowedRoles.includes(profile.role)) {
    return <Navigate to={`/${profile.role}`} replace />;
  }

  return <>{children}</>;
};

function AppRoutes() {
  const { user, profile } = useAuth();

  return (
    <Routes>
      <Route path="/" element={!user ? <LandingPage /> : <Navigate to={`/${profile?.role || ''}`} replace />} />
      <Route path="/login" element={!user ? <Login /> : <Navigate to={`/${profile?.role || ''}`} replace />} />
      
      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route path="/landlord/*" element={<ProtectedRoute allowedRoles={['landlord']}><LandlordPortal /></ProtectedRoute>} />
        <Route path="/manager/*" element={<ProtectedRoute allowedRoles={['manager']}><ManagerPortal /></ProtectedRoute>} />
        <Route path="/caretaker/*" element={<ProtectedRoute allowedRoles={['caretaker']}><CaretakerPortal /></ProtectedRoute>} />
        <Route path="/tenant/*" element={<ProtectedRoute allowedRoles={['tenant']}><TenantPortal /></ProtectedRoute>} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
      <Toaster position="top-right" richColors />
    </AuthProvider>
  );
}

export default App;