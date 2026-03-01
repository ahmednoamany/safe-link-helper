import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppProvider } from "@/context/AppContext";
import { SubscriptionProvider } from "@/context/SubscriptionContext";
import ProtectedRoute from "@/components/ProtectedRoute";

// Lazy load pages for better performance
const HomePage = lazy(() => import("./pages/HomePage"));
const EmergencyPage = lazy(() => import("./pages/EmergencyPage"));
const MedicalIdPage = lazy(() => import("./pages/MedicalIdPage"));
const MedicalProfilePage = lazy(() => import("./pages/MedicalProfilePage"));
const EditProfilePage = lazy(() => import("./pages/EditProfilePage"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));
const ContactsPage = lazy(() => import("./pages/ContactsPage"));
const HistoryPage = lazy(() => import("./pages/HistoryPage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));
const SafetyPage = lazy(() => import("./pages/SafetyPage"));
const PrivacyPolicyPage = lazy(() => import("./pages/PrivacyPolicyPage"));
const AuthPage = lazy(() => import("./pages/AuthPage"));
const SMSTestPage = lazy(() => import("./pages/SMSTestPage"));
const CustomerSupportPage = lazy(() => import("./pages/CustomerSupportPage"));
const RescuerPage = lazy(() => import("./pages/RescuerPage"));
const AccessibilityPage = lazy(() => import("./pages/AccessibilityPage"));
const MapPage = lazy(() => import("./pages/MapPage"));
const NotFound = lazy(() => import("./pages/NotFound"));
const PremiumPage = lazy(() => import("./pages/PremiumPage"));
const FamilyLinkPage = lazy(() => import("./pages/FamilyLinkPage"));
const HospitalDashboardPage = lazy(() => import("./pages/HospitalDashboardPage"));
const CheckoutPage = lazy(() => import("./pages/CheckoutPage"));
const PillScannerPage = lazy(() => import("./pages/PillScannerPage"));
const FamilyQRPage = lazy(() => import("./pages/FamilyQRPage"));

// Minimal loading spinner
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-background">
    <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
  </div>
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      gcTime: 1000 * 60 * 10, // 10 minutes
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AppProvider>
        <SubscriptionProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<AuthPage />} />
                <Route path="/auth" element={<AuthPage />} />
                <Route path="/home" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
                <Route path="/emergency" element={<ProtectedRoute><EmergencyPage /></ProtectedRoute>} />
                <Route path="/medical-id" element={<ProtectedRoute><MedicalIdPage /></ProtectedRoute>} />
                <Route path="/medical-profile" element={<ProtectedRoute><MedicalProfilePage /></ProtectedRoute>} />
                <Route path="/edit-profile" element={<ProtectedRoute><EditProfilePage /></ProtectedRoute>} />
                <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
                <Route path="/contacts" element={<ProtectedRoute><ContactsPage /></ProtectedRoute>} />
                <Route path="/history" element={<ProtectedRoute><HistoryPage /></ProtectedRoute>} />
                <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
                <Route path="/sms-test" element={<ProtectedRoute><SMSTestPage /></ProtectedRoute>} />
                <Route path="/safety" element={<ProtectedRoute><SafetyPage /></ProtectedRoute>} />
                <Route path="/support" element={<ProtectedRoute><CustomerSupportPage /></ProtectedRoute>} />
                <Route path="/rescuer" element={<ProtectedRoute><RescuerPage /></ProtectedRoute>} />
                <Route path="/accessibility" element={<ProtectedRoute><AccessibilityPage /></ProtectedRoute>} />
                <Route path="/map" element={<ProtectedRoute><MapPage /></ProtectedRoute>} />
                <Route path="/premium" element={<ProtectedRoute><PremiumPage /></ProtectedRoute>} />
                <Route path="/family-link" element={<ProtectedRoute><FamilyLinkPage /></ProtectedRoute>} />
                <Route path="/hospital-dashboard" element={<ProtectedRoute><HospitalDashboardPage /></ProtectedRoute>} />
                <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
                <Route path="/pill-scanner" element={<ProtectedRoute><PillScannerPage /></ProtectedRoute>} />
                <Route path="/family-qr" element={<ProtectedRoute><FamilyQRPage /></ProtectedRoute>} />
                <Route path="/privacy" element={<PrivacyPolicyPage />} />
                {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </SubscriptionProvider>
      </AppProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
