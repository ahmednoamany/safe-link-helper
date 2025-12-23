import { Phone } from 'lucide-react';
import UserAvatar from './UserAvatar';
import { EmergencyContact } from '@/context/AppContext';

interface ContactCardProps {
  contact: EmergencyContact;
  onCall?: () => void;
}

const ContactCard = ({ contact, onCall }: ContactCardProps) => {
  const handleCall = () => {
    if (onCall) {
      onCall();
    } else {
      window.location.href = `tel:${contact.phone}`;
    }
  };

  return (
    <div className="contact-card fade-in">
      <UserAvatar 
        src={contact.avatar} 
        name={contact.name} 
        size="md" 
        showOnlineStatus={contact.isPrimary}
        isOnline={true}
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-foreground truncate">{contact.name}</h3>
          {contact.relationship && (
            <span className="text-xs text-muted-foreground">({contact.relationship})</span>
          )}
        </div>
        {contact.isPrimary && (
          <p className="text-xs text-muted-foreground">
            ICE • Priority {contact.priority}
          </p>
        )}
        {!contact.isPrimary && (
          <p className="text-sm text-muted-foreground">{contact.relationship}</p>
        )}
      </div>
      <button onClick={handleCall} className="call-button">
        <Phone className="w-5 h-5" />
      </button>
    </div>
  );
};

export default ContactCard;
