import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Phone, Ambulance, Users, Clock, MapPin, Heart, AlertTriangle,
  CheckCircle, Activity, Droplets, Pill, ShieldAlert, ChevronRight,
  Radio, BellRing, RefreshCw, Volume2, VolumeX, LogOut
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { supabase } from '@/integrations/supabase/client-safe';
import { useToast } from '@/hooks/use-toast';

// Fix Leaflet icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const patientIcon = new L.DivIcon({
  className: 'custom-marker',
  html: `<div style="width:36px;height:36px;background:#D9534F;border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;">
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
  </div>`,
  iconSize: [36, 36],
  iconAnchor: [18, 18],
});

const ambulanceIcon = new L.DivIcon({
  className: 'custom-marker',
  html: `<div style="width:36px;height:36px;background:#3B6D8C;border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;">
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2"><path d="M10 10H6"/><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.28a1 1 0 0 0-.684-.948l-1.923-.641a1 1 0 0 1-.578-.502l-1.539-3.076A1 1 0 0 0 16.382 8H14"/><circle cx="8" cy="19" r="2"/><circle cx="19" cy="19" r="2"/></svg>
  </div>`,
  iconSize: [36, 36],
  iconAnchor: [18, 18],
});

function MapUpdater({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    if (center[0] !== 0 && center[1] !== 0) {
      map.setView(center, 14, { animate: true });
    }
  }, [center, map]);
  return null;
}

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
}

const hospitalLocation: [number, number] = [30.0444, 31.2357];

// Siren sound via Web Audio API
const playSirenSound = () => {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sawtooth';
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    // Siren sweep
    osc.frequency.setValueAtTime(600, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(1200, ctx.currentTime + 0.5);
    osc.frequency.linearRampToValueAtTime(600, ctx.currentTime + 1);
    osc.frequency.linearRampToValueAtTime(1200, ctx.currentTime + 1.5);
    gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 2);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 2);
  } catch (e) {
    console.warn('Siren sound failed:', e);
  }
};

