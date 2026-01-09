import { useState, useCallback, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';

interface BiometricState {
  isAvailable: boolean;
  isEnabled: boolean;
  isAuthenticated: boolean;
}

export const useBiometricAuth = () => {
  const [state, setState] = useState<BiometricState>({
    isAvailable: false,
    isEnabled: false,
    isAuthenticated: false,
  });
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  // Check if WebAuthn/biometric is available
  useEffect(() => {
    const checkAvailability = async () => {
      if (window.PublicKeyCredential) {
        try {
          const available = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
          setState(prev => ({ ...prev, isAvailable: available }));
          
          // Check if biometric is enabled in localStorage
          const enabled = localStorage.getItem('biometric_enabled') === 'true';
          setState(prev => ({ ...prev, isEnabled: enabled }));
        } catch (error) {
          console.log('Biometric check failed:', error);
        }
      }
    };

    checkAvailability();
  }, []);

  const enableBiometric = useCallback(async () => {
    if (!state.isAvailable) {
      toast({
        title: "غير متوفر",
        description: "المصادقة البيومترية غير مدعومة في هذا الجهاز",
        variant: "destructive",
      });
      return false;
    }

    setLoading(true);
    
    try {
      // Create a credential to register the biometric
      const challenge = new Uint8Array(32);
      crypto.getRandomValues(challenge);

      const userId = new Uint8Array(16);
      crypto.getRandomValues(userId);

      const createCredentialOptions: CredentialCreationOptions = {
        publicKey: {
          challenge,
          rp: {
            name: "RescueLink",
            id: window.location.hostname,
          },
          user: {
            id: userId,
            name: "user@rescuelink.app",
            displayName: "RescueLink User",
          },
          pubKeyCredParams: [
            { type: "public-key", alg: -7 },  // ES256
            { type: "public-key", alg: -257 }, // RS256
          ],
          authenticatorSelection: {
            authenticatorAttachment: "platform",
            userVerification: "required",
          },
          timeout: 60000,
        },
      };

      const credential = await navigator.credentials.create(createCredentialOptions);
      
      if (credential) {
        // Store that biometric is enabled
        localStorage.setItem('biometric_enabled', 'true');
        localStorage.setItem('biometric_credential_id', (credential as PublicKeyCredential).id);
        
        setState(prev => ({ ...prev, isEnabled: true, isAuthenticated: true }));
        
        toast({
          title: "تم التفعيل",
          description: "تم تفعيل المصادقة البيومترية بنجاح",
        });
        
        return true;
      }
    } catch (error: any) {
      console.error('Biometric registration error:', error);
      
      if (error.name === 'NotAllowedError') {
        toast({
          title: "تم الإلغاء",
          description: "تم إلغاء عملية التسجيل",
          variant: "destructive",
        });
      } else {
        toast({
          title: "خطأ",
          description: "فشل تفعيل المصادقة البيومترية",
          variant: "destructive",
        });
      }
    } finally {
      setLoading(false);
    }
    
    return false;
  }, [state.isAvailable, toast]);

  const disableBiometric = useCallback(() => {
    localStorage.removeItem('biometric_enabled');
    localStorage.removeItem('biometric_credential_id');
    setState(prev => ({ ...prev, isEnabled: false, isAuthenticated: false }));
    
    toast({
      title: "تم الإلغاء",
      description: "تم إلغاء المصادقة البيومترية",
    });
  }, [toast]);

  const authenticate = useCallback(async () => {
    if (!state.isEnabled) {
      return true; // If not enabled, allow access
    }

    setLoading(true);
    
    try {
      const challenge = new Uint8Array(32);
      crypto.getRandomValues(challenge);

      const credentialId = localStorage.getItem('biometric_credential_id');
      
      const getCredentialOptions: CredentialRequestOptions = {
        publicKey: {
          challenge,
          rpId: window.location.hostname,
          allowCredentials: credentialId ? [{
            type: "public-key",
            id: Uint8Array.from(atob(credentialId), c => c.charCodeAt(0)),
          }] : [],
          userVerification: "required",
          timeout: 60000,
        },
      };

      const assertion = await navigator.credentials.get(getCredentialOptions);
      
      if (assertion) {
        setState(prev => ({ ...prev, isAuthenticated: true }));
        return true;
      }
    } catch (error: any) {
      console.error('Biometric authentication error:', error);
      
      if (error.name !== 'NotAllowedError') {
        toast({
          title: "خطأ في المصادقة",
          description: "فشلت المصادقة البيومترية",
          variant: "destructive",
        });
      }
    } finally {
      setLoading(false);
    }
    
    return false;
  }, [state.isEnabled, toast]);

  const toggleBiometric = useCallback(async (enable: boolean) => {
    if (enable) {
      return await enableBiometric();
    } else {
      disableBiometric();
      return true;
    }
  }, [enableBiometric, disableBiometric]);

  return {
    ...state,
    loading,
    enableBiometric,
    disableBiometric,
    authenticate,
    toggleBiometric,
  };
};
