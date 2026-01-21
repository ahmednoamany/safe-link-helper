import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client-safe';
import { useToast } from '@/hooks/use-toast';

export interface MedicalProfile {
  blood_type: string | null;
  allergies: string[];
  medications: string[];
  chronic_conditions: string[];
  emergency_notes: string | null;
  age: number | null;
  accessibility_mode: string;
}

const defaultProfile: MedicalProfile = {
  blood_type: null,
  allergies: [],
  medications: [],
  chronic_conditions: [],
  emergency_notes: null,
  age: null,
  accessibility_mode: 'standard',
};

export const useMedicalProfile = () => {
  const [profile, setProfile] = useState<MedicalProfile>(defaultProfile);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchProfile = useCallback(async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) return;

      const { data, error } = await supabase
        .from('profiles')
        .select('blood_type, allergies, medications, chronic_conditions, emergency_notes, age, accessibility_mode')
        .eq('user_id', session.user.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching medical profile:', error);
        return;
      }

      if (data) {
        setProfile({
          blood_type: data.blood_type,
          allergies: data.allergies || [],
          medications: data.medications || [],
          chronic_conditions: data.chronic_conditions || [],
          emergency_notes: data.emergency_notes,
          age: data.age,
          accessibility_mode: data.accessibility_mode || 'standard',
        });
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const updateProfile = useCallback(async (updates: Partial<MedicalProfile>) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) return false;

      const { error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('user_id', session.user.id);

      if (error) {
        console.error('Error updating medical profile:', error);
        toast({
          title: 'خطأ',
          description: 'فشل في تحديث الملف الطبي',
          variant: 'destructive',
        });
        return false;
      }

      setProfile(prev => ({ ...prev, ...updates }));
      toast({
        title: 'تم الحفظ',
        description: 'تم تحديث الملف الطبي بنجاح',
      });
      return true;
    } catch (error) {
      console.error('Error:', error);
      return false;
    }
  }, [toast]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  return {
    profile,
    loading,
    updateProfile,
    refetch: fetchProfile,
  };
};
