import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Bell, Phone, Plus, Heart } from 'lucide-react';
import Layout from '@/components/Layout';
import UserAvatar from '@/components/UserAvatar';
import { useApp } from '@/context/AppContext';

const MedicalIdPage = () => {
  const navigate = useNavigate();
  const { user, contacts, doctor } = useApp();

  const primaryContact = contacts.find((c) => c.isPrimary);
  const conditions = user.medicalConditions.split(', ').filter(Boolean);

  return (
    <Layout>
      <div className="page-container">
        {/* Header */}
        <div className="page-header justify-between">
          <h1 className="text-2xl font-bold text-foreground">Medical ID</h1>
          <button className="icon-button text-muted-foreground hover:text-foreground">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
              <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="2" />
              <text x="12" y="16" textAnchor="middle" fontSize="12" fill="currentColor">i</text>
            </svg>
          </button>
        </div>

        <div className="px-6 space-y-4">
          {/* User Card */}
          <div className="bg-card rounded-2xl p-4 shadow-sm flex items-center gap-4 fade-in">
            <UserAvatar 
              src={user.avatar} 
              name={user.fullName} 
              size="lg" 
              showOnlineStatus 
              isOnline 
            />
            <div className="flex-1">
              <h2 className="text-xl font-bold text-foreground">{user.fullName}</h2>
              <p className="text-muted-foreground text-sm">ID: {user.id}</p>
            </div>
            <button className="icon-button text-muted-foreground">
              <Bell className="w-5 h-5" />
            </button>
          </div>

          {/* Blood Type Card */}
          <div className="bg-card rounded-2xl p-4 shadow-sm fade-in" style={{ animationDelay: '0.1s' }}>
            <div className="flex justify-between items-center">
              <div>
                <p className="section-title mb-1">Blood Type</p>
                <p className="text-xl font-bold text-foreground">
                  {user.bloodType === 'O+' ? 'O Positive' : user.bloodType}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground uppercase tracking-wider">Status</p>
                <p className="text-2xl font-bold text-sos">A+</p>
              </div>
            </div>
          </div>

          {/* Primary Contact Card */}
          {primaryContact && (
            <div className="bg-card rounded-2xl p-4 shadow-sm fade-in" style={{ animationDelay: '0.15s' }}>
              <div className="flex justify-between items-start mb-2">
                <p className="section-title">Primary Contact</p>
                <span className="status-badge bg-primary/10 text-primary">
                  {primaryContact.relationship}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-foreground">{primaryContact.name}</h3>
                  <p className="text-muted-foreground text-sm">{primaryContact.phone}</p>
                </div>
                <button 
                  onClick={() => window.location.href = `tel:${primaryContact.phone}`}
                  className="call-button"
                >
                  <Phone className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {/* Doctor Card */}
          <div className="bg-card rounded-2xl p-4 shadow-sm fade-in" style={{ animationDelay: '0.2s' }}>
            <div className="flex justify-between items-start mb-2">
              <p className="section-title">Doctor</p>
              <span className="status-badge bg-primary/10 text-primary">
                {doctor.specialty}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-foreground">{doctor.name}</h3>
                <p className="text-muted-foreground text-sm">{doctor.hospital}</p>
              </div>
              <button className="icon-button bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground">
                <Plus className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Chronic Conditions */}
          <div className="bg-card rounded-2xl p-4 shadow-sm fade-in" style={{ animationDelay: '0.25s' }}>
            <p className="section-title mb-3">
              <Heart className="w-4 h-4 text-sos" />
              Chronic Conditions
            </p>
            <div className="flex flex-wrap gap-2">
              {conditions.length > 0 ? (
                conditions.map((condition, index) => (
                  <span
                    key={index}
                    className="px-4 py-2 bg-secondary rounded-full text-sm text-foreground"
                  >
                    {condition}
                  </span>
                ))
              ) : (
                <p className="text-muted-foreground text-sm">No conditions listed</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default MedicalIdPage;
