-- ==========================================================================
-- Félagar: hver á viðskiptavininn (Mirza, Óskar eða Saman).
--
-- Hvert fyrirtæki á annaðhvort einn stjórnanda (fyrirtaeki.eigandi_id) eða er
-- sameiginlegt (fyrirtaeki.saman, skipt til helminga). Notandi merktur sem
-- félagi (notendur.felagi = true) sér BARA fyrirtæki sem eru Saman eða hans
-- eigin, og ekkert sem tengist hinum: verkefni, taska, athugasemdir, viðhengi,
-- undirverk, tíma, samninga, aukaverkefni, reikningsdrög, taxta, fundi, innri
-- taska, miðla, mælingar, færslur, myndbönd, skýrslur, tölfræðisendingar,
-- pósthólfsþræði, notendur fyrirtækjanna, boð og skrár í geymslunni.
--
-- Veggirnir gilda BARA um þann sem er merktur félagi. Allir aðrir notendur í
-- öllum stofum (líka Mirza og stjórnendur annarra stofa) sjá nákvæmlega það sama
-- og áður. "update notendur set felagi = false;" slekkur á öllu strax.
--
-- Bara stjórnandi sem er ekki félagi breytir eiganda. Nýtt fyrirtæki sem
-- félagi býr til verður hans. Fyrirtæki án eiganda og ekki Saman (ómerkt) sér
-- félaginn ekki: lokað þar til það er merkt.
--
-- Hlutir sem eru ekki tengdir fyrirtæki: innri taskar, fundir og pósthólfsþræðir
-- án fyrirtækis, svör án þráðar og boð stjórnenda sjást áfram. Samningar,
-- aukaverkefni og reikningsdrög án fyrirtækis sjást EKKI (peningar, lokað).
-- Taxtar hafa ekkert fyrirtæki og félagi sér enga.
--
-- Messenger og Instagram (midla_profilar, midla_samtol, midla_skilabod):
-- prófíll fær fyrirtaeki_id. Prófíll án fyrirtækis er síða stofunnar sjálfrar
-- og sést áfram. Prófíll síðu viðskiptavinar VERÐUR að fá fyrirtaeki_id þegar
-- hann er skráður, annars sér félagi samtölin:
--   update midla_profilar set fyrirtaeki_id = '<fyrirtæki>' where zernio_profill = '<prófíll>';
--
-- Félagi tengir aldrei línu við það sem hann sér ekki: verk á falið verkefni,
-- höfund eða ábyrgðarmann sem er notandi falins fyrirtækis. Gikkurinn
-- eign_vardi keyrir á undan öðrum gikkjum og gefur sömu villu og veggurinn,
-- svo villuboð segi ekkert um falin fyrirtæki eða netföng.
--
-- Keyrt sem postgres í SQL Editor (New query > líma > Run), ein færsla. Má
-- keyra aftur. Á undan: stofur skref 1 til 5 (veggirnir á, vörðurinn stenst)
-- og 2026-11-24-midla-skilabod.sql.
-- Í fyrstu keyrslu (þegar dálkurinn eigandi_id verður til) fá öll fyrirtæki
-- Tveir eigandann tveir@tveir.is. Seinni keyrslur breyta engum eiganda.
-- Óskar er EKKI merktur félagi hér: það er 2026-12-18-felagar-oskar.sql, keyrt
-- þegar Mirza hefur merkt Saman og fyrirtæki Óskars.
-- Afturköllun: 2026-12-18-felagar-afturkalla.sql.
-- Engin þankastrik (em eða en) í texta.
-- ==========================================================================

do $forsendur$ begin
  -- Einkalæsing á um 30 töflum og storage.objects: gefst upp eftir 5 sekúndur í
  -- stað þess að láta beiðnir bíða í röð. Engu er þá breytt og má keyra aftur.
  perform set_config('lock_timeout', '5s', true);
  if to_regprocedure('public.min_stofa()') is null or to_regprocedure('public.tveir_stofa()') is null then
    raise exception 'Keyrið stofur skref 1 til 5 fyrst.';
  end if;
  if (select count(*) from pg_policies where schemaname = 'public' and policyname = 'stofa_vegg'
        and permissive = 'RESTRICTIVE') < 30 then
    raise exception 'Veggirnir (stofur skref 5) eru ekki á.';
  end if;
  -- Fyrsta keyrsla? Bara þá eru eigendur fylltir út (kafli 7). Gildir út færsluna.
  perform set_config('felagar.fyrsta_keyrsla',
    case when exists (select 1 from information_schema.columns where table_schema = 'public'
                        and table_name = 'fyrirtaeki' and column_name = 'eigandi_id') then 'nei' else 'ja' end, true);
end $forsendur$;

