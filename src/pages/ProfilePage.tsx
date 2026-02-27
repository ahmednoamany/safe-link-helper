import { useNavigate } from 'react-router-dom';
import { Settings, ChevronRight, User, Bell, Shield, HelpCircle, LogOut, Pencil, CreditCard } from 'lucide-react';
import Layout from '@/components/Layout';
import UserAvatar from '@/components/UserAvatar';
import { useApp } from '@/context/AppContext';
import { supabase } from '@/integrations/supabase/client-safe';
import { useToast } from '@/hooks/use-toast';

const ProfilePage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useApp();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast({
      title: "تم تسجيل الخروج",
      description: "تم تسجيل خروجك بنجاح",
    });
    navigate('/auth');
  };
  const menuItems = [{
    icon: Pencil,
    label: 'Edit Profile',
    path: '/edit-profile'
  }, {
    icon: User,
    label: 'Medical ID',
    path: '/medical-id'
  }, {
    icon: CreditCard,
    label: 'Manage Subscription',
    path: '/premium'
  }, {
    icon: Settings,
    label: 'Settings',
    path: '/settings'
  }, {
    icon: Shield,
    label: 'Privacy & Security',
    path: '/privacy'
  }, {
    icon: HelpCircle,
    label: 'Help & Support',
    path: '/settings'
  }];
  return <Layout>
      <div className="page-container px-6 pt-8">
        {/* Profile Header */}
        <div className="flex flex-col items-center mb-8 fade-in">
          <UserAvatar src={user.avatar} name={user.fullName} size="xl" showOnlineStatus isOnline />
          <h1 className="text-2xl font-bold text-foreground mt-4">{user.fullName}</h1>
          <p className="text-muted-foreground text-center">{user.phoneNumber}</p>
          <p className="text-sm text-muted-foreground mt-1">ID: {user.id}</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-3 mb-6 fade-in" style={{
        animationDelay: '0.1s'
      }}>
          <div className="bg-card rounded-2xl p-4 text-center shadow-sm">
            <p className="text-2xl font-bold text-primary">{user.bloodType}</p>
            <p className="text-xs text-muted-foreground">Blood Type</p>
          </div>
          <div className="bg-card rounded-2xl p-4 text-center shadow-sm">
            <p className="text-2xl font-bold text-foreground">{user.age}</p>
            <p className="text-xs text-muted-foreground">Age</p>
          </div>
          <div className="bg-card rounded-2xl p-4 text-center shadow-sm">
            <p className="text-2xl font-bold text-success">Active</p>
            <p className="text-xs text-muted-foreground">Status</p>
          </div>
        </div>

        {/* Menu Items */}
        <div className="bg-card rounded-2xl shadow-sm overflow-hidden fade-in" style={{
        animationDelay: '0.2s'
      }}>
          {menuItems.map((item, index) => <button key={index} onClick={() => navigate(item.path)} className="w-full flex items-center gap-4 p-4 hover:bg-secondary/50 transition-colors border-b border-border last:border-b-0">
              <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
                <item.icon className="w-5 h-5 text-primary" />
              </div>
              <span className="flex-1 text-left font-medium text-foreground">{item.label}</span>
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            </button>)}
        </div>

        {/* Logout Button */}
        <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 mt-6 py-4 text-sos font-medium hover:bg-sos/10 rounded-2xl transition-colors fade-in" style={{
        animationDelay: '0.3s'
      }}>
          <LogOut className="w-5 h-5" />
          Log Out
        </button>
      </div>
    </Layout>;
};
export default ProfilePage;