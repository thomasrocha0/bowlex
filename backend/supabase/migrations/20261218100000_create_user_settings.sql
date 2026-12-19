-- Kept separate from profiles because profiles are readable by every
-- authenticated user; settings are private to their owner.
create table public.user_settings (
  profile_id uuid primary key references public.profiles (id) on delete cascade,
  ask_for_leaves boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.user_settings enable row level security;

create policy "Users can read their own settings"
  on public.user_settings for select
  to authenticated
  using (profile_id = auth.uid());

create policy "Users can create their own settings"
  on public.user_settings for insert
  to authenticated
  with check (profile_id = auth.uid());

create policy "Users can update their own settings"
  on public.user_settings for update
  to authenticated
  using (profile_id = auth.uid())
  with check (profile_id = auth.uid());

grant select, insert, update on public.user_settings to authenticated;