-- --------------------------------------------------------------------------
-- 1. Dálkar
-- --------------------------------------------------------------------------
alter table notendur   add column if not exists felagi boolean not null default false;
-- Enginn erlendur lykill á eigandi_id: hann gerði tengslin notendur og fyrirtaeki
-- tvíræð í PostgREST (PGRST201, enginn komst inn 18. des). Gikkurinn eign_fyrirtaekis
-- og zstofa_fyrirtaeki sjá um að eigandinn sé stjórnandi í sömu stofu.
alter table fyrirtaeki add column if not exists eigandi_id uuid;
alter table fyrirtaeki drop constraint if exists fyrirtaeki_eigandi_id_fkey;
alter table fyrirtaeki add column if not exists saman boolean not null default false;
alter table fyrirtaeki drop constraint if exists fyrirtaeki_eign_check;
alter table fyrirtaeki add constraint fyrirtaeki_eign_check check (not (saman and eigandi_id is not null));
create index if not exists fyrirtaeki_eigandi_idx on fyrirtaeki (eigandi_id);
-- Prófíll Zernio: síða viðskiptavinar (fyrirtaeki_id) eða stofunnar sjálfrar (null)
-- (bara ef 2026-11-24-midla-skilabod.sql hefur verið keyrð; annars er þessu sleppt)
alter table if exists midla_profilar add column if not exists fyrirtaeki_id uuid;
alter table if exists midla_profilar drop constraint if exists midla_profilar_fyrirtaeki_fkey;
alter table if exists midla_profilar add constraint midla_profilar_fyrirtaeki_fkey foreign key (stofa_id, fyrirtaeki_id)
  references fyrirtaeki (stofa_id, id) on delete set null (fyrirtaeki_id);

-- --------------------------------------------------------------------------
-- 2. Hjálparföll (definer, bundin min_stofa fyrir vörðinn). Fyrir þann sem er
--    ekki félagi skila þau alltaf true.
-- --------------------------------------------------------------------------
create or replace function er_felagi() returns boolean
language sql stable security definer set search_path = public, extensions, pg_temp as $$
  select coalesce((select n.felagi from notendur n where n.id = auth.uid() and n.stofa_id = min_stofa()), false)
$$;

-- Má sá sem kallar sjá fyrirtækið? Félagi: bara Saman og eigin. null er aldrei sýnilegt félaga.
create or replace function ma_sja_fyrirtaeki(p uuid) returns boolean
language sql stable security definer set search_path = public, extensions, pg_temp as $$
  select not er_felagi() or exists (select 1 from fyrirtaeki f
     where f.id = p and f.stofa_id = min_stofa() and (f.saman or f.eigandi_id = auth.uid()))
$$;

create or replace function ma_sja_verkefni(p uuid) returns boolean
language sql stable security definer set search_path = public, extensions, pg_temp as $$
  select not er_felagi() or exists (select 1 from verkefni v join fyrirtaeki f on f.id = v.fyrirtaeki_id
     where v.id = p and v.stofa_id = min_stofa() and (f.saman or f.eigandi_id = auth.uid()))
$$;

create or replace function ma_sja_task(p uuid) returns boolean
language sql stable security definer set search_path = public, extensions, pg_temp as $$
  select not er_felagi() or exists (select 1 from taskar t join fyrirtaeki f on f.id = t.fyrirtaeki_id
     where t.id = p and t.stofa_id = min_stofa() and (f.saman or f.eigandi_id = auth.uid()))
$$;

-- Pósthólfsþráður: sýnilegur félaga ef hann er ekki tengdur fyrirtæki, eða tengdur sýnilegu fyrirtæki
create or replace function ma_sja_thrad(p text) returns boolean
language sql stable security definer set search_path = public, extensions, pg_temp as $$
  select not er_felagi() or exists (select 1 from postholf_thraedir t left join fyrirtaeki f on f.id = t.fyrirtaeki_id
     where t.id = p and t.stofa_id = min_stofa()
       and (t.fyrirtaeki_id is null or f.saman or f.eigandi_id = auth.uid()))
$$;

-- Mappa í geymslunni (fyrsti hluti slóðar): fyrirtæki eða stofa-<id>. Félagi sér
-- möppur stofunnar og sýnilegra fyrirtækja, ekki möppur annarra fyrirtækja.
create or replace function ma_sja_moppu(p text) returns boolean
language sql stable security definer set search_path = public, extensions, pg_temp as $$
  select not er_felagi()
      or case when p ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
              then exists (select 1 from fyrirtaeki f where f.id = p::uuid and f.stofa_id = min_stofa()
                             and (f.saman or f.eigandi_id = auth.uid()))
              else coalesce(p, '') = 'stofa-' || min_stofa()::text end
$$;

