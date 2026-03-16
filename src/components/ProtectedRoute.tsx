import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client-safe';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);
  const location = useLocation();

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        setIsAuthenticated(true);
        const { data: profile } = await supabase
          .from('profiles')
          .select('user_role')
          .eq('user_id', session.user.id)
          .single();
        setUserRole(profile?.user_role || 'patient');
      } else {
        setIsAuthenticated(false);
      }
      setLoading(false);
    };

    checkAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      setIsAuthenticated(!!session?.user);
      if (session?.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('user_role')
          .eq('user_id', session.user.id)
          .single();
        setUserRole(profile?.user_role || 'patient');
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }

  // Hospital users: force redirect to hospital dashboard from patient pages
  const patientPages = ['/home', '/medical-id', '/medical-profile', '/contacts', '/family-link', '/pill-scanner', '/safety', '/emergency'];
  if (userRole === 'hospital' && patientPages.some(p => location.pathname.startsWith(p))) {
    return <Navigate to="/hospital-dashboard" replace />;
  }

  // Patient users: block access to hospital dashboard
  if (userRole === 'patient' && location.pathname === '/hospital-dashboard') {
    return <Navigate to="/home" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
