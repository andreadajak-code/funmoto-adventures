-- Allow authenticated/anon roles to execute the security-definer helper functions used in RLS
GRANT EXECUTE ON FUNCTION public.has_role(uuid, app_role) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_staff(uuid) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.can_edit_content(uuid) TO anon, authenticated;

-- Grant owner role to Nikola
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'owner'::app_role FROM auth.users WHERE email = 'nikola.kurobasa87@gmail.com'
ON CONFLICT (user_id, role) DO NOTHING;