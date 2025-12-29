import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Shield, Mail, Lock, User, ArrowLeft, Loader2, Phone, Eye, EyeOff, Heart } from "lucide-react";

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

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
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/home`,
            data: {
              full_name: fullName,
              phone: phone,
            },
          },
        });

        if (error) throw error;

        // Create profile
        if (data.user) {
          await supabase.from('profiles').insert({
            user_id: data.user.id,
            full_name: fullName,
            phone: phone,
          });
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
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-sos/5 flex flex-col relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-0 left-0 w-72 h-72 bg-primary/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-sos/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
      <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-success/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
      
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-8 relative z-10">
        {/* Logo with animation */}
        <div className="mb-8 text-center">
          <div className="relative inline-block">
            <div className="w-24 h-24 bg-gradient-to-br from-primary to-primary/80 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-xl shadow-primary/25 rotate-3 hover:rotate-0 transition-transform duration-500">
              <Shield className="w-12 h-12 text-primary-foreground" />
            </div>
            <div className="absolute -top-1 -right-1 w-6 h-6 bg-sos rounded-full flex items-center justify-center shadow-lg animate-pulse">
              <Heart className="w-3 h-3 text-sos-foreground" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-foreground tracking-tight">RescueLink</h1>
          <p className="text-muted-foreground mt-2 text-sm">خدمة الطوارئ الذكية • حمايتك أولويتنا</p>
        </div>

        {/* Form Card */}
        <div className="w-full max-w-sm">
          <div className="bg-card/80 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-border/30">
            {/* Tab Switcher */}
            <div className="flex bg-secondary/50 rounded-2xl p-1 mb-8">
              <button
                type="button"
                onClick={() => setIsLogin(true)}
                className={`flex-1 py-3 px-4 rounded-xl text-sm font-medium transition-all duration-300 ${
                  isLogin 
                    ? 'bg-card text-foreground shadow-md' 
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                تسجيل الدخول
              </button>
              <button
                type="button"
                onClick={() => setIsLogin(false)}
                className={`flex-1 py-3 px-4 rounded-xl text-sm font-medium transition-all duration-300 ${
                  !isLogin 
                    ? 'bg-card text-foreground shadow-md' 
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                حساب جديد
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {!isLogin && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="fullName" className="text-foreground text-sm font-medium">الاسم الكامل</Label>
                    <div className="relative group">
                      <User className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                      <Input
                        id="fullName"
                        type="text"
                        placeholder="أدخل اسمك الكامل"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="pr-12 bg-secondary/30 border-border/50 rounded-xl h-14 text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-primary/20"
                        dir="rtl"
                        required={!isLogin}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-foreground text-sm font-medium">رقم الهاتف</Label>
                    <div className="relative group">
                      <Phone className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="+966 5XX XXX XXXX"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="pr-12 bg-secondary/30 border-border/50 rounded-xl h-14 text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-primary/20"
                        dir="ltr"
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="space-y-2">
                <Label htmlFor="email" className="text-foreground text-sm font-medium">البريد الإلكتروني</Label>
                <div className="relative group">
                  <Mail className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="example@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pr-12 bg-secondary/30 border-border/50 rounded-xl h-14 text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-primary/20"
                    dir="ltr"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-foreground text-sm font-medium">كلمة المرور</Label>
                <div className="relative group">
                  <Lock className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pr-12 pl-12 bg-secondary/30 border-border/50 rounded-xl h-14 text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-primary/20"
                    dir="ltr"
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full h-14 rounded-xl bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary text-primary-foreground font-semibold text-base shadow-lg shadow-primary/25 transition-all duration-300 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5"
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="w-6 h-6 animate-spin" />
                ) : (
                  <>
                    <ArrowLeft className="w-5 h-5 ml-2" />
                    {isLogin ? "تسجيل الدخول" : "إنشاء الحساب"}
                  </>
                )}
              </Button>
            </form>

            {isLogin && (
              <button
                type="button"
                className="w-full mt-4 text-primary text-sm font-medium hover:underline"
              >
                نسيت كلمة المرور؟
              </button>
            )}
          </div>

          {/* Skip button */}
          <button
            type="button"
            onClick={() => navigate("/home")}
            className="w-full mt-6 text-muted-foreground hover:text-foreground transition-colors py-3 text-sm font-medium"
          >
            تخطي وتصفح كضيف ←
          </button>

          {/* Footer */}
          <p className="text-center text-xs text-muted-foreground mt-6">
            بالتسجيل، أنت توافق على{" "}
            <button onClick={() => navigate("/privacy")} className="text-primary hover:underline">
              سياسة الخصوصية
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
