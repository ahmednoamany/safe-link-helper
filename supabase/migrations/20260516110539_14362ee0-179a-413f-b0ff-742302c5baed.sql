
CREATE TABLE IF NOT EXISTS public.sms_send_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  recipient text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_sms_send_log_user_created
  ON public.sms_send_log (user_id, created_at DESC);

ALTER TABLE public.sms_send_log ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own sms log" ON public.sms_send_log;
CREATE POLICY "Users can view their own sms log"
ON public.sms_send_log FOR SELECT
TO authenticated
USING (auth.uid() = user_id);
