ALTER TABLE public.tours
  ADD COLUMN IF NOT EXISTS meeting_time text,
  ADD COLUMN IF NOT EXISTS meeting_point text DEFAULT 'Put Sv. Lovre 3, 21000 Split';