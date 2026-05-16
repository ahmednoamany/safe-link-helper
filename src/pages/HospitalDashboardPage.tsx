import { useState, useEffect, useRef, useCallback, useMemo, memo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Phone, Users, Clock, MapPin, Heart, AlertTriangle,
  CheckCircle, Activity, Droplets, Pill, ShieldAlert, ChevronRight,
  Radio, BellRing, RefreshCw, Volume2, VolumeX, LogOut,
  CreditCard, FileText, ExternalLink, Filter,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client-safe';
import { useToast } from '@/hooks/use-toast';

interface IncidentRow {
  id: string;
  user_id: string;
  latitude: number | null;
  longitude: number | null;
  status: string;
  incident_type: string | null;
  description: string | null;
  created_at: string;
  patient_name: string;
  blood_type: string | null;
  allergies: string[] | null;
  chronic_conditions: string[] | null;
  national_id: string | null;
  phone: string | null;
  city: string | null;
}

interface EmergencyContactRow {
  id: string;
  name: string;
  phone: string;
  relationship: string;
}

interface MedicalDocRow {
  id: string;
  file_name: string;
  file_type: string;
  storage_path: string;
  created_at: string;
}

const EGYPTIAN_CITIES = [
  "الكل", "القاهرة", "الإسكندرية", "الجيزة", "قنا", "المنيا", "أسيوط", "سوهاج",
  "الأقصر", "أسوان", "البحر الأحمر", "بني سويف", "الفيوم", "المنوفية",
  "الغربية", "الشرقية", "الدقهلية", "كفر الشيخ", "دمياط", "بورسعيد",
  "الإسماعيلية", "السويس",
];

// Continuous siren using Web Audio API
class SirenController {
  private ctx: AudioContext | null = null;
  private osc: OscillatorNode | null = null;
  private gain: GainNode | null = null;
  private interval: ReturnType<typeof setInterval> | null = null;

  start() {
    if (this.ctx) return;
    try {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.osc = this.ctx.createOscillator();
      this.gain = this.ctx.createGain();
      this.osc.connect(this.gain);
      this.gain.connect(this.ctx.destination);
      this.osc.type = 'sawtooth';
      this.gain.gain.setValueAtTime(0.25, this.ctx.currentTime);
      this.osc.frequency.setValueAtTime(600, this.ctx.currentTime);
      this.osc.start();
      // Sweep frequency continuously
      this.interval = setInterval(() => {
        if (!this.ctx || !this.osc) return;
        const t = this.ctx.currentTime;
        this.osc.frequency.setValueAtTime(600, t);
        this.osc.frequency.linearRampToValueAtTime(1200, t + 0.5);
        this.osc.frequency.linearRampToValueAtTime(600, t + 1);
      }, 1000);
    } catch (e) {
      console.warn('Siren failed:', e);
    }
  }

  stop() {
    if (this.interval) { clearInterval(this.interval); this.interval = null; }
    if (this.osc) { try { this.osc.stop(); } catch {} this.osc = null; }
    if (this.gain) { this.gain.disconnect(); this.gain = null; }
    if (this.ctx) { this.ctx.close(); this.ctx = null; }
  }
}

// Self-ticking elapsed timer — only this tiny component re-renders every second
const ElapsedTimer = memo(({ createdAt, className }: { createdAt: string; className?: string }) => {
  const computed = () => {
    const created = new Date(createdAt).getTime();
    if (!Number.isFinite(created)) return '00:00:00';
    const total = Math.floor(Math.max(0, Date.now() - created) / 1000);
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${pad(h)}:${pad(m)}:${pad(s)}`;
  };
  const [label, setLabel] = useState(computed);
  useEffect(() => {
    setLabel(computed());
    const id = setInterval(() => setLabel(computed()), 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [createdAt]);
  return <span className={className}>{label}</span>;
});
ElapsedTimer.displayName = 'ElapsedTimer';

const HospitalDashboardPage = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [selectedCall, setSelectedCall] = useState<IncidentRow | null>(null);
  const [incidents, setIncidents] = useState<IncidentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [sirenEnabled, setSirenEnabled] = useState(true);
  const [cityFilter, setCityFilter] = useState("الكل");
  const [showFilterDialog, setShowFilterDialog] = useState(false);
  const [patientContacts, setPatientContacts] = useState<EmergencyContactRow[]>([]);
  const [patientDocs, setPatientDocs] = useState<MedicalDocRow[]>([]);
  const [showDocsDialog, setShowDocsDialog] = useState(false);
  const prevActiveCountRef = useRef(0);
  const sirenRef = useRef(new SirenController());

  // Acknowledged incidents to stop siren for
  const [acknowledgedIds, setAcknowledgedIds] = useState<Set<string>>(new Set());

  const fetchIncidents = useCallback(async () => {
    console.log('[Dashboard] Fetching incidents via RPC...');
    setLoading(true);
    const { data, error } = await supabase.rpc('get_active_incidents_with_profiles');
    if (error) {
      console.error('[Dashboard] Error fetching incidents:', error);
      toast({ title: 'خطأ', description: 'فشل في تحميل البيانات', variant: 'destructive' });
    } else {
      console.log('[Dashboard] Fetched incidents:', data?.length ?? 0);
      const newIncidents = (data as IncidentRow[]) ?? [];
      const newActive = newIncidents.filter(i => i.status === 'active').length;
      const unacknowledged = newIncidents.filter(i => i.status === 'active' && !acknowledgedIds.has(i.id));
      if (sirenEnabled && unacknowledged.length > 0 && newActive > prevActiveCountRef.current) {
        sirenRef.current.start();
      }
      prevActiveCountRef.current = newActive;
      setIncidents(newIncidents);
    }
    setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [acknowledgedIds, sirenEnabled, toast]);

  // Keep selectedCall in sync with incidents
  useEffect(() => {
    if (selectedCall) {
      const updated = incidents.find(i => i.id === selectedCall.id);
      if (updated && updated !== selectedCall) setSelectedCall(updated);
      else if (!updated) setSelectedCall(null);
    }
  }, [incidents]);

  // Initial fetch
  useEffect(() => { fetchIncidents(); }, [fetchIncidents]);

  // Realtime listener — stable, no dependency on fetchIncidents to avoid re-subscribing
  useEffect(() => {
    console.log('[Dashboard] Setting up realtime listener...');
    const channel = supabase
      .channel('hospital-dashboard-incidents')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'emergency_incidents' },
        (payload) => {
          console.log('[Dashboard] Realtime INSERT received:', payload.new);
          // Hard re-fetch to get full data with profiles
          fetchIncidents();
          toast({ title: '🆘 بلاغ جديد!', description: 'تم استقبال بلاغ طوارئ جديد' });
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'emergency_incidents' },
        (payload) => {
          // Patch state in place — no re-fetch, no profile join needed for status/responder changes
          const updated = payload.new as Partial<IncidentRow> & { id: string };
          setIncidents(prev => prev.map(i => i.id === updated.id ? { ...i, ...updated } : i));
        }
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'emergency_incidents' },
        (payload) => {
          const removed = payload.old as { id: string };
          setIncidents(prev => prev.filter(i => i.id !== removed.id));
        }
      )
      .subscribe((status) => {
        console.log('[Dashboard] Realtime channel status:', status);
      });

    return () => { supabase.removeChannel(channel); };
  }, []); // stable — fetchIncidents is called via closure

  // Cleanup siren on unmount
  useEffect(() => {
    return () => sirenRef.current.stop();
  }, []);

  // Fetch patient's emergency contacts when a call is selected (using security definer function)
  useEffect(() => {
    if (!selectedCall) { setPatientContacts([]); return; }
    const fetchContacts = async () => {
      const { data, error } = await supabase.rpc('get_patient_contacts', { patient_user_id: selectedCall.user_id });
      if (error) console.error('[Dashboard] Error fetching patient contacts:', error);
      setPatientContacts((data as EmergencyContactRow[]) ?? []);
    };
    fetchContacts();
  }, [selectedCall?.user_id]);

  const getElapsed = (createdAt: string) => {
    const created = new Date(createdAt).getTime();
    if (!Number.isFinite(created)) return '00:00:00';
    const diff = Math.max(0, Date.now() - created);
    const total = Math.floor(diff / 1000);
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${pad(h)}:${pad(m)}:${pad(s)}`;
  };

  const [, setTick] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => setTick(t => t + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  const handleSelectCall = (call: IncidentRow) => {
    setSelectedCall(call);
  };

  const handleAcknowledge = (call: IncidentRow) => {
    sirenRef.current.stop();
    setAcknowledgedIds(prev => new Set(prev).add(call.id));
    toast({ title: '✅ تم الاعتراف', description: `تم الاعتراف بحالة ${call.patient_name}` });
  };

  const handleAcceptCase = async (call: IncidentRow) => {
    sirenRef.current.stop();
    setAcknowledgedIds(prev => new Set(prev).add(call.id));
    const { error } = await supabase.rpc('accept_emergency_case', { incident_id: call.id });
    if (error) {
      toast({ title: 'خطأ', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: '✅ تم قبول الحالة', description: `تم تعيينك للحالة: ${call.patient_name}` });
      fetchIncidents();
    }
  };

  const handleTrackLocation = (call: IncidentRow) => {
    if (call.latitude && call.longitude) {
      window.open(`https://www.google.com/maps?q=${call.latitude},${call.longitude}`, '_blank');
    } else {
      toast({ title: 'تنبيه', description: 'الموقع غير متوفر لهذا المريض', variant: 'destructive' });
    }
  };

  const handleViewDocs = async (call: IncidentRow) => {
    const { data } = await supabase
      .from('medical_documents')
      .select('id, file_name, file_type, storage_path, created_at')
      .eq('user_id', call.user_id);
    setPatientDocs((data as MedicalDocRow[]) ?? []);
    setShowDocsDialog(true);
  };

  const handleLogout = async () => {
    sirenRef.current.stop();
    await supabase.auth.signOut();
    navigate('/auth');
  };

  // Filter incidents by city
  const filteredIncidents = cityFilter === 'الكل'
    ? incidents
    : incidents.filter(i => i.city === cityFilter);

  const activeCount = filteredIncidents.filter(c => c.status === 'active').length;
  const respondedCount = filteredIncidents.filter(c => c.status === 'responded').length;

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      {/* Top Bar */}
      <header className="h-14 bg-primary text-primary-foreground flex items-center justify-between px-4 shrink-0 shadow-md z-20">
        <div className="flex items-center gap-3">
          <ShieldAlert className="w-6 h-6" />
          <h1 className="text-base font-bold tracking-tight">RescueLink — مركز القيادة</h1>
        </div>
        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost" size="icon"
            className="text-primary-foreground h-8 w-8"
            onClick={() => setShowFilterDialog(true)}
            title="فلتر المنطقة"
          >
            <Filter className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost" size="icon"
            className="text-primary-foreground h-8 w-8"
            onClick={() => {
              setSirenEnabled(!sirenEnabled);
              if (sirenEnabled) sirenRef.current.stop();
            }}
            title={sirenEnabled ? 'كتم الصافرة' : 'تفعيل الصافرة'}
          >
            {sirenEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </Button>
          <Button variant="ghost" size="icon" className="text-primary-foreground h-8 w-8" onClick={fetchIncidents}>
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
          <Badge variant="outline" className="border-primary-foreground/30 text-primary-foreground gap-1 text-xs px-2 py-0.5">
            <Radio className="w-3 h-3 animate-pulse" /> Live
          </Badge>
          <Badge className="bg-destructive text-destructive-foreground gap-1 text-xs px-2 py-0.5">
            {activeCount} نشط
          </Badge>
          <Button variant="ghost" size="icon" className="text-primary-foreground h-8 w-8" onClick={handleLogout}>
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </header>

      {/* Stats Bar */}
      <div className="h-10 bg-muted/50 border-b flex items-center justify-around px-4 shrink-0">
        <div className="flex items-center gap-1.5 text-xs">
          <span className="w-2 h-2 rounded-full bg-destructive animate-pulse" />
          <span className="font-semibold text-destructive">{activeCount}</span>
          <span className="text-muted-foreground">حالة نشطة</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs">
          <span className="w-2 h-2 rounded-full bg-warning" />
          <span className="font-semibold text-warning">{respondedCount}</span>
          <span className="text-muted-foreground">تمت الاستجابة</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs">
          <span className="w-2 h-2 rounded-full bg-success" />
          <span className="font-semibold text-foreground">{filteredIncidents.length}</span>
          <span className="text-muted-foreground">إجمالي</span>
        </div>
        {cityFilter !== 'الكل' && (
          <Badge variant="secondary" className="text-xs gap-1 px-2">
            <MapPin className="w-3 h-3" /> {cityFilter}
          </Badge>
        )}
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar — Incident Feed */}
        <aside className="w-full sm:w-80 lg:w-96 border-r bg-card flex flex-col shrink-0 overflow-hidden">
          <div className="px-4 py-3 border-b bg-muted/50">
            <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Activity className="w-4 h-4 text-destructive" /> بلاغات الطوارئ الواردة
            </h2>
          </div>
          <ScrollArea className="flex-1">
            <div className="p-2 space-y-1.5">
              {filteredIncidents.length === 0 && !loading && (
                <p className="text-center text-sm text-muted-foreground py-8">لا توجد حالات طوارئ حالياً</p>
              )}
              {filteredIncidents.map((call) => (
                <button
                  key={call.id}
                  onClick={() => handleSelectCall(call)}
                  className={`w-full text-right rounded-xl p-3 transition-all border ${
                    selectedCall?.id === call.id
                      ? 'bg-primary/10 border-primary shadow-sm'
                      : call.status === 'active'
                      ? 'bg-destructive/5 border-destructive/20 hover:bg-destructive/10 animate-pulse'
                      : 'bg-card border-transparent hover:bg-muted/50'
                  }`}
                >
                  <div className="flex items-start justify-between mb-1.5">
                    <Badge variant={call.status === 'active' ? 'destructive' : 'secondary'} className="text-[10px] px-1.5 py-0">
                      {call.status === 'active' ? '🔴 نشط' : call.status === 'responded' ? '🟡 استجابة' : '✅ مُنتهي'}
                    </Badge>
                    <span className="font-semibold text-sm text-foreground">{call.patient_name}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {getElapsed(call.created_at)}
                      </span>
                      {call.city && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> {call.city}
                        </span>
                      )}
                    </div>
                    <span className="text-destructive font-medium">{call.incident_type ?? 'طوارئ'}</span>
                  </div>
                  {call.national_id && (
                    <p className="text-[10px] text-muted-foreground mt-1 flex items-center gap-1 justify-end">
                      <CreditCard className="w-3 h-3" /> {call.national_id}
                    </p>
                  )}
                </button>
              ))}
            </div>
          </ScrollArea>
        </aside>

        {/* Right Panel — Patient Details */}
        <main className="flex-1 flex flex-col overflow-hidden bg-muted/20">
          {selectedCall ? (
            <>
              {/* Patient Header */}
              <div className="px-4 py-3 border-b bg-destructive/5 shrink-0">
                <div className="flex items-center justify-between">
                  <Badge variant="destructive" className="gap-1">
                    <Clock className="w-3 h-3" /> {getElapsed(selectedCall.created_at)}
                  </Badge>
                  <h2 className="font-bold text-foreground text-right text-lg">{selectedCall.patient_name}</h2>
                </div>
                <p className="text-xs text-muted-foreground text-right mt-1">{selectedCall.description ?? 'بلاغ طوارئ SOS'}</p>
              </div>

              <ScrollArea className="flex-1">
                <div className="p-4 space-y-4">
                  {/* National ID Card */}
                  {selectedCall.national_id && (
                    <Card className="border-warning/30 bg-warning/5">
                      <CardContent className="pt-4">
                        <div className="flex items-center justify-between">
                          <Badge className="bg-warning text-warning-foreground font-mono text-sm px-3">
                            {selectedCall.national_id}
                          </Badge>
                          <div className="flex items-center gap-2 font-medium text-sm">
                            <span>الرقم القومي</span>
                            <CreditCard className="w-4 h-4 text-warning" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Medical ID */}
                  <Card className="border-primary/20">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm flex items-center gap-2 text-primary">
                        <Heart className="w-4 h-4" /> الهوية الطبية
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center justify-between p-2.5 bg-destructive/5 rounded-lg">
                        <Badge variant="destructive" className="text-sm font-bold px-3">
                          {selectedCall.blood_type ?? 'غير محدد'}
                        </Badge>
                        <div className="flex items-center gap-2 text-sm font-medium">
                          <span>فصيلة الدم</span>
                          <Droplets className="w-4 h-4 text-destructive" />
                        </div>
                      </div>
                      {selectedCall.phone && (
                        <div className="flex items-center justify-between p-2.5 bg-primary/5 rounded-lg">
                          <a href={`tel:${selectedCall.phone}`} className="text-sm font-mono text-primary hover:underline">
                            {selectedCall.phone}
                          </a>
                          <div className="flex items-center gap-2 text-sm font-medium">
                            <span>هاتف المريض</span>
                            <Phone className="w-4 h-4 text-primary" />
                          </div>
                        </div>
                      )}
                      <div className="p-2.5 bg-orange-500/5 rounded-lg">
                        <div className="flex items-center gap-2 text-sm font-medium mb-2 justify-end">
                          <span>الحساسية</span>
                          <AlertTriangle className="w-4 h-4 text-orange-500" />
                        </div>
                        <div className="flex flex-wrap gap-1.5 justify-end">
                          {(selectedCall.allergies?.length ?? 0) > 0 ? (
                            selectedCall.allergies!.map((a, i) => (
                              <Badge key={i} variant="outline" className="text-xs border-orange-500/30 text-orange-500">{a}</Badge>
                            ))
                          ) : (
                            <span className="text-xs text-muted-foreground">لا توجد حساسية مسجلة</span>
                          )}
                        </div>
                      </div>
                      <div className="p-2.5 bg-primary/5 rounded-lg">
                        <div className="flex items-center gap-2 text-sm font-medium mb-2 justify-end">
                          <span>الأمراض المزمنة</span>
                          <Pill className="w-4 h-4 text-primary" />
                        </div>
                        <div className="flex flex-wrap gap-1.5 justify-end">
                          {(selectedCall.chronic_conditions?.length ?? 0) > 0 ? (
                            selectedCall.chronic_conditions!.map((c, i) => (
                              <Badge key={i} variant="outline" className="text-xs border-primary/30 text-primary">{c}</Badge>
                            ))
                          ) : (
                            <span className="text-xs text-muted-foreground">لا توجد أمراض مزمنة</span>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Family Contacts */}
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <Users className="w-4 h-4 text-primary" /> جهات اتصال العائلة
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {patientContacts.length > 0 ? (
                        <div className="space-y-2">
                          {patientContacts.map(c => (
                            <div key={c.id} className="flex items-center justify-between p-2 bg-muted/50 rounded-lg">
                              <a href={`tel:${c.phone}`} className="text-xs text-primary hover:underline font-mono">{c.phone}</a>
                              <div className="text-right">
                                <p className="text-sm font-medium">{c.name}</p>
                                <p className="text-[10px] text-muted-foreground">{c.relationship}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-muted-foreground text-center py-3">لا توجد جهات اتصال مسجلة</p>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </ScrollArea>

              {/* Action Buttons */}
              <div className="p-4 border-t space-y-2 bg-card shrink-0">
                {selectedCall.status === 'active' && !acknowledgedIds.has(selectedCall.id) && (
                  <Button
                    className="w-full gap-2 h-11 bg-warning text-warning-foreground hover:bg-warning/90"
                    onClick={() => handleAcknowledge(selectedCall)}
                  >
                    <BellRing className="w-4 h-4" /> اعتراف — إيقاف الصافرة
                  </Button>
                )}
                <Button
                  className="w-full gap-2 h-11"
                  onClick={() => handleAcceptCase(selectedCall)}
                  disabled={selectedCall.status !== 'active'}
                >
                  <CheckCircle className="w-4 h-4" /> قبول الحالة
                </Button>
                <div className="grid grid-cols-3 gap-2">
                  <Button
                    variant="outline"
                    className="gap-1 h-10 text-xs"
                    onClick={() => handleTrackLocation(selectedCall)}
                  >
                    <MapPin className="w-4 h-4" /> تتبع الموقع
                  </Button>
                  <Button
                    variant="outline"
                    className="gap-1 h-10 text-xs"
                    onClick={() => handleViewDocs(selectedCall)}
                  >
                    <FileText className="w-4 h-4" /> السجل الطبي
                  </Button>
                  <Button
                    variant="outline"
                    className="gap-1 h-10 text-xs"
                    onClick={() => {
                      if (selectedCall.phone) {
                        window.open(`tel:${selectedCall.phone}`, '_self');
                      } else {
                        toast({ title: 'تنبيه', description: 'رقم الهاتف غير متوفر' });
                      }
                    }}
                  >
                    <Phone className="w-4 h-4" /> اتصال
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center p-8">
              <div className="text-center space-y-3">
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto">
                  <ChevronRight className="w-8 h-8 text-muted-foreground" />
                </div>
                <p className="text-sm font-medium text-foreground">مركز قيادة الطوارئ</p>
                <p className="text-xs text-muted-foreground">اختر حالة طوارئ من القائمة لعرض التفاصيل الكاملة</p>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* City Filter Dialog */}
      <Dialog open={showFilterDialog} onOpenChange={setShowFilterDialog}>
        <DialogContent className="max-w-xs rounded-2xl" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-base flex items-center gap-2">
              <Filter className="w-4 h-4" /> فلتر المنطقة الجغرافية
            </DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-2 py-2 max-h-64 overflow-y-auto">
            {EGYPTIAN_CITIES.map(city => (
              <button
                key={city}
                onClick={() => { setCityFilter(city); setShowFilterDialog(false); }}
                className={`p-2.5 rounded-xl text-sm font-medium transition-all border ${
                  cityFilter === city
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-secondary text-foreground border-border hover:bg-secondary/80'
                }`}
              >
                {city}
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Medical Documents Dialog */}
      <Dialog open={showDocsDialog} onOpenChange={setShowDocsDialog}>
        <DialogContent className="max-w-sm rounded-2xl" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-base flex items-center gap-2">
              <FileText className="w-4 h-4" /> السجل الطبي للمريض
            </DialogTitle>
          </DialogHeader>
          <ScrollArea className="max-h-64">
            {patientDocs.length > 0 ? (
              <div className="space-y-2 py-2">
                {patientDocs.map(doc => (
                  <div key={doc.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-xl border">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={async () => {
                        const { data } = await supabase.storage
                          .from('medical-documents')
                          .createSignedUrl(doc.storage_path, 3600);
                        if (data?.signedUrl) window.open(data.signedUrl, '_blank');
                      }}
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Button>
                    <div className="text-right flex-1 mr-2">
                      <p className="text-sm font-medium truncate">{doc.file_name}</p>
                      <p className="text-[10px] text-muted-foreground">{new Date(doc.created_at).toLocaleDateString('ar-EG')}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-6">لا توجد مستندات طبية مرفوعة</p>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default HospitalDashboardPage;
