import React, { createContext, useContext, useState, ReactNode, useEffect, useCallback, useMemo } from 'react';
import { supabase } from '@/integrations/supabase/client-safe';

export interface UserProfile {
  id: string;
  fullName: string;
  phoneNumber: string;
  age: number;
  bloodType: string;
  avatar: string;
  medicalConditions: string;
  preferredLanguage: string;
  emergencyAlerts: boolean;
}

export interface EmergencyContact {
  id: string;
  name: string;
  relationship: string;
  phone: string;
  avatar: string;
  isPrimary: boolean;
  priority: number;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  hospital: string;
}

interface AppContextType {
  user: UserProfile;
  setUser: (user: UserProfile) => void;
  contacts: EmergencyContact[];
  setContacts: (contacts: EmergencyContact[]) => void;
  doctor: Doctor;
  setDoctor: (doctor: Doctor) => void;
  isEmergencyActive: boolean;
  setIsEmergencyActive: (active: boolean) => void;
  emergencyStartTime: Date | null;
  setEmergencyStartTime: (time: Date | null) => void;
  language: 'en' | 'ar';
  setLanguage: (lang: 'en' | 'ar') => void;
  loadUserProfile: () => Promise<void>;
}

const defaultUser: UserProfile = {
  id: '#89201-JKL',
  fullName: 'Ahmed Noamany',
  phoneNumber: '+1 (555) 012-3456',
  age: 32,
  bloodType: 'O+',
  avatar: '',
  medicalConditions: 'Type 2 Diabetes, Hypertension',
  preferredLanguage: 'English (US)',
  emergencyAlerts: true,
};

const defaultContacts: EmergencyContact[] = [
  {
    id: '1',
    name: 'Sarah Smith',
    relationship: 'Wife',
    phone: '+1 (555) 123-4567',
    avatar: '',
    isPrimary: true,
    priority: 1,
  },
  {
    id: '2',
    name: 'Dr. Mike Ross',
    relationship: 'Family Doctor',
    phone: '+1 (555) 234-5678',
    avatar: '',
    isPrimary: false,
    priority: 2,
  },
];

const defaultDoctor: Doctor = {
  id: '1',
  name: 'Dr. Emily Chen',
  specialty: 'Cardiologist',
  hospital: 'City Hospital',
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile>(defaultUser);
  const [contacts, setContacts] = useState<EmergencyContact[]>(defaultContacts);
  const [doctor, setDoctor] = useState<Doctor>(defaultDoctor);
  const [isEmergencyActive, setIsEmergencyActive] = useState(false);
  const [emergencyStartTime, setEmergencyStartTime] = useState<Date | null>(null);
  const [language, setLanguage] = useState<'en' | 'ar'>('en');

  const loadUserProfile = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) return;

    const { data: profile } = await supabase
      .from('profiles')
      .select('id, full_name, phone, avatar_url, language, age, blood_type, chronic_conditions')
      .eq('user_id', session.user.id)
      .single();

    if (profile) {
      setUser(prev => ({
        ...prev,
        id: profile.id,
        fullName: profile.full_name || prev.fullName,
        phoneNumber: profile.phone || prev.phoneNumber,
        avatar: profile.avatar_url || prev.avatar,
        preferredLanguage: profile.language || prev.preferredLanguage,
        age: typeof profile.age === 'number' ? profile.age : prev.age,
        bloodType: profile.blood_type || prev.bloodType,
        medicalConditions: Array.isArray(profile.chronic_conditions)
          ? profile.chronic_conditions.filter(Boolean).join(', ')
          : prev.medicalConditions,
      }));
      if (profile.language === 'ar') {
        setLanguage('ar');
      }
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user && mounted) {
        // Debounce the profile load
        const timer = setTimeout(loadUserProfile, 100);
        return () => clearTimeout(timer);
      }
    });

    // Initial load with slight delay to prevent race conditions
    const initTimer = setTimeout(loadUserProfile, 50);

    return () => {
      mounted = false;
      clearTimeout(initTimer);
      subscription.unsubscribe();
    };
  }, [loadUserProfile]);

  const value = useMemo(() => ({
    user,
    setUser,
    contacts,
    setContacts,
    doctor,
    setDoctor,
    isEmergencyActive,
    setIsEmergencyActive,
    emergencyStartTime,
    setEmergencyStartTime,
    language,
    setLanguage,
    loadUserProfile,
  }), [user, contacts, doctor, isEmergencyActive, emergencyStartTime, language, loadUserProfile]);

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};
