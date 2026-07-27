import { useMemo, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Plus, Trash2, Phone, Star, Loader2, Upload, FileText } from 'lucide-react';
import Layout from '@/components/Layout';
import UserAvatar from '@/components/UserAvatar';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useTranslation } from '@/lib/translations';
import { useEmergencyContacts } from '@/hooks/useEmergencyContacts';
import { parseVCF } from '@/lib/vcfParser';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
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

const ContactsPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { language } = useApp();
  const { contacts, loading, addContact, deleteContact, setPrimaryContact, replaceAllContacts } = useEmergencyContacts();
  const { t } = useTranslation(language);
  const isRTL = language === 'ar';
  const vcfInputRef = useRef<HTMLInputElement>(null);

  const canUseContactPicker = useMemo(() => {
    return typeof (navigator as any)?.contacts?.select === 'function';
  }, []);
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [newContact, setNewContact] = useState({
    name: '',
    relationship: '',
    phone: '',
  });

  const handleImportFromDevice = async () => {
    if (!canUseContactPicker) {
      toast({
        title: isRTL ? 'غير مدعوم' : 'Not supported',
        description: isRTL
          ? 'ميزة استيراد جهات الاتصال تحتاج متصفح/جهاز يدعم Contact Picker.'
          : 'Contact import requires a browser/device that supports the Contact Picker API.',
        variant: 'destructive',
      });
      return;
    }

    try {
      setIsImporting(true);

      // Note: Contact Picker API always shows a picker UI; it can't auto-read all contacts silently.
      const picked = (await (navigator as any).contacts.select(['name', 'tel'], { multiple: true })) as Array<{
        name?: string[];
        tel?: string[];
      }>;

      const normalized = (picked || [])
        .map((c) => ({
          name: (c.name?.[0] ?? '').trim(),
          phone: (c.tel?.[0] ?? '').trim(),
        }))
        .filter((c) => c.name && c.phone);

      // De-dup by phone
      const dedupedMap = new Map<string, { name: string; phone: string }>();
      for (const c of normalized) dedupedMap.set(c.phone, c);
      const deduped = Array.from(dedupedMap.values());

      const payload = deduped.map((c, idx) => ({
        name: c.name,
        relationship: '',
        phone: c.phone,
        avatar: '',
        isPrimary: idx === 0,
        priority: idx + 1,
      }));

      const ok = await replaceAllContacts(payload);
      if (ok) {
        toast({
          title: isRTL ? 'تم الاستيراد' : 'Imported',
          description: isRTL
            ? `تم استبدال جهات اتصال الطوارئ بعدد ${payload.length}`
            : `Emergency contacts replaced (${payload.length})`,
        });
      }
    } catch (e: any) {
      toast({
        title: isRTL ? 'خطأ' : 'Error',
        description: e?.message || (isRTL ? 'فشل استيراد جهات الاتصال' : 'Failed to import contacts'),
        variant: 'destructive',
      });
    } finally {
      setIsImporting(false);
    }
  };

  const handleVCFImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsImporting(true);
      const text = await file.text();
      const parsed = parseVCF(text);

      if (parsed.length === 0) {
        toast({
          title: isRTL ? 'لا توجد جهات اتصال' : 'No contacts found',
          description: isRTL ? 'لم يتم العثور على جهات اتصال في الملف' : 'No valid contacts found in the file',
          variant: 'destructive',
        });
        return;
      }

      const payload = parsed.map((c, idx) => ({
        name: c.name,
        relationship: '',
        phone: c.phone,
        avatar: '',
        isPrimary: idx === 0,
        priority: idx + 1,
      }));

      const ok = await replaceAllContacts(payload);
      if (ok) {
        toast({
          title: isRTL ? 'تم الاستيراد' : 'Imported',
          description: isRTL
            ? `تم استبدال جهات الاتصال بعدد ${payload.length}`
            : `Replaced contacts (${payload.length})`,
        });
      }
    } catch (err: any) {
      toast({
        title: isRTL ? 'خطأ' : 'Error',
        description: err?.message || (isRTL ? 'فشل قراءة الملف' : 'Failed to read file'),
        variant: 'destructive',
      });
    } finally {
      setIsImporting(false);
      if (vcfInputRef.current) vcfInputRef.current.value = '';
    }
  };

  const handleAddContact = async () => {
    if (!newContact.name || !newContact.phone) {
      toast({
        title: isRTL ? "معلومات ناقصة" : "Missing information",
        description: isRTL ? "يرجى ملء الاسم ورقم الهاتف" : "Please fill in name and phone number.",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);
    const result = await addContact({
      name: newContact.name,
      relationship: newContact.relationship,
      phone: newContact.phone,
      avatar: '',
      isPrimary: contacts.length === 0,
      priority: contacts.length + 1,
    });
    setIsSaving(false);

    if (result) {
      setNewContact({ name: '', relationship: '', phone: '' });
      setIsDialogOpen(false);
      toast({
        title: isRTL ? "تمت الإضافة" : "Contact added",
        description: isRTL ? `تمت إضافة ${newContact.name} إلى جهات اتصال الطوارئ` : `${newContact.name} has been added.`,
      });
    }
  };

  const handleDeleteContact = async (id: string) => {
    const success = await deleteContact(id);
    if (success) {
      toast({
        title: isRTL ? "تم الحذف" : "Contact removed",
        description: isRTL ? "تم حذف جهة الاتصال" : "Contact has been removed.",
      });
    }
  };

  const handleSetPrimary = async (id: string) => {
    const success = await setPrimaryContact(id);
    if (success) {
      toast({
        title: isRTL ? "تم التحديث" : "Primary updated",
        description: isRTL ? "تم تعيين جهة الاتصال الأساسية" : "Primary contact updated.",
      });
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="page-container flex items-center justify-center min-h-screen">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="page-container" dir={isRTL ? 'rtl' : 'ltr'}>
        {/* Header */}
        <div className="page-header justify-between">
          <button
            onClick={() => navigate(-1)}
            aria-label={isRTL ? 'رجوع' : 'Go back'}
            className="icon-button text-foreground hover:bg-secondary"
          >
            <ChevronLeft className={`w-6 h-6 ${isRTL ? 'rotate-180' : ''}`} />
          </button>
          <h1 className="text-lg font-semibold text-foreground">{t('emergencyContactsTitle')}</h1>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <button className="icon-button text-primary hover:bg-primary/10">
                <Plus className="w-6 h-6" />
              </button>
            </DialogTrigger>
            <DialogContent className="max-w-sm mx-4">
              <DialogHeader>
                <DialogTitle>{t('addContact')}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">{t('name')}</label>
                  <input
                    type="text"
                    value={newContact.name}
                    onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
                    className="input-field"
                    placeholder={isRTL ? "محمد أحمد" : "John Doe"}
                  />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">{t('relationship')}</label>
                  <input
                    type="text"
                    value={newContact.relationship}
                    onChange={(e) => setNewContact({ ...newContact, relationship: e.target.value })}
                    className="input-field"
                    placeholder={isRTL ? "مثال: زوجة، طبيب، صديق" : "e.g., Wife, Doctor"}
                  />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">{t('phoneNumber')}</label>
                  <input
                    type="tel"
                    value={newContact.phone}
                    onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
                    className="input-field"
                    placeholder="+20 123 456 7890"
                    dir="ltr"
                  />
                </div>
                <Button onClick={handleAddContact} className="w-full" disabled={isSaving}>
                  {isSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  {t('addContact')}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Import Buttons */}
        <div className="px-6 pb-2 space-y-2">
          {canUseContactPicker && (
            <Button
              type="button"
              variant="secondary"
              className="w-full"
              onClick={handleImportFromDevice}
              disabled={isImporting}
            >
              {isImporting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Upload className="w-4 h-4 mr-2" />}
              {isRTL ? 'استيراد من جهات الاتصال' : 'Import from device contacts'}
            </Button>
          )}

          {/* VCF Import */}
          <input
            ref={vcfInputRef}
            type="file"
            accept=".vcf,text/vcard"
            onChange={handleVCFImport}
            className="hidden"
            id="vcf-upload"
          />
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={() => vcfInputRef.current?.click()}
            disabled={isImporting}
          >
            {isImporting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <FileText className="w-4 h-4 mr-2" />}
            {isRTL ? 'استيراد من ملف VCF' : 'Import from VCF file'}
          </Button>
        </div>


        <div className="px-6 space-y-3">
          {contacts.length === 0 ? (
            <div className="text-center py-12 fade-in">
              <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4">
                <Phone className="w-10 h-10 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">{t('noContacts')}</h3>
              <p className="text-muted-foreground mb-4">{t('addEmergencyContact')}</p>
              <Button onClick={() => setIsDialogOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                {t('addContact')}
              </Button>
            </div>
          ) : (
            contacts.map((contact, index) => (
              <div
                key={contact.id}
                className="bg-card rounded-2xl p-4 shadow-sm flex items-center gap-4 fade-in"
                style={{ animationDelay: `${0.1 * index}s` }}
              >
                <UserAvatar
                  src={contact.avatar}
                  name={contact.name}
                  size="md"
                  showOnlineStatus={contact.isPrimary}
                  isOnline
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-foreground truncate">{contact.name}</h3>
                    {contact.isPrimary && (
                      <Star className="w-4 h-4 text-warning fill-warning" />
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">{contact.relationship}</p>
                  <p className="text-xs text-muted-foreground" dir="ltr">{contact.phone}</p>
                </div>
                <div className="flex items-center gap-2">
                  {!contact.isPrimary && (
                    <button
                      onClick={() => handleSetPrimary(contact.id)}
                      className="icon-button text-muted-foreground hover:text-warning hover:bg-warning/10"
                      title={t('setPrimary')}
                    >
                      <Star className="w-5 h-5" />
                    </button>
                  )}
                  <button
                    onClick={() => window.location.href = `tel:${contact.phone}`}
                    className="call-button"
                  >
                    <Phone className="w-5 h-5" />
                  </button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <button className="icon-button text-muted-foreground hover:text-sos hover:bg-sos/10">
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="max-w-sm mx-4">
                      <AlertDialogHeader>
                        <AlertDialogTitle>{t('removeContact')}</AlertDialogTitle>
                        <AlertDialogDescription>
                          {t('removeContactDesc').replace('from', contact.name)}
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>{t('cancel')}</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDeleteContact(contact.id)}
                          className="bg-sos hover:bg-sos/90"
                        >
                          {t('remove')}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </Layout>
  );
};

export default ContactsPage;
