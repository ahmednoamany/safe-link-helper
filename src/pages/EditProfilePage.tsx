import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Check, Camera, Pencil, Phone, Save, Plus, Loader2 } from 'lucide-react';
import Layout from '@/components/Layout';
import UserAvatar from '@/components/UserAvatar';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { useImageUpload } from '@/hooks/useImageUpload';
import { supabase } from '@/integrations/supabase/client-safe';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

const EditProfilePage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, setUser, language, setLanguage } = useApp();
  const { uploadAvatar, uploading } = useImageUpload();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [avatarUrl, setAvatarUrl] = useState(user.avatar);
  
  const [formData, setFormData] = useState({
    fullName: user.fullName,
    phoneNumber: user.phoneNumber,
    age: user.age,
    bloodType: user.bloodType,
    preferredLanguage: user.preferredLanguage,
    emergencyAlerts: user.emergencyAlerts,
    medicalConditions: user.medicalConditions,
  });

  // Get current user ID
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUserId(session.user.id);
      }
    });
  }, []);

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!userId) {
      toast({
        title: "خطأ",
        description: "يجب تسجيل الدخول أولاً لرفع الصورة",
        variant: "destructive",
      });
      return;
    }

    const url = await uploadAvatar(file, userId);
    if (url) {
      setAvatarUrl(url);
      setUser({
        ...user,
        avatar: url,
      });
    }
  };

  const handleSave = async () => {
    // Update local state
    setUser({
      ...user,
      ...formData,
      avatar: avatarUrl,
    });

    // Save to database if logged in
    if (userId) {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: formData.fullName,
          phone: formData.phoneNumber,
          avatar_url: avatarUrl,
          language: formData.preferredLanguage.includes('Arabic') ? 'ar' : 'en',
        })
        .eq('user_id', userId);

      if (error) {
        toast({
          title: "خطأ",
          description: "فشل حفظ البيانات",
          variant: "destructive",
        });
        return;
      }
    }

    toast({
      title: "تم الحفظ",
      description: "تم تحديث ملفك الشخصي بنجاح.",
    });
    navigate(-1);
  };

  const handleDeleteAccount = () => {
    toast({
      title: "Account deleted",
      description: "Your account has been permanently deleted.",
      variant: "destructive",
    });
    navigate('/');
  };

  const handleLanguageChange = (value: string) => {
    setFormData({ ...formData, preferredLanguage: value });
    if (value.includes('Arabic')) {
      setLanguage('ar');
    } else {
      setLanguage('en');
    }
  };

  const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  const languages = ['English (US)', 'English (UK)', 'Arabic', 'Spanish', 'French'];

  return (
    <Layout showNav={true}>
      <div className="page-container">
        {/* Header */}
        <div className="page-header justify-between">
          <button
            onClick={() => navigate(-1)}
            className="icon-button text-foreground hover:bg-secondary"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h1 className="text-lg font-semibold text-foreground">Edit Profile</h1>
          <button
            onClick={handleSave}
            className="icon-button text-primary hover:bg-primary/10"
          >
            <Check className="w-6 h-6" />
          </button>
        </div>

        <div className="px-6 pb-8">
          {/* Avatar Section */}
          <div className="flex flex-col items-center mb-8 fade-in">
            <div className="relative">
              <UserAvatar src={avatarUrl} name={user.fullName} size="xl" />
              <button 
                onClick={handleAvatarClick}
                disabled={uploading}
                className="absolute bottom-0 right-0 w-10 h-10 bg-primary rounded-full flex items-center justify-center text-primary-foreground shadow-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
              >
                {uploading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Camera className="w-5 h-5" />
                )}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
            <p className="text-muted-foreground text-sm mt-3">
              {uploading ? 'جاري رفع الصورة...' : 'Tap to change photo'}
            </p>
          </div>

          {/* Personal Details */}
          <div className="bg-card rounded-2xl p-4 shadow-sm mb-4 fade-in" style={{ animationDelay: '0.1s' }}>
            <p className="section-title mb-4">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              Personal Details
            </p>

            {/* Full Name */}
            <div className="mb-4">
              <label className="text-sm text-muted-foreground mb-1 block">Full Name</label>
              <div className="relative">
                <input
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="input-field pr-10"
                />
                <Pencil className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              </div>
            </div>

            {/* Phone Number */}
            <div className="mb-4">
              <label className="text-sm text-muted-foreground mb-1 block">Phone Number</label>
              <div className="relative">
                <input
                  type="tel"
                  value={formData.phoneNumber}
                  onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                  className="input-field pr-10"
                />
                <Phone className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              </div>
            </div>

            {/* Age & Blood Type */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-muted-foreground mb-1 block">Age</label>
                <input
                  type="number"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: parseInt(e.target.value) || 0 })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground mb-1 block">Blood Type</label>
                <Select
                  value={formData.bloodType}
                  onValueChange={(value) => setFormData({ ...formData, bloodType: value })}
                >
                  <SelectTrigger className="input-field border-0 h-auto">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {bloodTypes.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Preferences */}
          <div className="bg-card rounded-2xl p-4 shadow-sm mb-4 fade-in" style={{ animationDelay: '0.2s' }}>
            <p className="section-title mb-4">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="4" y1="21" x2="4" y2="14" />
                <line x1="4" y1="10" x2="4" y2="3" />
                <line x1="12" y1="21" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12" y2="3" />
                <line x1="20" y1="21" x2="20" y2="16" />
                <line x1="20" y1="12" x2="20" y2="3" />
                <line x1="1" y1="14" x2="7" y2="14" />
                <line x1="9" y1="8" x2="15" y2="8" />
                <line x1="17" y1="16" x2="23" y2="16" />
              </svg>
              Preferences
            </p>

            {/* Preferred Language */}
            <div className="mb-4">
              <label className="text-sm text-muted-foreground mb-1 block">Preferred Language</label>
              <Select
                value={formData.preferredLanguage}
                onValueChange={handleLanguageChange}
              >
                <SelectTrigger className="input-field border-0 h-auto">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {languages.map((lang) => (
                    <SelectItem key={lang} value={lang}>
                      {lang}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Emergency Alerts */}
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-foreground">Emergency Alerts</p>
                <p className="text-sm text-muted-foreground">Receive critical push notifications</p>
              </div>
              <Switch
                checked={formData.emergencyAlerts}
                onCheckedChange={(checked) => setFormData({ ...formData, emergencyAlerts: checked })}
              />
            </div>
          </div>

          {/* Medical Conditions */}
          <div className="bg-card rounded-2xl p-4 shadow-sm mb-6 fade-in" style={{ animationDelay: '0.3s' }}>
            <p className="section-title mb-4">
              <Plus className="w-4 h-4" />
              Medical Conditions
            </p>
            <textarea
              value={formData.medicalConditions}
              onChange={(e) => setFormData({ ...formData, medicalConditions: e.target.value })}
              placeholder="List any chronic conditions or allergies (e.g., Asthma, Penicillin Allergy)..."
              className="input-field min-h-[80px] resize-none"
            />
          </div>

          {/* Save Button */}
          <Button
            onClick={handleSave}
            className="w-full h-14 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold mb-4"
          >
            Save Changes
            <Save className="w-5 h-5 ml-2" />
          </Button>

          {/* Delete Account */}
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button className="w-full text-center text-sos font-medium hover:underline">
                Delete Account
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent className="max-w-sm mx-4">
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Account?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete your account and remove all your data.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDeleteAccount}
                  className="bg-sos hover:bg-sos/90"
                >
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </Layout>
  );
};

export default EditProfilePage;
