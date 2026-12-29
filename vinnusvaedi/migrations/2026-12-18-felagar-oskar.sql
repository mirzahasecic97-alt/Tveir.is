-- ==========================================================================
-- Félagar, skref 2: Óskar verður félagi (sér bara Saman og sín eigin fyrirtæki).
--
-- Á undan: 2026-12-18-felagar.sql, og Mirza hefur merkt Saman og fyrirtæki
-- Óskars (annars sér Óskar engin fyrirtæki strax á eftir). Keyrt sem postgres í
-- SQL Editor. Má keyra aftur. Gildir strax (næsta beiðni Óskars).
-- Afturkalla bara þetta skref: update notendur set felagi = false where lower(netfang) = 'oskar@tveir.is';
--
-- Á UNDAN, UTAN GAGNAGRUNNSINS (veggirnir verja ekkert annars):
-- 1. Innskráning Mirza í Glerhúsið á netfang sem bara hann les. Sá sem les
--    pósthólf innskráningarinnar kemst inn sem hann ("Gleymt lykilorð", hlekkur).
-- 2. Apps Script verkefnin (verk-postur, postholf, tolfraedi, dagatal) í Google
--    aðgangi sem Óskar opnar ekki. Lyklarnir í Script Properties (LYKILL og hinir
--    vel_lyklar, AFHENDING_LYKILORD) opna lyklaföllin (lokid_otilkynnt,
--    manadar_tolur, skyrslur_til_sendingar, tolfraedi_sendingar_til,
--    postholf_svor_til): þau eru definer og skila gögnum ALLRA fyrirtækja Tveir,
--    líka Mirza, því pósturinn hans þarf þau. Eftir flutninginn: nýir lyklar
--    (select ny_vel_lykill(...) í SQL Editor, nýja gildið í Script Properties),
--    þeir gömlu óvirkir (update vel_lyklar set virkur = false where id = ...), og
--    nýtt lykilorð á afhendingarnotandann. Taflan neðst sýnir virka lykla Tveir.
-- 3. Meta, Zernio og aðrir lyklar í Script Properties sem Óskar hefur séð: nýir.
-- ==========================================================================

do $oskar$
declare n int;
begin
  if to_regprocedure('public.er_felagi()') is null then
    raise exception 'Keyrið 2026-12-18-felagar.sql fyrst.';
  end if;
  update notendur set felagi = true
   where stofa_id = tveir_stofa() and lower(netfang) = 'oskar@tveir.is' and hlutverk = 'admin';
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'oskar@tveir.is fannst ekki sem stjórnandi í Tveir (% línur)', n; end if;
  if exists (select 1 from notendur where felagi and lower(netfang) = 'tveir@tveir.is') then
    raise exception 'tveir@tveir.is má aldrei vera félagi';
  end if;
end $oskar$;

-- Hvað Óskar sér: fyrirtæki Saman, hans eigin, og þau sem hann sér ekki
select f.nafn,
       case when f.saman then 'Saman' when n.netfang is not null then n.netfang else 'ómerkt' end eigandi,
       f.saman or lower(coalesce(n.netfang, '')) = 'oskar@tveir.is' oskar_ser
  from fyrirtaeki f left join notendur n on n.id = f.eigandi_id
 where f.stofa_id = tveir_stofa()
 order by 3 desc, 1;

-- Virkir lyklar Tveir: hver lykill sem var búinn til áður en Apps Script fór úr
-- sameiginlega Google aðganginum þarf að víkja fyrir nýjum (sjá efst)
select heiti, umfang, stofnad, sidast_notad from vel_lyklar
 where virkur and stofa_id = tveir_stofa()
 order by stofnad;