-- Skrá í geymslunni. Viðhengi verks (<fyrirtæki>/<verk>/...) og skrá undirverks
-- (<fyrirtæki>/undirverk/<verk>/...) fylgja verkinu sjálfu, ekki möppunni: skrárnar
-- færast ekki þegar verkið færist á annað fyrirtæki. Annað: mappan (fyrsti hluti).
create or replace function ma_sja_skra(p_fata text, p_nafn text) returns boolean
language sql stable security definer set search_path = public, extensions, pg_temp as $$
  with h as (select string_to_array(coalesce(p_nafn, ''), '/') s)
  select not er_felagi() or (min_stofa() is not null and (select case
    when p_fata = 'vidhengi' and s[2] ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      then ma_sja_task(s[2]::uuid)
    when p_fata = 'vidhengi' and s[2] = 'undirverk' and s[3] ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      then ma_sja_task(s[3]::uuid)
    else ma_sja_moppu(s[1]) end from h))
$$;

-- Notandi sem lína vísar í (höfundur, ábyrgð): stjórnandi eða notandi án
-- fyrirtækis, eða notandi fyrirtækis sem félaginn sér. Sama og eign_vegg á notendur.
create or replace function ma_sja_notanda(p uuid) returns boolean
language sql stable security definer set search_path = public, extensions, pg_temp as $$
  select not er_felagi() or p is null or exists (select 1 from notendur n
     where n.id = p and n.stofa_id = min_stofa()
       and (n.fyrirtaeki_id is null or ma_sja_fyrirtaeki(n.fyrirtaeki_id)))
$$;

-- Messenger eða Instagram samtal: sýnilegt félaga ef prófíllinn er síða stofunnar
-- (ekkert fyrirtæki) eða síða sýnilegs fyrirtækis. Bara ef töflurnar eru til
-- (2026-11-24-midla-skilabod.sql). Sé hún keyrð seinna: keyra þessa skrá aftur.
do $samtal$ begin
  if to_regclass('public.midla_samtol') is not null then
    execute $f$create or replace function ma_sja_samtal(p text) returns boolean
language sql stable security definer set search_path = public, extensions, pg_temp as $b$
  select not er_felagi() or exists (select 1 from midla_samtol s
       left join midla_profilar m on m.zernio_profill = s.zernio_profill
     where s.id = p and s.stofa_id = min_stofa()
       and (m.fyrirtaeki_id is null or ma_sja_fyrirtaeki(m.fyrirtaeki_id)))
$b$$f$;
    execute 'revoke all on function ma_sja_samtal(text) from public, anon, authenticated, service_role';
    execute 'grant execute on function ma_sja_samtal(text) to authenticated';
  end if;
end $samtal$;

revoke all on function er_felagi(), ma_sja_fyrirtaeki(uuid), ma_sja_verkefni(uuid), ma_sja_task(uuid),
  ma_sja_thrad(text), ma_sja_moppu(text), ma_sja_skra(text, text), ma_sja_notanda(uuid)
  from public, anon, authenticated, service_role;
grant execute on function er_felagi(), ma_sja_fyrirtaeki(uuid), ma_sja_verkefni(uuid), ma_sja_task(uuid),
  ma_sja_thrad(text), ma_sja_moppu(text), ma_sja_skra(text, text), ma_sja_notanda(uuid)
  to authenticated;

-- --------------------------------------------------------------------------
-- 3. Eigandi fyrirtækis. Gikkurinn raðast á undan verja_fyrirtaeki og zstofa_.
--    Viðskiptavinur og félagi breyta aldrei eiganda. Nýtt fyrirtæki félaga er
--    hans; nýtt fyrirtæki annars stjórnanda er hans nema annað sé valið.
--    service_role og SQL Editor (enginn innskráður) mega allt; án eiganda er
--    fyrirtækið ómerkt.
-- --------------------------------------------------------------------------
create or replace function eign_fyrirtaekis() returns trigger
language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare v_innskradur boolean := auth.uid() is not null;
begin
  if v_innskradur and (not er_admin() or er_felagi()) then
    if tg_op = 'UPDATE' then
      new.eigandi_id := old.eigandi_id;
      new.saman      := old.saman;
    elsif er_felagi() then
      new.eigandi_id := auth.uid();
      new.saman      := false;
    else
      new.eigandi_id := null;      -- ekki stjórnandi: reglurnar hafna innsetningunni hvort sem er
      new.saman      := false;
    end if;
  elsif tg_op = 'INSERT' and v_innskradur and new.eigandi_id is null and not new.saman then
    new.eigandi_id := auth.uid();
  end if;
  if new.saman then new.eigandi_id := null; end if;
  if new.eigandi_id is not null
     and (tg_op = 'INSERT' or new.eigandi_id is distinct from old.eigandi_id)
     and not exists (select 1 from notendur n where n.id = new.eigandi_id and n.hlutverk = 'admin') then
    raise exception 'Eigandi verður að vera stjórnandi' using errcode = '23514';
  end if;
  return new;
