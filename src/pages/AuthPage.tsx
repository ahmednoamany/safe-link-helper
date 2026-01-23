import { useState, useEffect, useMemo } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client-safe";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { Shield, Mail, Lock, User, Loader2 } from "lucide-react";
import SignupExtraFields from "@/components/auth/SignupExtraFields";
import { loginSchema, signupSchema } from "@/lib/authSchemas";
import { parseCommaList } from "@/lib/profileParsers";

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [agreeToPolicy, setAgreeToPolicy] = useState(false);
  const [phone, setPhone] = useState("");
  const [age, setAge] = useState("");
  const [bloodType, setBloodType] = useState("");
  const [chronicConditions, setChronicConditions] = useState("");
  const [allergies, setAllergies] = useState("");
  const [medications, setMedications] = useState("");
  const [emergencyNotes, setEmergencyNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [salatCount, setSalatCount] = useState(0);
  const [salatRequiredConfirmed, setSalatRequiredConfirmed] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const passwordHint = useMemo(
    () =>
      "لا تقل عن 8 أحرف + حرف كبير وصغير + رقم + رمز",
    []
  );

  // Check if already logged in
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        navigate("/home");
      }
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        navigate("/home");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        const parsed = loginSchema.safeParse({ email, password });
        if (!parsed.success) {
          toast({
            title: "خطأ",
            description: parsed.error.issues[0]?.message ?? "بيانات غير صحيحة",
            variant: "destructive",
          });
          setLoading(false);
          return;
        }

        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        toast({
          title: "تم تسجيل الدخول بنجاح",
          description: "مرحباً بك في RescueLink",
        });
        navigate("/home");
      } else {
        if (!salatRequiredConfirmed) {
          toast({
            title: "مطلوب",
            description: "لازم تضغط زر (هل صليت عالنبي اليوم؟) قبل إنشاء الحساب.",
            variant: "destructive",
          });
          setLoading(false);
          return;
        }

        const parsed = signupSchema.safeParse({
          fullName,
          email,
          password,
          confirmPassword,
          phone,
          age,
          bloodType,
          chronicConditions,
          allergies,
          medications,
          emergencyNotes,
          agreeToPolicy,
        });

        if (!parsed.success) {
          toast({
            title: "خطأ",
            description: parsed.error.issues[0]?.message ?? "تأكد من البيانات",
            variant: "destructive",
          });
          setLoading(false);
          return;
        }

        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/home`,
            data: {
              full_name: fullName,
            },
          },
        });

        if (error) throw error;

        // Create profile
        if (data.user) {
          await supabase.from('profiles').insert([
            {
              user_id: data.user.id,
              full_name: fullName,
              phone,
              age: parsed.data.age,
              blood_type: bloodType,
              chronic_conditions: parseCommaList(chronicConditions),
              allergies: parseCommaList(allergies),
              medications: parseCommaList(medications),
              emergency_notes: (emergencyNotes ?? "").trim() || null,
            },
          ]);
        }

        toast({
          title: "تم إنشاء الحساب بنجاح",
          description: "مرحباً بك في RescueLink",
        });
        navigate("/home");
      }
    } catch (error: any) {
      toast({
        title: "خطأ",
        description: error.message === "Invalid login credentials" 
          ? "بيانات الدخول غير صحيحة" 
          : error.message === "User already registered"
          ? "هذا البريد مسجل مسبقاً"
          : error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 py-8">
      {/* Logo */}
      <div className="flex flex-col items-center mb-8">
        <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-4 border-2 border-primary/20">
          <Shield className="w-10 h-10 text-primary" />
        </div>
        <h1 className="text-2xl font-bold text-foreground">RescueLink</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Login or Create Your Account
        </p>
      </div>

      {/* Card */}
      <div className="w-full max-w-sm bg-card rounded-3xl shadow-lg p-6">
        {/* Tabs */}
        <div className="flex bg-secondary rounded-full p-1 mb-6">
          <button
            type="button"
            onClick={() => {
              setIsLogin(true);
            }}
            className={`flex-1 py-2.5 text-sm font-medium rounded-full transition-all ${
              isLogin
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => {
              setIsLogin(false);
              setSalatRequiredConfirmed(false);
            }}
            className={`flex-1 py-2.5 text-sm font-medium rounded-full transition-all ${
              !isLogin
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Full Name - only for signup */}
          {!isLogin && (
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Full Name
              </label>
              <div className="relative">
                <Input
                  type="text"
                  placeholder="Full Name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="pr-10 bg-secondary/50 border-border rounded-xl h-12"
                  required={!isLogin}
                />
                <User className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              </div>
            </div>
          )}

          {/* Extra fields - only for signup */}
          {!isLogin && (
            <SignupExtraFields
              phone={phone}
              setPhone={setPhone}
              age={age}
              setAge={setAge}
              bloodType={bloodType}
              setBloodType={setBloodType}
              chronicConditions={chronicConditions}
              setChronicConditions={setChronicConditions}
              allergies={allergies}
              setAllergies={setAllergies}
              medications={medications}
              setMedications={setMedications}
              emergencyNotes={emergencyNotes}
              setEmergencyNotes={setEmergencyNotes}
            />
          )}

          {/* Email */}
          <div className="relative">
            <Input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pr-10 bg-secondary/50 border-border rounded-xl h-12"
              required
            />
            <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          </div>

          {/* Password */}
          <div className="relative">
            <Input
              type="password"
              placeholder={isLogin ? "Password" : "Create Password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pr-10 bg-secondary/50 border-border rounded-xl h-12"
              required
              minLength={8}
            />
            <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          </div>

          {!isLogin && (
            <p className="text-xs text-muted-foreground">{passwordHint}</p>
          )}

          {/* Confirm Password - only for signup */}
          {!isLogin && (
            <div className="relative">
              <Input
                type="password"
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="pr-10 bg-secondary/50 border-border rounded-xl h-12"
                required={!isLogin}
                minLength={6}
              />
              <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            </div>
          )}

          {/* Privacy Policy Checkbox - only for signup */}
          {!isLogin && (
            <div className="flex items-center gap-2">
              <Checkbox
                id="privacy"
                checked={agreeToPolicy}
                onCheckedChange={(checked) => setAgreeToPolicy(checked as boolean)}
                className="border-border"
              />
              <label htmlFor="privacy" className="text-sm text-muted-foreground">
                I agree to the{" "}
                <Link
                  to="/privacy-policy"
                  className="text-primary hover:underline"
                >
                  Privacy Policy
                </Link>
              </label>
            </div>
          )}

          {/* Submit Button */}
          <Button
            type="submit"
            disabled={loading || (!isLogin && !salatRequiredConfirmed)}
            className="w-full h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-medium rounded-xl"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : isLogin ? (
              "Login"
            ) : (
              "Sign Up"
            )}
          </Button>
        </form>
      </div>

      {/* Footer Link */}
      <p className="text-sm text-muted-foreground mt-6">
        {isLogin ? (
          <>
            Don't have an account?{" "}
            <button
              onClick={() => setIsLogin(false)}
              className="text-primary hover:underline font-medium"
            >
              Sign Up here
            </button>
          </>
        ) : (
          <>
            Already a member?{" "}
            <button
              onClick={() => setIsLogin(true)}
              className="text-primary hover:underline font-medium"
            >
              Login here
            </button>
          </>
        )}
      </p>

      <div className="mt-4">
        <Button
          type="button"
          variant="secondary"
          className="rounded-xl"
          onClick={() => {
            setSalatCount((c) => c + 1);
            setSalatRequiredConfirmed(true);
            toast({
              title: "جزاك الله خيراً",
              description: salatCount === 0 ? "اللهم صلِّ وسلم على نبينا محمد" : `تم الضغط ${salatCount + 1} مرة`,
            });
          }}
        >
          هل صليت عالنبي اليوم؟
        </Button>

        {!isLogin && !salatRequiredConfirmed && (
          <p className="mt-2 text-xs text-muted-foreground text-center">
            مطلوب قبل إنشاء الحساب.
          </p>
        )}
      </div>
    </div>
  );
};

export default AuthPage;
