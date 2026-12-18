-- odpalic raz w Supabase: SQL Editor -> New query -> wklej -> Run

create table if not exists public.scores (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 20),
  score integer not null check (score >= 0 and score < 1000000),
  created_at timestamptz not null default now()
);

create index if not exists scores_score_idx on public.scores (score desc);

-- RLS: kazdy moze czytac i dopisywac wyniki, nikt nie moze zmieniac ani usuwac
alter table public.scores enable row level security;

drop policy if exists "kazdy czyta wyniki" on public.scores;
create policy "kazdy czyta wyniki" on public.scores
  for select to anon, authenticated using (true);

drop policy if exists "kazdy dopisuje wynik" on public.scores;
create policy "kazdy dopisuje wynik" on public.scores
  for insert to anon, authenticated with check (true);

grant select, insert on public.scores to anon, authenticated;
