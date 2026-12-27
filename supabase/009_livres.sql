-- NourIslamia : bibliothèque. File des relecteurs, erreurs signalées, et sauvegarde des repères personnels.
-- À coller dans Supabase > SQL Editor > Run. Peut être relancé sans risque. N'ajoute que des tables et ne touche à aucune autre.
-- Pour revenir en arrière : supabase/009_livres_retour.sql.
begin;

-- Les personnes autorisées à relire. Ajoutées à la main par le propriétaire, jamais depuis l'app.
create table if not exists public.nour_relecteurs (
  user_id  uuid primary key references auth.users(id) on delete cascade,
  domaines text[] not null default '{}',                       -- texte, traduction, religieux, editorial, droits
  ajoute   timestamptz not null default now()
);
alter table public.nour_relecteurs enable row level security;
revoke all on public.nour_relecteurs from public, anon, authenticated;

create or replace function public.nour_est_relecteur()
returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.nour_relecteurs where user_id = (select auth.uid())) $$;
revoke all on function public.nour_est_relecteur() from public, anon;
grant execute on function public.nour_est_relecteur() to authenticated;

-- Une erreur signalée : ni nom, ni adresse, ni email. Écrite par le serveur seulement, lue par les relecteurs.
create table if not exists public.nour_livres_signalements (
  id      bigint generated always as identity primary key,
  edition text not null check (edition ~ '^[a-z]{1,24}$'),
  passage text not null check (char_length(passage) <= 24),
  langue  text not null check (char_length(langue) <= 8),
  message text not null check (char_length(message) between 1 and 2000),
  recu    timestamptz not null default now()
);
alter table public.nour_livres_signalements enable row level security;
revoke all on public.nour_livres_signalements from public, anon, authenticated;
grant select on public.nour_livres_signalements to authenticated;
grant select, insert on public.nour_livres_signalements to service_role;
drop policy if exists "relecteurs seulement" on public.nour_livres_signalements;
create policy "relecteurs seulement" on public.nour_livres_signalements for select to authenticated using ((select public.nour_est_relecteur()));

-- L'historique des relectures : une ligne s'ajoute, aucune ne se modifie. La dernière ligne donne l'état.
create table if not exists public.nour_livres_relectures (
  id           bigint generated always as identity primary key,
  edition      text not null check (edition ~ '^[a-z]{1,24}$'),
  passage      text not null default '' check (char_length(passage) <= 24),      -- vide : tout le livre
  langue       text not null default 'ar' check (char_length(langue) <= 8),
  type         text not null check (type in ('provenance', 'integralite', 'texte', 'traduction', 'religieux', 'editorial', 'droits')),
  statut       text not null check (statut in ('a_faire', 'en_cours', 'valide', 'a_corriger', 'retire')),
  commentaire  text not null default '' check (char_length(commentaire) <= 4000),
  version      text not null default '' check (char_length(version) <= 64),
  signalement  bigint references public.nour_livres_signalements(id) on delete set null,
  relecteur    uuid default auth.uid() references auth.users(id) on delete set null,
  fait         timestamptz not null default now()
);
create index if not exists nour_livres_relectures_lieu on public.nour_livres_relectures (edition, passage, type, id desc);
alter table public.nour_livres_relectures enable row level security;
revoke all on public.nour_livres_relectures from public, anon, authenticated;
grant select on public.nour_livres_relectures to authenticated;
grant insert (edition, passage, langue, type, statut, commentaire, version, signalement) on public.nour_livres_relectures to authenticated;
drop policy if exists "relecteurs lisent" on public.nour_livres_relectures;
create policy "relecteurs lisent" on public.nour_livres_relectures for select to authenticated using ((select public.nour_est_relecteur()));
drop policy if exists "relecteurs ajoutent" on public.nour_livres_relectures;
create policy "relecteurs ajoutent" on public.nour_livres_relectures for insert to authenticated with check ((select public.nour_est_relecteur()) and relecteur = (select auth.uid()));

-- Signets, notes et dernière lecture : une ligne par compte, supprimée avec lui. L'app ne s'en sert pas encore.
create table if not exists public.nour_sync_livres (
  user_id uuid   primary key references auth.users(id) on delete cascade,
  t       bigint not null,
  d       jsonb  not null check (jsonb_typeof(d) = 'object' and pg_column_size(d) <= 600000)
);
alter table public.nour_sync_livres enable row level security;
revoke all on public.nour_sync_livres from public, anon, authenticated;
grant select, insert, update, delete on public.nour_sync_livres to authenticated;
drop policy if exists "proprietaire uniquement" on public.nour_sync_livres;
create policy "proprietaire uniquement" on public.nour_sync_livres for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

commit;
