import { useState, useEffect, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { 
  Phone, Ambulance, Users, Clock, MapPin, Heart, AlertTriangle, 
  CheckCircle, Activity, Droplets, Pill, ShieldAlert, ChevronRight,
  Radio, BellRing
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

interface SOSCall {
  id: string;
  patientName: string;
  bloodType: string;
  allergies: string[];
  chronicConditions: string[];
  latitude: number;
  longitude: number;
  distance: number;
  timeElapsed: number;
  status: 'active' | 'responded' | 'resolved';
  incidentType: string;
  description: string;
}

// Mock data for demonstration
const mockSOSCalls: SOSCall[] = [
  {
    id: '1',
    patientName: 'أحمد محمد',
    bloodType: 'A+',
    allergies: ['بنسلين', 'أسبرين'],
    chronicConditions: ['سكري نوع 2', 'ضغط مرتفع'],
    latitude: 30.0544,
    longitude: 31.2457,
    distance: 1.2,
    timeElapsed: 180,
    status: 'active',
    incidentType: 'سقوط',
    description: 'سقوط من ارتفاع - إصابة بالرأس محتملة',
  },
  {
    id: '2',
    patientName: 'فاطمة علي',
    bloodType: 'O-',
    allergies: ['لاتكس'],
    chronicConditions: ['ربو'],
    latitude: 30.0380,
    longitude: 31.2300,
    distance: 3.5,
    timeElapsed: 420,
    status: 'active',
    incidentType: 'ضيق تنفس',
    description: 'نوبة ربو حادة - تحتاج أوكسجين',
  },
  {
    id: '3',
    patientName: 'خالد إبراهيم',
    bloodType: 'B+',
    allergies: [],
    chronicConditions: ['قلب'],
    latitude: 30.0600,
    longitude: 31.2500,
    distance: 0.8,
    timeElapsed: 60,
    status: 'active',
    incidentType: 'ألم صدر',
    description: 'ألم حاد في الصدر - اشتباه نوبة قلبية',
  },
];

const hospitalLocation: [number, number] = [30.0444, 31.2357];

const HospitalDashboardPage = () => {
  const { toast } = useToast();
  const [selectedCall, setSelectedCall] = useState<SOSCall | null>(null);
  const [sosCalls, setSOSCalls] = useState<SOSCall[]>(mockSOSCalls);
  const [mapCenter, setMapCenter] = useState<[number, number]>(hospitalLocation);

  // Subscribe to live incidents
  useEffect(() => {
    const channel = supabase
      .channel('hospital-dashboard-incidents')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'emergency_incidents' },
        (payload) => {
          toast({
            title: '🆘 حالة طوارئ جديدة!',
            description: 'تم استقبال نداء SOS جديد',
            variant: 'destructive',
          });
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [toast]);

  const formatElapsed = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  // Live timer
  useEffect(() => {
    const interval = setInterval(() => {
      setSOSCalls(prev => prev.map(c => 
        c.status === 'active' ? { ...c, timeElapsed: c.timeElapsed + 1 } : c
      ));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleSelectCall = (call: SOSCall) => {
    setSelectedCall(call);
    setMapCenter([call.latitude, call.longitude]);
  };

  const handleAcceptCase = (call: SOSCall) => {
    setSOSCalls(prev => prev.map(c => c.id === call.id ? { ...c, status: 'responded' } : c));
    toast({ title: '✅ تم قبول الحالة', description: `تم تعيينك للحالة: ${call.patientName}` });
  };

  const handleDispatch = (call: SOSCall) => {
    toast({ title: '🚑 تم إرسال الإسعاف', description: `إسعاف في الطريق إلى ${call.patientName}` });
  };

  const handleContactFamily = (call: SOSCall) => {
    toast({ title: '📞 جاري التواصل', description: `يتم الاتصال بعائلة ${call.patientName}` });
  };

  const activeCount = sosCalls.filter(c => c.status === 'active').length;

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      {/* Top Bar */}
      <header className="h-14 bg-primary text-primary-foreground flex items-center justify-between px-4 shrink-0 shadow-md z-20">
        <div className="flex items-center gap-3">
          <ShieldAlert className="w-6 h-6" />
          <h1 className="text-lg font-bold tracking-tight hidden sm:block">
            RescueLink — Hospital Dashboard
          </h1>
          <h1 className="text-lg font-bold tracking-tight sm:hidden">Dashboard</h1>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="border-primary-foreground/30 text-primary-foreground gap-1.5">
            <Radio className="w-3 h-3 animate-pulse" />
            Live
          </Badge>
          <Badge className="bg-destructive text-destructive-foreground gap-1">
            <BellRing className="w-3 h-3" />
            {activeCount} Active
          </Badge>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar — SOS Feed */}
        <aside className="w-80 lg:w-96 border-r bg-card flex flex-col shrink-0 overflow-hidden">
          <div className="px-4 py-3 border-b bg-muted/50">
            <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Activity className="w-4 h-4 text-destructive" />
              Live Emergency Feed
            </h2>
          </div>

          <ScrollArea className="flex-1">
            <div className="p-2 space-y-1.5">
              {sosCalls.map((call) => (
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
                    <Badge
                      variant={call.status === 'active' ? 'destructive' : 'secondary'}
                      className="text-[10px] px-1.5 py-0"
                    >
                      {call.status === 'active' ? 'نشط' : 'تمت الاستجابة'}
                    </Badge>
                    <span className="font-semibold text-sm text-foreground">{call.patientName}</span>
                  </div>

                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {call.distance} كم
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatElapsed(call.timeElapsed)}
                      </span>
                    </div>
                    <span className="text-destructive font-medium">{call.incidentType}</span>
                  </div>

                  {call.status === 'active' && (
                    <div className="mt-2 text-xs text-muted-foreground line-clamp-1 text-right">
                      {call.description}
                    </div>
                  )}
                </button>
              ))}
            </div>
          </ScrollArea>
        </aside>

        {/* Center — Map */}
        <main className="flex-1 relative">
          <MapContainer
            center={mapCenter}
            zoom={13}
            style={{ height: '100%', width: '100%' }}
            zoomControl={false}
          >
            <TileLayer
              attribution='&copy; OpenStreetMap'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapUpdater center={mapCenter} />

            {/* Hospital marker */}
            <Marker position={hospitalLocation} icon={ambulanceIcon}>
              <Popup>
                <div className="text-center p-1 font-semibold">🏥 المستشفى</div>
              </Popup>
            </Marker>

            {/* SOS markers */}
            {sosCalls.filter(c => c.status === 'active').map((call) => (
              <Marker
                key={call.id}
                position={[call.latitude, call.longitude]}
                icon={patientIcon}
                eventHandlers={{ click: () => handleSelectCall(call) }}
              >
                <Popup>
                  <div className="text-center p-1">
                    <p className="font-semibold">{call.patientName}</p>
                    <p className="text-xs text-muted-foreground">{call.incidentType}</p>
                  </div>
                </Popup>
              </Marker>
            ))}

            {/* Selected patient radius */}
            {selectedCall && (
              <Circle
                center={[selectedCall.latitude, selectedCall.longitude]}
                radius={300}
                pathOptions={{
                  color: 'hsl(0, 72%, 51%)',
                  fillColor: 'hsl(0, 72%, 51%)',
                  fillOpacity: 0.08,
                  weight: 2,
                  dashArray: '6, 8',
                }}
              />
            )}
          </MapContainer>

          {/* Floating stats */}
          <div className="absolute top-4 left-4 z-[1000] flex gap-2">
            <Badge className="bg-card text-foreground shadow-lg border gap-1.5 px-3 py-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-destructive" />
              {activeCount} حالة نشطة
            </Badge>
          </div>
        </main>

        {/* Right Panel — Patient Details */}
        <aside className="w-80 lg:w-96 border-l bg-card flex flex-col shrink-0 overflow-hidden">
          {selectedCall ? (
            <>
              <div className="px-4 py-3 border-b bg-destructive/5">
                <div className="flex items-center justify-between">
                  <Badge variant="destructive" className="gap-1">
                    <Clock className="w-3 h-3" />
                    {formatElapsed(selectedCall.timeElapsed)}
                  </Badge>
                  <h2 className="font-bold text-foreground text-right">{selectedCall.patientName}</h2>
                </div>
                <p className="text-xs text-muted-foreground text-right mt-1">{selectedCall.description}</p>
              </div>

              <ScrollArea className="flex-1">
                <div className="p-4 space-y-4">
                  {/* Medical ID Card */}
                  <Card className="border-primary/20">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm flex items-center gap-2 text-primary">
                        <Heart className="w-4 h-4" />
                        Medical ID
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {/* Blood Type */}
                      <div className="flex items-center justify-between p-2.5 bg-destructive/5 rounded-lg">
                        <Badge variant="destructive" className="text-sm font-bold px-3">
                          {selectedCall.bloodType}
                        </Badge>
                        <div className="flex items-center gap-2 text-sm font-medium">
                          <span>فصيلة الدم</span>
                          <Droplets className="w-4 h-4 text-destructive" />
                        </div>
                      </div>

                      {/* Allergies */}
                      <div className="p-2.5 bg-warning/5 rounded-lg">
                        <div className="flex items-center gap-2 text-sm font-medium mb-2 justify-end">
                          <span>الحساسية</span>
                          <AlertTriangle className="w-4 h-4 text-warning" />
                        </div>
                        <div className="flex flex-wrap gap-1.5 justify-end">
                          {selectedCall.allergies.length > 0 ? (
                            selectedCall.allergies.map((a, i) => (
                              <Badge key={i} variant="outline" className="text-xs border-warning/30 text-warning">
                                {a}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-xs text-muted-foreground">لا توجد حساسية</span>
                          )}
                        </div>
                      </div>

                      {/* Chronic Conditions */}
                      <div className="p-2.5 bg-primary/5 rounded-lg">
                        <div className="flex items-center gap-2 text-sm font-medium mb-2 justify-end">
                          <span>الأمراض المزمنة</span>
                          <Pill className="w-4 h-4 text-primary" />
                        </div>
                        <div className="flex flex-wrap gap-1.5 justify-end">
                          {selectedCall.chronicConditions.length > 0 ? (
                            selectedCall.chronicConditions.map((c, i) => (
                              <Badge key={i} variant="outline" className="text-xs border-primary/30 text-primary">
                                {c}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-xs text-muted-foreground">لا توجد أمراض مزمنة</span>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Location Info */}
                  <Card>
                    <CardContent className="pt-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">{selectedCall.distance} كم</span>
                        <div className="flex items-center gap-2 font-medium">
                          <span>المسافة</span>
                          <MapPin className="w-4 h-4 text-primary" />
                        </div>
                      </div>
                      <Separator className="my-2" />
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">{selectedCall.incidentType}</span>
                        <div className="flex items-center gap-2 font-medium">
                          <span>نوع الحادث</span>
                          <Activity className="w-4 h-4 text-destructive" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </ScrollArea>

              {/* Action Buttons */}
              <div className="p-4 border-t space-y-2 bg-muted/30">
                <Button
                  className="w-full gap-2 h-11"
                  onClick={() => handleAcceptCase(selectedCall)}
                  disabled={selectedCall.status !== 'active'}
                >
                  <CheckCircle className="w-4 h-4" />
                  قبول الحالة
                </Button>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant="outline"
                    className="gap-2 h-10 border-primary/30 text-primary hover:bg-primary/10"
                    onClick={() => handleDispatch(selectedCall)}
                  >
                    <Ambulance className="w-4 h-4" />
                    إرسال إسعاف
                  </Button>
                  <Button
                    variant="outline"
                    className="gap-2 h-10 border-destructive/30 text-destructive hover:bg-destructive/10"
                    onClick={() => handleContactFamily(selectedCall)}
                  >
                    <Phone className="w-4 h-4" />
                    اتصال بالعائلة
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
                <p className="text-sm text-muted-foreground">
                  اختر حالة طوارئ من القائمة لعرض التفاصيل
                </p>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

export default HospitalDashboardPage;
