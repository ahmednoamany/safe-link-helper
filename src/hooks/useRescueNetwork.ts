import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client-safe';
import { useToast } from '@/hooks/use-toast';

export interface RescueNode {
  id: string;
  user_id: string;
  is_available: boolean;
  latitude: number | null;
  longitude: number | null;
  skills: string[];
  certifications: string[];
  rating: number;
  total_rescues: number;
  last_active: string;
  distance?: number;
  profile?: {
    full_name: string;
    avatar_url: string;
  };
}

export interface EmergencyIncident {
  id: string;
  user_id: string;
  status: 'active' | 'responded' | 'resolved' | 'cancelled';
  latitude: number | null;
  longitude: number | null;
  incident_type: string | null;
  description: string | null;
  responder_id: string | null;
  response_time_seconds: number | null;
  created_at: string;
  resolved_at: string | null;
}

export const useRescueNetwork = () => {
  const [nearbyRescuers, setNearbyRescuers] = useState<RescueNode[]>([]);
  const [myRescuerProfile, setMyRescuerProfile] = useState<RescueNode | null>(null);
  const [activeIncident, setActiveIncident] = useState<EmergencyIncident | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const fetchNearbyRescuers = useCallback(async (lat: number, lng: number, radiusKm: number = 5) => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase
        .from('rescue_nodes')
        .select('*')
        .eq('is_available', true);

      if (error) {
        console.error('Error fetching rescuers:', error);
        return [];
      }

      // Calculate distance and filter by radius
      const rescuersWithDistance = (data || [])
        .map(rescuer => {
          if (!rescuer.latitude || !rescuer.longitude) return null;
          
          const distance = calculateDistance(
            lat, lng,
            rescuer.latitude, rescuer.longitude
          );
          
          if (distance <= radiusKm) {
            return { ...rescuer, distance };
          }
          return null;
        })
        .filter(Boolean) as RescueNode[];

      // Sort by distance
      rescuersWithDistance.sort((a, b) => (a.distance || 0) - (b.distance || 0));
      
      setNearbyRescuers(rescuersWithDistance);
      return rescuersWithDistance;
    } catch (error) {
      console.error('Error:', error);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const registerAsRescuer = useCallback(async (data: {
    skills?: string[];
    certifications?: string[];
    latitude?: number;
    longitude?: number;
  }) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) return false;

      const { error } = await supabase
        .from('rescue_nodes')
        .upsert({
          user_id: session.user.id,
          is_available: true,
          skills: data.skills || [],
          certifications: data.certifications || [],
          latitude: data.latitude,
          longitude: data.longitude,
          last_active: new Date().toISOString(),
        }, {
          onConflict: 'user_id',
        });

      if (error) {
        console.error('Error registering as rescuer:', error);
        toast({
          title: 'خطأ',
          description: 'فشل في التسجيل كمنقذ',
          variant: 'destructive',
        });
        return false;
      }

      toast({
        title: '✅ تم التسجيل',
        description: 'أنت الآن منقذ معتمد!',
      });
      
      await fetchMyRescuerProfile();
      return true;
    } catch (error) {
      console.error('Error:', error);
      return false;
    }
  }, [toast]);

  const fetchMyRescuerProfile = useCallback(async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) return;

      const { data, error } = await supabase
        .from('rescue_nodes')
        .select('*')
        .eq('user_id', session.user.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching rescuer profile:', error);
        return;
      }

      setMyRescuerProfile(data);
    } catch (error) {
      console.error('Error:', error);
    }
  }, []);

  const toggleAvailability = useCallback(async (available: boolean) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) return false;

      const { error } = await supabase
        .from('rescue_nodes')
        .update({ 
          is_available: available,
          last_active: new Date().toISOString(),
        })
        .eq('user_id', session.user.id);

      if (error) {
        console.error('Error updating availability:', error);
        return false;
      }

      setMyRescuerProfile(prev => prev ? { ...prev, is_available: available } : null);
      
      toast({
        title: available ? '🟢 أنت متاح الآن' : '🔴 أنت غير متاح',
        description: available ? 'يمكنك استقبال طلبات المساعدة' : 'لن تستقبل طلبات مساعدة',
      });
      
      return true;
    } catch (error) {
      console.error('Error:', error);
      return false;
    }
  }, [toast]);

  const createIncident = useCallback(async (data: {
    latitude?: number;
    longitude?: number;
    incident_type?: string;
    description?: string;
  }) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) return null;

      const { data: incident, error } = await supabase
        .from('emergency_incidents')
        .insert({
          user_id: session.user.id,
          status: 'active',
          latitude: data.latitude,
          longitude: data.longitude,
          incident_type: data.incident_type || 'sos',
          description: data.description,
        })
        .select()
        .single();

      if (error) {
        console.error('Error creating incident:', error);
        return null;
      }

      setActiveIncident(incident as EmergencyIncident);
      return incident;
    } catch (error) {
      console.error('Error:', error);
      return null;
    }
  }, []);

  const respondToIncident = useCallback(async (incidentId: string) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) return false;

      const { error } = await supabase
        .from('emergency_incidents')
        .update({
          responder_id: session.user.id,
          status: 'responded',
        })
        .eq('id', incidentId);

      if (error) {
        console.error('Error responding to incident:', error);
        return false;
      }

      toast({
        title: '🚨 تم الاستجابة',
        description: 'أنت في طريقك للمساعدة',
      });
      
      return true;
    } catch (error) {
      console.error('Error:', error);
      return false;
    }
  }, [toast]);

  // Subscribe to realtime incident updates
  useEffect(() => {
    const channel = supabase
      .channel('emergency-incidents')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'emergency_incidents',
        },
        (payload) => {
          console.log('Incident update:', payload);
          if (payload.new && (payload.new as EmergencyIncident).status === 'active') {
            toast({
              title: '🆘 حالة طوارئ قريبة!',
              description: 'شخص بالقرب منك يحتاج مساعدة',
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [toast]);

  useEffect(() => {
    fetchMyRescuerProfile();
  }, [fetchMyRescuerProfile]);

  return {
    nearbyRescuers,
    myRescuerProfile,
    activeIncident,
    loading,
    fetchNearbyRescuers,
    registerAsRescuer,
    toggleAvailability,
    createIncident,
    respondToIncident,
  };
};

// Haversine formula to calculate distance between two points
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg: number): number {
  return deg * (Math.PI / 180);
}