end $$;
revoke all on function eign_fyrirtaekis() from public, anon, authenticated, service_role;
drop trigger if exists eign_fyrirtaekis_trigger on fyrirtaeki;
create trigger eign_fyrirtaekis_trigger before insert or update on fyrirtaeki
  for each row execute function eign_fyrirtaekis();
-- erfa_stofu athugar líka að eigandinn sé notandi í sömu stofu (tg_argv[3..])
drop trigger if exists zstofa_fyrirtaeki on fyrirtaeki;
create trigger zstofa_fyrirtaeki before insert or update on fyrirtaeki
  for each row execute function erfa_stofu('', '', '', 'eigandi_id');

-- --------------------------------------------------------------------------
-- 4. notendur: bara SQL Editor og service_role setja felagi. Félagi breytir
--    aldrei hlutverki, og ekki fyrirtæki eða netfangi stjórnanda.
-- --------------------------------------------------------------------------
create or replace function vernda_felaga() returns trigger
language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare v_hl text := coalesce(auth.role(), '');
begin
  if v_hl in ('', 'service_role') then return new; end if;
  if tg_op = 'INSERT' then
    new.felagi := false;
    return new;
  end if;
  new.felagi := old.felagi;
  if er_felagi() then
    new.hlutverk := old.hlutverk;
    if old.hlutverk = 'admin' then
      new.fyrirtaeki_id := old.fyrirtaeki_id;
      new.netfang       := old.netfang;
    end if;
  end if;
  return new;
end $$;
revoke all on function vernda_felaga() from public, anon, authenticated, service_role;
drop trigger if exists vernda_felaga_trigger on notendur;
create trigger vernda_felaga_trigger before insert or update on notendur
  for each row execute function vernda_felaga();

-- --------------------------------------------------------------------------
-- 4b. eign_vardi: félagi vísar aldrei í það sem hann sér ekki. Nafnið raðast á
--     undan öðrum BEFORE gikkjum töflunnar, svo definer gikkir á eftir (til
--     dæmis netfangaprófun stilla_tolfraedi_sendingu og færsluprófun
--     stilla_myndband) svari aldrei um falið fyrirtæki. Villan er sú sama og
--     veggurinn gefur. tg_argv[0]: dálkur fyrirtækis ('' ef veggurinn dugar),
--     tg_argv[1..]: dálkar sem vísa í notendur. Bara nýtt gildi er prófað
--     (INSERT, eða UPDATE sem breytir dálkinum).
-- --------------------------------------------------------------------------
create or replace function eign_vardi() returns trigger
language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare i int; v text; nytt jsonb; gamalt jsonb;
begin
  if auth.uid() is null or not er_felagi() then return new; end if;
  nytt := to_jsonb(new);
  gamalt := case when tg_op = 'UPDATE' then to_jsonb(old) else '{}'::jsonb end;
  for i in 0 .. tg_nargs - 1 loop
    continue when tg_argv[i] = '';
    v := nytt ->> tg_argv[i];
    continue when tg_op = 'UPDATE' and v is not distinct from (gamalt ->> tg_argv[i]);
    if (i = 0 and not ma_sja_fyrirtaeki(v::uuid)) or (i > 0 and not ma_sja_notanda(v::uuid)) then
      raise exception 'new row violates row-level security policy "eign_vegg" for table "%"', tg_table_name
        using errcode = '42501';
    end if;
  end loop;
  return new;
