import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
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
  Phone
} from 'lucide-react';

// Custom marker icons
const familyMemberIcon = (color: string) => L.divIcon({
  className: 'custom-marker',
  html: `<div style="background: ${color}; width: 36px; height: 36px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center;">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
      <circle cx="12" cy="7" r="4"></circle>
    </svg>
  </div>`,
  iconSize: [36, 36],
  iconAnchor: [18, 18],
});

interface FamilyMember {
  id: string;
  name: string;
  avatar: string;
  lat: number;
  lng: number;
  lastSeen: string;
  battery: number;
  status: 'online' | 'offline';
  color: string;
}

const mockFamilyMembers: FamilyMember[] = [
  {
    id: '1',
    name: 'Sarah (Wife)',
    avatar: '',
    lat: 30.0444,
    lng: 31.2357,
    lastSeen: '2 min ago',
    battery: 85,
    status: 'online',
    color: '#EC4899',
  },
  {
    id: '2',
    name: 'Ahmed Jr.',
    avatar: '',
    lat: 30.0400,
    lng: 31.2300,
    lastSeen: '5 min ago',
    battery: 62,
    status: 'online',
    color: '#3B82F6',
  },
  {
    id: '3',
    name: 'Mom',
    avatar: '',
    lat: 30.0500,
    lng: 31.2400,
    lastSeen: '1 hour ago',
    battery: 34,
    status: 'offline',
    color: '#10B981',
  },
];

const FamilyLinkContent = () => {
  const navigate = useNavigate();
  const [selectedMember, setSelectedMember] = useState<FamilyMember | null>(null);
  const [userLocation, setUserLocation] = useState<[number, number]>([30.0444, 31.2357]);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (pos) => setUserLocation([pos.coords.latitude, pos.coords.longitude]),
      () => {}
    );
  }, []);

  return (
    <div className="page-container">
      <div className="page-header">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-lg font-semibold ml-2">Family Link</h1>
        <Button variant="ghost" size="icon" className="ml-auto">
          <Plus className="w-5 h-5" />
        </Button>
      </div>

      {/* Map */}
      <div className="h-[40vh] relative">
        <MapContainer
          center={userLocation}
          zoom={14}
          className="h-full w-full z-0"
          zoomControl={false}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          {/* User location */}
          <Circle
            center={userLocation}
            radius={100}
            pathOptions={{ color: '#3B6D8C', fillColor: '#3B6D8C', fillOpacity: 0.2 }}
          />
          <Marker position={userLocation} icon={familyMemberIcon('#3B6D8C')}>
            <Popup>You are here</Popup>
          </Marker>

          {/* Family members */}
          {mockFamilyMembers.map((member) => (
            <Marker
              key={member.id}
              position={[member.lat, member.lng]}
              icon={familyMemberIcon(member.color)}
              eventHandlers={{
                click: () => setSelectedMember(member),
              }}
            >
              <Popup>
                <div className="text-center">
                  <strong>{member.name}</strong>
                  <br />
                  <span className="text-xs text-gray-500">{member.lastSeen}</span>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {/* Family Members List */}
      <div className="p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-muted-foreground flex items-center gap-2">
            <Users className="w-4 h-4" />
            FAMILY MEMBERS
          </h2>
          <Badge variant="secondary">{mockFamilyMembers.length} members</Badge>
        </div>

        <div className="space-y-3">
          {mockFamilyMembers.map((member) => (
            <Card 
              key={member.id} 
              className={`cursor-pointer transition-all ${selectedMember?.id === member.id ? 'ring-2 ring-primary' : ''}`}
              onClick={() => setSelectedMember(member)}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Avatar className="w-12 h-12 border-2" style={{ borderColor: member.color }}>
                      <AvatarImage src={member.avatar} />
                      <AvatarFallback style={{ backgroundColor: member.color + '20', color: member.color }}>
                        {member.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div className={`absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full border-2 border-card ${member.status === 'online' ? 'bg-success' : 'bg-muted-foreground'}`} />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium">{member.name}</h3>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {member.lastSeen}
                      </span>
                      <span className="flex items-center gap-1">
                        <Battery className={`w-3 h-3 ${member.battery < 40 ? 'text-destructive' : 'text-success'}`} />
                        {member.battery}%
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" className="h-9 w-9">
                      <Navigation className="w-4 h-4 text-primary" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-9 w-9">
                      <Phone className="w-4 h-4 text-success" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Button variant="outline" className="w-full" onClick={() => {}}>
          <Plus className="w-4 h-4 mr-2" />
          Invite Family Member
        </Button>
      </div>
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
