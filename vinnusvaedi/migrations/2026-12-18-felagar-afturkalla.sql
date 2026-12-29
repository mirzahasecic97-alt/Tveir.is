-- ==========================================================================
-- Afturköllun á 2026-12-18-felagar.sql (og felagar-oskar.sql).
--
-- Fljótlegast, án þess að breyta skemanu: update notendur set felagi = false;
-- Þá er hver veggur alltaf satt og allt eins og áður.
--
-- Þessi skrá tekur allt af: veggina, gikkina, föllin og dálkana (eigandi_id,
-- saman, felagi og midla_profilar.fyrirtaeki_id; merkingar eigenda tapast). zstofa_fyrirtaeki fær aftur
-- erfa_stofu('', '') eins og í stofur skrefi 1, og verk_ur_thraedi aftur
-- orðrétt eins og í 2026-11-23-stofur-3-foll.sql. er_eigandi á tveir@tveir.is
-- helst true. Takið vefinn til baka fyrst (hann les dálkana og kallar er_felagi).
-- Keyrt sem postgres í SQL Editor, ein færsla. Má keyra aftur.
-- ==========================================================================

do $aftur$
declare r record;
begin
  perform set_config('lock_timeout', '5s', true);
  for r in select schemaname, tablename from pg_policies where schemaname = 'public' and policyname = 'eign_vegg' loop
    execute format('drop policy if exists eign_vegg on %I.%I', r.schemaname, r.tablename);
  end loop;
  drop policy if exists felagi_bua_til on public.notendur;
  drop policy if exists felagi_eyda on public.notendur;
  drop policy if exists felagi_breyta on public.notendur;
  drop policy if exists eign_skrar on storage.objects;
end $aftur$;

drop trigger if exists eign_fyrirtaekis_trigger on fyrirtaeki;
do $vardi$
declare t text;
begin
  foreach t in array array['tolfraedi_sendingar', 'myndbond', 'taskar', 'innri_taskar', 'verkefni',
                           'athugasemdir', 'vidhengi', 'fundir', 'timar'] loop
    execute format('drop trigger if exists eign_vardi on public.%I', t);
  end loop;
end $vardi$;
drop trigger if exists vernda_felaga_trigger on notendur;
drop trigger if exists zstofa_fyrirtaeki on fyrirtaeki;
create trigger zstofa_fyrirtaeki before insert or update on public.fyrirtaeki
  for each row execute function erfa_stofu('', '');

-- verk_ur_thraedi orðrétt úr 2026-11-23-stofur-3-foll.sql
create or replace function verk_ur_thraedi(p_thradur_id text, p_fyrirtaeki_id uuid) returns jsonb
language plpgsql volatile security definer set search_path = public, extensions, pg_temp as $$
declare
  v_stofa uuid := min_stofa();
  v_efni text; v_fra text; v_texti text; v_notandi uuid; v_r jsonb;
begin
  if v_stofa is null or not er_admin() then
    raise exception 'Bara stjórnendur búa til verk úr pósti' using errcode = '42501';
  end if;
  select t.efni, t.fra_netfang into v_efni, v_fra from postholf_thraedir t
   where t.id = p_thradur_id and t.stofa_id = v_stofa and t.uppruni = 'verk';
  if not found then raise exception 'Þráðurinn fannst ekki' using errcode = 'P0002'; end if;
  if not exists (select 1 from fyrirtaeki f where f.id = p_fyrirtaeki_id and f.stofa_id = v_stofa) then
    raise exception 'Fyrirtækið fannst ekki' using errcode = 'P0002';
  end if;
  select s.texti into v_texti from postholf_skilabod s
   where s.thradur_id = p_thradur_id and s.stofa_id = v_stofa order by s.dags desc limit 1;
  -- Höfundur: notandi fyrirtækisins með netfang sendandans, annars stjórnandinn sjálfur
  select u.id into v_notandi from notendur u
   where lower(u.netfang) = lower(v_fra) and u.stofa_id = v_stofa and u.fyrirtaeki_id = p_fyrirtaeki_id
   order by u.stofnad limit 1;
  v_r := _bua_til_verk(v_stofa, coalesce(v_notandi, auth.uid()), p_fyrirtaeki_id, v_efni, v_texti,
                       regexp_replace(p_thradur_id, '^v:[^:]+:', ''));   -- svör í þræðinum verða athugasemdir
  perform set_config('vinnusvaedi.postholf_skrift', '1', true);
  update postholf_thraedir set fyrirtaeki_id = p_fyrirtaeki_id, lesid_kerfi = now()
   where id = p_thradur_id and stofa_id = v_stofa;
  perform set_config('vinnusvaedi.postholf_skrift', '', true);
  return jsonb_build_object('ok', true) || v_r;
end $$;

drop function if exists eign_fyrirtaekis();
drop function if exists eign_vardi();
drop function if exists ma_sja_skra(text, text);
drop function if exists ma_sja_notanda(uuid);
drop function if exists ma_sja_samtal(text);
drop function if exists vernda_felaga();
drop function if exists ma_sja_moppu(text);
drop function if exists ma_sja_thrad(text);
drop function if exists ma_sja_task(uuid);
drop function if exists ma_sja_verkefni(uuid);
drop function if exists ma_sja_fyrirtaeki(uuid);
drop function if exists er_felagi();

drop index if exists fyrirtaeki_eigandi_idx;
alter table fyrirtaeki drop constraint if exists fyrirtaeki_eign_check;
alter table fyrirtaeki drop column if exists eigandi_id;
alter table fyrirtaeki drop column if exists saman;
alter table notendur drop column if exists felagi;
alter table if exists midla_profilar drop constraint if exists midla_profilar_fyrirtaeki_fkey;
alter table if exists midla_profilar drop column if exists fyrirtaeki_id;

notify pgrst, 'reload schema';

-- Staðan: allt 0 / false
select (select count(*) from pg_policies where policyname in ('eign_vegg', 'eign_skrar', 'felagi_bua_til', 'felagi_eyda', 'felagi_breyta')) reglur,
       (select count(*) from pg_proc where pronamespace = 'public'::regnamespace
          and proname in ('er_felagi', 'ma_sja_fyrirtaeki', 'ma_sja_verkefni', 'ma_sja_task', 'ma_sja_thrad', 'ma_sja_moppu',
                          'ma_sja_skra', 'ma_sja_notanda', 'ma_sja_samtal', 'eign_fyrirtaekis', 'vernda_felaga', 'eign_vardi')) foll,
       (select count(*) from pg_trigger where not tgisinternal and tgname = 'eign_vardi') gikkir,
       (select count(*) from information_schema.columns where table_schema = 'public'
          and ((table_name = 'fyrirtaeki' and column_name in ('eigandi_id', 'saman')) or (table_name = 'notendur' and column_name = 'felagi')
               or (table_name = 'midla_profilar' and column_name = 'fyrirtaeki_id'))) dalkar;
