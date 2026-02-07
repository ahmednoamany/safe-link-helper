import { useMemo } from "react";
import { Check, X, Eye, EyeOff } from "lucide-react";

type Props = {
  password: string;
  showPassword: boolean;
  onToggleShow: () => void;
};

type Rule = {
  label: string;
  test: (pw: string) => boolean;
};

const rules: Rule[] = [
  { label: "8 أحرف على الأقل", test: (pw) => pw.length >= 8 },
  { label: "حرف كبير (A-Z)", test: (pw) => /[A-Z]/.test(pw) },
  { label: "حرف صغير (a-z)", test: (pw) => /[a-z]/.test(pw) },
  { label: "رقم (0-9)", test: (pw) => /[0-9]/.test(pw) },
  { label: "رمز خاص (!@#...)", test: (pw) => /[!@#$%^&*(),.?":{}|<>_\-+=\[\]\\\/~`]/.test(pw) },
];

export default function PasswordStrength({ password, showPassword, onToggleShow }: Props) {
  const results = useMemo(() => rules.map((r) => r.test(password)), [password]);
  const passedCount = results.filter(Boolean).length;

  const strengthLabel = useMemo(() => {
    if (passedCount <= 2) return { text: "ضعيفة", color: "text-destructive" };
    if (passedCount <= 4) return { text: "متوسطة", color: "text-warning" };
    return { text: "قوية", color: "text-primary" };
  }, [passedCount]);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className={`text-sm font-medium ${strengthLabel.color}`}>
          قوة كلمة المرور: {strengthLabel.text}
        </span>
        <button
          type="button"
          onClick={onToggleShow}
          className="p-1 text-muted-foreground hover:text-foreground transition-colors"
          aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
        >
          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>

      <div className="h-2 rounded-full bg-secondary overflow-hidden">
        <div
          className={`h-full transition-all ${
            passedCount <= 2
              ? "bg-destructive"
              : passedCount <= 4
              ? "bg-warning"
              : "bg-primary"
          }`}
          style={{ width: `${(passedCount / rules.length) * 100}%` }}
        />
      </div>

      <ul className="space-y-1 text-xs" dir="rtl">
        {rules.map((rule, idx) => (
          <li key={idx} className="flex items-center gap-2">
            {results[idx] ? (
              <Check className="w-3 h-3 text-primary" />
            ) : (
              <X className="w-3 h-3 text-muted-foreground" />
            )}
            <span className={results[idx] ? "text-foreground" : "text-muted-foreground"}>
              {rule.label}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
