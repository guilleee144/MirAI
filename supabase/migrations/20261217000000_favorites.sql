-- Favorites: titles the user marked with a heart. App-only, independent of AniList / Steam
-- and of the library (a title can be a favorite without being tracked).
-- Safe to run more than once.

create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  content_type public.content_type not null,
  external_id text not null,
  title text not null,
  cover_image text,
  created_at timestamptz not null default now(),
  unique (user_id, content_type, external_id)
);

create index if not exists favorites_user_created_idx
  on public.favorites (user_id, created_at desc);

alter table public.favorites enable row level security;

drop policy if exists "Users read own favorites" on public.favorites;
create policy "Users read own favorites" on public.favorites
  for select using (auth.uid() = user_id);

drop policy if exists "Users add own favorites" on public.favorites;
create policy "Users add own favorites" on public.favorites
  for insert with check (auth.uid() = user_id);

drop policy if exists "Users remove own favorites" on public.favorites;
create policy "Users remove own favorites" on public.favorites
  for delete using (auth.uid() = user_id);

-- "Remove from my list" in the title detail needs to delete tracking rows.
drop policy if exists "Users delete own tracking" on public.tracking;
create policy "Users delete own tracking" on public.tracking
  for delete using (auth.uid() = user_id);
