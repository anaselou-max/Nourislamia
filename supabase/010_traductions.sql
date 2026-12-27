-- NourIslamia : traductions automatiques des livres, gardées pour n'être faites, et payées, qu'une fois.
-- À coller dans Supabase > SQL Editor > Run. Peut être relancé sans risque. Aucune donnée existante n'est modifiée.
-- Seul le serveur lit et écrit cette table : aucun texte de lecteur, aucune adresse, aucun compte n'y entre.
begin;
create table if not exists public.nour_traductions (
  cle text primary key check (char_length(cle) between 10 and 120),
  livre text not null check (livre ~ '^[a-z]{2,20}$'),
  langue text not null check (char_length(langue) between 2 and 8),
  corps jsonb not null,
  cree_le timestamptz not null default now()
);
alter table public.nour_traductions enable row level security;
revoke all on public.nour_traductions from anon, authenticated;
grant select, insert, delete on public.nour_traductions to service_role;
commit;
-- Pour tout annuler : drop table public.nour_traductions;
