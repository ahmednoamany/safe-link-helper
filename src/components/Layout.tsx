import { ReactNode } from 'react';
import BottomNav from './BottomNav';

interface LayoutProps {
  children: ReactNode;
  showNav?: boolean;
}

const Layout = ({ children, showNav = true }: LayoutProps) => {
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-md mx-auto relative min-h-screen">
        <main>{children}</main>
        {showNav && <BottomNav />}
      </div>
    </div>
  );
};

export default Layout;
