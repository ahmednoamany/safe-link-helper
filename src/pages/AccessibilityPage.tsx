import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, 
  Accessibility, 
  Eye, 
  Volume2, 
  Hand,
  Smartphone,
  Type,
  Contrast
} from 'lucide-react';
import Layout from '@/components/Layout';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { useApp } from '@/context/AppContext';
import { useTranslation } from '@/lib/translations';
import { useMedicalProfile } from '@/hooks/useMedicalProfile';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const AccessibilityPage = () => {
  const navigate = useNavigate();
  const { language } = useApp();
  const { t } = useTranslation(language);
  const isRTL = language === 'ar';
  const { profile, updateProfile } = useMedicalProfile();

  const [settings, setSettings] = useState({
    mode: 'standard',
    largeText: false,
    highContrast: false,
    reduceMotion: false,
    screenReader: false,
    voiceCommands: false,
    hapticFeedback: true,
    textSize: [100],
  });

  useEffect(() => {
    if (profile.accessibility_mode) {
      setSettings(prev => ({
        ...prev,
        mode: profile.accessibility_mode,
        largeText: profile.accessibility_mode === 'elderly' || profile.accessibility_mode === 'visual',
        highContrast: profile.accessibility_mode === 'visual',
      }));
    }
  }, [profile]);

  const handleModeChange = async (mode: string) => {
    setSettings(prev => ({ ...prev, mode }));
    
    // Apply mode-specific settings
    if (mode === 'elderly') {
      setSettings(prev => ({
        ...prev,
        mode,
        largeText: true,
        hapticFeedback: true,
        textSize: [120],
      }));
    } else if (mode === 'visual') {
      setSettings(prev => ({
        ...prev,
        mode,
        largeText: true,
        highContrast: true,
        screenReader: true,
        textSize: [130],
      }));
    } else if (mode === 'motor') {
      setSettings(prev => ({
        ...prev,
        mode,
        hapticFeedback: true,
        reduceMotion: true,
      }));
    }

    await updateProfile({ accessibility_mode: mode });
  };

  const applyTextSize = () => {
    document.documentElement.style.fontSize = `${settings.textSize[0]}%`;
  };

  useEffect(() => {
    applyTextSize();
  }, [settings.textSize]);

  const texts = {
    title: isRTL ? 'إمكانية الوصول' : 'Accessibility',
    mode: isRTL ? 'وضع الوصول' : 'Accessibility Mode',
    standard: isRTL ? 'قياسي' : 'Standard',
    elderly: isRTL ? 'كبار السن' : 'Elderly',
    visual: isRTL ? 'ضعف البصر' : 'Visual Impairment',
    motor: isRTL ? 'ضعف الحركة' : 'Motor Impairment',
    display: isRTL ? 'العرض' : 'Display',
    largeText: isRTL ? 'نص كبير' : 'Large Text',
    largeTextDesc: isRTL ? 'تكبير حجم النص' : 'Increase text size',
    textSize: isRTL ? 'حجم النص' : 'Text Size',
    highContrast: isRTL ? 'تباين عالي' : 'High Contrast',
    highContrastDesc: isRTL ? 'زيادة التباين للقراءة' : 'Increase contrast for reading',
    reduceMotion: isRTL ? 'تقليل الحركة' : 'Reduce Motion',
    reduceMotionDesc: isRTL ? 'تقليل الرسوم المتحركة' : 'Reduce animations',
    interaction: isRTL ? 'التفاعل' : 'Interaction',
    screenReader: isRTL ? 'قارئ الشاشة' : 'Screen Reader',
    screenReaderDesc: isRTL ? 'تحسين التوافق مع قارئ الشاشة' : 'Improve screen reader compatibility',
    voiceCommands: isRTL ? 'الأوامر الصوتية' : 'Voice Commands',
    voiceCommandsDesc: isRTL ? 'التحكم بالصوت' : 'Control with voice',
    hapticFeedback: isRTL ? 'الاستجابة اللمسية' : 'Haptic Feedback',
    hapticFeedbackDesc: isRTL ? 'اهتزاز عند اللمس' : 'Vibration on touch',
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
          {/* Accessibility Mode */}
          <div className="bg-card rounded-2xl p-4 shadow-sm fade-in">
            <div className="flex items-center gap-2 mb-4">
              <Accessibility className="w-5 h-5 text-primary" />
              <h3 className="font-semibold text-foreground">{texts.mode}</h3>
            </div>
            <Select value={settings.mode} onValueChange={handleModeChange}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="standard">{texts.standard}</SelectItem>
                <SelectItem value="elderly">{texts.elderly}</SelectItem>
                <SelectItem value="visual">{texts.visual}</SelectItem>
                <SelectItem value="motor">{texts.motor}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Display Settings */}
          <div className="bg-card rounded-2xl p-4 shadow-sm fade-in" style={{ animationDelay: '0.1s' }}>
            <div className="flex items-center gap-2 mb-4">
              <Eye className="w-5 h-5 text-primary" />
              <h3 className="font-semibold text-foreground">{texts.display}</h3>
            </div>
            
            <div className="space-y-4">
              {/* Text Size Slider */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Type className="w-5 h-5 text-muted-foreground" />
                    <span className="font-medium text-foreground">{texts.textSize}</span>
                  </div>
                  <span className="text-sm text-muted-foreground">{settings.textSize[0]}%</span>
                </div>
                <Slider
                  value={settings.textSize}
                  onValueChange={(value) => setSettings(prev => ({ ...prev, textSize: value }))}
                  min={80}
                  max={150}
                  step={10}
                  className="w-full"
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Contrast className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium text-foreground">{texts.highContrast}</p>
                    <p className="text-sm text-muted-foreground">{texts.highContrastDesc}</p>
                  </div>
                </div>
                <Switch
                  checked={settings.highContrast}
                  onCheckedChange={(checked) => setSettings(prev => ({ ...prev, highContrast: checked }))}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-foreground">{texts.reduceMotion}</p>
                  <p className="text-sm text-muted-foreground">{texts.reduceMotionDesc}</p>
                </div>
                <Switch
                  checked={settings.reduceMotion}
                  onCheckedChange={(checked) => setSettings(prev => ({ ...prev, reduceMotion: checked }))}
                />
              </div>
            </div>
          </div>

          {/* Interaction Settings */}
          <div className="bg-card rounded-2xl p-4 shadow-sm fade-in" style={{ animationDelay: '0.15s' }}>
            <div className="flex items-center gap-2 mb-4">
              <Hand className="w-5 h-5 text-primary" />
              <h3 className="font-semibold text-foreground">{texts.interaction}</h3>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Smartphone className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium text-foreground">{texts.screenReader}</p>
                    <p className="text-sm text-muted-foreground">{texts.screenReaderDesc}</p>
                  </div>
                </div>
                <Switch
                  checked={settings.screenReader}
                  onCheckedChange={(checked) => setSettings(prev => ({ ...prev, screenReader: checked }))}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Volume2 className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium text-foreground">{texts.voiceCommands}</p>
                    <p className="text-sm text-muted-foreground">{texts.voiceCommandsDesc}</p>
                  </div>
                </div>
                <Switch
                  checked={settings.voiceCommands}
                  onCheckedChange={(checked) => setSettings(prev => ({ ...prev, voiceCommands: checked }))}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-foreground">{texts.hapticFeedback}</p>
                  <p className="text-sm text-muted-foreground">{texts.hapticFeedbackDesc}</p>
                </div>
                <Switch
                  checked={settings.hapticFeedback}
                  onCheckedChange={(checked) => setSettings(prev => ({ ...prev, hapticFeedback: checked }))}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default AccessibilityPage;
