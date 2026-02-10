import { Link, useLocation } from 'react-router-dom';
import { Home, Users, Shield, Settings } from 'lucide-react';

const BottomNav = () => {
  const location = useLocation();
  
  const navItems = [
    { path: '/home', icon: Home, label: 'Home' },
    { path: '/family-link', icon: Users, label: 'Family' },
    { path: '/medical-id', icon: Shield, label: 'Medical ID' },
    { path: '/settings', icon: Settings, label: 'Settings' },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border z-50">
      <div className="max-w-md mx-auto px-4">
        <div className="flex items-center justify-around py-2 relative">
          {navItems.slice(0, 2).map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center gap-1 py-2 px-4 transition-colors ${
                isActive(item.path)
                  ? 'text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="text-xs font-medium">{item.label}</span>
              {isActive(item.path) && (
                <span className="absolute bottom-0 w-1 h-1 bg-primary rounded-full" />
              )}
            </Link>
          ))}
          
          {/* SOS Button in center */}
          <Link
            to="/home"
            className="nav-sos-button w-14 h-14 flex items-center justify-center -mt-6 text-sm font-bold"
          >
            SOS
          </Link>
          
          {navItems.slice(2).map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center gap-1 py-2 px-4 transition-colors ${
                isActive(item.path)
                  ? 'text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="text-xs font-medium">{item.label}</span>
              {isActive(item.path) && (
                <span className="absolute bottom-0 w-1 h-1 bg-primary rounded-full" />
              )}
            </Link>
          ))}
        </div>
      </div>
      
      {/* Safe area padding for mobile */}
      <div className="h-safe-area-inset-bottom bg-card" />
    </nav>
  );
};

export default BottomNav;
