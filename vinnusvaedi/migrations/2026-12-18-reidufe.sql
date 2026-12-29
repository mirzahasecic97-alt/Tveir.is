-- ==========================================================================
-- 18. des 2026: reiðufé utan launa
-- Samningur eða aukaverkefni greitt í reiðufé (t.d. Snoker og Pool) fer ekki í
-- launaútreikning félaganna né 20% hlut félagsins (Félagar og Bókhald). Það
-- sést sér sem Reiðufé. Bara nýr dálkur, enginn erlendur lykill (sjá
-- PGRST201 lexíuna í felagar-lagfaering). Má keyra aftur.
-- ==========================================================================
alter table samningar    add column if not exists reidufe boolean not null default false;
alter table aukaverkefni add column if not exists reidufe boolean not null default false;
update samningar set reidufe = true
 where stofa_id = tveir_stofa() and lower(btrim(vidskiptavinur)) = 'snoker og pool' and not reidufe;
notify pgrst, 'reload schema';
select 'RES ' || json_build_object(
  'samningar_reidufe', (select json_agg(vidskiptavinur) from samningar where stofa_id = tveir_stofa() and reidufe),
  'dalkar', (select count(*) from information_schema.columns where table_schema = 'public' and column_name = 'reidufe'
               and table_name in ('samningar', 'aukaverkefni')))::text as k;