end $$;
revoke all on function eign_vardi() from public, anon, authenticated, service_role;
do $vardi$
declare r record;
begin
  for r in select * from (values
      ('tolfraedi_sendingar', '''fyrirtaeki_id'''),
      ('myndbond',            '''fyrirtaeki_id'''),
      ('taskar',              ''''', ''hofundur'', ''abyrgd'''),
      ('innri_taskar',        ''''', ''hofundur'', ''abyrgd'''),
      ('verkefni',            ''''', ''hofundur'''),
      ('athugasemdir',        ''''', ''hofundur'''),
      ('vidhengi',            ''''', ''hofundur'''),
      ('fundir',              ''''', ''hofundur'''),
      ('timar',               ''''', ''notandi''')) x(tafla, rok) loop
    execute format('drop trigger if exists eign_vardi on public.%I', r.tafla);
    execute format('create trigger eign_vardi before insert or update on public.%I
                      for each row execute function eign_vardi(%s)', r.tafla, r.rok);
  end loop;
end $vardi$;

-- --------------------------------------------------------------------------
-- 5. Veggirnir. RESTRICTIVE reglan eign_vegg er sett saman (AND) við reglurnar
--    sem eru fyrir; engri eldri reglu er breytt. Fyrir þann sem er ekki félagi
--    er (select er_felagi()) reiknað einu sinni í fyrirspurn og veggurinn er
--    alltaf satt.
-- --------------------------------------------------------------------------
do $eign$
declare t text;
begin
  -- fyrirtaeki sjálft
  drop policy if exists eign_vegg on public.fyrirtaeki;
  create policy eign_vegg on public.fyrirtaeki as restrictive for all to authenticated
    using (not (select er_felagi()) or saman or eigandi_id = (select auth.uid()))
    with check (not (select er_felagi()) or saman or eigandi_id = (select auth.uid()));

  -- a) Beint á fyrirtæki. Hér er fyrirtaeki_id alltaf sett (not null), og í
  --    samningar og aukaverkefni (má vera null) er lína án fyrirtækis lokuð félaga.
  foreach t in array array['verkefni', 'undirverk', 'midlar', 'maelingar', 'midla_faerslur',
                           'myndbond', 'myndband_tolur', 'skyrslur', 'tolfraedi_sendingar',
                           'samningar', 'aukaverkefni'] loop
    execute format('drop policy if exists eign_vegg on public.%I', t);
    execute format('create policy eign_vegg on public.%I as restrictive for all to authenticated
                      using (not (select er_felagi()) or ma_sja_fyrirtaeki(fyrirtaeki_id))
                      with check (not (select er_felagi()) or ma_sja_fyrirtaeki(fyrirtaeki_id))', t);
  end loop;

  -- Verk: líka verkefnið sem það tilheyrir. Annars gæti félagi sett eigið verk á
  -- verkefni falins fyrirtækis (vísunin leyfir hvaða verkefni stofunnar sem er),
  -- og stilla_framvindu breytti þá framvindu og stöðu þess verkefnis.
  drop policy if exists eign_vegg on public.taskar;
  create policy eign_vegg on public.taskar as restrictive for all to authenticated
    using (not (select er_felagi()) or (ma_sja_fyrirtaeki(fyrirtaeki_id)
                                        and (verkefni_id is null or ma_sja_verkefni(verkefni_id))))
    with check (not (select er_felagi()) or (ma_sja_fyrirtaeki(fyrirtaeki_id)
                                             and (verkefni_id is null or ma_sja_verkefni(verkefni_id))));

  -- b) Má vera án fyrirtækis og er þá ekki bundið viðskiptavini: innri taskar,
  --    fundir, pósthólfsþræðir, boð stjórnenda
  foreach t in array array['innri_taskar', 'fundir', 'postholf_thraedir', 'bod'] loop
    execute format('drop policy if exists eign_vegg on public.%I', t);
    execute format('create policy eign_vegg on public.%I as restrictive for all to authenticated
                      using (not (select er_felagi()) or fyrirtaeki_id is null or ma_sja_fyrirtaeki(fyrirtaeki_id))
                      with check (not (select er_felagi()) or fyrirtaeki_id is null or ma_sja_fyrirtaeki(fyrirtaeki_id))', t);
  end loop;

  -- c) Í gegnum verkefni
  foreach t in array array['verkefni_innri', 'timar'] loop
    execute format('drop policy if exists eign_vegg on public.%I', t);
    execute format('create policy eign_vegg on public.%I as restrictive for all to authenticated
                      using (not (select er_felagi()) or ma_sja_verkefni(verkefni_id))
                      with check (not (select er_felagi()) or ma_sja_verkefni(verkefni_id))', t);
  end loop;

  -- d) Í gegnum taska
  foreach t in array array['athugasemdir', 'vidhengi'] loop
    execute format('drop policy if exists eign_vegg on public.%I', t);
    execute format('create policy eign_vegg on public.%I as restrictive for all to authenticated
                      using (not (select er_felagi()) or ma_sja_task(task_id))
                      with check (not (select er_felagi()) or ma_sja_task(task_id))', t);
  end loop;

  -- e) Í gegnum pósthólfsþráð (svar án þráðar er ekki bundið viðskiptavini)
  drop policy if exists eign_vegg on public.postholf_skilabod;
  create policy eign_vegg on public.postholf_skilabod as restrictive for all to authenticated
    using (not (select er_felagi()) or ma_sja_thrad(thradur_id))
    with check (not (select er_felagi()) or ma_sja_thrad(thradur_id));
  drop policy if exists eign_vegg on public.postholf_svor;
  create policy eign_vegg on public.postholf_svor as restrictive for all to authenticated
    using (not (select er_felagi()) or thradur_id is null or ma_sja_thrad(thradur_id))
    with check (not (select er_felagi()) or thradur_id is null or ma_sja_thrad(thradur_id));

  -- f) Reikningsdrög: bara lesin í gegnum API (þjónustan skrifar). Án fyrirtækis: lokað.
  drop policy if exists eign_vegg on public.reikningsdrog;
  create policy eign_vegg on public.reikningsdrog as restrictive for select to authenticated
    using (not (select er_felagi()) or ma_sja_fyrirtaeki(fyrirtaeki_id));

  -- g) Taxtar hafa ekkert fyrirtæki: félagi sér enga
  drop policy if exists eign_vegg on public.taxtar;
  create policy eign_vegg on public.taxtar as restrictive for all to authenticated
    using (not (select er_felagi())) with check (not (select er_felagi()));

  -- h) notendur. Föllin kölluð beint, ekki sem (select ...): sama ástæða og
  --    stofa_vegg á notendur (endurkvæmni með not_eigid, stofur skref 5).
  --    Félagi sér ekki notendur fyrirtækja sem hann sér ekki, býr enga til,
  --    eyðir engum og breytir bara sjálfum sér og viðskiptavinum sýnilegra fyrirtækja.
  drop policy if exists eign_vegg on public.notendur;
  create policy eign_vegg on public.notendur as restrictive for select to authenticated
    using (not er_felagi() or fyrirtaeki_id is null or ma_sja_fyrirtaeki(fyrirtaeki_id));
  drop policy if exists felagi_bua_til on public.notendur;
  create policy felagi_bua_til on public.notendur as restrictive for insert to authenticated
    with check (not er_felagi());
  drop policy if exists felagi_eyda on public.notendur;
  create policy felagi_eyda on public.notendur as restrictive for delete to authenticated
    using (not er_felagi());
  drop policy if exists felagi_breyta on public.notendur;
  create policy felagi_breyta on public.notendur as restrictive for update to authenticated
    using (not er_felagi() or id = auth.uid()
           or (hlutverk = 'vidskiptavinur' and (fyrirtaeki_id is null or ma_sja_fyrirtaeki(fyrirtaeki_id))))
    with check (not er_felagi() or id = auth.uid()
           or (hlutverk = 'vidskiptavinur' and (fyrirtaeki_id is null or ma_sja_fyrirtaeki(fyrirtaeki_id))));

  -- i) Messenger og Instagram: í gegnum prófílinn (síða stofunnar, fyrirtaeki_id null, sést) (bara ef töflurnar eru til)
  if to_regclass('public.midla_profilar') is not null then
    drop policy if exists eign_vegg on public.midla_profilar;
    create policy eign_vegg on public.midla_profilar as restrictive for all to authenticated
      using (not (select er_felagi()) or fyrirtaeki_id is null or ma_sja_fyrirtaeki(fyrirtaeki_id))
      with check (not (select er_felagi()) or fyrirtaeki_id is null or ma_sja_fyrirtaeki(fyrirtaeki_id));
    drop policy if exists eign_vegg on public.midla_samtol;
    create policy eign_vegg on public.midla_samtol as restrictive for all to authenticated
      using (not (select er_felagi()) or ma_sja_samtal(id))
      with check (not (select er_felagi()) or ma_sja_samtal(id));
    drop policy if exists eign_vegg on public.midla_skilabod;
    create policy eign_vegg on public.midla_skilabod as restrictive for all to authenticated
      using (not (select er_felagi()) or ma_sja_samtal(samtal_id))
      with check (not (select er_felagi()) or ma_sja_samtal(samtal_id));
  end if;

  -- j) Geymslan: möppur fyrirtækja (vidhengi og merki), skrár verka eftir verkinu
  --    (ma_sja_skra). stofa_skrar er óbreytt.
  drop policy if exists eign_skrar on storage.objects;
  create policy eign_skrar on storage.objects as restrictive for all to authenticated
    using (bucket_id not in ('vidhengi', 'merki') or not (select er_felagi())
           or ma_sja_skra(bucket_id, name))
    with check (bucket_id not in ('vidhengi', 'merki') or not (select er_felagi())
           or ma_sja_skra(bucket_id, name));
