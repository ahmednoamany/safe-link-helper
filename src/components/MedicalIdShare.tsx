import { QRCodeSVG } from "qrcode.react";
import { useApp } from "@/context/AppContext";
import { useMemo } from "react";
import { Heart, Droplets, AlertTriangle, Pill, FileText, User } from "lucide-react";

type Props = {
  shareUrl: string;
};

export default function MedicalIdShare({ shareUrl }: Props) {
  const { user } = useApp();

  const conditions = useMemo(() => {
    return user.medicalConditions?.split(",").map((s) => s.trim()).filter(Boolean) || [];
  }, [user.medicalConditions]);

  return (
    <div className="space-y-6">
      {/* QR Code */}
      <div className="flex flex-col items-center justify-center p-6 bg-card rounded-2xl shadow-sm">
        <div className="p-4 bg-white rounded-xl">
          <QRCodeSVG
            value={shareUrl}
            size={180}
            level="M"
            includeMargin={false}
          />
        </div>
        <p className="text-sm text-muted-foreground mt-3 text-center">
          امسح الرمز للوصول السريع للمعلومات الطبية
        </p>
      </div>

      {/* Medical Summary */}
      <div className="bg-card rounded-2xl p-4 shadow-sm space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
            <User className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="font-semibold text-foreground">{user.fullName}</p>
            <p className="text-sm text-muted-foreground">ID: {user.id?.slice(0, 8) || "N/A"}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-secondary/50 rounded-xl p-3">
            <div className="flex items-center gap-2 mb-1">
              <Droplets className="w-4 h-4 text-destructive" />
              <span className="text-xs text-muted-foreground">فصيلة الدم</span>
            </div>
            <p className="font-bold text-lg text-foreground">{user.bloodType || "غير محدد"}</p>
          </div>

          <div className="bg-secondary/50 rounded-xl p-3">
            <div className="flex items-center gap-2 mb-1">
              <Heart className="w-4 h-4 text-destructive" />
              <span className="text-xs text-muted-foreground">الأمراض</span>
            </div>
            <p className="font-medium text-foreground">
              {conditions.length > 0 ? conditions.length : "لا يوجد"}
            </p>
          </div>
        </div>

        {conditions.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-4 h-4 text-warning" />
              <span className="text-sm font-medium text-foreground">الأمراض المزمنة</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {conditions.map((c, i) => (
                <span
                  key={i}
                  className="px-3 py-1 bg-warning/10 text-warning text-sm rounded-full"
                >
                  {c}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
