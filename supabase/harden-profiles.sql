-- Barrel Tender profile privilege hardening
-- Run once in Supabase SQL Editor.
revoke update on table public.profiles from authenticated;
grant update (full_name, phone) on table public.profiles to authenticated;
drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own fields" on public.profiles
for update to authenticated
using (id = auth.uid() or public.is_admin())
with check (id = auth.uid() or public.is_admin());
