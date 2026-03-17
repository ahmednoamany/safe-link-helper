
CREATE POLICY "Hospital users can view all incidents"
ON public.emergency_incidents FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.user_id = auth.uid()
    AND profiles.user_role = 'hospital'
  )
);

CREATE OR REPLACE FUNCTION public.get_patient_contacts(patient_user_id uuid)
RETURNS TABLE(id uuid, name text, phone text, relationship text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT ec.id, ec.name, ec.phone, ec.relationship
  FROM public.emergency_contacts ec
  WHERE ec.user_id = patient_user_id;
$$;
