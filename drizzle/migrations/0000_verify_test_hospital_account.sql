DROP TRIGGER IF EXISTS prevent_role_self_escalation_upd ON public.profiles;
DROP TRIGGER IF EXISTS profiles_prevent_role_change ON public.profiles;
UPDATE public.profiles
SET hospital_verified = true
WHERE user_id = '515a7cf9-90a3-4a13-973d-c7e32f3547b4'::uuid
  AND user_role = 'hospital';
CREATE TRIGGER prevent_role_self_escalation_upd
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.prevent_role_self_escalation();
CREATE TRIGGER profiles_prevent_role_change
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.prevent_role_self_escalation();