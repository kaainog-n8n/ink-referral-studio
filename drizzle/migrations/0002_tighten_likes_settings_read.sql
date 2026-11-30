DROP POLICY IF EXISTS "likes read" ON public.post_likes;
CREATE POLICY "own likes read" ON public.post_likes FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_admin());

CREATE OR REPLACE FUNCTION public.post_like_counts()
RETURNS TABLE (post_id uuid, likes bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  select l.post_id, count(*) from public.post_likes l
  join public.portfolio_posts p on p.id = l.post_id and p.published
  group by l.post_id
$$;
REVOKE ALL ON FUNCTION public.post_like_counts() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.post_like_counts() TO anon, authenticated;

DROP POLICY IF EXISTS "settings read" ON public.studio_settings;
CREATE POLICY "settings admin read" ON public.studio_settings FOR SELECT TO authenticated
  USING (public.is_admin());

CREATE OR REPLACE FUNCTION public.get_public_studio_settings()
RETURNS TABLE (deposit_percent integer, deposit_deadline_hours integer, reward_rules_text text)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public
AS $$
begin
  if auth.uid() is null then raise exception 'Não autenticado'; end if;
  return query select s.deposit_percent, s.deposit_deadline_hours, s.reward_rules_text
    from public.studio_settings s limit 1;
end $$;
REVOKE ALL ON FUNCTION public.get_public_studio_settings() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_studio_settings() TO authenticated;