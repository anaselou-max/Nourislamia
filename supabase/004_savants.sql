-- NourIslamia : explications des savants déjà écrites, une par sourate et par langue.
-- À coller dans Supabase > SQL Editor > Run, après 003_sous_dossiers.sql. Peut être relancé sans risque.
-- Aucune donnée personnelle : seulement le texte de l'explication. Seul le serveur du site peut lire et écrire.
begin;

create table if not exists public.nour_savants (
  sourate smallint    not null check (sourate between 1 and 114),
  langue  text        not null check (langue in ('fr', 'en', 'ar', 'es', 'pt')),
  version integer     not null,
  corps   text        not null check (char_length(corps) between 1 and 400000),
  cree_le timestamptz not null default now(),
  primary key (sourate, langue, version)
);
alter table public.nour_savants enable row level security;
revoke all on public.nour_savants from public, anon, authenticated;
grant select, insert on public.nour_savants to service_role;

commit;