const HospitalDashboardPage = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [selectedCall, setSelectedCall] = useState<IncidentRow | null>(null);
  const [incidents, setIncidents] = useState<IncidentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [mapCenter, setMapCenter] = useState<[number, number]>(hospitalLocation);
  const [sirenEnabled, setSirenEnabled] = useState(true);
  const prevActiveCountRef = useRef(0);

  const fetchIncidents = async () => {
    setLoading(true);
    const { data, error } = await supabase.rpc('get_active_incidents_with_profiles');
    if (error) {
      console.error('Error fetching incidents:', error);
      toast({ title: 'خطأ', description: 'فشل في تحميل البيانات', variant: 'destructive' });
    } else {
      const newIncidents = (data as IncidentRow[]) ?? [];
      const newActive = newIncidents.filter(i => i.status === 'active').length;
      // Play siren if new active incidents arrived
      if (sirenEnabled && newActive > prevActiveCountRef.current && prevActiveCountRef.current >= 0) {
        playSirenSound();
      }
      prevActiveCountRef.current = newActive;
      setIncidents(newIncidents);
      if (selectedCall) {
        const updated = newIncidents.find(i => i.id === selectedCall.id);
        if (updated) setSelectedCall(updated);
        else setSelectedCall(null);
      }
    }
    setLoading(false);
  };

  useEffect(() => { fetchIncidents(); }, []);

  useEffect(() => {
    const channel = supabase
      .channel('hospital-dashboard-incidents')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'emergency_incidents' },
        () => {
          fetchIncidents();
          toast({ title: '🆘 تحديث!', description: 'تم تحديث بيانات الطوارئ' });
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [sirenEnabled]);

  const getElapsed = (createdAt: string) => {
    const seconds = Math.floor((Date.now() - new Date(createdAt).getTime()) / 1000);
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const [, setTick] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => setTick(t => t + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  const handleSelectCall = (call: IncidentRow) => {
    setSelectedCall(call);
    if (call.latitude && call.longitude) {
      setMapCenter([call.latitude, call.longitude]);
    }
  };

  const handleAcceptCase = async (call: IncidentRow) => {
    const { error } = await supabase.rpc('accept_emergency_case', { incident_id: call.id });
    if (error) {
      toast({ title: 'خطأ', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: '✅ تم قبول الحالة', description: `تم تعيينك للحالة: ${call.patient_name}` });
      fetchIncidents();
    }
  };

  const handleDispatch = (call: IncidentRow) => {
    toast({ title: '🚑 تم إرسال الإسعاف', description: `إسعاف في الطريق إلى ${call.patient_name}` });
  };

  const handleCallPatient = (call: IncidentRow) => {
    toast({ title: '📞 جاري الاتصال', description: `يتم الاتصال بـ ${call.patient_name}` });
  };

  const handleContactFamily = (call: IncidentRow) => {
    toast({ title: '📞 جاري التواصل', description: `يتم الاتصال بعائلة ${call.patient_name}` });
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/auth');
  };

  const activeCount = incidents.filter(c => c.status === 'active').length;

  const getDistance = (lat: number | null, lng: number | null) => {
    if (!lat || !lng) return '—';
    const R = 6371;
    const dLat = ((lat - hospitalLocation[0]) * Math.PI) / 180;
    const dLon = ((lng - hospitalLocation[1]) * Math.PI) / 180;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(hospitalLocation[0] * Math.PI / 180) * Math.cos(lat * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
    return (R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1);
  };

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      {/* Top Bar */}
      <header className="h-14 bg-primary text-primary-foreground flex items-center justify-between px-4 shrink-0 shadow-md z-20">
        <div className="flex items-center gap-3">
          <ShieldAlert className="w-6 h-6" />
          <h1 className="text-lg font-bold tracking-tight hidden sm:block">RescueLink — Hospital Dashboard</h1>
          <h1 className="text-lg font-bold tracking-tight sm:hidden">Dashboard</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="text-primary-foreground"
            onClick={() => setSirenEnabled(!sirenEnabled)}
            title={sirenEnabled ? 'Mute siren' : 'Enable siren'}
          >
            {sirenEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </Button>
          <Button variant="ghost" size="icon" className="text-primary-foreground" onClick={fetchIncidents}>
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
          <Badge variant="outline" className="border-primary-foreground/30 text-primary-foreground gap-1.5">
            <Radio className="w-3 h-3 animate-pulse" /> Live
          </Badge>
          <Badge className="bg-destructive text-destructive-foreground gap-1">
            <BellRing className="w-3 h-3" /> {activeCount} Active
          </Badge>
          <Button variant="ghost" size="icon" className="text-primary-foreground" onClick={handleLogout}>
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar - Mobile: full width, Desktop: fixed width */}
        <aside className="w-full sm:w-80 lg:w-96 border-r bg-card flex flex-col shrink-0 overflow-hidden">
          <div className="px-4 py-3 border-b bg-muted/50">
            <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Activity className="w-4 h-4 text-destructive" /> Live Emergency Feed
            </h2>
          </div>
          <ScrollArea className="flex-1">
            <div className="p-2 space-y-1.5">
              {incidents.length === 0 && !loading && (
                <p className="text-center text-sm text-muted-foreground py-8">لا توجد حالات طوارئ حالياً</p>
              )}
              {incidents.map((call) => (
                <button
                  key={call.id}
                  onClick={() => handleSelectCall(call)}
                  className={`w-full text-right rounded-xl p-3 transition-all border ${
                    selectedCall?.id === call.id
                      ? 'bg-primary/10 border-primary shadow-sm'
                      : 'bg-card border-transparent hover:bg-muted/50'
                  }`}
                >
                  <div className="flex items-start justify-between mb-1.5">
                    <Badge variant={call.status === 'active' ? 'destructive' : 'secondary'} className="text-[10px] px-1.5 py-0">
                      {call.status === 'active' ? 'نشط' : call.status === 'responded' ? 'تمت الاستجابة' : 'مُنتهي'}
                    </Badge>
                    <span className="font-semibold text-sm text-foreground">{call.patient_name}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {getDistance(call.latitude, call.longitude)} كم
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {getElapsed(call.created_at)}
                      </span>
                    </div>
                    <span className="text-destructive font-medium">{call.incident_type ?? 'طوارئ'}</span>
                  </div>
                </button>
              ))}
            </div>
          </ScrollArea>
        </aside>

        {/* Map - hidden on mobile when no selection */}
        <main className="hidden sm:flex flex-1 relative">
          <MapContainer center={mapCenter} zoom={13} style={{ height: '100%', width: '100%' }} zoomControl={false}>
            <TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <MapUpdater center={mapCenter} />
            <Marker position={hospitalLocation} icon={ambulanceIcon}>
              <Popup><div className="text-center p-1 font-semibold">🏥 المستشفى</div></Popup>
            </Marker>
            {incidents.filter(c => c.latitude && c.longitude).map((call) => (
              <Marker
                key={call.id}
                position={[call.latitude!, call.longitude!]}
                icon={patientIcon}
                eventHandlers={{ click: () => handleSelectCall(call) }}
              >
                <Popup>
                  <div className="text-center p-1">
                    <p className="font-semibold">{call.patient_name}</p>
                    <p className="text-xs text-muted-foreground">{call.incident_type ?? 'طوارئ'}</p>
                  </div>
                </Popup>
              </Marker>
            ))}
            {selectedCall && selectedCall.latitude && selectedCall.longitude && (
              <Circle
                center={[selectedCall.latitude, selectedCall.longitude]}
                radius={300}
                pathOptions={{ color: 'hsl(0, 72%, 51%)', fillColor: 'hsl(0, 72%, 51%)', fillOpacity: 0.08, weight: 2, dashArray: '6, 8' }}
              />
            )}
          </MapContainer>
          <div className="absolute top-4 left-4 z-[1000] flex gap-2">
            <Badge className="bg-card text-foreground shadow-lg border gap-1.5 px-3 py-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-destructive" /> {activeCount} حالة نشطة
            </Badge>
          </div>
        </main>

        {/* Right Panel */}
        <aside className="hidden sm:flex w-80 lg:w-96 border-l bg-card flex-col shrink-0 overflow-hidden">
          {selectedCall ? (
            <>
              <div className="px-4 py-3 border-b bg-destructive/5">
                <div className="flex items-center justify-between">
                  <Badge variant="destructive" className="gap-1">
                    <Clock className="w-3 h-3" /> {getElapsed(selectedCall.created_at)}
                  </Badge>
                  <h2 className="font-bold text-foreground text-right">{selectedCall.patient_name}</h2>
                </div>
                <p className="text-xs text-muted-foreground text-right mt-1">{selectedCall.description ?? 'لا يوجد وصف'}</p>
              </div>
              <ScrollArea className="flex-1">
                <div className="p-4 space-y-4">
                  <Card className="border-primary/20">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm flex items-center gap-2 text-primary">
                        <Heart className="w-4 h-4" /> Medical ID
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
                            <span className="text-xs text-muted-foreground">لا توجد أمراض مزمنة مسجلة</span>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">{getDistance(selectedCall.latitude, selectedCall.longitude)} كم</span>
                        <div className="flex items-center gap-2 font-medium">
                          <span>المسافة</span>
                          <MapPin className="w-4 h-4 text-primary" />
                        </div>
                      </div>
                      <Separator className="my-2" />
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">{selectedCall.incident_type ?? 'طوارئ'}</span>
                        <div className="flex items-center gap-2 font-medium">
                          <span>نوع الحادث</span>
                          <Activity className="w-4 h-4 text-destructive" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </ScrollArea>
              <div className="p-4 border-t space-y-2 bg-muted/30">
                <Button className="w-full gap-2 h-11" onClick={() => handleAcceptCase(selectedCall)} disabled={selectedCall.status !== 'active'}>
                  <CheckCircle className="w-4 h-4" /> قبول الحالة
                </Button>
                <div className="grid grid-cols-3 gap-2">
                  <Button variant="outline" className="gap-1 h-10 text-xs border-primary/30 text-primary hover:bg-primary/10" onClick={() => handleDispatch(selectedCall)}>
                    <Ambulance className="w-4 h-4" /> إسعاف
                  </Button>
                  <Button variant="outline" className="gap-1 h-10 text-xs border-emerald-500/30 text-emerald-600 hover:bg-emerald-50" onClick={() => handleCallPatient(selectedCall)}>
                    <Phone className="w-4 h-4" /> اتصال
                  </Button>
                  <Button variant="outline" className="gap-1 h-10 text-xs border-destructive/30 text-destructive hover:bg-destructive/10" onClick={() => handleContactFamily(selectedCall)}>
                    <Users className="w-4 h-4" /> العائلة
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
                <p className="text-sm text-muted-foreground">اختر حالة طوارئ من القائمة لعرض التفاصيل</p>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

export default HospitalDashboardPage;