end $eign$;

-- --------------------------------------------------------------------------
-- 6. verk_ur_thraedi (definer, fer framhjá reglunum): félagi býr ekki til verk
--    á fyrirtæki sem hann sér ekki og snertir ekki þráð slíks fyrirtækis.
--    Sama fall og í 2026-11-23-stofur-3-foll.sql nema tvær línur merktar "félagi".
-- --------------------------------------------------------------------------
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
   where t.id = p_thradur_id and t.stofa_id = v_stofa and t.uppruni = 'verk'
     and (t.fyrirtaeki_id is null or ma_sja_fyrirtaeki(t.fyrirtaeki_id));   -- félagi
  if not found then raise exception 'Þráðurinn fannst ekki' using errcode = 'P0002'; end if;
  if not exists (select 1 from fyrirtaeki f where f.id = p_fyrirtaeki_id and f.stofa_id = v_stofa)
     or not ma_sja_fyrirtaeki(p_fyrirtaeki_id) then                          -- félagi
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

-- --------------------------------------------------------------------------
-- 7. Tveir: hvert fyrirtæki sem er til á Mirza (tveir@tveir.is) þar til hann
--    merkir það Saman eða Óskar. Lokað þangað til (félagi sér ekkert ómerkt).
--    BARA í fyrstu keyrslu: seinni keyrsla snertir engan eiganda, því ómerkt
--    fyrirtæki (búið til af þjónustunni, eða eigandanum eytt) er þá ákvörðun.
-- --------------------------------------------------------------------------
do $bakfylla$
declare v_tveir uuid := tveir_stofa(); v_mirza uuid;
begin
  if v_tveir is null then raise exception 'tveir_stofa vantar'; end if;
  select n.id into v_mirza from notendur n
   where n.stofa_id = v_tveir and lower(n.netfang) = 'tveir@tveir.is' and n.hlutverk = 'admin';
  if v_mirza is null then raise exception 'tveir@tveir.is er ekki stjórnandi í Tveir'; end if;
  if exists (select 1 from notendur n where n.id = v_mirza and n.felagi) then
    raise exception 'tveir@tveir.is er merktur félagi: það á aldrei að vera';
  end if;
  update notendur set er_eigandi = true where id = v_mirza and not er_eigandi;
  if current_setting('felagar.fyrsta_keyrsla', true) = 'ja' then
    update fyrirtaeki set eigandi_id = v_mirza where stofa_id = v_tveir and eigandi_id is null and not saman;
  end if;
