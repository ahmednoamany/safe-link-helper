import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, 
  Shield, 
  MapPin, 
  Star, 
  Award,
  Users,
  Bell,
  CheckCircle
} from 'lucide-react';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useApp } from '@/context/AppContext';
import { useTranslation } from '@/lib/translations';
import { useRescueNetwork } from '@/hooks/useRescueNetwork';
import { useGeolocation } from '@/hooks/useGeolocation';

const skillOptions = [
  { id: 'first_aid', en: 'First Aid', ar: 'الإسعافات الأولية' },
  { id: 'cpr', en: 'CPR', ar: 'الإنعاش القلبي' },
  { id: 'medical', en: 'Medical Professional', ar: 'متخصص طبي' },
  { id: 'firefighting', en: 'Firefighting', ar: 'إطفاء الحرائق' },
  { id: 'rescue', en: 'Search & Rescue', ar: 'البحث والإنقاذ' },
];

const RescuerPage = () => {
  const navigate = useNavigate();
  const { language } = useApp();
  const { t } = useTranslation(language);
  const isRTL = language === 'ar';
  const { location } = useGeolocation();
  
  const {
    myRescuerProfile,
    nearbyRescuers,
    loading,
    registerAsRescuer,
    toggleAvailability,
    fetchNearbyRescuers,
  } = useRescueNetwork();

  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [isRegistering, setIsRegistering] = useState(false);

  useEffect(() => {
    if (myRescuerProfile?.skills) {
      setSelectedSkills(myRescuerProfile.skills);
    }
  }, [myRescuerProfile]);

  useEffect(() => {
    if (location) {
      fetchNearbyRescuers(location.lat, location.lng);
    }
  }, [location, fetchNearbyRescuers]);

  const handleRegister = async () => {
    setIsRegistering(true);
    await registerAsRescuer({
      skills: selectedSkills,
      latitude: location?.lat,
      longitude: location?.lng,
    });
    setIsRegistering(false);
  };

  const toggleSkill = (skillId: string) => {
    setSelectedSkills(prev => 
      prev.includes(skillId) 
        ? prev.filter(s => s !== skillId)
        : [...prev, skillId]
    );
  };

  const texts = {
    title: isRTL ? 'شبكة المنقذين' : 'Rescue Network',
    becomeRescuer: isRTL ? 'كن منقذاً' : 'Become a Rescuer',
    becomeRescuerDesc: isRTL ? 'سجل لمساعدة الآخرين في حالات الطوارئ' : 'Register to help others in emergencies',
    yourSkills: isRTL ? 'مهاراتك' : 'Your Skills',
    register: isRTL ? 'تسجيل كمنقذ' : 'Register as Rescuer',
    registering: isRTL ? 'جاري التسجيل...' : 'Registering...',
    yourProfile: isRTL ? 'ملفك كمنقذ' : 'Your Rescuer Profile',
    available: isRTL ? 'متاح للمساعدة' : 'Available to Help',
    rating: isRTL ? 'التقييم' : 'Rating',
    rescues: isRTL ? 'عمليات الإنقاذ' : 'Rescues',
    nearbyRescuers: isRTL ? 'منقذون بالقرب منك' : 'Nearby Rescuers',
    noRescuers: isRTL ? 'لا يوجد منقذون بالقرب' : 'No rescuers nearby',
    km: isRTL ? 'كم' : 'km',
  };

  return (
    <Layout>
      <div className="page-container" dir={isRTL ? 'rtl' : 'ltr'}>
        {/* Header */}
        <div className="page-header">
          <button
            onClick={() => navigate(-1)}
            className="icon-button text-foreground hover:bg-secondary"
          >
            <ChevronLeft className={`w-6 h-6 ${isRTL ? 'rotate-180' : ''}`} />
          </button>
          <h1 className="flex-1 text-center text-lg font-semibold text-foreground">
            {texts.title}
          </h1>
          <div className="w-10" />
        </div>

        <div className="px-6 space-y-4 pb-24">
          {!myRescuerProfile ? (
            /* Registration Form */
            <div className="bg-card rounded-2xl p-6 shadow-sm fade-in">
              <div className="text-center mb-6">
                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Shield className="w-10 h-10 text-primary" />
                </div>
                <h2 className="text-xl font-bold text-foreground mb-2">
                  {texts.becomeRescuer}
                </h2>
                <p className="text-muted-foreground text-sm">
                  {texts.becomeRescuerDesc}
                </p>
              </div>

              <div className="mb-6">
                <h3 className="font-semibold text-foreground mb-3">{texts.yourSkills}</h3>
                <div className="flex flex-wrap gap-2">
                  {skillOptions.map(skill => (
                    <Badge
                      key={skill.id}
                      variant={selectedSkills.includes(skill.id) ? 'default' : 'outline'}
                      className="cursor-pointer py-2 px-4"
                      onClick={() => toggleSkill(skill.id)}
                    >
                      {selectedSkills.includes(skill.id) && (
                        <CheckCircle className="w-3 h-3 mr-1" />
                      )}
                      {isRTL ? skill.ar : skill.en}
                    </Badge>
                  ))}
                </div>
              </div>

              <Button 
                className="w-full h-12" 
                onClick={handleRegister}
                disabled={isRegistering || selectedSkills.length === 0}
              >
                <Shield className="w-5 h-5 mr-2" />
                {isRegistering ? texts.registering : texts.register}
              </Button>
            </div>
          ) : (
            /* Rescuer Profile */
            <>
              <div className="bg-card rounded-2xl p-6 shadow-sm fade-in">
                <h2 className="text-lg font-bold text-foreground mb-4">
                  {texts.yourProfile}
                </h2>
                
                {/* Availability Toggle */}
                <div className="flex items-center justify-between mb-6 p-4 bg-secondary/50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${myRescuerProfile.is_available ? 'bg-success' : 'bg-muted'}`} />
                    <span className="font-medium text-foreground">{texts.available}</span>
                  </div>
                  <Switch
                    checked={myRescuerProfile.is_available}
                    onCheckedChange={toggleAvailability}
                  />
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="bg-secondary/50 rounded-xl p-4 text-center">
                    <Star className="w-6 h-6 text-warning mx-auto mb-2" />
                    <p className="text-2xl font-bold text-foreground">{myRescuerProfile.rating}</p>
                    <p className="text-xs text-muted-foreground">{texts.rating}</p>
                  </div>
                  <div className="bg-secondary/50 rounded-xl p-4 text-center">
                    <Award className="w-6 h-6 text-primary mx-auto mb-2" />
                    <p className="text-2xl font-bold text-foreground">{myRescuerProfile.total_rescues}</p>
                    <p className="text-xs text-muted-foreground">{texts.rescues}</p>
                  </div>
                </div>

                {/* Skills */}
                <div className="flex flex-wrap gap-2">
                  {myRescuerProfile.skills?.map(skill => {
                    const skillInfo = skillOptions.find(s => s.id === skill);
                    return (
                      <Badge key={skill} variant="secondary">
                        {skillInfo ? (isRTL ? skillInfo.ar : skillInfo.en) : skill}
                      </Badge>
                    );
                  })}
                </div>
              </div>

              {/* Nearby Rescuers */}
              <div className="bg-card rounded-2xl p-4 shadow-sm fade-in" style={{ animationDelay: '0.1s' }}>
                <div className="flex items-center gap-2 mb-4">
                  <Users className="w-5 h-5 text-primary" />
                  <h3 className="font-semibold text-foreground">{texts.nearbyRescuers}</h3>
                </div>

                {nearbyRescuers.length > 0 ? (
                  <div className="space-y-3">
                    {nearbyRescuers.slice(0, 5).map(rescuer => (
                      <div 
                        key={rescuer.id}
                        className="flex items-center justify-between p-3 bg-secondary/50 rounded-xl"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                            <Shield className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <p className="font-medium text-foreground">
                              {isRTL ? 'منقذ' : 'Rescuer'}
                            </p>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Star className="w-3 h-3 text-warning" />
                              <span>{rescuer.rating}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <MapPin className="w-4 h-4" />
                          <span>{rescuer.distance?.toFixed(1)} {texts.km}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-4">
                    {texts.noRescuers}
                  </p>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default RescuerPage;
