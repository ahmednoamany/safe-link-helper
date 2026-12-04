import { ReactNode } from 'react';
import BottomNav from './BottomNav';

interface LayoutProps {
  children: ReactNode;
  showNav?: boolean;
}

const Layout = ({ children, showNav = true }: LayoutProps) => {
  return (
    <div className="min-h-[100dvh] bg-background">
      <div className="max-w-md mx-auto relative min-h-[100dvh]">
        <main>{children}</main>
        {showNav && <BottomNav />}
      </div>
    </div>
  );
};

export default Layout;
