import { User } from 'lucide-react';

interface AvatarProps {
  src?: string;
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showOnlineStatus?: boolean;
  isOnline?: boolean;
}

const sizeClasses = {
  sm: 'w-10 h-10',
  md: 'w-14 h-14',
  lg: 'w-20 h-20',
  xl: 'w-28 h-28',
};

const UserAvatar = ({ src, name, size = 'md', showOnlineStatus = false, isOnline = true }: AvatarProps) => {
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="relative">
      <div
        className={`${sizeClasses[size]} rounded-full bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center overflow-hidden border-2 border-card shadow-sm`}
      >
        {src ? (
          <img src={src} alt={name} className="w-full h-full object-cover" />
        ) : (
          <span className="text-primary font-semibold text-lg">{initials}</span>
        )}
      </div>
      {showOnlineStatus && (
        <span
          className={`absolute bottom-0 right-0 w-4 h-4 rounded-full border-2 border-card ${
            isOnline ? 'bg-success' : 'bg-muted-foreground'
          }`}
        />
      )}
    </div>
  );
};

export default UserAvatar;
