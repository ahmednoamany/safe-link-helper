import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, 
  Droplet, 
  Pill, 
  AlertCircle, 
  Heart, 
  FileText,
  Plus,
  X,
  Save
} from 'lucide-react';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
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

const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const MedicalProfilePage = () => {
  const navigate = useNavigate();
  const { language } = useApp();
  const { t } = useTranslation(language);
  const { profile, loading, updateProfile } = useMedicalProfile();
  const isRTL = language === 'ar';

  const [bloodType, setBloodType] = useState(profile.blood_type || '');
  const [allergies, setAllergies] = useState<string[]>(profile.allergies);
  const [medications, setMedications] = useState<string[]>(profile.medications);
  const [conditions, setConditions] = useState<string[]>(profile.chronic_conditions);
  const [notes, setNotes] = useState(profile.emergency_notes || '');
  const [newAllergy, setNewAllergy] = useState('');
  const [newMedication, setNewMedication] = useState('');
  const [newCondition, setNewCondition] = useState('');
  const [saving, setSaving] = useState(false);

  const handleAddItem = (
    value: string, 
    list: string[], 
    setList: (items: string[]) => void,
    setInput: (val: string) => void
  ) => {
    if (value.trim() && !list.includes(value.trim())) {
      setList([...list, value.trim()]);
      setInput('');
    }
  };

  const handleRemoveItem = (item: string, list: string[], setList: (items: string[]) => void) => {
    setList(list.filter(i => i !== item));
  };

  const handleSave = async () => {
    setSaving(true);
    await updateProfile({
      blood_type: bloodType || null,
      allergies,
      medications,
      chronic_conditions: conditions,
      emergency_notes: notes || null,
    });
    setSaving(false);
  };

  const texts = {
    title: isRTL ? 'الملف الطبي' : 'Medical Profile',
    bloodType: isRTL ? 'فصيلة الدم' : 'Blood Type',
    selectBloodType: isRTL ? 'اختر فصيلة الدم' : 'Select blood type',
    allergies: isRTL ? 'الحساسية' : 'Allergies',
    addAllergy: isRTL ? 'إضافة حساسية...' : 'Add allergy...',
    medications: isRTL ? 'الأدوية' : 'Medications',
    addMedication: isRTL ? 'إضافة دواء...' : 'Add medication...',
    conditions: isRTL ? 'الأمراض المزمنة' : 'Chronic Conditions',
    addCondition: isRTL ? 'إضافة حالة...' : 'Add condition...',
    emergencyNotes: isRTL ? 'ملاحظات الطوارئ' : 'Emergency Notes',
    notesPlaceholder: isRTL ? 'معلومات مهمة للمسعفين...' : 'Important info for responders...',
    save: isRTL ? 'حفظ' : 'Save',
    saving: isRTL ? 'جاري الحفظ...' : 'Saving...',
  };

  return (
    <Layout>
      <div className="page-container" dir={isRTL ? 'rtl' : 'ltr'}>
        {/* Header */}
        <div className="page-header">
          <button
            onClick={() => navigate(-1)}
            aria-label={isRTL ? 'رجوع' : 'Go back'}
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
          {/* Blood Type */}
          <div className="bg-card rounded-2xl p-4 shadow-sm fade-in">
            <div className="flex items-center gap-2 mb-3">
              <Droplet className="w-5 h-5 text-destructive" />
              <h3 className="font-semibold text-foreground">{texts.bloodType}</h3>
            </div>
            <Select value={bloodType} onValueChange={setBloodType}>
              <SelectTrigger>
                <SelectValue placeholder={texts.selectBloodType} />
              </SelectTrigger>
              <SelectContent>
                {bloodTypes.map(type => (
                  <SelectItem key={type} value={type}>{type}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Allergies */}
          <div className="bg-card rounded-2xl p-4 shadow-sm fade-in" style={{ animationDelay: '0.1s' }}>
            <div className="flex items-center gap-2 mb-3">
              <AlertCircle className="w-5 h-5 text-warning" />
              <h3 className="font-semibold text-foreground">{texts.allergies}</h3>
            </div>
            <div className="flex flex-wrap gap-2 mb-3">
              {allergies.map(item => (
                <Badge key={item} variant="secondary" className="gap-1">
                  {item}
                  <X 
                    className="w-3 h-3 cursor-pointer" 
                    onClick={() => handleRemoveItem(item, allergies, setAllergies)}
                  />
                </Badge>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                value={newAllergy}
                onChange={(e) => setNewAllergy(e.target.value)}
                placeholder={texts.addAllergy}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleAddItem(newAllergy, allergies, setAllergies, setNewAllergy);
                  }
                }}
              />
              <Button
                size="icon"
                variant="outline"
                onClick={() => handleAddItem(newAllergy, allergies, setAllergies, setNewAllergy)}
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Medications */}
          <div className="bg-card rounded-2xl p-4 shadow-sm fade-in" style={{ animationDelay: '0.15s' }}>
            <div className="flex items-center gap-2 mb-3">
              <Pill className="w-5 h-5 text-primary" />
              <h3 className="font-semibold text-foreground">{texts.medications}</h3>
            </div>
            <div className="flex flex-wrap gap-2 mb-3">
              {medications.map(item => (
                <Badge key={item} variant="secondary" className="gap-1">
                  {item}
                  <X 
                    className="w-3 h-3 cursor-pointer" 
                    onClick={() => handleRemoveItem(item, medications, setMedications)}
                  />
                </Badge>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                value={newMedication}
                onChange={(e) => setNewMedication(e.target.value)}
                placeholder={texts.addMedication}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleAddItem(newMedication, medications, setMedications, setNewMedication);
                  }
                }}
              />
              <Button
                size="icon"
                variant="outline"
                onClick={() => handleAddItem(newMedication, medications, setMedications, setNewMedication)}
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Chronic Conditions */}
          <div className="bg-card rounded-2xl p-4 shadow-sm fade-in" style={{ animationDelay: '0.2s' }}>
            <div className="flex items-center gap-2 mb-3">
              <Heart className="w-5 h-5 text-destructive" />
              <h3 className="font-semibold text-foreground">{texts.conditions}</h3>
            </div>
            <div className="flex flex-wrap gap-2 mb-3">
              {conditions.map(item => (
                <Badge key={item} variant="secondary" className="gap-1">
                  {item}
                  <X 
                    className="w-3 h-3 cursor-pointer" 
                    onClick={() => handleRemoveItem(item, conditions, setConditions)}
                  />
                </Badge>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                value={newCondition}
                onChange={(e) => setNewCondition(e.target.value)}
                placeholder={texts.addCondition}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleAddItem(newCondition, conditions, setConditions, setNewCondition);
                  }
                }}
              />
              <Button
                size="icon"
                variant="outline"
                onClick={() => handleAddItem(newCondition, conditions, setConditions, setNewCondition)}
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Emergency Notes */}
          <div className="bg-card rounded-2xl p-4 shadow-sm fade-in" style={{ animationDelay: '0.25s' }}>
            <div className="flex items-center gap-2 mb-3">
              <FileText className="w-5 h-5 text-muted-foreground" />
              <h3 className="font-semibold text-foreground">{texts.emergencyNotes}</h3>
            </div>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={texts.notesPlaceholder}
              rows={4}
            />
          </div>

          {/* Save Button */}
          <Button 
            className="w-full h-12" 
            onClick={handleSave}
            disabled={saving}
          >
            <Save className="w-5 h-5 mr-2" />
            {saving ? texts.saving : texts.save}
          </Button>
        </div>
      </div>
    </Layout>
  );
};

export default MedicalProfilePage;
