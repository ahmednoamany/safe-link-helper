import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useGeolocation } from '@/hooks/useGeolocation';
import { useRescueNetwork } from '@/hooks/useRescueNetwork';
import { Badge } from '@/components/ui/badge';
import { User, Shield, MapPin } from 'lucide-react';

// Fix for default marker icons in Leaflet with Vite
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom icons
const userIcon = new L.DivIcon({
  className: 'custom-marker',
  html: `<div class="w-10 h-10 bg-primary rounded-full border-4 border-white shadow-lg flex items-center justify-center animate-pulse">
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/></svg>
  </div>`,
  iconSize: [40, 40],
  iconAnchor: [20, 20],
});

const rescuerIcon = new L.DivIcon({
  className: 'custom-marker',
  html: `<div class="w-8 h-8 bg-green-500 rounded-full border-3 border-white shadow-lg flex items-center justify-center">
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/></svg>
  </div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

const incidentIcon = new L.DivIcon({
  className: 'custom-marker',
  html: `<div class="w-10 h-10 bg-destructive rounded-full border-4 border-white shadow-lg flex items-center justify-center animate-ping">
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
  </div>`,
  iconSize: [40, 40],
  iconAnchor: [20, 20],
});

// Component to recenter map when location changes
function MapUpdater({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    if (center[0] !== 0 && center[1] !== 0) {
      map.setView(center, map.getZoom());
    }
  }, [center, map]);
  return null;
}

interface EmergencyMapProps {
  height?: string;
  showRescuers?: boolean;
  showIncidents?: boolean;
  radiusKm?: number;
}

export function EmergencyMap({ 
  height = '400px', 
  showRescuers = true,
  showIncidents = true,
  radiusKm = 5 
}: EmergencyMapProps) {
  const { location, loading: locationLoading } = useGeolocation(true);
  const { nearbyRescuers, activeIncident, fetchNearbyRescuers } = useRescueNetwork();
  const mapRef = useRef<L.Map | null>(null);

  // Fetch nearby rescuers when location updates
  useEffect(() => {
    if (location && showRescuers) {
      fetchNearbyRescuers(location.lat, location.lng, radiusKm);
    }
  }, [location, showRescuers, radiusKm, fetchNearbyRescuers]);

  const defaultCenter: [number, number] = [30.0444, 31.2357]; // Cairo, Egypt as default
  const center: [number, number] = location 
    ? [location.lat, location.lng] 
    : defaultCenter;

  if (locationLoading && !location) {
    return (
      <div 
        className="flex items-center justify-center bg-muted rounded-xl border"
        style={{ height }}
      >
        <div className="text-center space-y-2">
          <MapPin className="w-8 h-8 mx-auto text-muted-foreground animate-bounce" />
          <p className="text-muted-foreground">جاري تحديد موقعك...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative rounded-xl overflow-hidden border shadow-lg" style={{ height }}>
      <MapContainer
        center={center}
        zoom={14}
        style={{ height: '100%', width: '100%' }}
        ref={mapRef}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <MapUpdater center={center} />

        {/* User location marker */}
        {location && (
          <>
            <Marker position={[location.lat, location.lng]} icon={userIcon}>
              <Popup>
                <div className="text-center p-2">
                  <User className="w-6 h-6 mx-auto mb-2 text-primary" />
                  <p className="font-semibold">موقعك الحالي</p>
                  {location.accuracy && (
                    <p className="text-xs text-muted-foreground">
                      الدقة: {Math.round(location.accuracy)}م
                    </p>
                  )}
                </div>
              </Popup>
            </Marker>
            
            {/* Accuracy circle */}
            {location.accuracy && (
              <Circle
                center={[location.lat, location.lng]}
                radius={location.accuracy}
                pathOptions={{
                  color: 'hsl(var(--primary))',
                  fillColor: 'hsl(var(--primary))',
                  fillOpacity: 0.1,
                  weight: 2,
                }}
              />
            )}

            {/* Search radius circle */}
            <Circle
              center={[location.lat, location.lng]}
              radius={radiusKm * 1000}
              pathOptions={{
                color: 'hsl(var(--muted-foreground))',
                fillColor: 'hsl(var(--muted))',
                fillOpacity: 0.05,
                weight: 1,
                dashArray: '5, 10',
              }}
            />
          </>
        )}

        {/* Nearby rescuers markers */}
        {showRescuers && nearbyRescuers.map((rescuer) => (
          rescuer.latitude && rescuer.longitude && (
            <Marker
              key={rescuer.id}
              position={[rescuer.latitude, rescuer.longitude]}
              icon={rescuerIcon}
            >
              <Popup>
                <div className="p-2 min-w-[150px]">
                  <div className="flex items-center gap-2 mb-2">
                    <Shield className="w-5 h-5 text-green-500" />
                    <span className="font-semibold">منقذ متاح</span>
                  </div>
                  {rescuer.skills && rescuer.skills.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-2">
                      {rescuer.skills.slice(0, 3).map((skill, i) => (
                        <Badge key={i} variant="secondary" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  )}
                  {rescuer.rating && (
                    <p className="text-xs text-muted-foreground">
                      التقييم: {rescuer.rating.toFixed(1)} ⭐
                    </p>
                  )}
                  {rescuer.distance && (
                    <p className="text-xs text-muted-foreground">
                      المسافة: {rescuer.distance.toFixed(1)} كم
                    </p>
                  )}
                </div>
              </Popup>
            </Marker>
          )
        ))}

        {/* Active incident marker */}
        {showIncidents && activeIncident && activeIncident.latitude && activeIncident.longitude && (
          <Marker
            position={[activeIncident.latitude, activeIncident.longitude]}
            icon={incidentIcon}
          >
            <Popup>
              <div className="p-2 text-center">
                <Badge variant="destructive" className="mb-2">
                  حادث نشط
                </Badge>
                <p className="text-sm">{activeIncident.description || 'حالة طوارئ'}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  الحالة: {activeIncident.status}
                </p>
              </div>
            </Popup>
          </Marker>
        )}
      </MapContainer>

      {/* Legend overlay */}
      <div className="absolute bottom-4 right-4 bg-background/90 backdrop-blur-sm rounded-lg p-3 shadow-lg border text-xs space-y-2 z-[1000]">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-primary rounded-full"></div>
          <span>موقعك</span>
        </div>
        {showRescuers && (
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span>المنقذين ({nearbyRescuers.length})</span>
          </div>
        )}
        {showIncidents && activeIncident && (
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-destructive rounded-full"></div>
            <span>حادث نشط</span>
          </div>
        )}
      </div>

      {/* Rescuers count badge */}
      {showRescuers && nearbyRescuers.length > 0 && (
        <div className="absolute top-4 left-4 z-[1000]">
          <Badge className="bg-green-500 text-white shadow-lg">
            <Shield className="w-3 h-3 mr-1" />
            {nearbyRescuers.length} منقذ قريب
          </Badge>
        </div>
      )}
    </div>
  );
}
