CREATE OR REPLACE FUNCTION public.prevent_role_self_escalation() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$

BEGIN

  IF TG_OP = 'INSERT' THEN

    NEW.hospital_verified := (NEW.user_role = 'hospital');

    RETURN NEW;

  END IF;

  IF NEW.user_role IS DISTINCT FROM OLD.user_role THEN NEW.user_role := OLD.user_role; END IF;

  NEW.hospital_verified := OLD.hospital_verified;

  RETURN NEW;

END;

$$;

ALTER TABLE public.profiles DISABLE TRIGGER USER;

UPDATE public.profiles SET hospital_verified = true WHERE user_role = 'hospital';

ALTER TABLE public.profiles ENABLE TRIGGER USER;