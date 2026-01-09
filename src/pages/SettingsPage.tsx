import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Bell, Moon, Volume2, Vibrate, Globe, ChevronRight, MessageSquare } from 'lucide-react';
import Layout from '@/components/Layout';
import { Switch } from '@/components/ui/switch';
import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const SettingsPage = () => {
  const navigate = useNavigate();
  const { language, setLanguage } = useApp();
  const [settings, setSettings] = useState({
    pushNotifications: true,
    soundAlerts: true,
    vibration: true,
    darkMode: false,
  });

  const handleLanguageChange = (value: string) => {
    setLanguage(value as 'en' | 'ar');
  };

  return (
    <Layout>
      <div className="page-container">
        {/* Header */}
        <div className="page-header">
          <button
            onClick={() => navigate(-1)}
            className="icon-button text-foreground hover:bg-secondary"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h1 className="flex-1 text-center text-lg font-semibold text-foreground mr-10">
            Settings
          </h1>
        </div>

        <div className="px-6 space-y-4">
          {/* Notifications */}
          <div className="bg-card rounded-2xl p-4 shadow-sm fade-in">
            <p className="section-title mb-4">
              <Bell className="w-4 h-4" />
              Notifications
            </p>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-foreground">Push Notifications</p>
                  <p className="text-sm text-muted-foreground">Receive emergency alerts</p>
                </div>
                <Switch
                  checked={settings.pushNotifications}
                  onCheckedChange={(checked) =>
                    setSettings({ ...settings, pushNotifications: checked })
                  }
                />
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Volume2 className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium text-foreground">Sound Alerts</p>
                    <p className="text-sm text-muted-foreground">Play sound for alerts</p>
                  </div>
                </div>
                <Switch
                  checked={settings.soundAlerts}
                  onCheckedChange={(checked) =>
                    setSettings({ ...settings, soundAlerts: checked })
                  }
                />
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Vibrate className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium text-foreground">Vibration</p>
                    <p className="text-sm text-muted-foreground">Vibrate on alerts</p>
                  </div>
                </div>
                <Switch
                  checked={settings.vibration}
                  onCheckedChange={(checked) =>
                    setSettings({ ...settings, vibration: checked })
                  }
                />
              </div>
            </div>
          </div>

          {/* Appearance */}
          <div className="bg-card rounded-2xl p-4 shadow-sm fade-in" style={{ animationDelay: '0.1s' }}>
            <p className="section-title mb-4">
              <Moon className="w-4 h-4" />
              Appearance
            </p>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-foreground">Dark Mode</p>
                <p className="text-sm text-muted-foreground">Use dark theme</p>
              </div>
              <Switch
                checked={settings.darkMode}
                onCheckedChange={(checked) =>
                  setSettings({ ...settings, darkMode: checked })
                }
              />
            </div>
          </div>

          {/* Language */}
          <div className="bg-card rounded-2xl p-4 shadow-sm fade-in" style={{ animationDelay: '0.2s' }}>
            <p className="section-title mb-4">
              <Globe className="w-4 h-4" />
              Language
            </p>
            <Select value={language} onValueChange={handleLanguageChange}>
              <SelectTrigger className="input-field border-0 h-auto">
                <SelectValue placeholder="Select language" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="ar">العربية</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* SMS Testing */}
          <div className="bg-card rounded-2xl shadow-sm overflow-hidden fade-in" style={{ animationDelay: '0.3s' }}>
            <button
              onClick={() => navigate('/sms-test')}
              className="w-full flex items-center justify-between p-4 hover:bg-secondary/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <MessageSquare className="w-5 h-5 text-primary" />
                <div className="text-right">
                  <span className="font-medium text-foreground block">اختبار SMS</span>
                  <span className="text-sm text-muted-foreground">تحقق من إعدادات Twilio</span>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>

          {/* About */}
          <div className="bg-card rounded-2xl shadow-sm overflow-hidden fade-in" style={{ animationDelay: '0.4s' }}>
            <button
              onClick={() => navigate('/privacy')}
              className="w-full flex items-center justify-between p-4 hover:bg-secondary/50 transition-colors"
            >
              <span className="font-medium text-foreground">Privacy Policy</span>
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            </button>
            <div className="border-t border-border" />
            <button className="w-full flex items-center justify-between p-4 hover:bg-secondary/50 transition-colors">
              <span className="font-medium text-foreground">Terms of Service</span>
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            </button>
            <div className="border-t border-border" />
            <div className="p-4">
              <p className="text-sm text-muted-foreground">Version 2.4.1</p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default SettingsPage;
