-- NourIslamia : quotas de l'IA.
-- À coller dans Supabase > SQL Editor > Run, après 001_comptes.sql. Peut être relancé sans risque.
-- Aucune question, adresse ou email n'est enregistré : seulement une empreinte et un nombre,
-- effacés après 2 jours (limites du jour) ou 32 jours (limite du mois).
begin;

create table if not exists public.nour_quota (
  key        text        not null check (char_length(key) <= 200),
  slot       bigint      not null,
  n          integer     not null default 0,
  expires_at timestamptz not null,
  primary key (key, slot)
);
create index if not exists nour_quota_expires on public.nour_quota(expires_at);
alter table public.nour_quota enable row level security;
revoke all on public.nour_quota from public, anon, authenticated;

-- duree = 0 : la période est déjà dans la clé (mois civil).
-- Compte une demande contre toutes ses limites, ou contre aucune. Renvoie null si elle passe, sinon la limite atteinte.
create or replace function public.nour_quota_take(p_rules jsonb)
returns text language plpgsql security definer set search_path = '' as $$
declare r record; v_now bigint := floor(extract(epoch from now())); v_hit text;
begin
  if random() < 0.02 then delete from public.nour_quota where expires_at < now(); end if;
  begin
    for r in select * from jsonb_to_recordset(p_rules) as x(nom text, cle text, max integer, duree integer) loop
      v_hit := r.nom;
      if r.max <= 0 then raise exception using errcode = 'NQ001'; end if;
      insert into public.nour_quota as q (key, slot, n, expires_at)
      values (r.cle, case when r.duree = 0 then 0 else v_now / r.duree end, 1,
              now() + case when r.duree = 0 then interval '32 days' else make_interval(secs => r.duree) + interval '1 day' end)
      on conflict (key, slot) do update set n = q.n + 1 where q.n < r.max;
      if not found then raise exception using errcode = 'NQ001'; end if;
    end loop;
    return null;
  exception when sqlstate 'NQ001' then return v_hit;      -- annule les comptes déjà pris par cette demande
  end;
end $$;
revoke all on function public.nour_quota_take(jsonb) from public, anon, authenticated;
grant execute on function public.nour_quota_take(jsonb) to service_role;

-- Rend une demande qui n'a pas reçu de réponse.
create or replace function public.nour_quota_give(p_rules jsonb)
returns void language sql security definer set search_path = '' as $$
  update public.nour_quota q set n = q.n - 1
  from jsonb_to_recordset(p_rules) as r(cle text, duree integer)
  where q.key = r.cle and q.n > 0
    and q.slot = case when r.duree = 0 then 0 else floor(extract(epoch from now()))::bigint / r.duree end;
$$;
revoke all on function public.nour_quota_give(jsonb) from public, anon, authenticated;
grant execute on function public.nour_quota_give(jsonb) to service_role;

commit;
