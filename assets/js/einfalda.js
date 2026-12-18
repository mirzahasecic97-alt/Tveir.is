/* ==========================================================================
   Tveir.is: Láttu tölvuna vinna fyrir þig (einfalda.html)
   Ein spurning í einu. Í lokin verður til plan út frá svörunum: hvað
   tölvan getur tekið af fólki og hvernig það setur það upp sjálft, með
   forritunum sem það notar nú þegar. Ekkert er selt og svörin fara
   hvergi: þau eru bara geymd í vafranum.
   ========================================================================== */
(function () {
  'use strict';

  var svid = document.getElementById('ef');
  if (!svid) return;
  var LYKILL = 'tveir-einfalda-v1';
  var kyrrt = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Spurningarnar ---------- */
  var SPURNINGAR = [
    { id: 'rekstur', texti: 'Hvað gerir þú?', gerd: 'einn', valkostir: [
      ['thjonusta', 'Þjónusta við fólk', 'Stofa, þjálfun, snyrting, heilsa'],
      ['verslun', 'Verslun eða netverslun', ''],
      ['idnadur', 'Iðnaður eða verktaka', 'Smiðir, píparar, rafvirkjar, þrif'],
      ['veitingar', 'Veitingar eða kaffihús', ''],
      ['skrifstofa', 'Skrifstofa eða sérfræðiþjónusta', 'Ráðgjöf, bókhald, lögfræði, hönnun'],
      ['annad', 'Eitthvað annað', '']
    ] },
    { id: 'verk', texti: 'Hvað gerir þú aftur og aftur í hverri viku?', hjalp: 'Veldu allt sem á við. Þetta er það sem tölvan getur tekið af þér.', gerd: 'fleiri', valkostir: [
      ['postur', 'Svara tölvupósti', ''],
      ['skilabod', 'Svara skilaboðum og sömu spurningunum', 'Messenger, Instagram, sími'],
      ['bokanir', 'Bókanir og tímar', ''],
      ['tilbod', 'Tilboð og reikningar', ''],
      ['bokhald', 'Kvittanir og bókhald', ''],
      ['samfelag', 'Samfélagsmiðlar', ''],
      ['skyrslur', 'Tölur og yfirlit', ''],
      ['texti', 'Skrifa texta og skjöl', 'Lýsingar, auglýsingar, fréttabréf']
    ] },
    { id: 'timi', texti: 'Hvað fara margir klukkutímar á viku í þetta?', hjalp: 'Gróflega. Það þarf ekki að vera nákvæmt.', gerd: 'einn', valkostir: [
      ['u3', 'Minna en 3', ''], ['3-6', '3 til 6', ''], ['6-10', '6 til 10', ''], ['10+', 'Meira en 10', '']
    ] },
    { id: 'samband', texti: 'Hvernig hafa viðskiptavinir helst samband við þig?', gerd: 'einn', valkostir: [
      ['simi', 'Í síma', ''], ['postur', 'Í tölvupósti', ''], ['meta', 'Á Messenger eða Instagram', ''],
      ['vefur', 'Í gegnum vefsíðuna', ''], ['blandad', 'Allt þetta í bland', '']
    ] },
    { id: 'tol', texti: 'Hvaða forrit notar þú nú þegar?', hjalp: 'Planið notar það sem þú átt fyrir. Veldu allt sem á við.', gerd: 'fleiri', valkostir: [
      ['google', 'Gmail eða Google dagatal', ''], ['microsoft', 'Outlook eða Excel', ''],
      ['noona', 'Noona', ''], ['shopify', 'Shopify', ''],
      ['meta', 'Facebook eða Instagram', ''], ['ai', 'ChatGPT eða Claude', ''], ['ekkert', 'Ekkert sérstakt', '']
    ] },
    { id: 'gervi', texti: 'Hefur þú notað gervigreind eins og ChatGPT eða Claude?', gerd: 'einn', valkostir: [
      ['aldrei', 'Aldrei', ''], ['sma', 'Prófað smá', ''], ['oft', 'Já, ég nota hana reglulega', '']
    ] },
    { id: 'markmid', texti: 'Hvað myndir þú gera við tímann sem losnar?', gerd: 'einn', valkostir: [
      ['fjolskylda', 'Vera meira með fjölskyldunni', ''], ['heima', 'Geta unnið meira heima', ''],
      ['annad', 'Sinna öðru á meðan reksturinn gengur', ''], ['anda', 'Bara anda aðeins', '']
    ] }
  ];

  /* ---------- Það sem tölvan getur gert ----------
     Hvert ráð: flokkur, titill, hvað það gerir, skref (eftir forritum ef við á)
     og valfrjáls tilbúin skipun fyrir gervigreind. */
  var RAD = {
    snidmat: { flokkur: 'Tölvupóstur', titill: 'Vistuð svör við póstinum sem þú skrifar aftur og aftur',
      hvad: 'Sami pósturinn þarf aldrei að vera skrifaður tvisvar. Þú skrifar hann einu sinni, vistar hann og setur hann inn með tveimur smellum.',
      timi: 'Uppsetning: um 10 mínútur',
      skref: {
        google: ['Opnaðu Gmail í tölvu, smelltu á tannhjólið og svo <b>See all settings</b>.', 'Opnaðu flipann <b>Advanced</b>, smelltu á <b>Enable</b> við <b>Templates</b> og svo <b>Save Changes</b> neðst.', 'Smelltu á <b>Compose</b> og skrifaðu textann sem þú notar oft.', 'Smelltu á punktana þrjá neðst í glugganum, svo <b>Templates</b>, <b>Save draft as template</b> og <b>Save as new template</b>. Gefðu því nafn.', 'Næst þegar þú svarar: punktarnir þrír, <b>Templates</b> og smelltu á svarið.'],
        microsoft: ['Þetta þarf Microsoft 365 áskrift. Ef þú ert ekki með hana: skrifaðu svörin í eitt skjal og afritaðu þaðan.', 'Í Outlook: smelltu á <b>New</b>, svo <b>Mail</b>.', 'Í <b>Message</b> flipanum: smelltu á <b>My Templates</b>.', 'Smelltu á <b>+ Template</b>, gefðu svarinu nafn, límdu textann inn og smelltu á <b>Save</b>.', 'Næst þegar þú svarar opnarðu <b>My Templates</b> og smellir á svarið.'],
        annad: ['Skrifaðu algengustu svörin þín í eitt skjal.', 'Afritaðu og límdu svarið þegar spurningin kemur.', 'Ef pósturinn þinn er í Gmail eða Outlook er hægt að vista svörin beint í póstinum.']
      } },
    postAi: { flokkur: 'Tölvupóstur', titill: 'Gervigreindin skrifar fyrsta uppkastið að svarinu',
      hvad: 'Þú límir inn póstinn og segir í einni línu hvað þú vilt segja. Hún skrifar svarið, þú lest það yfir og sendir.',
      timi: 'Uppsetning: engin, þú byrjar strax',
      skref: { allt: ['Opnaðu ChatGPT (chatgpt.com) eða Claude (claude.ai). Ókeypis aðgangur dugar til að byrja.', 'Afritaðu skipunina hér fyrir neðan og fylltu í hornklofana.', 'Lestu svarið alltaf yfir áður en þú sendir það.'] },
      skipun: 'Hér er tölvupóstur frá viðskiptavini:\n[límdu póstinn hér]\n\nSkrifaðu stutt og vingjarnlegt svar á íslensku. Ég vil segja þetta: [aðalatriðin í einni línu]. Ekki lofa neinu sem ég sagði ekki.' },
    sia: { flokkur: 'Tölvupóstur', titill: 'Pósturinn flokkar sig sjálfur',
      hvad: 'Reikningar, fréttabréf og tilkynningar fara sjálf í sína möppu. Í innhólfinu verður bara það sem þú þarft að svara.',
      timi: 'Uppsetning: um 5 mínútur á hverja reglu',
      skref: {
        google: ['Opnaðu Gmail í tölvu og smelltu á sleðatáknið hægra megin í leitarstikunni (<b>Show search options</b>).', 'Skrifaðu netfang sendandans í <b>From</b>, eða orð sem kemur alltaf fyrir í <b>Has the words</b>.', 'Smelltu á <b>Create filter</b> neðst.', 'Hakaðu við að setja merkimiða á póstinn (veldu eða búðu til) og að sleppa innhólfinu ef hann má fara beint í möppuna.', 'Smelltu á <b>Create filter</b>.'],
        microsoft: ['Í Outlook: hægrismelltu á póst frá sendandanum.', 'Veldu <b>Rules</b> og svo <b>Create rule</b>.', 'Veldu möppuna sem pósturinn á að fara í og smelltu á <b>OK</b>.', 'Reglan gildir um nýjan póst héðan í frá.']
      } },
    metaSvor: { flokkur: 'Skilaboð', titill: 'Sjálfvirk svör á Messenger og Instagram',
      hvad: 'Þegar einhver sendir skilaboð fær hann svar strax, líka á kvöldin: opnunartímann, verðlistann eða hlekk á bókun. Þú svarar bara því sem eftir er.',
      timi: 'Uppsetning: um 15 mínútur',
      skref: { allt: ['Opnaðu Meta Business Suite (business.facebook.com) í tölvu. Það er ókeypis.', 'Smelltu á <b>Inbox</b>, svo <b>Automations</b> og <b>Create automation</b> efst til hægri.', 'Veldu <b>Auto reply</b>, smelltu á <b>Create automation</b>, veldu Messenger og Instagram og skrifaðu stutta kveðju með því sem flestir spyrja um.', 'Gerðu það sama með <b>Frequently asked questions</b>: 3 til 4 algengustu spurningarnar með svari.', 'Settu líka upp <b>Away message</b> fyrir kvöldin og kveiktu á öllu með rofanum undir <b>Status</b>.'] } },
    spurningar: { flokkur: 'Skilaboð', titill: 'Svör við sömu spurningunum á einum stað',
      hvad: 'Ef sömu 5 spurningarnar koma aftur og aftur, skrifaðu svörin einu sinni og settu þau þar sem fólk sér þau fyrst: á vefinn, í sjálfvirka svarið og í vistuðu póstsvörin.',
      timi: 'Uppsetning: um 20 mínútur',
      skref: { allt: ['Skrifaðu niður spurningarnar sem þú færð oftast í viku.', 'Láttu gervigreindina skrifa skýr og stutt svör (skipunin er hér fyrir neðan).', 'Settu svörin á vefsíðuna, í sjálfvirka svarið og vistuðu svörin í póstinum.'] },
      skipun: 'Ég rek [lýstu rekstrinum í einni setningu]. Þetta eru spurningarnar sem ég fæ oftast:\n[skrifaðu spurningarnar, eina í línu]\n\nSkrifaðu stutt og skýrt svar við hverri, á íslensku, eins og ég myndi segja það. Spurðu mig ef þig vantar upplýsingar í stað þess að giska.' },
    netbokun: { flokkur: 'Bókanir', titill: 'Fólk bókar sjálft, án símtals',
      hvad: 'Í stað þess að svara í síma og leita að lausum tíma færðu hlekk sem fólk bókar sjálft í gegnum. Tíminn fer beint í dagatalið þitt.',
      timi: 'Uppsetning: um 20 mínútur',
      skref: {
        noona: ['Þú ert þegar með Noona: opnaðu stillingarnar og athugaðu að netbókun sé opin fyrir allar þjónustur sem fólk má bóka sjálft.', 'Settu bókunarhlekkinn á Instagram, Facebook, Google og í sjálfvirka svarið.', 'Athugaðu stillingar fyrir áminningar svo fólk gleymi síður tímanum.'],
        google: ['Opnaðu Google Calendar í tölvu (þetta er ekki hægt í símaappinu).', 'Smelltu á <b>Create</b> efst til vinstri og veldu <b>Appointment schedule</b>.', 'Settu inn heiti, hve langur tíminn er og hvenær þú ert laus. Smelltu á <b>Next</b> og svo <b>Save</b>.', 'Vinstra megin undir <b>Booking pages</b>: farðu með músina yfir síðuna og smelltu á <b>Copy link</b>.', 'Settu hlekkinn á samfélagsmiðlana og í sjálfvirka svarið. Athugaðu: sjálfvirkar áminningar fylgja bara greiddum Google aðgangi.'],
        annad: ['Skoðaðu bókunarkerfi eins og Noona (íslenskt) eða bókunarsíðu í Google Calendar.', 'Byrjaðu á einni þjónustu og einum hlekk.', 'Settu hlekkinn þar sem fólk spyr um tíma: á samfélagsmiðlana og í sjálfvirka svarið.']
      } },
    tilbodAi: { flokkur: 'Tilboð', titill: 'Tilboðið skrifar sig út frá punktunum þínum',
      hvad: 'Þú skrifar nokkra punkta eftir símtalið. Gervigreindin gerir úr þeim snyrtilegt tilboð eftir þínu sniði. Þú athugar verðin og sendir.',
      timi: 'Uppsetning: um 15 mínútur í fyrsta sinn',
      skref: { allt: ['Taktu gott tilboð sem þú hefur sent áður og fjarlægðu nafn og upplýsingar um viðskiptavininn.', 'Notaðu það sem fyrirmynd í skipuninni hér fyrir neðan.', 'Athugaðu alltaf verð og upphæðir sjálf(ur) áður en tilboðið fer.'] },
      skipun: 'Hér er tilboð sem ég hef sent áður, notaðu það sem fyrirmynd að sniði og tón:\n[límdu gamla tilboðið, án nafna]\n\nSkrifaðu nýtt tilboð út frá þessum punktum:\n[verkið, magn, verð, tímasetning]\n\nEkki finna upp verð eða skilmála sem ég nefndi ekki.' },
    endurteknir: { flokkur: 'Reikningar', titill: 'Reikningar sem fara sjálfir út',
      hvad: 'Ef þú rukkar sama fólkið fyrir það sama í hverjum mánuði þarf ekki að búa reikninginn til í hvert sinn. Bókhaldskerfið sendir hann sjálft.',
      timi: 'Uppsetning: um 10 mínútur á hvern viðskiptavin',
      skref: {
        annad: ['Flest bókhaldskerfi geta sent endurtekna reikninga sjálf.', 'Leitaðu að „endurteknir reikningar“ eða „áskrift“ í kerfinu þínu.', 'Byrjaðu á þeim viðskiptavini sem þú rukkar oftast.']
      } },
    kvittanir: { flokkur: 'Bókhald', titill: 'Kvittanir beint úr símanum',
      hvad: 'Engin skókassi af kvittunum um mánaðamót. Þú tekur mynd strax og hún fer á réttan stað.',
      timi: 'Uppsetning: um 10 mínútur',
      skref: {
        annad: ['Athugaðu hvort bókhaldskerfið þitt eða bókarinn taki við myndum af kvittunum úr síma.', 'Ef ekki: búðu til eina möppu í símanum eða í Google Drive fyrir kvittanir mánaðarins.', 'Gerðu þetta að vana: mynd strax við kassann, ekki seinna.', 'Spurðu bókarann hvernig hann vill fá þær, það sparar ykkur báðum tíma.']
      } },
    skipuleggja: { flokkur: 'Samfélagsmiðlar', titill: 'Færslur vikunnar settar inn í einu lagi',
      hvad: 'Í stað þess að hugsa um samfélagsmiðla á hverjum degi gerir þú vikuna í einni lotu og forritið birtir á réttum tíma.',
      timi: 'Uppsetning: um 15 mínútur, svo ein lota á viku',
      skref: { allt: ['Opnaðu Meta Business Suite (business.facebook.com). Það er ókeypis.', 'Smelltu á <b>Create post</b> (eða <b>Create reel</b>) og veldu Facebook síðuna og Instagram undir <b>Post to</b>.', 'Settu inn mynd eða myndband og textann.', 'Kveiktu á <b>Scheduling options</b>, veldu dag og tíma og smelltu á <b>Schedule</b>.', 'Gerðu vikuna í einni lotu. Allt sem bíður sérðu í <b>Planner</b>.', 'TikTok: í tölvu á tiktok.com/tiktokstudio er hægt að tímasetja myndbönd allt að 10 daga fram í tímann.'] } },
    hugmyndir: { flokkur: 'Samfélagsmiðlar', titill: 'Hugmyndir að efni heils mánaðar á fimm mínútum',
      hvad: 'Þegar þú veist ekki hvað á að setja inn: gervigreindin kemur með hugmyndir út frá þínum rekstri. Þú velur þær bestu og gerir þær að þínum.',
      timi: 'Uppsetning: engin',
      skref: { allt: ['Opnaðu ChatGPT eða Claude.', 'Notaðu skipunina hér fyrir neðan.', 'Veldu 4 til 8 hugmyndir og settu þær á dagatalið þitt.'] },
      skipun: 'Ég rek [lýstu rekstrinum] á Íslandi. Viðskiptavinirnir mínir eru [hverjir]. Komdu með 12 hugmyndir að stuttum myndböndum og færslum fyrir næsta mánuð, sem sýna hvað ég geri og hjálpa fólki. Hafðu þær einfaldar, ég tek þær upp á símann.' },
    tafla: { flokkur: 'Tölur', titill: 'Allar tölur á einum stað sem uppfærist sjálfur',
      hvad: 'Skráningar, pantanir og fyrirspurnir fara beint í eina töflu í stað þess að þú skrifir þær upp. Yfirlitið er alltaf tilbúið.',
      timi: 'Uppsetning: um 20 mínútur',
      skref: {
        google: ['Búðu til eyðublað í Google Forms (forms.google.com) fyrir það sem þú skráir oft.', 'Opnaðu flipann <b>Responses</b> og smelltu á <b>Link to Sheets</b> efst til hægri.', 'Veldu <b>Create a new spreadsheet</b> og smelltu á <b>Create</b>.', 'Nú fer hvert svar sjálft í töflu í Google Sheets. Allt ókeypis.'],
        microsoft: ['Búðu til eyðublað á forms.office.com.', 'Smelltu á <b>View responses</b> og svo <b>Open results in Excel</b>.', 'Svörin safnast í eina töflu sem uppfærist þegar þú opnar hana.'],
        annad: ['Byrjaðu á einni töflu (Google Sheets er ókeypis) fyrir það sem þú skráir oftast.', 'Notaðu eyðublað (Google Forms) svo fólk eða starfsfólk fylli inn sjálft.', 'Þá þarftu aldrei að slá sömu upplýsingarnar inn tvisvar.']
      } },
    tolurAi: { flokkur: 'Tölur', titill: 'Gervigreindin les úr tölunum fyrir þig',
      hvad: 'Þú setur inn yfirlit mánaðarins og spyrð hvað stendur upp úr. Hún bendir á hvað gekk vel og hvað mætti skoða.',
      timi: 'Uppsetning: engin',
      skref: { allt: ['Taktu út kennitölur, nöfn og annað persónulegt áður en þú setur skjal inn.', 'Settu skjalið inn í ChatGPT eða Claude og notaðu skipunina hér fyrir neðan.', 'Athugaðu alltaf mikilvægar tölur sjálf(ur).'] },
      skipun: 'Hér eru tölur mánaðarins úr rekstrinum mínum:\n[límdu töfluna eða settu skjalið inn]\n\nHvað stendur upp úr? Hvað gekk betur eða verr en mánuðinn á undan? Svaraðu stutt, á íslensku, í 5 punktum.' },
    texti: { flokkur: 'Texti', titill: 'Fyrsta uppkastið á mínútu',
      hvad: 'Lýsingar á vörum, auglýsingar, fréttabréf og tilkynningar. Gervigreindin skrifar uppkastið, þú lagar það að þér.',
      timi: 'Uppsetning: engin',
      skref: { allt: ['Opnaðu ChatGPT eða Claude.', 'Segðu hver þú ert, fyrir hvern textinn er og hvað hann á að gera. Skipunin hér fyrir neðan sýnir hvernig.', 'Biddu um breytingar þangað til það hljómar eins og þú: „styttra“, „einfaldara“, „minna sölulegt“.'] },
      skipun: 'Ég rek [lýstu rekstrinum]. Skrifaðu [hvað: til dæmis vörulýsingu, auglýsingu eða fréttabréf] fyrir [hverja]. Það á að segja: [aðalatriðin]. Skrifaðu á einfaldri íslensku, stutt, án upphrópana.' },
    tala: { flokkur: 'Texti', titill: 'Talaðu í stað þess að skrifa',
      hvad: 'Í ChatGPT og Claude öppunum í símanum getur þú talað. Þú segir það sem þú vilt í bílnum eða á milli verka og færð texta til baka.',
      timi: 'Uppsetning: niðurhal á appinu',
      skref: { allt: ['Sæktu ChatGPT eða Claude appið í símann.', 'Í ChatGPT: ýttu á raddtáknið í skilaboðareitnum. Í Claude: ýttu á hljóðbylgjutáknið við hliðina á hljóðnemanum.', 'Segðu það sem þú vilt skrifa, eins og þú værir að tala við manneskju, og biddu um að það sé gert að pósti, færslu eða lista.', 'Íslenskan virkar misvel í tali. Prófaðu, og ef það gengur illa, skrifaðu stutta punkta í staðinn.'] } }
  };

  /* Gervigreindin eftir reynslu: alltaf með í planinu */
  var GERVI = {
    aldrei: { flokkur: 'Fyrstu skrefin', titill: 'Gervigreind sem aðstoðarmaður',
      hvad: 'Gervigreind er eins og aðstoðarmaður sem skrifar, flokkar og útskýrir. Þú þarft ekkert að kunna fyrir fram. Við sýnum þér hvernig þú talar við hana um þinn rekstur.',
      timi: 'Uppsetning: 5 mínútur',
      skref: { allt: ['Farðu á chatgpt.com eða claude.ai og búðu til ókeypis aðgang.', 'Skrifaðu á íslensku eins og þú myndir tala við manneskju.', 'Byrjaðu smátt: láttu hana skrifa eitt svar við pósti í dag.', 'Ef svarið er ekki gott, segðu henni hvað má laga. Það er hluti af ferlinu.'] },
      skipun: 'Ég rek [lýstu rekstrinum] og er að prófa gervigreind í fyrsta sinn. Hvaða 3 hluti í mínum rekstri gætir þú hjálpað mér með strax í dag? Útskýrðu einfalt.' },
    sma: { flokkur: 'Næsta skref', titill: 'Kenndu gervigreindinni á fyrirtækið þitt',
      hvad: 'Í stað þess að útskýra reksturinn í hvert sinn setur þú upplýsingarnar inn einu sinni: verðlista, algeng svör og hvernig þú talar. Svörin verða betri og líkari þér.',
      timi: 'Uppsetning: um 20 mínútur',
      skref: { allt: ['Búðu til <b>Project</b> fyrir fyrirtækið. Það er ókeypis í báðum: í ChatGPT með <b>New project</b> vinstra megin, í Claude með <b>Projects</b> og <b>New Project</b>.', 'Settu inn verðlista, algengar spurningar og eitt eða tvö dæmi um texta sem þú hefur skrifað (ókeypis aðgangur leyfir nokkur skjöl).', 'Skrifaðu í leiðbeiningar verkefnisins hvernig þú vilt að hún tali, til dæmis „stutt, vingjarnlegt, á íslensku“.', 'Spjallaðu svo alltaf innan þess verkefnis.'] } },
    oft: { flokkur: 'Lengra', titill: 'Láttu gervigreindina vinna með forritunum þínum',
      hvad: 'Þú ert komin(n) af stað. Næsta skref er að hún vinni beint með póstinum, dagatalinu og skjölunum í stað þess að þú afritir á milli.',
      timi: 'Uppsetning: misjafnt',
      skref: { allt: ['Skoðaðu tengingar (connectors) í ChatGPT eða Claude, til dæmis við Gmail, Google Drive eða dagatalið.', 'Byrjaðu á einni: til dæmis að hún finni og dragi saman pósta vikunnar.', 'Gefðu aldrei aðgang að meiru en hún þarf, og lestu yfir áður en eitthvað er sent.'] } }
  };

  var TIMI_TEXTI = { 'u3': 'minna en 3 klukkutíma', '3-6': '3 til 6 klukkutíma', '6-10': '6 til 10 klukkutíma', '10+': 'meira en 10 klukkutíma' };
  var MARKMID_TEXTI = {
    fjolskylda: 'Þá fer tíminn sem losnar í fjölskylduna.',
    heima: 'Þá getur þú unnið meira heima.',
    annad: 'Þá getur þú sinnt öðru á meðan reksturinn gengur.',
    anda: 'Tíminn sem losnar er þinn. Það er líka gott markmið.'
  };


  /* ---------- Enska útgáfan (IS/EN rofinn á síðunni) ---------- */
  var EN_SP = {
    rekstur: { texti: 'What do you do?', valkostir: {
      thjonusta: ['Personal services', 'Salon, coaching, beauty, health'], verslun: ['Shop or online shop', ''],
      idnadur: ['Trades or construction', 'Carpenters, plumbers, electricians, cleaners'], veitingar: ['Restaurant or café', ''],
      skrifstofa: ['Office or professional services', 'Consulting, accounting, law, design'], annad: ['Something else', ''] } },
    verk: { texti: 'What do you do over and over every week?', hjalp: 'Pick everything that applies. This is what the computer can take off your hands.', valkostir: {
      postur: ['Answering email', ''], skilabod: ['Answering messages and the same old questions', 'Messenger, Instagram, phone'],
      bokanir: ['Bookings and appointments', ''], tilbod: ['Quotes and invoices', ''], bokhald: ['Receipts and bookkeeping', ''],
      samfelag: ['Social media', ''], skyrslur: ['Numbers and reports', ''], texti: ['Writing copy and documents', 'Descriptions, ads, newsletters'] } },
    timi: { texti: 'How many hours a week does this take?', hjalp: 'Roughly. It does not have to be exact.', valkostir: {
      'u3': ['Less than 3', ''], '3-6': ['3 to 6', ''], '6-10': ['6 to 10', ''], '10+': ['More than 10', ''] } },
    samband: { texti: 'How do customers usually get in touch with you?', valkostir: {
      simi: ['By phone', ''], postur: ['By email', ''], meta: ['On Messenger or Instagram', ''], vefur: ['Through the website', ''], blandad: ['A mix of all of these', ''] } },
    tol: { texti: 'Which apps do you already use?', hjalp: 'The plan uses what you already have. Pick everything that applies.', valkostir: {
      google: ['Gmail or Google Calendar', ''], microsoft: ['Outlook or Excel', ''], noona: ['Noona', ''], shopify: ['Shopify', ''],
      meta: ['Facebook or Instagram', ''], ai: ['ChatGPT or Claude', ''], ekkert: ['Nothing in particular', ''] } },
    gervi: { texti: 'Have you used AI like ChatGPT or Claude?', valkostir: {
      aldrei: ['Never', ''], sma: ['Tried it a little', ''], oft: ['Yes, I use it regularly', ''] } },
    markmid: { texti: 'What would you do with the time you get back?', valkostir: {
      fjolskylda: ['Spend more time with my family', ''], heima: ['Work from home more', ''],
      annad: ['Do other things while the business runs', ''], anda: ['Just catch my breath', ''] } }
  };

  var EN_RAD = {
    snidmat: { flokkur: 'Email', titill: 'Saved replies for the emails you write again and again',
      hvad: 'The same email never needs to be written twice. You write it once, save it and insert it with two clicks.',
      timi: 'Setup: about 10 minutes',
      skref: {
        google: ['Open Gmail on a computer, click the gear and then <b>See all settings</b>.', 'Open the <b>Advanced</b> tab, click <b>Enable</b> next to <b>Templates</b>, then <b>Save Changes</b> at the bottom.', 'Click <b>Compose</b> and write the text you use often.', 'Click the three dots at the bottom of the window, then <b>Templates</b>, <b>Save draft as template</b> and <b>Save as new template</b>. Give it a name.', 'Next time you reply: the three dots, <b>Templates</b>, and click the reply.'],
        microsoft: ['This needs a Microsoft 365 subscription. If you do not have one, keep your replies in one document and copy from there.', 'In Outlook, click <b>New</b> and then <b>Mail</b>.', 'On the <b>Message</b> tab, click <b>My Templates</b>.', 'Click <b>+ Template</b>, give the reply a name, paste the text and click <b>Save</b>.', 'Next time you reply, open <b>My Templates</b> and click the reply.'],
        annad: ['Write your most common replies in one document.', 'Copy and paste the reply when the question comes in.', 'If your email is in Gmail or Outlook, you can save the replies right in your inbox.']
      } },
    postAi: { flokkur: 'Email', titill: 'AI writes the first draft of your reply',
      hvad: 'You paste in the email and say in one line what you want to say. It writes the reply, you read it over and send it.',
      timi: 'Setup: none, start right away',
      skref: { allt: ['Open ChatGPT (chatgpt.com) or Claude (claude.ai). A free account is enough to start.', 'Copy the prompt below and fill in the brackets.', 'Always read the reply before you send it.'] },
      skipun: 'Here is an email from a customer:\n[paste the email here]\n\nWrite a short, friendly reply in the same language as the email. This is what I want to say: [the main points in one line]. Do not promise anything I did not say.' },
    sia: { flokkur: 'Email', titill: 'Your inbox sorts itself',
      hvad: 'Invoices, newsletters and notifications go to their own folder by themselves. Your inbox only holds what you need to answer.',
      timi: 'Setup: about 5 minutes per rule',
      skref: {
        google: ['Open Gmail on a computer and click the sliders icon on the right of the search bar (<b>Show search options</b>).', 'Type the sender’s address in <b>From</b>, or a word that always appears in <b>Has the words</b>.', 'Click <b>Create filter</b> at the bottom.', 'Tick the box to apply a label (pick one or create one) and to skip the inbox if the email can go straight to the folder.', 'Click <b>Create filter</b>.'],
        microsoft: ['In Outlook, right-click an email from the sender.', 'Choose <b>Rules</b> and then <b>Create rule</b>.', 'Pick the folder the email should go to and click <b>OK</b>.', 'The rule applies to new email from now on.']
      } },
    metaSvor: { flokkur: 'Messages', titill: 'Automatic replies on Messenger and Instagram',
      hvad: 'When someone sends a message they get an answer right away, evenings too: your opening hours, your price list or a booking link. You only answer what is left.',
      timi: 'Setup: about 15 minutes',
      skref: { allt: ['Open Meta Business Suite (business.facebook.com) on a computer. It is free.', 'Click <b>Inbox</b>, then <b>Automations</b> and <b>Create automation</b> at the top right.', 'Choose <b>Auto reply</b>, click <b>Create automation</b>, select Messenger and Instagram and write a short greeting with what most people ask about.', 'Do the same with <b>Frequently asked questions</b>: the 3 or 4 most common questions with an answer.', 'Also set up an <b>Away message</b> for the evenings, and switch everything on with the toggle under <b>Status</b>.'] } },
    spurningar: { flokkur: 'Messages', titill: 'Answers to the same questions, in one place',
      hvad: 'If the same five questions keep coming back, write the answers once and put them where people see them first: on your website, in the automatic reply and in your saved email replies.',
      timi: 'Setup: about 20 minutes',
      skref: { allt: ['Write down the questions you get most often in a week.', 'Let AI write clear, short answers (the prompt is below).', 'Put the answers on your website, in the automatic reply and in your saved email replies.'] },
      skipun: 'I run [describe your business in one sentence]. These are the questions I get most often:\n[write the questions, one per line]\n\nWrite a short, clear answer to each one, the way I would say it. Ask me if you need information instead of guessing.' },
    netbokun: { flokkur: 'Bookings', titill: 'Customers book on their own, no phone call needed',
      hvad: 'Instead of answering the phone and looking for a free slot, you get a link people use to book on their own. The appointment goes straight into your calendar.',
      timi: 'Setup: about 20 minutes',
      skref: {
        noona: ['You already have Noona: open the settings and check that online booking is open for every service people can book themselves.', 'Put the booking link on Instagram, Facebook, Google and in your automatic reply.', 'Check the reminder settings so fewer people forget their appointment.'],
        google: ['Open Google Calendar on a computer (this cannot be done in the phone app).', 'Click <b>Create</b> at the top left and choose <b>Appointment schedule</b>.', 'Enter a name, how long the appointment is and when you are available. Click <b>Next</b> and then <b>Save</b>.', 'On the left under <b>Booking pages</b>, hover over the page and click <b>Copy link</b>.', 'Put the link on your social media and in your automatic reply. Note: automatic reminders only come with a paid Google account.'],
        annad: ['Look at a booking system like Noona (Icelandic) or a booking page in Google Calendar.', 'Start with one service and one link.', 'Put the link where people ask about times: on your social media and in your automatic reply.']
      } },
    tilbodAi: { flokkur: 'Quotes', titill: 'Your quote writes itself from your notes',
      hvad: 'You jot down a few notes after the call. AI turns them into a tidy quote in your own format. You check the prices and send it.',
      timi: 'Setup: about 15 minutes the first time',
      skref: { allt: ['Take a good quote you have sent before and remove the customer’s name and details.', 'Use it as the template in the prompt below.', 'Always check prices and amounts yourself before the quote goes out.'] },
      skipun: 'Here is a quote I have sent before. Use it as a model for format and tone:\n[paste the old quote, without names]\n\nWrite a new quote from these notes:\n[the job, quantity, price, timing]\n\nDo not invent prices or terms I did not mention.' },
    endurteknir: { flokkur: 'Invoices', titill: 'Invoices that go out by themselves',
      hvad: 'If you charge the same people for the same thing every month, you do not need to create the invoice each time. Your accounting system sends it for you.',
      timi: 'Setup: about 10 minutes per customer',
      skref: { annad: ['Most accounting systems can send recurring invoices on their own.', 'Look for “recurring invoices” or “subscriptions” in your system.', 'Start with the customer you invoice most often.'] } },
    kvittanir: { flokkur: 'Bookkeeping', titill: 'Receipts straight from your phone',
      hvad: 'No shoebox full of receipts at the end of the month. You take a photo right away and it goes to the right place.',
      timi: 'Setup: about 10 minutes',
      skref: { annad: ['Check whether your accounting system or your bookkeeper accepts photos of receipts from a phone.', 'If not, make one folder on your phone or in Google Drive for the month’s receipts.', 'Make it a habit: a photo right at the till, not later.', 'Ask your bookkeeper how they want them. It saves you both time.'] } },
    skipuleggja: { flokkur: 'Social media', titill: 'The whole week of posts scheduled in one go',
      hvad: 'Instead of thinking about social media every day, you do the week in one session and the app posts at the right time.',
      timi: 'Setup: about 15 minutes, then one session a week',
      skref: { allt: ['Open Meta Business Suite (business.facebook.com). It is free.', 'Click <b>Create post</b> (or <b>Create reel</b>) and choose your Facebook Page and Instagram under <b>Post to</b>.', 'Add a photo or video and the text.', 'Turn on <b>Scheduling options</b>, pick the day and time and click <b>Schedule</b>.', 'Do the whole week in one session. Everything waiting to go out is in <b>Planner</b>.', 'TikTok: on a computer at tiktok.com/tiktokstudio you can schedule videos up to 10 days ahead.'] } },
    hugmyndir: { flokkur: 'Social media', titill: 'A month of content ideas in five minutes',
      hvad: 'When you do not know what to post, AI comes up with ideas based on your business. You pick the best ones and make them your own.',
      timi: 'Setup: none',
      skref: { allt: ['Open ChatGPT or Claude.', 'Use the prompt below.', 'Pick 4 to 8 ideas and put them on your calendar.'] },
      skipun: 'I run [describe your business] in Iceland. My customers are [who]. Give me 12 ideas for short videos and posts for next month that show what I do and help people. Keep them simple, I film them on my phone.' },
    tafla: { flokkur: 'Numbers', titill: 'All your numbers in one place, updated automatically',
      hvad: 'Sign-ups, orders and enquiries go straight into one sheet instead of you typing them up. The overview is always ready.',
      timi: 'Setup: about 20 minutes',
      skref: {
        google: ['Create a form in Google Forms (forms.google.com) for what you record often.', 'Open the <b>Responses</b> tab and click <b>Link to Sheets</b> at the top right.', 'Choose <b>Create a new spreadsheet</b> and click <b>Create</b>.', 'Now every response goes into a Google Sheets spreadsheet by itself. All free.'],
        microsoft: ['Create a form at forms.office.com.', 'Click <b>View responses</b> and then <b>Open results in Excel</b>.', 'The responses collect in one sheet that updates when you open it.'],
        annad: ['Start with one spreadsheet (Google Sheets is free) for what you record most often.', 'Use a form (Google Forms) so customers or staff fill it in themselves.', 'Then you never have to type the same information twice.']
      } },
    tolurAi: { flokkur: 'Numbers', titill: 'AI reads your numbers for you',
      hvad: 'You put in the month’s overview and ask what stands out. It points out what went well and what is worth a closer look.',
      timi: 'Setup: none',
      skref: { allt: ['Remove ID numbers, names and anything personal before you upload a file.', 'Upload the file to ChatGPT or Claude and use the prompt below.', 'Always check important numbers yourself.'] },
      skipun: 'Here are this month’s numbers from my business:\n[paste the table or upload the file]\n\nWhat stands out? What went better or worse than last month? Answer briefly, in 5 bullet points.' },
    texti: { flokkur: 'Writing', titill: 'A first draft in a minute',
      hvad: 'Product descriptions, ads, newsletters and announcements. AI writes the draft, you make it sound like you.',
      timi: 'Setup: none',
      skref: { allt: ['Open ChatGPT or Claude.', 'Say who you are, who the text is for and what it should do. The prompt below shows how.', 'Ask for changes until it sounds like you: “shorter”, “simpler”, “less salesy”.'] },
      skipun: 'I run [describe your business]. Write [what: for example a product description, an ad or a newsletter] for [who]. It should say: [the main points]. Use plain language, keep it short, no exclamation marks.' },
    tala: { flokkur: 'Writing', titill: 'Talk instead of typing',
      hvad: 'In the ChatGPT and Claude phone apps you can just talk. Say what you want in the car or between jobs and get text back.',
      timi: 'Setup: download the app',
      skref: { allt: ['Download the ChatGPT or Claude app on your phone.', 'In ChatGPT, tap the voice icon in the message box. In Claude, tap the sound wave icon next to the microphone.', 'Say what you want to write, as if you were talking to a person, and ask for it to be turned into an email, a post or a list.', 'If it misunderstands you, type a few short notes instead.'] } }
  };

  var EN_GERVI = {
    aldrei: { flokkur: 'First steps', titill: 'AI as your assistant',
      hvad: 'AI is like an assistant that writes, sorts and explains. You do not need to know anything beforehand. We show you how to talk to it about your business.',
      timi: 'Setup: 5 minutes',
      skref: { allt: ['Go to chatgpt.com or claude.ai and create a free account.', 'Write the way you would talk to a person, in English or Icelandic.', 'Start small: let it write one reply to an email today.', 'If the answer is not good, tell it what to fix. That is part of the process.'] },
      skipun: 'I run [describe your business] and I am trying AI for the first time. Which 3 things in my business could you help me with today? Explain it simply.' },
    sma: { flokkur: 'Next step', titill: 'Teach the AI about your business',
      hvad: 'Instead of explaining your business every time, you put the information in once: your price list, common answers and how you talk. The answers get better and sound more like you.',
      timi: 'Setup: about 20 minutes',
      skref: { allt: ['Create a <b>Project</b> for your business. It is free in both: in ChatGPT with <b>New project</b> on the left, in Claude with <b>Projects</b> and <b>New Project</b>.', 'Add your price list, common questions and one or two examples of texts you have written (a free account allows a few files).', 'In the project instructions, write how you want it to talk, for example “short, friendly, plain English”.', 'Then always chat inside that project.'] } },
    oft: { flokkur: 'Going further', titill: 'Let AI work with your apps',
      hvad: 'You are up and running. The next step is for it to work directly with your email, calendar and files instead of you copying back and forth.',
      timi: 'Setup: varies',
      skref: { allt: ['Look at connectors in ChatGPT or Claude, for example for Gmail, Google Drive or your calendar.', 'Start with one: for example let it find and summarise the week’s emails.', 'Never give it access to more than it needs, and read things over before anything is sent.'] } }
  };

  var EN_TIMI = { 'u3': 'less than 3 hours', '3-6': '3 to 6 hours', '6-10': '6 to 10 hours', '10+': 'more than 10 hours' };
  var EN_MARKMID = {
    fjolskylda: 'The time you get back goes to your family.',
    heima: 'That way you can work from home more.',
    annad: 'That way you can do other things while the business runs.',
    anda: 'The time you get back is yours. That is a good goal too.'
  };
  var ORD = {
    is: { afram: 'Áfram', sjaPlan: 'Sjá hvað er hægt að gera', tilBaka: '← Til baka', af: ' af ', framvinda: 'Framvinda',
      badge: 'Þitt yfirlit', h1: 'Þetta getur tölvan <em>tekið af þér.</em>',
      sagdir: function (t) { return 'Þú sagðir að endurtekin verk taki ' + t + ' á viku. '; },
      inngangur: 'Út frá svörunum þínum er þetta það sem hægt er að einfalda eða láta gerast sjálfkrafa. ',
      kennslaH: 'Kennsla í leiðinni', kennslaP: 'Við setjum þetta upp með þér og kennum þér á það í leiðinni, á þínum hraða. Þú skilur hvað gerist og getur breytt því seinna.',
      ctaH: 'Viltu fá tilboð í þetta?', ctaP: 'Við förum yfir svörin þín og sendum þér tilboð í uppsetningu og kennslu. Það kostar ekkert að spyrja.',
      ctaHn: 'Fá tilboð í þetta', nafn: 'Nafn', netfang: 'Netfang', simi: 'Sími (valfrjálst)', annad: 'Eitthvað sem við ættum að vita? (valfrjálst)',
      nafnPh: 'Nafnið þitt', netfangPh: 'netfang@example.is', annadPh: 'Til dæmis hvað þú vilt helst losna við', senda: 'Senda beiðni',
      sendir: 'Sendi', takk: 'Takk! Við förum yfir svörin þín og heyrum í þér fljótlega.', villa: 'Það vantar nafn og gilt netfang.',
      netvilla: 'Ekki tókst að senda. Prófaðu aftur eða sendu línu á tveir@tveir.is.',
      einkalif: 'Svörin og upplýsingarnar þínar fara bara til Tveir þegar þú sendir beiðnina. Við notum þær bara til að svara þér.',
      aftur: 'Byrja upp á nýtt', sjaAftur: 'Sjá yfirlitið mitt aftur' },
    en: { afram: 'Next', sjaPlan: 'See what can be done', tilBaka: '← Back', af: ' of ', framvinda: 'Progress',
      badge: 'Your overview', h1: 'This is what the computer <em>can take off your hands.</em>',
      sagdir: function (t) { return 'You said repetitive tasks take ' + t + ' a week. '; },
      inngangur: 'Based on your answers, this is what can be simplified or made to happen automatically. ',
      kennslaH: 'Teaching along the way', kennslaP: 'We set this up with you and teach you how it works as we go, at your own pace. You will understand what happens and can change it yourself later.',
      ctaH: 'Would you like a quote for this?', ctaP: 'We go through your answers and send you a quote for setup and teaching. It costs nothing to ask.',
      ctaHn: 'Get a quote for this', nafn: 'Name', netfang: 'Email', simi: 'Phone (optional)', annad: 'Anything we should know? (optional)',
      nafnPh: 'Your name', netfangPh: 'you@example.com', annadPh: 'For example what you would most like to stop doing', senda: 'Send request',
      sendir: 'Sending', takk: 'Thank you! We will go through your answers and get back to you soon.', villa: 'Please add your name and a valid email.',
      netvilla: 'It could not be sent. Try again or drop us a line at tveir@tveir.is.',
      einkalif: 'Your answers and details only go to Tveir when you send the request. We only use them to reply to you.',
      aftur: 'Start again', sjaAftur: 'See my overview again' }
  };
  function enska() { return document.documentElement.lang === 'en'; }
  function ord() { return enska() ? ORD.en : ORD.is; }

  /* ---------- Staðan ---------- */
  var st = { i: -1, svor: {} };
  function geyma() { try { localStorage.setItem(LYKILL, JSON.stringify(st.svor)); } catch (e) { /* einkagluggi */ } }
  function saekja() { try { return JSON.parse(localStorage.getItem(LYKILL) || 'null'); } catch (e) { return null; } }

  function h(tag, eig, born) {
    var n = document.createElement(tag);
    Object.keys(eig || {}).forEach(function (k) {
      var v = eig[k];
      if (v === null || v === undefined || v === false) return;
      if (k === 'texti') n.textContent = v;
      else if (k === 'html') n.innerHTML = v;
      else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? '' : v);
    });
    (born || []).forEach(function (b) { if (b) n.appendChild(typeof b === 'string' ? document.createTextNode(b) : b); });
    return n;
  }
  function syna(born) {
    while (svid.firstChild) svid.removeChild(svid.firstChild);
    var inn = h('div', { 'class': kyrrt ? '' : 'ef-inn' }, born);
    svid.appendChild(inn);
    var f = svid.querySelector('h1, h2');
    if (f) { f.setAttribute('tabindex', '-1'); f.focus({ preventScroll: true }); }
    var topp = svid.getBoundingClientRect().top + window.scrollY - 90;
    if (window.scrollY > topp) window.scrollTo({ top: Math.max(0, topp), behavior: kyrrt ? 'auto' : 'smooth' });
  }

  /* ---------- Ein spurning ---------- */
  function spurning(i) {
    st.i = i;
    var s = SPURNINGAR[i];
    var fleiri = s.gerd === 'fleiri';
    var valid = fleiri ? (st.svor[s.id] || []).slice() : st.svor[s.id];
    var o = ord(), sEn = enska() ? EN_SP[s.id] : null;
    var afram = h('button', { type: 'button', 'class': 'btn btn--lg', texti: i === SPURNINGAR.length - 1 ? o.sjaPlan : o.afram });

    function uppfaeraAfram() { afram.disabled = fleiri ? !valid.length : !valid; }
    function naest() {
      st.svor[s.id] = valid; geyma();
      if (i + 1 < SPURNINGAR.length) spurning(i + 1); else plan();
    }
    afram.addEventListener('click', function () { if (!afram.disabled) naest(); });

    var listi = h('ul', { 'class': 'ef-valkostir' + (fleiri ? ' ef-valkostir--fleiri' : '') + (s.valkostir.length <= 4 ? ' ef-valkostir--einn' : ''), role: fleiri ? 'group' : 'radiogroup', 'aria-labelledby': 'ef-s' },
      s.valkostir.map(function (v) {
        var a = fleiri ? valid.indexOf(v[0]) > -1 : valid === v[0];
        var hn = h('button', { type: 'button', 'class': 'ef-val', role: fleiri ? null : 'radio', 'aria-pressed': fleiri ? String(a) : null, 'aria-checked': fleiri ? null : String(a) }, [
          h('span', { 'class': 'ef-val__merki', 'aria-hidden': 'true' }),
          h('span', {}, (function (t) { return [t[0], t[1] ? h('small', { texti: t[1] }) : null]; })(sEn ? sEn.valkostir[v[0]] : [v[1], v[2]]))
        ]);
        hn.addEventListener('click', function () {
          if (fleiri) {
            /* „Ekkert sérstakt“ útilokar hin */
            var k = valid.indexOf(v[0]);
            if (k > -1) valid.splice(k, 1); else {
              if (v[0] === 'ekkert') valid = []; else valid = valid.filter(function (x) { return x !== 'ekkert'; });
              valid.push(v[0]);
            }
            listi.querySelectorAll('.ef-val').forEach(function (b, j) { b.setAttribute('aria-pressed', String(valid.indexOf(s.valkostir[j][0]) > -1)); });
            uppfaeraAfram();
            st.svor[s.id] = valid.slice();
          } else {
            valid = v[0];
            listi.querySelectorAll('.ef-val').forEach(function (b) { b.setAttribute('aria-checked', String(b === hn)); });
            uppfaeraAfram();
            /* Einn valkostur: áfram sjálfkrafa eftir andartak */
            setTimeout(function () { if (st.i === i && valid === v[0]) naest(); }, kyrrt ? 0 : 260);
          }
        });
        return h('li', {}, [hn]);
      }));

    uppfaeraAfram();
    var til = h('button', { type: 'button', 'class': 'ef-til-baka', texti: o.tilBaka, hidden: i === 0 ? true : null });
    til.addEventListener('click', function () { if (i > 0) spurning(i - 1); });

    syna([
      h('div', { 'class': 'ef-framvinda' }, [
        h('div', { 'class': 'ef-framvinda__lina', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(SPURNINGAR.length), 'aria-valuenow': String(i + 1), 'aria-label': o.framvinda }, [
          h('i', { style: 'width:' + Math.round((i / SPURNINGAR.length) * 100) + '%' })
        ]),
        h('span', { 'class': 'ef-framvinda__tala', texti: (i + 1) + o.af + SPURNINGAR.length })
      ]),
      h('div', { 'class': 'ef-spurning' }, [
        h('h2', { id: 'ef-s', texti: sEn ? sEn.texti : s.texti }),
        (sEn ? sEn.hjalp : s.hjalp) ? h('p', { 'class': 'ef-hjalp', texti: sEn ? sEn.hjalp : s.hjalp }) : null,
        listi
      ]),
      h('div', { 'class': 'ef-stjorn' }, [til, fleiri ? afram : null])
    ]);
    /* framvindulínan rennur að réttum stað */
    requestAnimationFrame(function () { var l = svid.querySelector('.ef-framvinda__lina i'); if (l) l.style.width = Math.round(((i + 1) / SPURNINGAR.length) * 100) + '%'; });
  }

  /* ---------- Planið ---------- */
  function buaTilPlan(svor, mal) {
    var verk = svor.verk || [], tol = svor.tol || [], radin = [];
    function baeta(lykill) { if (RAD[lykill] && radin.indexOf(lykill) < 0) radin.push(lykill); }
    var postKerfi = tol.indexOf('google') > -1 || tol.indexOf('microsoft') > -1;
    verk.forEach(function (v) {
      if (v === 'postur') { baeta('snidmat'); baeta('postAi'); if (postKerfi) baeta('sia'); }
      if (v === 'skilabod') { if (svor.samband === 'meta' || svor.samband === 'blandad' || tol.indexOf('meta') > -1) baeta('metaSvor'); baeta('spurningar'); }
      if (v === 'bokanir') baeta('netbokun');
      if (v === 'tilbod') { baeta('tilbodAi'); baeta('endurteknir'); }
      if (v === 'bokhald') baeta('kvittanir');
      if (v === 'samfelag') { baeta('skipuleggja'); baeta('hugmyndir'); }
      if (v === 'skyrslur') { baeta('tafla'); baeta('tolurAi'); }
      if (v === 'texti') { baeta('texti'); baeta('tala'); }
    });
    /* Messenger/Instagram sem aðalleið: sjálfvirka svarið fremst */
    if (svor.samband === 'meta') { baeta('metaSvor'); radin.splice(radin.indexOf('metaSvor'), 1); radin.unshift('metaSvor'); }
    if (svor.samband === 'simi' && verk.indexOf('bokanir') > -1) { radin.splice(radin.indexOf('netbokun'), 1); radin.unshift('netbokun'); }
    var en = mal ? mal === 'en' : enska();
    var listi = radin.slice(0, 6).map(function (k) { return en ? EN_RAD[k] : RAD[k]; });
    /* Hefur ekki notað gervigreind: það er líka eitthvað sem við kennum */
    if (svor.gervi === 'aldrei' || !listi.length) listi.push(en ? EN_GERVI.aldrei : GERVI.aldrei);
    return listi;
  }

  function kort(rad) {
    return h('li', { 'class': 'ef-kort' }, [
      h('div', { 'class': 'ef-kort__efst' }, [
        h('span', { 'class': 'ef-kort__nr', 'aria-hidden': 'true' }),
        h('span', { 'class': 'ef-kort__flokkur', texti: rad.flokkur })
      ]),
      h('h3', { texti: rad.titill }),
      h('p', { 'class': 'ef-kort__hvad', texti: rad.hvad })
    ]);
  }

  /* Samantekt fyrir Tveir, alltaf á íslensku svo hún lesist eins í pósthólfinu */
  function samantekt(svor) {
    var ut = {};
    SPURNINGAR.forEach(function (s) {
      var gildi = svor[s.id], heiti = function (id) { var v = s.valkostir.filter(function (x) { return x[0] === id; })[0]; return v ? v[1] : id; };
      ut[s.texti] = Array.isArray(gildi) ? gildi.map(heiti).join(', ') : (gildi ? heiti(gildi) : '');
    });
    ut['Það sem hægt er að gera'] = buaTilPlan(svor, 'is').map(function (r) { return r.titill; }).join(' | ');
    return ut;
  }

  function tilbodForm(svor, o) {
    var nafn = h('input', { type: 'text', name: 'nafn', autocomplete: 'name', placeholder: o.nafnPh, required: true });
    var netfang = h('input', { type: 'email', name: 'netfang', autocomplete: 'email', placeholder: o.netfangPh, required: true });
    var simi = h('input', { type: 'tel', name: 'simi', autocomplete: 'tel' });
    var annad = h('textarea', { name: 'skilabod', rows: '3', placeholder: o.annadPh });
    var gildra = h('input', { type: 'text', name: '_gotcha', tabindex: '-1', autocomplete: 'off' });
    var stada = h('p', { 'class': 'ef-form__stada', role: 'status', 'aria-live': 'polite', hidden: true });
    var senda = h('button', { type: 'submit', 'class': 'btn btn--lg btn--white', texti: o.senda });
    var form = h('form', { 'class': 'ef-form', novalidate: true }, [
      h('label', {}, [h('span', { texti: o.nafn }), nafn]),
      h('label', {}, [h('span', { texti: o.netfang }), netfang]),
      h('label', {}, [h('span', { texti: o.simi }), simi]),
      h('label', { 'class': 'ef-form__heil' }, [h('span', { texti: o.annad }), annad]),
      h('div', { 'class': 'hp', 'aria-hidden': 'true' }, [h('label', {}, ['Ekki fylla þetta út', gildra])]),
      stada,
      h('div', { 'class': 'ef-form__heil' }, [senda])
    ]);
    function syna2(texti, gerd) { stada.textContent = texti; stada.className = 'ef-form__stada ef-form__stada--' + gerd; stada.hidden = false; }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!nafn.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(netfang.value.trim())) { syna2(o.villa, 'villa'); (nafn.value.trim() ? netfang : nafn).focus(); return; }
      senda.disabled = true; senda.textContent = o.sendir;
      var gogn = new FormData();
      gogn.append('nafn', nafn.value.trim()); gogn.append('netfang', netfang.value.trim());
      gogn.append('simi', simi.value.trim()); gogn.append('skilabod', annad.value.trim());
      gogn.append('_gotcha', gildra.value); gogn.append('tungumal', enska() ? 'enska' : 'íslenska');
      gogn.append('_subject', 'Einfalda: beiðni um tilboð af tveir.is');
      var sam = samantekt(svor); Object.keys(sam).forEach(function (k) { gogn.append(k, sam[k]); });
      fetch('https://formspree.io/f/xqpzylpb', { method: 'POST', body: gogn, headers: { Accept: 'application/json' } })
        .then(function (svar) {
          if (!svar.ok) throw new Error('villa');
          form.querySelectorAll('label, .ef-form__heil').forEach(function (x) { x.hidden = true; });
          syna2(o.takk, 'takk');
          try { if (window.gtag) window.gtag('event', 'einfalda_tilbod', { rekstur: svor.rekstur || '' }); } catch (er) { /* ekkert */ }
        })
        .catch(function () { syna2(o.netvilla, 'villa'); senda.disabled = false; senda.textContent = o.senda; });
    });
    return form;
  }

  function plan() {
    st.i = SPURNINGAR.length;
    var svor = st.svor;
    var o = ord(), en = enska();
    var listi = buaTilPlan(svor);
    var timi = (en ? EN_TIMI : TIMI_TEXTI)[svor.timi];
    var inngangur = (timi ? o.sagdir(timi) : '') + o.inngangur + ((en ? EN_MARKMID : MARKMID_TEXTI)[svor.markmid] || '');
    var aftur = h('button', { type: 'button', 'class': 'ef-til-baka ef-aftur', texti: o.aftur });
    aftur.addEventListener('click', function () { st.svor = {}; geyma(); spurning(0); });
    var formSvid = h('div', { 'class': 'ef-form-svid', hidden: true });
    var cta = h('button', { type: 'button', 'class': 'btn btn--lg btn--white', texti: o.ctaHn });
    cta.addEventListener('click', function () {
      if (!formSvid.firstChild) formSvid.appendChild(tilbodForm(svor, ord()));
      formSvid.hidden = false; cta.hidden = true;
      var f = formSvid.querySelector('input'); if (f) f.focus();
    });
    syna([
      h('div', { 'class': 'ef-plan__haus' }, [
        h('span', { 'class': 'badge', texti: o.badge }),
        h('h1', { html: o.h1 }),
        h('p', { 'class': 'lead', texti: inngangur })
      ]),
      h('ol', { 'class': 'ef-plan__listi' }, listi.map(function (r) { return kort(r); })),
      h('div', { 'class': 'ef-kennsla' }, [h('h2', { texti: o.kennslaH }), h('p', { texti: o.kennslaP })]),
      h('div', { 'class': 'ef-lok', id: 'tilbod' }, [
        h('h2', { texti: o.ctaH }),
        h('p', { texti: o.ctaP }),
        h('div', { 'class': 'ef-lok__takkar' }, [cta]),
        formSvid,
        h('p', { 'class': 'ef-lok__smatt', texti: o.einkalif })
      ]),
      h('div', { 'class': 'ef-stjorn' }, [aftur])
    ]);
    try { if (window.gtag) window.gtag('event', 'einfalda_plan', { rekstur: svor.rekstur || '', fjoldi: listi.length }); } catch (e) { /* ekkert */ }
  }

  /* ---------- Ræsing ---------- */
  var vistad = saekja();
  if (vistad && vistad.markmid) {
    /* Hefur klárað áður: bjóða að sjá planið aftur */
    var byrjun = svid.querySelector('.hero-ctas');
    if (byrjun) {
      var sja = h('button', { type: 'button', 'class': 'btn btn--lg btn--ghost', 'data-ef': 'sja-aftur', texti: ord().sjaAftur });
      sja.addEventListener('click', function () { st.svor = vistad; plan(); });
      byrjun.appendChild(sja);
    }
  }
  /* IS/EN rofinn (main.js) breytir lang á <html>: teikna það sem sést aftur á nýja málinu */
  new MutationObserver(function () {
    if (st.i >= 0 && st.i < SPURNINGAR.length) spurning(st.i);
    else if (st.i === SPURNINGAR.length) plan();
    var sa = svid.querySelector('[data-ef="sja-aftur"]');
    if (sa) sa.textContent = ord().sjaAftur;
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  svid.addEventListener('click', function (e) {
    var b = e.target.closest('[data-ef="byrja"]');
    if (b) { st.svor = {}; spurning(0); }
  });
})();
