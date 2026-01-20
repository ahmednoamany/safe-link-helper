import { useState } from 'react';
import Layout from '@/components/Layout';
import { EmergencyMap } from '@/components/EmergencyMap';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useGeolocation } from '@/hooks/useGeolocation';
import { useRescueNetwork } from '@/hooks/useRescueNetwork';
import { 
  Map, 
  RefreshCw, 
  Users, 
  AlertTriangle,
  Navigation,
  Locate
} from 'lucide-react';

export default function MapPage() {
  const [radiusKm, setRadiusKm] = useState(5);
  const [showRescuers, setShowRescuers] = useState(true);
  const [showIncidents, setShowIncidents] = useState(true);
  
  const { location, loading: locationLoading, refresh: refreshLocation } = useGeolocation(true);
  const { nearbyRescuers, loading: rescuersLoading, fetchNearbyRescuers } = useRescueNetwork();

  const handleRefresh = () => {
    refreshLocation();
    if (location) {
      fetchNearbyRescuers(location.lat, location.lng, radiusKm);
    }
  };

  return (
    <Layout>
      <div className="p-4 pb-24 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <Map className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold">خريطة الطوارئ</h1>
              <p className="text-sm text-muted-foreground">
                موقعك والمنقذين القريبين
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={handleRefresh}
            disabled={locationLoading || rescuersLoading}
          >
            <RefreshCw className={`w-4 h-4 ${(locationLoading || rescuersLoading) ? 'animate-spin' : ''}`} />
          </Button>
        </div>

        {/* Map */}
        <EmergencyMap 
          height="50vh" 
          showRescuers={showRescuers}
          showIncidents={showIncidents}
          radiusKm={radiusKm}
        />

        {/* Controls Card */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Navigation className="w-4 h-4" />
              إعدادات الخريطة
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Radius Slider */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm">نطاق البحث</Label>
                <span className="text-sm font-medium text-primary">{radiusKm} كم</span>
              </div>
              <Slider
                value={[radiusKm]}
                onValueChange={(value) => setRadiusKm(value[0])}
                min={1}
                max={20}
                step={1}
                className="w-full"
              />
            </div>

            {/* Toggle Switches */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-green-500" />
                <Label htmlFor="show-rescuers" className="text-sm">
                  إظهار المنقذين
                </Label>
              </div>
              <Switch
                id="show-rescuers"
                checked={showRescuers}
                onCheckedChange={setShowRescuers}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-destructive" />
                <Label htmlFor="show-incidents" className="text-sm">
                  إظهار الحوادث
                </Label>
              </div>
              <Switch
                id="show-incidents"
                checked={showIncidents}
                onCheckedChange={setShowIncidents}
              />
            </div>
          </CardContent>
        </Card>

        {/* Location Info */}
        {location && (
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Locate className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">موقعك الحالي</p>
                  <p className="text-xs text-muted-foreground font-mono">
                    {location.lat.toFixed(6)}, {location.lng.toFixed(6)}
                  </p>
                </div>
                {location.accuracy && (
                  <div className="text-left">
                    <p className="text-xs text-muted-foreground">الدقة</p>
                    <p className="text-sm font-medium">{Math.round(location.accuracy)}م</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Rescuers Summary */}
        {showRescuers && nearbyRescuers.length > 0 && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Users className="w-4 h-4 text-green-500" />
                المنقذين القريبين ({nearbyRescuers.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {nearbyRescuers.slice(0, 3).map((rescuer, index) => (
                  <div 
                    key={rescuer.id} 
                    className="flex items-center justify-between p-2 rounded-lg bg-muted/50"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-green-500/10 flex items-center justify-center">
                        <span className="text-xs font-bold text-green-500">
                          {index + 1}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-medium">منقذ متاح</p>
                        {rescuer.skills && rescuer.skills.length > 0 && (
                          <p className="text-xs text-muted-foreground">
                            {rescuer.skills.slice(0, 2).join('، ')}
                          </p>
                        )}
                      </div>
                    </div>
                    {rescuer.distance && (
                      <span className="text-sm font-medium text-primary">
                        {rescuer.distance.toFixed(1)} كم
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}
