CREATE OR REPLACE FUNCTION public.is_community_member(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.community_members AS member
    INNER JOIN auth.users AS account ON account.id = member.user_id
    INNER JOIN public.donation_pledges AS pledge ON lower(pledge.donor_email) = lower(account.email)
    WHERE member.user_id = _user_id
  );
$$;

REVOKE EXECUTE ON FUNCTION public.is_community_member(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_community_member(UUID) TO authenticated, service_role;