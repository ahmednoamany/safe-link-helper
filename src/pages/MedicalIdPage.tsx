import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, Bell, Phone, Plus, Heart, Share2, QrCode, Copy, Check, FileText } from "lucide-react";
import Layout from "@/components/Layout";
import UserAvatar from "@/components/UserAvatar";
import { useApp } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import MedicalIdShare from "@/components/MedicalIdShare";
import MedicalVault from "@/components/premium/MedicalVault";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const MedicalIdPage = () => {
  const navigate = useNavigate();
  const { user, contacts, doctor, language } = useApp();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const isRTL = language === "ar";

  const primaryContact = contacts.find((c) => c.isPrimary);
  const conditions = useMemo(() => {
    return user.medicalConditions?.split(", ").filter(Boolean) || [];
  }, [user.medicalConditions]);

  const shareUrl = useMemo(() => {
    return `${window.location.origin}/medical-id?uid=${user.id || "guest"}`;
  }, [user.id]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast({ title: "تم النسخ", description: "تم نسخ الرابط" });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({ title: "خطأ", description: "فشل في نسخ الرابط", variant: "destructive" });
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Medical ID - RescueLink",
          text: `معلوماتي الطبية الطارئة: ${user.fullName}`,
          url: shareUrl,
        });
      } catch (e) {
        // User cancelled or error
      }
    } else {
      handleCopyLink();
    }
  };

  return (
    <Layout>
      <div className="page-container" dir={isRTL ? "rtl" : "ltr"}>
        {/* Header */}
        <div className="page-header justify-between">
          <button
            onClick={() => navigate(-1)}
            className="icon-button text-foreground hover:bg-secondary"
          >
            <ChevronLeft className={`w-6 h-6 ${isRTL ? "rotate-180" : ""}`} />
          </button>
          <h1 className="text-xl font-bold text-foreground">Medical ID</h1>
          <Dialog>
            <DialogTrigger asChild>
              <button className="icon-button text-primary hover:bg-primary/10">
                <QrCode className="w-5 h-5" />
              </button>
            </DialogTrigger>
            <DialogContent className="max-w-sm mx-4">
              <DialogHeader>
                <DialogTitle className="text-center">مشاركة Medical ID</DialogTitle>
              </DialogHeader>
              <MedicalIdShare shareUrl={shareUrl} />
              <div className="flex gap-2 mt-4">
                <Button variant="outline" className="flex-1" onClick={handleCopyLink}>
                  {copied ? <Check className="w-4 h-4 ml-2" /> : <Copy className="w-4 h-4 ml-2" />}
                  نسخ الرابط
                </Button>
                <Button className="flex-1" onClick={handleShare}>
                  <Share2 className="w-4 h-4 ml-2" />
                  مشاركة
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="px-6 space-y-4">
          {/* User Card */}
          <div className="bg-card rounded-2xl p-4 shadow-sm flex items-center gap-4 fade-in">
            <UserAvatar
              src={user.avatar}
              name={user.fullName}
              size="lg"
              showOnlineStatus
              isOnline
            />
            <div className="flex-1">
              <h2 className="text-xl font-bold text-foreground">{user.fullName}</h2>
              <p className="text-muted-foreground text-sm">ID: {user.id?.slice(0, 8) || "N/A"}</p>
            </div>
            <button className="icon-button text-muted-foreground">
              <Bell className="w-5 h-5" />
            </button>
          </div>

          {/* Blood Type Card */}
          <div
            className="bg-card rounded-2xl p-4 shadow-sm fade-in"
            style={{ animationDelay: "0.1s" }}
          >
            <div className="flex justify-between items-center">
              <div>
                <p className="section-title mb-1">فصيلة الدم</p>
                <p className="text-2xl font-bold text-foreground">
                  {user.bloodType || "غير محدد"}
                </p>
              </div>
              <div className="w-14 h-14 bg-destructive/10 rounded-full flex items-center justify-center">
                <span className="text-xl font-bold text-destructive">
                  {user.bloodType || "?"}
                </span>
              </div>
            </div>
          </div>

          {/* Primary Contact Card */}
          {primaryContact && (
            <div
              className="bg-card rounded-2xl p-4 shadow-sm fade-in"
              style={{ animationDelay: "0.15s" }}
            >
              <div className="flex justify-between items-start mb-2">
                <p className="section-title">جهة الاتصال الأساسية</p>
                <span className="status-badge bg-primary/10 text-primary">
                  {primaryContact.relationship || "قريب"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-foreground">{primaryContact.name}</h3>
                  <p className="text-muted-foreground text-sm" dir="ltr">
                    {primaryContact.phone}
                  </p>
                </div>
                <button
                  onClick={() => (window.location.href = `tel:${primaryContact.phone}`)}
                  className="call-button"
                >
                  <Phone className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {/* Doctor Card */}
          <div
            className="bg-card rounded-2xl p-4 shadow-sm fade-in"
            style={{ animationDelay: "0.2s" }}
          >
            <div className="flex justify-between items-start mb-2">
              <p className="section-title">الطبيب</p>
              <span className="status-badge bg-primary/10 text-primary">{doctor.specialty}</span>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-foreground">{doctor.name}</h3>
                <p className="text-muted-foreground text-sm">{doctor.hospital}</p>
              </div>
              <button className="icon-button bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground">
                <Plus className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Chronic Conditions */}
          <div
            className="bg-card rounded-2xl p-4 shadow-sm fade-in"
            style={{ animationDelay: "0.25s" }}
          >
            <p className="section-title mb-3 flex items-center gap-2">
              <Heart className="w-4 h-4 text-destructive" />
              الأمراض المزمنة
            </p>
            <div className="flex flex-wrap gap-2">
              {conditions.length > 0 ? (
                conditions.map((condition, index) => (
                  <span
                    key={index}
                    className="px-4 py-2 bg-secondary rounded-full text-sm text-foreground"
                  >
                    {condition}
                  </span>
                ))
              ) : (
                <p className="text-muted-foreground text-sm">لا توجد أمراض مسجلة</p>
              )}
            </div>
          </div>

          {/* Medical Document Vault */}
          <div
            className="bg-card rounded-2xl p-4 shadow-sm fade-in"
            style={{ animationDelay: "0.3s" }}
          >
            <p className="section-title mb-3 flex items-center gap-2">
              <FileText className="w-4 h-4 text-primary" />
              المستندات الطبية
            </p>
            <MedicalVault />
          </div>

          {/* Share Button */}
          <Button onClick={handleShare} className="w-full h-12 rounded-xl" variant="outline">
            <Share2 className="w-5 h-5 ml-2" />
            مشاركة Medical ID مع المسعفين
          </Button>
        </div>
      </div>
    </Layout>
  );
};

export default MedicalIdPage;