end $bakfylla$;

-- --------------------------------------------------------------------------
-- 8. Vörðurinn, orðrétt úr 2026-11-23-stofur-5-veggir.sql. Stöðvar skrána (og
--    ekkert situr eftir) ef hann stenst ekki.
-- --------------------------------------------------------------------------
-- VORDUR BYRJAR
do $kanna$
declare
  villur text[] := '{}';
  r record;
  t text;
  eftir5 boolean;
  -- Töflurnar 30 með stofa_id (kafli 1.4)
  stofutoflur text[] := array['athugasemdir', 'aukaverkefni', 'dagatal_atburdir', 'fundir', 'fyrirspurnir',
    'fyrirtaeki', 'innri_taskar', 'kerfisstillingar', 'maelingar', 'midla_faerslur', 'midlar', 'myndband_tolur',
    'myndbond', 'notendur', 'postholf_skilabod', 'postholf_svor', 'postholf_thraedir', 'samningar', 'skyrslur',
    'snid', 'snid_taskar', 'taskar', 'taxtar', 'tengingar', 'timar', 'tolfraedi_sendingar', 'undirverk',
    'verkefni', 'verkefni_innri', 'vidhengi'];
  -- Töflur án stofa_id (atriði 1)
  utan text[] := array['stofur', 'vel_lyklar', 'stillingar_innri', 'midlar_innri', 'undirskriftir', 'verk_netfong',
    'skraningar', 'oauth_stada', 'rekstur_log', 'notkun', 'postur_inn_log', 'bod', 'reikningsdrog'];
  -- Föll sem anon má kalla (atriði 4): lyklaföllin í kafla 5.2 og þrjú ný
  anon_leyft text[] := array['taskur_ur_posti', 'lokid_otilkynnt', 'merkja_tilkynnt', 'undirverk_otilkynnt',
    'merkja_undirverk_sent', 'midlar_til_soefnunar', 'skra_maelingar', 'skra_faerslur', 'manadar_tolur',
    'vista_skyrslu', 'skyrslur_til_sendingar', 'merkja_skyrslu_senda', 'tolfraedi_sendingar_til',
    'merkja_tolfraedi_sendingu', 'postholf_skra', 'postholf_svor_til', 'merkja_postholf_svar', 'dagatal_skra',
    'postur_inn', 'skra_fyrirspurn', 'afhending_slod_heimild'];
  -- Orð sem sýna að definer fall er bundið stofu (atriði 5); föllin sjálf teljast líka bundin
  ordfaeri text[] := array['min_stofa', 'tveir_stofa', 'stofa_heimild', 'er_admin', 'mitt_fyrirtaeki',
    'er_rekstraradili', 'p_stofa'];
  -- Yfirfarin definer föll sem nota ekkert orðanna (atriði 5)
  yfirfarin text[] := array['reikna_framvindu', 'myndband_ur_faerslu', 'tolu_gildi', 'rls_auto_enable',
    'er_fratekid_slug', 'afhending_ma_lesa', 'undirverk_skra_opin', 'notandi_til', 'utflutningur_stofu',
    'eyda_stofu_gogn', 'ny_vel_lykill', 'skra_notkun',
    'stofna_stofu',      -- service_role: býr stofuna til, á enga stofu fyrir
    'skra_fyrirspurn'];  -- anon: stofan kemur úr vefform_lykill, ekki frá þeim sem kallar
