create table if not exists public.kolekcje (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  nazwa text not null,
  jezyk text not null,
  emoji text not null,
  data_utworzenia timestamptz not null default now()
);

create table if not exists public.slowka (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  kolekcja_id text not null references public.kolekcje(id) on delete cascade,
  slowo text not null,
  tlumaczenie text not null,
  data_utworzenia timestamptz not null default now()
);

create table if not exists public.postep (
  slowko_id text primary key references public.slowka(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  interwal integer not null default 1,
  wspolczynnik_latwosci numeric(5, 2) not null default 2.5,
  nastepna_powtorka date not null default current_date,
  liczba_powtorzen integer not null default 0,
  liczba_sukcesow integer not null default 0,
  liczba_wpadek integer not null default 0,
  ostatnia_ocena smallint,
  ostatnia_powtorka date,
  updated_at timestamptz not null default now()
);

create table if not exists public.sesje (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  kolekcja_id text not null references public.kolekcje(id) on delete cascade,
  data date not null default current_date,
  powtorzone integer not null default 0,
  zapamietane integer not null default 0,
  zapomniane integer not null default 0,
  slowka jsonb not null default '[]'::jsonb,
  data_utworzenia timestamptz not null default now()
);

create index if not exists kolekcje_user_id_idx on public.kolekcje(user_id);
create index if not exists slowka_user_id_idx on public.slowka(user_id);
create index if not exists postep_user_id_idx on public.postep(user_id);
create index if not exists sesje_user_id_idx on public.sesje(user_id);

alter table public.kolekcje enable row level security;
alter table public.slowka enable row level security;
alter table public.postep enable row level security;
alter table public.sesje enable row level security;

drop policy if exists "wlasny dostep kolekcje" on public.kolekcje;
create policy "wlasny dostep kolekcje"
  on public.kolekcje
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "wlasny dostep slowka" on public.slowka;
create policy "wlasny dostep slowka"
  on public.slowka
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "wlasny dostep postep" on public.postep;
create policy "wlasny dostep postep"
  on public.postep
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "wlasny dostep sesje" on public.sesje;
create policy "wlasny dostep sesje"
  on public.sesje
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
