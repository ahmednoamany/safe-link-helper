import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client-safe';

export interface HistoryItem {
  id: string;
  type: 'sos' | 'fall' | 'inactivity' | 'manual';
  status: 'active' | 'responded' | 'resolved' | 'cancelled';
  latitude: number | null;
  longitude: number | null;
  incident_type: string | null;
  description: string | null;
  response_time_seconds: number | null;
  created_at: string;
  resolved_at: string | null;
}

export const useEmergencyHistory = () => {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    resolved: 0,
    avgResponseTime: 0,
  });

  const fetchHistory = useCallback(async () => {
    try {
      setLoading(true);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) return;

      const { data, error } = await supabase
        .from('emergency_incidents')
        .select('*')
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) {
        console.error('Error fetching history:', error);
        return;
      }

      const items: HistoryItem[] = (data || []).map(item => ({
        id: item.id,
        type: (item.incident_type as HistoryItem['type']) || 'sos',
        status: item.status as HistoryItem['status'],
        latitude: item.latitude,
        longitude: item.longitude,
        incident_type: item.incident_type,
        description: item.description,
        response_time_seconds: item.response_time_seconds,
        created_at: item.created_at,
        resolved_at: item.resolved_at,
      }));

      setHistory(items);

      // Calculate stats
      const resolved = items.filter(i => i.status === 'resolved').length;
      const responseTimes = items
        .filter(i => i.response_time_seconds)
        .map(i => i.response_time_seconds!);
      
      setStats({
        total: items.length,
        resolved,
        avgResponseTime: responseTimes.length > 0 
          ? Math.round(responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length)
          : 0,
      });
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const resolveIncident = useCallback(async (incidentId: string) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) return false;

      // Get the incident to calculate response time
      const incident = history.find(i => i.id === incidentId);
      if (!incident) return false;

      const responseTime = Math.round(
        (new Date().getTime() - new Date(incident.created_at).getTime()) / 1000
      );

      const { error } = await supabase
        .from('emergency_incidents')
        .update({
          status: 'resolved',
          resolved_at: new Date().toISOString(),
          response_time_seconds: responseTime,
        })
        .eq('id', incidentId);

      if (error) {
        console.error('Error resolving incident:', error);
        return false;
      }

      await fetchHistory();
      return true;
    } catch (error) {
      console.error('Error:', error);
      return false;
    }
  }, [history, fetchHistory]);

  const cancelIncident = useCallback(async (incidentId: string) => {
    try {
      const { error } = await supabase
        .from('emergency_incidents')
        .update({
          status: 'cancelled',
          resolved_at: new Date().toISOString(),
        })
        .eq('id', incidentId);

      if (error) {
        console.error('Error cancelling incident:', error);
        return false;
      }

      await fetchHistory();
      return true;
    } catch (error) {
      console.error('Error:', error);
      return false;
    }
  }, [fetchHistory]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  return {
    history,
    loading,
    stats,
    refetch: fetchHistory,
    resolveIncident,
    cancelIncident,
  };
};