begin
  -- Skref 5 (veggirnir) er á ef einhver stofa_vegg regla er til eða varaleiðin stofa_vara er horfin
  eftir5 := exists (select 1 from pg_policies where schemaname = 'public' and policyname = 'stofa_vegg')
            or not exists (select 1 from stillingar_innri where lykill = 'stofa_vara');

  -- 1. Grunntafla án NOT NULL stofa_id (notendur má vera null)
  for r in
    select c.relname from pg_class c
     where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p')
       and not (c.relname = any (utan))
       and not exists (select 1 from pg_attribute a where a.attrelid = c.oid and a.attname = 'stofa_id'
                        and not a.attisdropped and (a.attnotnull or c.relname = 'notendur'))
     order by 1
  loop
    villur := villur || format('1. %s: vantar stofa_id (not null)', r.relname);
  end loop;

  -- 2. (eftir skref 5) stofa_vegg sem RESTRICTIVE á öllum 30 töflunum
  if eftir5 then
    foreach t in array stofutoflur loop
      if not exists (select 1 from pg_policies p where p.schemaname = 'public' and p.tablename = t
                       and p.policyname = 'stofa_vegg' and p.permissive = 'RESTRICTIVE') then
        villur := villur || format('2. %s: vantar RESTRICTIVE regluna stofa_vegg', t);
      end if;
    end loop;
  end if;

  -- 3. Tafla án RLS
  for r in
    select c.relname from pg_class c
     where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p') and not c.relrowsecurity
     order by 1
  loop
    villur := villur || format('3. %s: RLS er ekki á', r.relname);
  end loop;

  -- 4. Fall sem anon má kalla en er ekki á listanum. Gikkjaföll eru ekki talin:
  --    þau verða ekki kölluð beint og réttur til að keyra þau er ekki athugaður í gikk.
  for r in
    select p.oid::regprocedure::text heiti from pg_proc p
     where p.pronamespace = 'public'::regnamespace and p.prokind = 'f'
       and p.prorettype not in ('trigger'::regtype, 'event_trigger'::regtype)
       and has_function_privilege('anon', p.oid, 'execute')
       and not (p.proname = any (anon_leyft))
     order by 1
  loop
    villur := villur || format('4. %s: anon má kalla það', r.heiti);
  end loop;

  -- 5. Definer fall (ekki gikkur) sem nefnir ekkert orðanna og er ekki yfirfarið
  for r in
    select p.oid::regprocedure::text heiti from pg_proc p
     where p.pronamespace = 'public'::regnamespace and p.prokind = 'f' and p.prosecdef
       and p.prorettype not in ('trigger'::regtype, 'event_trigger'::regtype)
       and not (p.proname = any (yfirfarin)) and not (p.proname = any (ordfaeri))
       and not exists (select 1 from unnest(ordfaeri) o where p.prosrc ~ ('\m' || o || '\M'))
     order by 1
  loop
    villur := villur || format('5. %s: security definer án stofu', r.heiti);
  end loop;

  -- 6. Engin tafla í Realtime án yfirferðar
  if (select count(*) from pg_publication_tables where pubname = 'supabase_realtime') > 0 then
    villur := villur || format('6. supabase_realtime: %s', (select string_agg(schemaname || '.' || tablename, ', ')
                                                           from pg_publication_tables where pubname = 'supabase_realtime'));
  end if;

  -- 7. (eftir skref 5) varaleiðin stofa_vara á að vera horfin
  if eftir5 and exists (select 1 from stillingar_innri where lykill = 'stofa_vara') then
    villur := villur || '7. stillingar_innri: stofa_vara er enn til'::text;
  end if;

  if coalesce(array_length(villur, 1), 0) > 0 then
    raise exception 'Vörðurinn stenst ekki (% atriði):%', array_length(villur, 1), e'\n' || array_to_string(villur, e'\n');
  end if;
  raise notice 'Vörðurinn stenst (%).', case when eftir5 then 'eftir skref 5' else 'fyrir skref 5' end;
end $kanna$;
-- VORDUR ENDAR

notify pgrst, 'reload schema';

-- Staðan: veggir, eigendur í Tveir og hver er félagi (enginn fyrr en felagar-oskar.sql)
select (select count(*) from pg_policies where policyname = 'eign_vegg' and permissive = 'RESTRICTIVE') eign_veggir,
       exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects'
                 and policyname = 'eign_skrar' and permissive = 'RESTRICTIVE') eign_skrar,
       (select count(*) from fyrirtaeki where stofa_id = tveir_stofa()) fyrirtaeki_tveir,
       (select count(*) from fyrirtaeki f join notendur n on n.id = f.eigandi_id
         where f.stofa_id = tveir_stofa() and lower(n.netfang) = 'tveir@tveir.is') a_mirza,
       (select count(*) from fyrirtaeki where stofa_id = tveir_stofa() and saman) saman,
       (select count(*) from fyrirtaeki where stofa_id = tveir_stofa() and eigandi_id is null and not saman) omerkt,
       (select coalesce(string_agg(netfang, ', '), 'enginn') from notendur where felagi) felagar;
