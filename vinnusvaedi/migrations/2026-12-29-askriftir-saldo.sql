-- ==========================================================================
-- 29. des 2026: áskriftir og yfirlit úr Saldó
-- Bókhald sýnir allt á einum stað: hugbúnaðaráskriftir og fastan kostnað
-- stofunnar (askriftir) og stöðuna úr Saldó (saldo_yfirlit: ein lína á stofu
-- og ár, lesin inn af stjórnanda því Saldó hefur ekkert API).
-- Báðar fylgja samningum: stofa_id kemur frá gagnagrunninum (zstofa_),
-- stofa_vegg, og bara stjórnendur (er_admin).
-- Félagi sér allar áskriftir (allt er opið) en breytir bara áskriftum
-- félagsins (eigandi_id tómt) og sínum eigin. Úr Saldó sér hann ekkert
-- (tekjur eftir viðskiptavinum ná yfir viðskiptavini hins), sama regla og á töxtum.
-- Enginn erlendur lykill á eigandi_id (PGRST201, sjá felagar-lagfaering).
-- zstofa_askriftir passar að eigandinn sé í sömu stofu.
-- Á undan: stofur skref 1 til 5 og 2026-12-18-felagar.sql.
-- Eftir þetta eru stofa_vegg veggirnir 32: skref 6, 7 og prof-stofur athuga nú >= 30.
-- Keyrt sem postgres í SQL Editor (New query > líma > Run), ein færsla.
-- Má keyra aftur. Afturköllun: 2026-12-29-askriftir-saldo-afturkalla.sql.
-- ==========================================================================

do $forsendur$ begin
  perform set_config('lock_timeout', '5s', true);
  if to_regprocedure('public.min_stofa()') is null or to_regprocedure('public.erfa_stofu()') is null then
    raise exception 'Keyrið stofur skref 1 til 5 fyrst.';
  end if;
  if to_regprocedure('public.er_felagi()') is null then
    raise exception 'Keyrið 2026-12-18-felagar.sql fyrst.';
  end if;
  if (select count(*) from pg_policies where schemaname = 'public' and policyname = 'stofa_vegg'
        and permissive = 'RESTRICTIVE') < 30 then
    raise exception 'Veggirnir (stofur skref 5) eru ekki á.';
  end if;
end $forsendur$;

-- --------------------------------------------------------------------------
-- 1. Töflur
-- --------------------------------------------------------------------------
create table if not exists askriftir (
  id              uuid primary key default gen_random_uuid(),
  stofa_id        uuid not null references stofur on delete cascade,
  heiti           text not null check (length(btrim(heiti)) between 1 and 120),
  lysing          text check (length(lysing) <= 500),
  -- krónur á hverja greiðslu: á mánuði, eða á ári ef arleg
  verd            bigint not null default 0 check (verd >= 0),
  arleg           boolean not null default false,
  greidsludagur   smallint check (greidsludagur between 1 and 31),
  naesta_greidsla date,
  -- null = félagið. Enginn erlendur lykill (PGRST201).
  eigandi_id      uuid,
  stada           text not null default 'virk' check (stada in ('virk', 'segja_upp', 'sagt_upp')),
  athugasemd      text check (length(athugasemd) <= 1000),
  stofnad         timestamptz not null default now()
);
create index if not exists askriftir_stofa_idx on askriftir (stofa_id);

create table if not exists saldo_yfirlit (
  id         uuid primary key default gen_random_uuid(),
  stofa_id   uuid not null references stofur on delete cascade,
  ar         smallint not null check (ar between 2000 and 2100),
  dags_gagna date not null,
  gogn       jsonb not null default '{}'::jsonb
             check (jsonb_typeof(gogn) = 'object' and pg_column_size(gogn) <= 262144),
  stofnad    timestamptz not null default now(),
  constraint saldo_yfirlit_ar_key unique (stofa_id, ar)
);

alter table askriftir     enable row level security;
alter table saldo_yfirlit enable row level security;

