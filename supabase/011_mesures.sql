-- 011_mesures.sql — Mesures de l'IA et budget partagé. PRÉPARÉE, NON APPLIQUÉE : demander l'accord avant de l'exécuter en ligne.
-- Aucun texte, aucun compte, aucun thème : des nombres et des noms techniques. L'heure est arrondie pour ne pas reconnaître une personne.
-- Ne sert que si NOUR_MESURES=1 est réglé chez Vercel. Retour : 011_mesures_retour.sql
begin;
create table if not exists public.nour_mesures (
  id bigint generated always as identity primary key,
  heure timestamptz not null default date_trunc('hour', now()),
  mode text not null check (length(mode) <= 20), langue text not null default '' check (length(langue) <= 10),
  version text not null default '' check (length(version) <= 40), niveau smallint not null default 0, modeles text not null default '' check (length(modeles) <= 200),
  appels smallint not null default 0, jetons_entree integer not null default 0, jetons_cache integer not null default 0, jetons_sortie integer not null default 0,
  ms_total integer not null default 0, ms_etapes jsonb not null default '{}' check (pg_column_size(ms_etapes) <= 1000),
  sources_trouvees smallint not null default 0, sources_citees smallint not null default 0, statuts jsonb not null default '{}' check (pg_column_size(statuts) <= 1000),
  corrections smallint not null default 0, retirees smallint not null default 0, abstention boolean not null default false,
  resultat text not null default '' check (length(resultat) <= 20), cout_micro_usd bigint not null default 0
);
create index if not exists nour_mesures_heure on public.nour_mesures (heure);
create table if not exists public.nour_depense (periode text primary key check (periode ~ '^\d{4}-\d\d(-\d\d)?$'), micro bigint not null default 0);
alter table public.nour_mesures enable row level security;
alter table public.nour_depense enable row level security;
revoke all on public.nour_mesures, public.nour_depense from public, anon, authenticated;
grant select, insert, delete on public.nour_mesures to service_role;
grant select, insert, update, delete on public.nour_depense to service_role;
-- Ajoute une dépense et rend les totaux du jour et du mois (UTC) ; 0 pour seulement lire. Supprime au passage ce qui a plus de 90 jours.
create or replace function public.nour_depense_ajouter(p_micro bigint) returns json language plpgsql security invoker set search_path = '' as $$
declare j text := to_char(now() at time zone 'utc', 'YYYY-MM-DD'); m text := to_char(now() at time zone 'utc', 'YYYY-MM'); vj bigint; vm bigint;
begin
  if p_micro is null or p_micro < 0 or p_micro > 100000000 then raise exception 'montant refusé'; end if;
  if p_micro > 0 then
    insert into public.nour_depense as d (periode, micro) values (m, p_micro), (j, p_micro) on conflict (periode) do update set micro = d.micro + excluded.micro;
    if random() < 0.01 then delete from public.nour_mesures where heure < now() - interval '90 days'; delete from public.nour_depense where length(periode) = 10 and periode < to_char(now() - interval '90 days', 'YYYY-MM-DD'); end if;
  end if;
  select coalesce(max(micro) filter (where periode = j), 0), coalesce(max(micro) filter (where periode = m), 0) into vj, vm from public.nour_depense where periode in (j, m);
  return json_build_object('jour', vj, 'mois', vm);
end $$;
revoke all on function public.nour_depense_ajouter(bigint) from public, anon, authenticated;
grant execute on function public.nour_depense_ajouter(bigint) to service_role;
commit;
