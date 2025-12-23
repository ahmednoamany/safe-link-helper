import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

const SplashPage = () => {
  const navigate = useNavigate();
  const [isConnecting, setIsConnecting] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsConnecting(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  const handleGetStarted = () => {
    navigate('/home');
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-8 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-20 left-1/2 -translate-x-1/2">
        <ShieldCheck className="w-12 h-12 text-primary/30" />
      </div>

      {/* Main content */}
      <div className="flex flex-col items-center text-center slide-up">
        {/* Logo */}
        <div className="w-40 h-40 rounded-full border-4 border-primary/30 flex items-center justify-center mb-8 bg-card shadow-lg">
          <div className="w-24 h-24 bg-primary rounded-2xl flex items-center justify-center rotate-12 shadow-md">
            <svg
              viewBox="0 0 24 24"
              className="w-14 h-14 text-primary-foreground -rotate-12"
              fill="currentColor"
            >
              <path d="M19 3H5C3.89543 3 3 3.89543 3 5V19C3 20.1046 3.89543 21 5 21H19C20.1046 21 21 20.1046 21 19V5C21 3.89543 20.1046 3 19 3ZM13 17H11V13H7V11H11V7H13V11H17V13H13V17Z" />
            </svg>
          </div>
        </div>

        {/* App name */}
        <h1 className="text-4xl font-bold text-foreground mb-3">RescueLink</h1>
        <p className="text-muted-foreground text-lg mb-12">
          Reliable emergency help,<br />connected when you need it.
        </p>

        {/* Get Started Button */}
        <Button
          onClick={handleGetStarted}
          className="w-full max-w-xs h-14 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground text-lg font-semibold shadow-lg"
          disabled={isConnecting}
        >
          {isConnecting ? (
            <span className="flex items-center gap-2">
              <span className="connecting-spinner w-5 h-5" />
            </span>
          ) : (
            <>
              Get Started
              <ArrowRight className="w-5 h-5 ml-2" />
            </>
          )}
        </Button>
      </div>

      {/* Connecting indicator */}
      <div className="absolute bottom-24 left-1/2 -translate-x-1/2 flex flex-col items-center gap-4">
        {isConnecting && (
          <>
            <div className="connecting-spinner" />
            <span className="text-muted-foreground text-sm tracking-widest uppercase">
              Connecting...
            </span>
          </>
        )}
      </div>
    </div>
  );
};

export default SplashPage;
