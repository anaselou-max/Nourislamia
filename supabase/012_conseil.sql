-- 012_conseil.sql — Conseil scientifique المجلس العلمي. PRÉPARÉE, NON APPLIQUÉE : demander l'accord avant de l'exécuter en ligne.
-- Garde qui a validé, contesté, corrigé ou retiré quoi, et sur quelle version. Rien ne se modifie ni ne s'efface : une décision en suit une autre.
-- Aucune question de lecteur ici : seules des réponses choisies et figées pour relecture. Règles : api/_conseil.js. Retour : 012_conseil_retour.sql
begin;
create table if not exists public.nour_conseil_membres (
  id uuid primary key default gen_random_uuid(), nom text not null check (length(nom) between 2 and 200), qualification text not null check (length(qualification) between 2 and 500),
  domaines text[] not null check (cardinality(domaines) between 1 and 20), identite_verifiee boolean not null default false, accord_publication boolean not null default false, actif boolean not null default false, ajoute_le timestamptz not null default now()
);
create table if not exists public.nour_conseil_reponses (
  empreinte text primary key check (empreinte ~ '^[0-9a-f]{24}$'), question text not null check (length(question) <= 8000), texte text not null check (length(texte) <= 60000),
  preuves jsonb not null default '[]' check (pg_column_size(preuves) <= 200000), versions jsonb not null default '{}' check (pg_column_size(versions) <= 20000), figee_le timestamptz not null default now()
);
create table if not exists public.nour_conseil_decisions (
  id bigint generated always as identity primary key, objet text not null check (objet in ('passage', 'attribution', 'traduction', 'affirmation', 'reponse')), ref text not null check (length(ref) between 1 and 200),
  empreinte text not null check (length(empreinte) between 8 and 64), decision text not null check (decision in ('valider', 'contester', 'corriger', 'retirer', 'retablir')), membre uuid not null references public.nour_conseil_membres (id) on delete restrict,
  domaine text not null default '' check (length(domaine) <= 60), motif text not null default '' check (length(motif) <= 4000), nouvelle_empreinte text check (length(nouvelle_empreinte) between 8 and 64), le timestamptz not null default now(),
  check (decision = 'valider' or length(trim(motif)) > 0), check (decision <> 'corriger' or nouvelle_empreinte is not null)
);
create index if not exists nour_conseil_objet on public.nour_conseil_decisions (objet, ref, id);
create or replace function public.nour_conseil_controle() returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  if tg_op <> 'INSERT' then raise exception 'une décision ne se modifie pas et ne s''efface pas'; end if;
  if not exists (select 1 from public.nour_conseil_membres m where m.id = new.membre and m.actif and m.identite_verifiee and (new.decision <> 'valider' or new.domaine = any (m.domaines))) then raise exception 'personne non habilitée'; end if;
  return new;
end $$;
create or replace trigger nour_conseil_decisions_controle before insert or update or delete on public.nour_conseil_decisions for each row execute function public.nour_conseil_controle();
alter table public.nour_conseil_membres enable row level security;
alter table public.nour_conseil_reponses enable row level security;
alter table public.nour_conseil_decisions enable row level security;
revoke all on public.nour_conseil_membres, public.nour_conseil_reponses, public.nour_conseil_decisions from public, anon, authenticated;
grant select, insert, update on public.nour_conseil_membres to service_role;
grant select, insert on public.nour_conseil_reponses, public.nour_conseil_decisions to service_role;
revoke all on function public.nour_conseil_controle() from public, anon, authenticated;
commit;
