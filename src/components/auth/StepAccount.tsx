import { Input } from "@/components/ui/input";
import { User, Mail, Lock } from "lucide-react";
import PasswordStrength from "./PasswordStrength";

type Props = {
  fullName: string;
  setFullName: (v: string) => void;
  email: string;
  setEmail: (v: string) => void;
  password: string;
  setPassword: (v: string) => void;
  confirmPassword: string;
  setConfirmPassword: (v: string) => void;
  showPassword: boolean;
  setShowPassword: (v: boolean) => void;
};

export default function StepAccount(props: Props) {
  return (
    <div className="space-y-4">
      {/* Full Name */}
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">الاسم الكامل</label>
        <div className="relative">
          <Input
            type="text"
            placeholder="الاسم الكامل"
            value={props.fullName}
            onChange={(e) => props.setFullName(e.target.value)}
            className="pr-10 bg-secondary/50 border-border rounded-xl h-12"
            required
          />
          <User className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        </div>
      </div>

      {/* Email */}
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          البريد الإلكتروني (Gmail فقط)
        </label>
        <div className="relative">
          <Input
            type="email"
            placeholder="example@gmail.com"
            value={props.email}
            onChange={(e) => props.setEmail(e.target.value)}
            className="pr-10 bg-secondary/50 border-border rounded-xl h-12"
            required
          />
          <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        </div>
      </div>

      {/* Password */}
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">كلمة المرور</label>
        <div className="relative">
          <Input
            type={props.showPassword ? "text" : "password"}
            placeholder="كلمة المرور"
            value={props.password}
            onChange={(e) => props.setPassword(e.target.value)}
            className="pr-10 bg-secondary/50 border-border rounded-xl h-12"
            required
          />
          <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        </div>
      </div>

      {props.password && (
        <PasswordStrength
          password={props.password}
          showPassword={props.showPassword}
          onToggleShow={() => props.setShowPassword(!props.showPassword)}
        />
      )}

      {/* Confirm Password */}
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">تأكيد كلمة المرور</label>
        <div className="relative">
          <Input
            type={props.showPassword ? "text" : "password"}
            placeholder="أعد كتابة كلمة المرور"
            value={props.confirmPassword}
            onChange={(e) => props.setConfirmPassword(e.target.value)}
            className="pr-10 bg-secondary/50 border-border rounded-xl h-12"
            required
          />
          <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        </div>
        {props.confirmPassword && props.password !== props.confirmPassword && (
          <p className="text-xs text-destructive mt-1">كلمتا المرور غير متطابقتين</p>
        )}
      </div>
    </div>
  );
}
