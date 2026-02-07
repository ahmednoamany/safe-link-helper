import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client-safe";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Shield, Mail, Lock, Loader2, ArrowLeft, ArrowRight } from "lucide-react";
import SignupStepper from "@/components/auth/SignupStepper";
import StepAccount from "@/components/auth/StepAccount";
import StepPersonal from "@/components/auth/StepPersonal";
import StepMedical from "@/components/auth/StepMedical";
import { loginSchema, signupSchema } from "@/lib/authSchemas";
import { parseCommaList } from "@/lib/profileParsers";

const STEP_LABELS = ["الحساب", "البيانات الشخصية", "البيانات الطبية"];

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [signupStep, setSignupStep] = useState(0);
  
  // Account fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  
  // Personal fields
  const [phone, setPhone] = useState("");
  const [age, setAge] = useState("");
  const [bloodType, setBloodType] = useState("");
  
  // Medical fields
  const [chronicConditions, setChronicConditions] = useState("");
  const [allergies, setAllergies] = useState("");
  const [medications, setMedications] = useState("");
  const [emergencyNotes, setEmergencyNotes] = useState("");
  const [agreeToPolicy, setAgreeToPolicy] = useState(false);
  
  // Other state
  const [loading, setLoading] = useState(false);
  const [salatCount, setSalatCount] = useState(0);
  const [salatRequiredConfirmed, setSalatRequiredConfirmed] = useState(false);
  
  const navigate = useNavigate();
  const { toast } = useToast();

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

  const validateStep = (step: number): boolean => {
    if (step === 0) {
      if (!fullName.trim()) {
        toast({ title: "خطأ", description: "الاسم الكامل مطلوب", variant: "destructive" });
        return false;
      }
      if (!email.endsWith("@gmail.com")) {
        toast({ title: "خطأ", description: "البريد يجب أن يكون Gmail", variant: "destructive" });
        return false;
      }
      if (password.length < 8) {
        toast({ title: "خطأ", description: "كلمة المرور قصيرة جداً", variant: "destructive" });
        return false;
      }
      if (password !== confirmPassword) {
        toast({ title: "خطأ", description: "كلمتا المرور غير متطابقتين", variant: "destructive" });
        return false;
      }
    } else if (step === 1) {
      if (!phone.trim()) {
        toast({ title: "خطأ", description: "رقم الهاتف مطلوب", variant: "destructive" });
        return false;
      }
      if (!age.trim() || isNaN(Number(age))) {
        toast({ title: "خطأ", description: "العمر مطلوب", variant: "destructive" });
        return false;
      }
      if (!bloodType) {
        toast({ title: "خطأ", description: "فصيلة الدم مطلوبة", variant: "destructive" });
        return false;
      }
    }
    return true;
  };

  const handleNextStep = () => {
    if (!validateStep(signupStep)) return;
    setSignupStep((s) => Math.min(s + 1, 2));
  };

  const handlePrevStep = () => {
    setSignupStep((s) => Math.max(s - 1, 0));
  };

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

        const { error } = await supabase.auth.signInWithPassword({ email, password });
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

        if (!agreeToPolicy) {
          toast({
            title: "مطلوب",
            description: "يجب الموافقة على سياسة الخصوصية",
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
            data: { full_name: fullName },
          },
        });

        if (error) throw error;

        if (data.user) {
          await supabase.from("profiles").insert([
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
        description:
          error.message === "Invalid login credentials"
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

  const resetSignup = () => {
    setIsLogin(false);
    setSignupStep(0);
    setSalatRequiredConfirmed(false);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 py-8">
      {/* Logo */}
      <div className="flex flex-col items-center mb-6">
        <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-3 border-2 border-primary/20">
          <Shield className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-xl font-bold text-foreground">RescueLink</h1>
        <p className="text-muted-foreground text-xs mt-1">
          {isLogin ? "تسجيل الدخول" : "إنشاء حساب جديد"}
        </p>
      </div>

      {/* Card */}
      <div className="w-full max-w-sm bg-card rounded-3xl shadow-lg p-5">
        {/* Tabs */}
        <div className="flex bg-secondary rounded-full p-1 mb-5">
          <button
            type="button"
            onClick={() => setIsLogin(true)}
            className={`flex-1 py-2 text-sm font-medium rounded-full transition-all ${
              isLogin
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={resetSignup}
            className={`flex-1 py-2 text-sm font-medium rounded-full transition-all ${
              !isLogin
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* Signup Stepper */}
        {!isLogin && (
          <SignupStepper
            currentStep={signupStep}
            totalSteps={3}
            stepLabels={STEP_LABELS}
          />
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isLogin ? (
            <>
              {/* Login Fields */}
              <div className="relative">
                <Input
                  type="email"
                  placeholder="البريد الإلكتروني"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pr-10 bg-secondary/50 border-border rounded-xl h-12"
                  required
                />
                <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              </div>

              <div className="relative">
                <Input
                  type="password"
                  placeholder="كلمة المرور"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pr-10 bg-secondary/50 border-border rounded-xl h-12"
                  required
                />
                <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-medium rounded-xl"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "تسجيل الدخول"}
              </Button>
            </>
          ) : (
            <>
              {/* Signup Steps */}
              {signupStep === 0 && (
                <StepAccount
                  fullName={fullName}
                  setFullName={setFullName}
                  email={email}
                  setEmail={setEmail}
                  password={password}
                  setPassword={setPassword}
                  confirmPassword={confirmPassword}
                  setConfirmPassword={setConfirmPassword}
                  showPassword={showPassword}
                  setShowPassword={setShowPassword}
                />
              )}

              {signupStep === 1 && (
                <StepPersonal
                  phone={phone}
                  setPhone={setPhone}
                  age={age}
                  setAge={setAge}
                  bloodType={bloodType}
                  setBloodType={setBloodType}
                />
              )}

              {signupStep === 2 && (
                <StepMedical
                  chronicConditions={chronicConditions}
                  setChronicConditions={setChronicConditions}
                  allergies={allergies}
                  setAllergies={setAllergies}
                  medications={medications}
                  setMedications={setMedications}
                  emergencyNotes={emergencyNotes}
                  setEmergencyNotes={setEmergencyNotes}
                  agreeToPolicy={agreeToPolicy}
                  setAgreeToPolicy={setAgreeToPolicy}
                />
              )}

              {/* Navigation Buttons */}
              <div className="flex gap-3 pt-2">
                {signupStep > 0 && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handlePrevStep}
                    className="flex-1 h-11 rounded-xl"
                  >
                    <ArrowRight className="w-4 h-4 ml-2" />
                    السابق
                  </Button>
                )}

                {signupStep < 2 ? (
                  <Button
                    type="button"
                    onClick={handleNextStep}
                    className="flex-1 h-11 rounded-xl"
                  >
                    التالي
                    <ArrowLeft className="w-4 h-4 mr-2" />
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    disabled={loading || !salatRequiredConfirmed}
                    className="flex-1 h-11 rounded-xl"
                  >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "إنشاء الحساب"}
                  </Button>
                )}
              </div>
            </>
          )}
        </form>
      </div>

      {/* Footer Link */}
      <p className="text-sm text-muted-foreground mt-5">
        {isLogin ? (
          <>
            ليس لديك حساب؟{" "}
            <button onClick={resetSignup} className="text-primary hover:underline font-medium">
              أنشئ حساباً
            </button>
          </>
        ) : (
          <>
            لديك حساب؟{" "}
            <button onClick={() => setIsLogin(true)} className="text-primary hover:underline font-medium">
              سجل دخولك
            </button>
          </>
        )}
      </p>

      {/* Salat Button */}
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
              description:
                salatCount === 0
                  ? "اللهم صلِّ وسلم على نبينا محمد"
                  : `تم الضغط ${salatCount + 1} مرة`,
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
