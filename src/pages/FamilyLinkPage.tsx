import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useSubscription } from '@/context/SubscriptionContext';
import FeatureGate from '@/components/premium/FeatureGate';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  ArrowLeft,
  MapPin,
  Users,
  Plus,
  Battery,
  Clock,
  Navigation,
  Phone,
  Shield,
  Copy,
  Bell,
  History,
  AlertTriangle,
  Check,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const familyMemberIcon = (color: string) =>
  L.divIcon({
    className: 'custom-marker',
    html: `<div style="background:${color};width:36px;height:36px;border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
    </div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
  });

const safeZoneIcon = L.divIcon({
  className: 'custom-marker',
  html: `<div style="background:#10B981;width:28px;height:28px;border-radius:50%;border:2px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.2);display:flex;align-items:center;justify-content:center;">
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
  </div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

interface FamilyMember {
  id: string;
  name: string;
  lat: number;
  lng: number;
  lastSeen: string;
  battery: number;
  status: 'online' | 'offline';
  color: string;
}

interface SafeZone {
  id: string;
  name: string;
  lat: number;
  lng: number;
  radius: number;
}

interface ActivityItem {
  id: string;
  member: string;
  type: 'sos' | 'geofence' | 'check_in';
  message: string;
  time: string;
}

const mockMembers: FamilyMember[] = [
  { id: '1', name: 'Sarah (Wife)', lat: 30.0444, lng: 31.2357, lastSeen: '2 min ago', battery: 85, status: 'online', color: '#EC4899' },
  { id: '2', name: 'Ahmed Jr.', lat: 30.04, lng: 31.23, lastSeen: '5 min ago', battery: 62, status: 'online', color: '#3B82F6' },
  { id: '3', name: 'Mom', lat: 30.05, lng: 31.24, lastSeen: '1 hour ago', battery: 34, status: 'offline', color: '#10B981' },
];

const mockSafeZones: SafeZone[] = [
  { id: 'sz1', name: 'Home', lat: 30.0444, lng: 31.2357, radius: 500 },
  { id: 'sz2', name: 'School', lat: 30.04, lng: 31.23, radius: 300 },
];

const mockActivity: ActivityItem[] = [
  { id: 'a1', member: 'Ahmed Jr.', type: 'geofence', message: 'Left "School" safe zone', time: '15 min ago' },
  { id: 'a2', member: 'Sarah (Wife)', type: 'check_in', message: 'Checked in at Home', time: '30 min ago' },
  { id: 'a3', member: 'Mom', type: 'sos', message: 'Triggered SOS alert', time: '2 hours ago' },
  { id: 'a4', member: 'Ahmed Jr.', type: 'geofence', message: 'Entered "Home" safe zone', time: '3 hours ago' },
];

const FamilyLinkContent = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [selectedMember, setSelectedMember] = useState<FamilyMember | null>(null);
  const [userLocation, setUserLocation] = useState<[number, number]>([30.0444, 31.2357]);
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [showZoneDialog, setShowZoneDialog] = useState(false);
  const [inviteCode] = useState('RSCL-' + Math.random().toString(36).substring(2, 8).toUpperCase());
  const [joinCode, setJoinCode] = useState('');
  const [newZoneName, setNewZoneName] = useState('');

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (pos) => setUserLocation([pos.coords.latitude, pos.coords.longitude]),
      () => {}
    );
  }, []);

  const copyCode = () => {
    navigator.clipboard.writeText(inviteCode);
    toast({ title: 'Code Copied!', description: 'Share this code with your family member.' });
  };

  const handleJoin = () => {
    if (joinCode.trim().length < 4) {
      toast({ title: 'Invalid Code', description: 'Please enter a valid family code.', variant: 'destructive' });
      return;
    }
    toast({ title: 'Request Sent!', description: 'Waiting for approval from family admin.' });
    setShowInviteDialog(false);
    setJoinCode('');
  };

  const handleAddZone = () => {
    if (!newZoneName.trim()) return;
    toast({ title: 'Safe Zone Added', description: `"${newZoneName}" has been added.` });
    setShowZoneDialog(false);
    setNewZoneName('');
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-lg font-semibold ml-2">Family Link</h1>
        <Button variant="ghost" size="icon" className="ml-auto" onClick={() => setShowInviteDialog(true)}>
          <Plus className="w-5 h-5" />
        </Button>
      </div>

      {/* Map */}
      <div className="h-[35vh] relative">
        <MapContainer center={userLocation} zoom={14} className="h-full w-full z-0" zoomControl={false}>
          <TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <Circle center={userLocation} radius={100} pathOptions={{ color: '#3B6D8C', fillColor: '#3B6D8C', fillOpacity: 0.2 }} />
          <Marker position={userLocation} icon={familyMemberIcon('#3B6D8C')}>
            <Popup>You are here</Popup>
          </Marker>
          {mockMembers.map((m) => (
            <Marker key={m.id} position={[m.lat, m.lng]} icon={familyMemberIcon(m.color)} eventHandlers={{ click: () => setSelectedMember(m) }}>
              <Popup><strong>{m.name}</strong><br /><span className="text-xs">{m.lastSeen}</span></Popup>
            </Marker>
          ))}
          {mockSafeZones.map((z) => (
            <Circle key={z.id} center={[z.lat, z.lng]} radius={z.radius} pathOptions={{ color: '#10B981', fillColor: '#10B981', fillOpacity: 0.1, dashArray: '8,6' }}>
              <Popup>{z.name} Safe Zone</Popup>
            </Circle>
          ))}
        </MapContainer>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="members" className="px-4 pt-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="members" className="gap-1 text-xs"><Users className="w-3.5 h-3.5" />Members</TabsTrigger>
          <TabsTrigger value="zones" className="gap-1 text-xs"><Shield className="w-3.5 h-3.5" />Safe Zones</TabsTrigger>
          <TabsTrigger value="activity" className="gap-1 text-xs"><History className="w-3.5 h-3.5" />Activity</TabsTrigger>
        </TabsList>

        <TabsContent value="members" className="space-y-3 mt-3">
          {mockMembers.map((member) => (
            <Card key={member.id} className={`cursor-pointer transition-all ${selectedMember?.id === member.id ? 'ring-2 ring-primary' : ''}`} onClick={() => setSelectedMember(member)}>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Avatar className="w-12 h-12 border-2" style={{ borderColor: member.color }}>
                      <AvatarFallback style={{ backgroundColor: member.color + '20', color: member.color }}>{member.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className={`absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full border-2 border-card ${member.status === 'online' ? 'bg-green-500' : 'bg-muted-foreground'}`} />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium">{member.name}</h3>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{member.lastSeen}</span>
                      <span className="flex items-center gap-1"><Battery className={`w-3 h-3 ${member.battery < 40 ? 'text-destructive' : 'text-green-500'}`} />{member.battery}%</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" className="h-9 w-9"><Navigation className="w-4 h-4 text-primary" /></Button>
                    <Button variant="ghost" size="icon" className="h-9 w-9"><Phone className="w-4 h-4 text-green-500" /></Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          <Button variant="outline" className="w-full" onClick={() => setShowInviteDialog(true)}>
            <Plus className="w-4 h-4 mr-2" />Invite Family Member
          </Button>
        </TabsContent>

        <TabsContent value="zones" className="space-y-3 mt-3">
          {mockSafeZones.map((zone) => (
            <Card key={zone.id}>
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center">
                  <Shield className="w-5 h-5 text-green-500" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium">{zone.name}</h3>
                  <p className="text-xs text-muted-foreground">{zone.radius}m radius</p>
                </div>
                <Badge variant="secondary">Active</Badge>
              </CardContent>
            </Card>
          ))}
          <Button variant="outline" className="w-full" onClick={() => setShowZoneDialog(true)}>
            <Plus className="w-4 h-4 mr-2" />Add Safe Zone
          </Button>
          <p className="text-xs text-center text-muted-foreground">
            You'll receive a notification when a family member leaves a safe zone.
          </p>
        </TabsContent>

        <TabsContent value="activity" className="space-y-3 mt-3 pb-6">
          {mockActivity.map((item) => (
            <div key={item.id} className="flex items-start gap-3 p-3 bg-card rounded-xl border">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                item.type === 'sos' ? 'bg-destructive/10' : item.type === 'geofence' ? 'bg-amber-500/10' : 'bg-green-500/10'
              }`}>
                {item.type === 'sos' ? <AlertTriangle className="w-4 h-4 text-destructive" /> :
                 item.type === 'geofence' ? <MapPin className="w-4 h-4 text-amber-500" /> :
                 <Check className="w-4 h-4 text-green-500" />}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">{item.member}</p>
                <p className="text-xs text-muted-foreground">{item.message}</p>
              </div>
              <span className="text-xs text-muted-foreground whitespace-nowrap">{item.time}</span>
            </div>
          ))}
        </TabsContent>
      </Tabs>

      {/* Invite Dialog */}
      <Dialog open={showInviteDialog} onOpenChange={setShowInviteDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Family Member</DialogTitle>
            <DialogDescription>Share your unique code or enter a code to join a family group.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <div>
              <p className="text-sm font-medium mb-2">Your Family Code</p>
              <div className="flex items-center gap-2">
                <Input value={inviteCode} readOnly className="font-mono text-center text-lg tracking-wider" />
                <Button variant="outline" size="icon" onClick={copyCode}><Copy className="w-4 h-4" /></Button>
              </div>
            </div>
            <div className="relative">
              <div className="absolute inset-0 flex items-center"><span className="w-full border-t" /></div>
              <div className="relative flex justify-center text-xs uppercase"><span className="bg-background px-2 text-muted-foreground">or join</span></div>
            </div>
            <div>
              <p className="text-sm font-medium mb-2">Enter Family Code</p>
              <Input placeholder="RSCL-XXXXXX" value={joinCode} onChange={(e) => setJoinCode(e.target.value.toUpperCase())} className="font-mono text-center text-lg tracking-wider" />
            </div>
            <Button className="w-full" onClick={handleJoin}>Join Family Group</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Safe Zone Dialog */}
      <Dialog open={showZoneDialog} onOpenChange={setShowZoneDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Safe Zone</DialogTitle>
            <DialogDescription>Set a location-based alert zone. You'll be notified when family members leave.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Zone Name</label>
              <Input placeholder="e.g. Home, School, Work" value={newZoneName} onChange={(e) => setNewZoneName(e.target.value)} />
            </div>
            <p className="text-xs text-muted-foreground">The zone will be set at your current location with a 500m radius.</p>
            <Button className="w-full" onClick={handleAddZone}><Shield className="w-4 h-4 mr-2" />Create Safe Zone</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

const FamilyLinkPage = () => {
  const { subscription } = useSubscription();

  return (
    <Layout>
      {subscription.isPremium ? (
        <FamilyLinkContent />
      ) : (
        <div className="page-container">
          <div className="page-header">
            <Button variant="ghost" size="icon" onClick={() => window.history.back()}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-lg font-semibold ml-2">Family Link</h1>
          </div>
          <div className="p-6">
            <FeatureGate feature="family_link" blur>
              <FamilyLinkContent />
            </FeatureGate>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default FamilyLinkPage;