revoke all on askriftir, saldo_yfirlit from anon;
grant select, insert, update, delete on askriftir, saldo_yfirlit to authenticated;
grant all on askriftir, saldo_yfirlit to service_role;

-- --------------------------------------------------------------------------
-- 2. Stofan kemur frá gagnagrunninum (gildi frá vafranum hunsað)
-- --------------------------------------------------------------------------
drop trigger if exists zstofa_askriftir on askriftir;
create trigger zstofa_askriftir before insert or update on public.askriftir
  for each row execute function erfa_stofu('', '', '', 'eigandi_id');
drop trigger if exists zstofa_saldo_yfirlit on saldo_yfirlit;
create trigger zstofa_saldo_yfirlit before insert or update on public.saldo_yfirlit
  for each row execute function erfa_stofu('', '');

-- --------------------------------------------------------------------------
-- 3. Reglur: stjórnendur, stofuveggur og félagaveggur
-- --------------------------------------------------------------------------
drop policy if exists askriftir_admin on askriftir;
create policy askriftir_admin on askriftir for all to authenticated
  using ((select er_admin())) with check ((select er_admin()));
drop policy if exists saldo_yfirlit_admin on saldo_yfirlit;
create policy saldo_yfirlit_admin on saldo_yfirlit for all to authenticated
  using ((select er_admin())) with check ((select er_admin()));

do $veggir$
declare t text;
begin
  foreach t in array array['askriftir', 'saldo_yfirlit'] loop
    execute format('drop policy if exists stofa_vegg on public.%I', t);
    execute format('create policy stofa_vegg on public.%I as restrictive for all to authenticated
                      using (stofa_id = (select min_stofa())) with check (stofa_id = (select min_stofa()))', t);
  end loop;
end $veggir$;

-- Félagi: les allar áskriftir, breytir bara áskriftum félagsins og sínum eigin
drop policy if exists eign_vegg on public.askriftir;
drop policy if exists eign_vegg_ny on public.askriftir;
drop policy if exists eign_vegg_breyta on public.askriftir;
drop policy if exists eign_vegg_eyda on public.askriftir;
create policy eign_vegg_ny on public.askriftir as restrictive for insert to authenticated
  with check (not (select er_felagi()) or eigandi_id is null or eigandi_id = (select auth.uid()));
create policy eign_vegg_breyta on public.askriftir as restrictive for update to authenticated
  using (not (select er_felagi()) or eigandi_id is null or eigandi_id = (select auth.uid()))
  with check (not (select er_felagi()) or eigandi_id is null or eigandi_id = (select auth.uid()));
create policy eign_vegg_eyda on public.askriftir as restrictive for delete to authenticated
  using (not (select er_felagi()) or eigandi_id is null or eigandi_id = (select auth.uid()));
-- Félagi: ekkert úr Saldó (eins og taxtar)
drop policy if exists eign_vegg on public.saldo_yfirlit;
create policy eign_vegg on public.saldo_yfirlit as restrictive for all to authenticated
  using (not (select er_felagi())) with check (not (select er_felagi()));

-- Útflutningur stofu (utflutningur_stofu) er ekki snertur hér: nýju töflurnar
-- fylgja ekki útflutningi fyrr en fallið er uppfært sérstaklega.

notify pgrst, 'reload schema';

select 'RES ' || json_build_object(
  'toflur', (select json_agg(c.relname order by c.relname) from pg_class c join pg_namespace n on n.oid = c.relnamespace
              where n.nspname = 'public' and c.relname in ('askriftir', 'saldo_yfirlit') and c.relrowsecurity),
  'reglur', (select json_object_agg(tablename || '.' || policyname, permissive) from pg_policies
              where schemaname = 'public' and tablename in ('askriftir', 'saldo_yfirlit')),
  'gikkir', (select json_agg(tgname order by tgname) from pg_trigger
              where tgrelid in ('public.askriftir'::regclass, 'public.saldo_yfirlit'::regclass) and not tgisinternal))::text as k;
