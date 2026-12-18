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
      ['payday', 'Payday', ''], ['dk', 'DK', ''], ['noona', 'Noona', ''], ['shopify', 'Shopify', ''],
      ['meta', 'Facebook eða Instagram', ''], ['ai', 'ChatGPT eða Claude', ''], ['ekkert', 'Ekkert sérstakt', '']
    ] },
    { id: 'gervi', texti: 'Hefur þú notað gervigreind eins og ChatGPT eða Claude?', gerd: 'einn', valkostir: [
      ['aldrei', 'Aldrei', ''], ['sma', 'Prófað smá', ''], ['oft', 'Já, ég nota hana reglulega', '']
    ] },
    { id: 'markmid', texti: 'Hvað myndir þú gera við tímann sem losnar?', gerd: 'einn', valkostir: [
      ['fjolskylda', 'Vera meira með fólkinu mínu', ''], ['kunnar', 'Sinna kúnnunum betur', ''],
      ['vaxa', 'Láta reksturinn vaxa', ''], ['anda', 'Bara anda aðeins', '']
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
        payday: ['Í Payday: farðu í <b>Sala</b> og svo <b>Áskriftir</b>.', 'Fylltu út reikninginn eins og venjulega: viðskiptavinur, línur og VSK.', 'Veldu tíðni, til dæmis mánaðarlega, og vistaðu. Áskriftarreikningar fara út klukkan 9 á morgnana.', 'Hakaðu við <b>Krafa í netbanka</b> svo krafan fari líka í bankann og Payday merki reikninginn greiddan sjálft. Til þess þarf bankinn að vera tengdur undir <b>Stillingar</b>, <b>Fyrirtæki</b>, <b>Banki</b>.'],
        dk: ['Í dk heitir þetta <b>Áskriftapantanir</b>. Það er viðbót við sölureikninga, svo athugaðu hvort hún sé í þinni áskrift.', 'Búðu til áskriftarpöntun eins og sölureikning, veldu áskriftarflokk og tíðni (dag, viku, mánuð eða ár).', 'Í hverju tímabili: <b>F5 Valmynd</b> og svo að flytja áskriftapantanir yfir á reikninga. Þá verða allir reikningarnir til í einu.', 'Sendu þá svo alla í einu. Það er ekki alveg sjálfvirkt, en eitt handtak í stað margra.'],
        annad: ['Flest bókhaldskerfi geta sent endurtekna reikninga sjálf.', 'Leitaðu að „endurteknir reikningar“ eða „áskrift“ í kerfinu þínu.', 'Byrjaðu á þeim viðskiptavini sem þú rukkar oftast.']
      } },
    kvittanir: { flokkur: 'Bókhald', titill: 'Kvittanir beint úr símanum',
      hvad: 'Engin skókassi af kvittunum um mánaðamót. Þú tekur mynd strax og hún fer á réttan stað.',
      timi: 'Uppsetning: um 10 mínútur',
      skref: {
        payday: ['Payday er ekki með app, en þú getur sett vefinn á heimaskjáinn: opnaðu payday.is í símanum og veldu <b>Add to Home Screen</b>.', 'Farðu í <b>Útgjöld</b> og svo <b>Hlaða upp skjali / Taka mynd</b>. Payday reynir sjálft að lesa kennitölu, dagsetningu og upphæð.', 'Kvittanir í tölvupósti: áframsendu þær á <b>kennitala@kvittun.payday.is</b> (kennitala fyrirtækisins) og þær verða að drögum.', 'Gerðu þetta að vana: mynd strax við kassann, ekki um mánaðamót.'],
        dk: ['Sæktu dk One appið í símann. Athugaðu að innlestur kostnaðarreikninga sé virkur í dk áskriftinni.', 'Í appinu: <b>Kostnaður</b> og svo <b>Innlestur skjala</b>. Taktu mynd af kvittuninni.', 'Hún fer beint í bókhaldið og bíður þar eftir skráningu.', 'Gerðu þetta að vana: mynd strax við kassann, ekki um mánaðamót.'],
        annad: ['Athugaðu hvort bókhaldskerfið þitt eða bókarinn taki við myndum af kvittunum úr síma.', 'Ef ekki: búðu til eina möppu í símanum eða í Google Drive fyrir kvittanir mánaðarins.', 'Gerðu þetta að vana: mynd strax við kassann, ekki seinna.', 'Spurðu bókarann hvernig hann vill fá þær, það sparar ykkur báðum tíma.']
      } },
    skipuleggja: { flokkur: 'Samfélagsmiðlar', titill: 'Settu inn færslur vikunnar í einu lagi',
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
    aldrei: { flokkur: 'Fyrstu skrefin', titill: 'Byrjaðu á gervigreind í dag',
      hvad: 'Gervigreind er eins og aðstoðarmaður sem skrifar, flokkar og útskýrir. Þú þarft ekkert að kunna. Þú talar við hana eins og manneskju.',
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
    fjolskylda: 'Tíminn sem losnar fer í fólkið þitt.',
    kunnar: 'Tíminn sem losnar fer í kúnnana þína.',
    vaxa: 'Tíminn sem losnar fer í að láta reksturinn vaxa.',
    anda: 'Tíminn sem losnar er þinn. Það er líka gott markmið.'
  };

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
    var afram = h('button', { type: 'button', 'class': 'btn btn--lg', texti: i === SPURNINGAR.length - 1 ? 'Sjá planið mitt' : 'Áfram' });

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
          h('span', {}, [v[1], v[2] ? h('small', { texti: v[2] }) : null])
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
    var til = h('button', { type: 'button', 'class': 'ef-til-baka', texti: '← Til baka', hidden: i === 0 ? true : null });
    til.addEventListener('click', function () { if (i > 0) spurning(i - 1); });

    syna([
      h('div', { 'class': 'ef-framvinda' }, [
        h('div', { 'class': 'ef-framvinda__lina', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(SPURNINGAR.length), 'aria-valuenow': String(i + 1), 'aria-label': 'Framvinda' }, [
          h('i', { style: 'width:' + Math.round((i / SPURNINGAR.length) * 100) + '%' })
        ]),
        h('span', { 'class': 'ef-framvinda__tala', texti: (i + 1) + ' af ' + SPURNINGAR.length })
      ]),
      h('div', { 'class': 'ef-spurning' }, [
        h('h2', { id: 'ef-s', texti: s.texti }),
        s.hjalp ? h('p', { 'class': 'ef-hjalp', texti: s.hjalp }) : null,
        listi
      ]),
      h('div', { 'class': 'ef-stjorn' }, [til, fleiri ? afram : null])
    ]);
    /* framvindulínan rennur að réttum stað */
    requestAnimationFrame(function () { var l = svid.querySelector('.ef-framvinda__lina i'); if (l) l.style.width = Math.round(((i + 1) / SPURNINGAR.length) * 100) + '%'; });
  }

  /* ---------- Planið ---------- */
  function veljaSkref(rad, tol) {
    var s = rad.skref;
    if (s.allt) return s.allt;
    var rodun = ['noona', 'payday', 'dk', 'google', 'microsoft'];
    for (var k = 0; k < rodun.length; k++) if (tol.indexOf(rodun[k]) > -1 && s[rodun[k]]) return s[rodun[k]];
    /* Bókanir án Noona en með Google: bókunarsíða í Google Calendar */
    return s.annad || s.google || s.microsoft;
  }

  function buaTilPlan(svor) {
    var verk = svor.verk || [], tol = svor.tol || [], radin = [];
    function baeta(lykill) { if (RAD[lykill] && radin.indexOf(lykill) < 0) radin.push(lykill); }
    var postKerfi = tol.indexOf('google') > -1 || tol.indexOf('microsoft') > -1;
    verk.forEach(function (v) {
      if (v === 'postur') { baeta('snidmat'); baeta('postAi'); if (postKerfi) baeta('sia'); }
      if (v === 'skilabod') { if (svor.samband === 'meta' || svor.samband === 'blandad' || tol.indexOf('meta') > -1) baeta('metaSvor'); baeta('spurningar'); }
      if (v === 'bokanir') baeta('netbokun');
      if (v === 'tilbod') { baeta('tilbodAi'); baeta('endurteknir'); }
      if (v === 'bokhald') { baeta('kvittanir'); if (tol.indexOf('payday') > -1 || tol.indexOf('dk') > -1) baeta('endurteknir'); }
      if (v === 'samfelag') { baeta('skipuleggja'); baeta('hugmyndir'); }
      if (v === 'skyrslur') { baeta('tafla'); baeta('tolurAi'); }
      if (v === 'texti') { baeta('texti'); baeta('tala'); }
    });
    /* Messenger/Instagram sem aðalleið: sjálfvirka svarið skiptir miklu þó það hafi ekki verið valið */
    if (svor.samband === 'meta') { baeta('metaSvor'); radin.splice(radin.indexOf('metaSvor'), 1); radin.unshift('metaSvor'); }
    if (svor.samband === 'simi' && verk.indexOf('bokanir') > -1) { radin.splice(radin.indexOf('netbokun'), 1); radin.unshift('netbokun'); }
    var listi = radin.slice(0, 6).map(function (k) { return RAD[k]; });
    var g = GERVI[svor.gervi] || GERVI.aldrei;
    /* Byrjendur: fyrsta skrefið með gervigreind kemur fyrst, annars aftast */
    if (svor.gervi === 'aldrei') listi.unshift(g); else listi.push(g);
    return listi;
  }

  function afritaTakki(texti) {
    var b = h('button', { type: 'button', 'class': 'ef-skipun__afrita', texti: 'Afrita' });
    b.addEventListener('click', function () {
      function buid() { b.textContent = 'Afritað'; setTimeout(function () { b.textContent = 'Afrita'; }, 1800); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(texti).then(buid, vara); else vara();
      function vara() {
        var t = h('textarea', { style: 'position:fixed;opacity:0' }); t.value = texti; document.body.appendChild(t); t.select();
        try { document.execCommand('copy'); buid(); } catch (e) { /* ekkert */ } document.body.removeChild(t);
      }
    });
    return b;
  }

  function kort(rad, nr, tol) {
    return h('li', { 'class': 'ef-kort' + (nr === 0 ? ' ef-kort--fyrst' : '') }, [
      h('div', { 'class': 'ef-kort__efst' }, [
        h('span', { 'class': 'ef-kort__nr', 'aria-hidden': 'true' }),
        h('span', { 'class': 'ef-kort__flokkur', texti: rad.flokkur }),
        nr === 0 ? h('span', { 'class': 'ef-kort__byrja', texti: 'Byrjaðu hér' }) : null
      ]),
      h('h3', { texti: rad.titill }),
      h('p', { 'class': 'ef-kort__hvad', texti: rad.hvad }),
      rad.timi ? h('p', { 'class': 'ef-kort__tolin', texti: rad.timi }) : null,
      h('h4', { texti: 'Svona gerir þú það' }),
      h('ol', { 'class': 'ef-skref' }, veljaSkref(rad, tol).map(function (x) { return h('li', { html: x }); })),
      rad.skipun ? h('div', { 'class': 'ef-skipun' }, [
        h('div', { 'class': 'ef-skipun__haus' }, [h('span', { texti: 'Tilbúin skipun, afritaðu og fylltu í' }), afritaTakki(rad.skipun)]),
        h('p', { texti: rad.skipun })
      ]) : null
    ]);
  }

  function plan() {
    st.i = SPURNINGAR.length;
    var svor = st.svor, tol = svor.tol || [];
    var listi = buaTilPlan(svor);
    var timi = TIMI_TEXTI[svor.timi];
    var inngangur = (timi ? 'Þú sagðir að endurtekin verk taki ' + timi + ' á viku. ' : '') +
      'Hér er það sem tölvan getur tekið af þér, í röð. Byrjaðu efst og taktu eitt í einu. ' + (MARKMID_TEXTI[svor.markmid] || '');
    var aftur = h('button', { type: 'button', 'class': 'btn btn--ghost', texti: 'Byrja upp á nýtt' });
    aftur.addEventListener('click', function () { st.svor = {}; geyma(); spurning(0); });
    var prenta = h('button', { type: 'button', 'class': 'btn btn--white', texti: 'Prenta eða vista sem PDF' });
    prenta.addEventListener('click', function () { window.print(); });
    syna([
      h('div', { 'class': 'ef-plan__haus' }, [
        h('span', { 'class': 'badge', texti: 'Þitt plan' }),
        h('h1', { html: 'Þetta getur tölvan <em>gert fyrir þig.</em>' }),
        h('p', { 'class': 'lead', texti: inngangur })
      ]),
      h('ol', { 'class': 'ef-plan__listi' }, listi.map(function (r, n) { return kort(r, n, tol); })),
      h('p', { 'class': 'ef-oryggi', texti: 'Ein regla: settu aldrei kennitölur, lykilorð, kortanúmer eða viðkvæmar upplýsingar um viðskiptavini inn í gervigreind. Ókeypis spjall getur verið notað til að þjálfa hana nema þú slökkvir á því í stillingunum. Og lestu alltaf yfir áður en eitthvað er sent.' }),
      h('div', { 'class': 'ef-lok' }, [
        h('h2', { texti: 'Tölvan sér um endurtekninguna. Þú sérð um fólkið.' }),
        h('p', { html: 'Taktu eitt atriði í viku. Eftir mánuð hefur þú losað tíma sem þú vissir ekki að þú ættir. Festist þú einhvers staðar? Sendu línu á <a href="mailto:tveir@tveir.is">tveir@tveir.is</a> og við hjálpum þér með fyrsta skrefið.' }),
        h('div', { 'class': 'ef-lok__takkar' }, [prenta, aftur])
      ])
    ]);
    try { if (window.gtag) window.gtag('event', 'einfalda_plan', { rekstur: svor.rekstur || '', fjoldi: listi.length }); } catch (e) { /* ekkert */ }
  }

  /* ---------- Ræsing ---------- */
  var vistad = saekja();
  if (vistad && vistad.markmid) {
    /* Hefur klárað áður: bjóða að sjá planið aftur */
    var byrjun = svid.querySelector('.hero-ctas');
    if (byrjun) {
      var sja = h('button', { type: 'button', 'class': 'btn btn--lg btn--ghost', texti: 'Sjá planið mitt aftur' });
      sja.addEventListener('click', function () { st.svor = vistad; plan(); });
      byrjun.appendChild(sja);
    }
  }
  svid.addEventListener('click', function (e) {
    var b = e.target.closest('[data-ef="byrja"]');
    if (b) { st.svor = {}; spurning(0); }
  });
})();
