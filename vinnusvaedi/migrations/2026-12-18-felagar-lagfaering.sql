-- ==========================================================================
-- 18. des 2026: lagfæring eftir 2026-12-18-felagar.sql (keyrt á live)
--
-- 1. Erlendi lykillinn fyrirtaeki.eigandi_id -> notendur var tekinn út. Hann gerði
--    embed fyrirtaeki(...) úr notendur tvírætt (PGRST201) og enginn komst inn.
-- 2. Samsetti lykillinn á notendur (stofa_id, fyrirtaeki_id) heitir nú fyrirtaeki_id,
--    svo vísbendingin fyrirtaeki!fyrirtaeki_id í prófílfyrirspurn appsins finni hann
--    (áður PGRST200 og vafrar sem náðu ekki varaleiðinni komust ekki inn).
--    Í afturköllunum stofur skref 2 heitir hann notendur_fyrirtaeki_id_stofa_fk.
-- Má keyra aftur.
-- ==========================================================================
alter table fyrirtaeki drop constraint if exists fyrirtaeki_eigandi_id_fkey;
do $$ begin
  if exists (select 1 from pg_constraint where conrelid = 'public.notendur'::regclass
               and conname = 'notendur_fyrirtaeki_id_stofa_fk') then
    alter table notendur rename constraint notendur_fyrirtaeki_id_stofa_fk to fyrirtaeki_id;
  end if;
end $$;
notify pgrst, 'reload schema';
