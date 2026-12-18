/* ==========================================================================
   Tveir.is: einfalda.html (drög)
   Fyrir foreldra sem reka fyrirtæki. Ein spurning í einu. Svörin segja
   Tveir hvað fólk þarf. Í lokin sér fólk hvað tölvan getur tekið af því,
   út frá sínum eigin tölum, og getur beðið um tilboð með kennslu.
   Svörin fara bara til Tveir þegar beðið er um tilboð (Formspree).
   Allur texti er á íslensku og ensku: { is: '', en: '' }.
   ========================================================================== */
(function () {
  'use strict';

  var svid = document.getElementById('ef');
  if (!svid) return;
  var LYKILL = 'tveir-einfalda-v3';
  var FORMSPREE = 'https://formspree.io/f/xqpzylpb';
  var kyrrt = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function enska() { return document.documentElement.lang === 'en'; }
  /* Texti á réttu máli. T fyrir síðuna, TI alltaf á íslensku (samantekt fyrir Tveir) */
  function T(x) { return x == null ? '' : (typeof x === 'string' ? x : (enska() ? x.en : x.is)); }
  function TI(x) { return x == null ? '' : (typeof x === 'string' ? x : x.is); }

  /* ---------- Verkin sem taka kvöldin ---------- */
  var VERK = [
    ['reikningar', { is: 'Senda reikninga', en: 'Sending invoices' }],
    ['innheimta', { is: 'Elta greiðslur', en: 'Chasing payments' }],
    ['tilbod', { is: 'Gera tilboð', en: 'Writing quotes' }],
    ['bokanir', { is: 'Bókanir og tímar', en: 'Bookings and appointments' }, { is: 'Finna lausa tíma, færa og minna á', en: 'Finding free slots, rescheduling, sending reminders' }],
    ['spurningar', { is: 'Svara sömu spurningunum', en: 'Answering the same questions' }, { is: 'Verð, opnunartími, lausir tímar', en: 'Prices, opening hours, availability' }],
    ['postur', { is: 'Tölvupósturinn', en: 'Email' }],
    ['samfelag', { is: 'Færslur á samfélagsmiðla', en: 'Social media posts' }],
    ['vaktir', { is: 'Vaktir og skipulag starfsfólks', en: 'Staff schedules and shifts' }],
    ['bokhald', { is: 'Kvittanir og bókhald', en: 'Receipts and bookkeeping' }],
    ['yfirlit', { is: 'Tölur og yfirlit', en: 'Numbers and reports' }, { is: 'Hvernig gengur og hvað seldist', en: 'How things are going and what sold' }]
  ];
  function verkHeiti(id) { var v = VERK.filter(function (x) { return x[0] === id; })[0]; return v ? v[1] : id; }

  /* Tímabil á viku, [lægst, hæst] í klukkutímum. null = engin efri mörk */
  var TIMAR = [
    ['0-1', { is: 'Minna en 1', en: 'Under 1' }, [0, 1]],
    ['1-2', { is: '1 til 2', en: '1 to 2' }, [1, 2]],
    ['2-4', { is: '2 til 4', en: '2 to 4' }, [2, 4]],
    ['4-8', { is: '4 til 8', en: '4 to 8' }, [4, 8]],
    ['8+', { is: 'Meira en 8', en: 'Over 8' }, [8, null]]
  ];
  function timabil(id) { var t = TIMAR.filter(function (x) { return x[0] === id; })[0]; return t ? t[2] : null; }

  /* ---------- Spurningarnar ----------
     gerd: einn (einn valkostur, fer sjálfkrafa áfram), fleiri, timar, texti */
  var SPURNINGAR = [
    { id: 'rekstur', gerd: 'einn',
      texti: { is: 'Hvernig rekstur ert þú með?', en: 'What kind of business do you run?' },
      valkostir: [
        ['thjonusta', { is: 'Þjónusta við fólk', en: 'Personal services' }, { is: 'Hárgreiðsla, snyrting, þjálfun, heilsa', en: 'Hair, beauty, training, health' }],
        ['idnadur', { is: 'Iðnaður eða verktaka', en: 'Trades or contracting' }, { is: 'Smiðir, píparar, rafvirkjar, þrif', en: 'Carpenters, plumbers, electricians, cleaners' }],
        ['verslun', { is: 'Verslun eða netverslun', en: 'Shop or online shop' }],
        ['veitingar', { is: 'Veitingar eða kaffihús', en: 'Restaurant or café' }],
        ['radgjof', { is: 'Ráðgjöf eða sérfræðiþjónusta', en: 'Consulting or professional services' }, { is: 'Bókhald, lögfræði, hönnun, markaðsmál', en: 'Accounting, law, design, marketing' }],
        ['annad', { is: 'Eitthvað annað', en: 'Something else' }],
        ['enginn', { is: 'Ég er ekki með rekstur', en: 'I don’t run a business' }, { is: 'Mig langar bara í meiri frítíma', en: 'I just want more free time' }]
      ] },
    { id: 'folk', gerd: 'einn', synd: function (s) { return s.rekstur !== 'enginn'; },
      texti: { is: 'Hvað eruð þið mörg í rekstrinum?', en: 'How many people work in the business?' },
      valkostir: [
        ['eg', { is: 'Bara ég', en: 'Just me' }],
        ['2-5', { is: '2 til 5', en: '2 to 5' }],
        ['6-15', { is: '6 til 15', en: '6 to 15' }],
        ['16+', { is: 'Fleiri en 15', en: 'More than 15' }]
      ] },
    { id: 'verk', gerd: 'fleiri',
      texti: { is: 'Hvaða verk taka kvöldin frá þér?', en: 'Which tasks take up your evenings?' },
      hjalp: { is: 'Veldu allt sem á við. Verkin sem bíða þegar vinnudeginum ætti að vera lokið.', en: 'Pick all that apply. The tasks still waiting when the workday should be over.' },
      valkostir: VERK },
    { id: 'klst', gerd: 'timar',
      texti: { is: 'Hvað fer langur tími í hvert verk á viku?', en: 'How many hours a week does each task take?' },
      hjalp: { is: 'Gróft mat dugar. Við notum bara þínar tölur, ekkert annað.', en: 'A rough guess is fine. We only use your numbers, nothing else.' } },
    { id: 'hvenaer', gerd: 'einn',
      texti: { is: 'Hvenær vinnur þú þessi verk oftast?', en: 'When do you usually do these tasks?' },
      valkostir: [
        ['kvold', { is: 'Á kvöldin, eftir að börnin sofna', en: 'In the evening, after the kids are asleep' }],
        ['helgar', { is: 'Um helgar', en: 'At the weekend' }],
        ['morgnar', { is: 'Snemma á morgnana', en: 'Early in the morning' }],
        ['daginn', { is: 'Inn á milli á daginn', en: 'Here and there during the day' }],
        ['alltaf', { is: 'Smá í einu, alla daga', en: 'A little every day' }]
      ] },
    { id: 'samband', gerd: 'fleiri',
      texti: { is: 'Hvernig hafa viðskiptavinir samband við þig?', en: 'How do customers get in touch with you?' },
      hjalp: { is: 'Veldu allt sem á við.', en: 'Pick all that apply.' },
      valkostir: [
        ['simi', { is: 'Hringja', en: 'Phone calls' }],
        ['sms', { is: 'SMS', en: 'Text messages' }],
        ['postur', { is: 'Tölvupóstur', en: 'Email' }],
        ['meta', { is: 'Messenger eða Instagram', en: 'Messenger or Instagram' }],
        ['vefur', { is: 'Í gegnum vefsíðuna', en: 'Through the website' }],
        ['koma', { is: 'Koma við', en: 'In person' }]
      ] },
    { id: 'tol', gerd: 'fleiri', eitt: 'blad',
      texti: { is: 'Hvaða forrit notar þú í dag?', en: 'Which tools do you use today?' },
      hjalp: { is: 'Við byggjum á því sem þú ert nú þegar með. Veldu allt sem á við.', en: 'We build on what you already have. Pick all that apply.' },
      valkostir: [
        ['google', { is: 'Gmail eða Google dagatal', en: 'Gmail or Google Calendar' }],
        ['microsoft', { is: 'Outlook, Excel eða Teams', en: 'Outlook, Excel or Teams' }],
        ['bokunarkerfi', { is: 'Bókunarkerfi', en: 'A booking system' }, { is: 'Til dæmis Noona', en: 'For example, Noona' }],
        ['bokhaldskerfi', { is: 'Bókhaldskerfi', en: 'Accounting software' }],
        ['vefverslun', { is: 'Vefverslun', en: 'An online shop' }, { is: 'Shopify eða annað', en: 'Shopify or similar' }],
        ['meta', { is: 'Facebook eða Instagram', en: 'Facebook or Instagram' }],
        ['ai', { is: 'ChatGPT eða Claude', en: 'ChatGPT or Claude' }],
        ['blad', { is: 'Mest í höndunum', en: 'Mostly by hand' }, { is: 'Blað, penni og minnið', en: 'Pen, paper and memory' }]
      ] },
    { id: 'gervi', gerd: 'einn',
      texti: { is: 'Hefur þú prófað gervigreind, eins og ChatGPT eða Claude?', en: 'Have you tried AI, like ChatGPT or Claude?' },
      valkostir: [
        ['aldrei', { is: 'Aldrei', en: 'Never' }],
        ['sma', { is: 'Prófað smá', en: 'Tried it a little' }],
        ['oft', { is: 'Nota hana reglulega', en: 'I use it regularly' }]
      ] },
    { id: 'markmid', gerd: 'fleiri',
      texti: { is: 'Hvað myndir þú gera við tímann sem losnar?', en: 'What would you do with the time you get back?' },
      hjalp: { is: 'Veldu allt sem á við. Þetta er það sem skiptir máli.', en: 'Pick all that apply. This is what matters.' },
      valkostir: [
        ['fjolskylda', { is: 'Vera meira með fjölskyldunni', en: 'Spend more time with my family' }],
        ['aefingar', { is: 'Mæta á æfingar og leiki barnanna', en: 'Be at my kids’ practices and games' }],
        ['heima', { is: 'Vinna meira heima', en: 'Work from home more' }],
        ['hvild', { is: 'Hvílast og hreyfa mig', en: 'Rest and exercise' }],
        ['vaxa', { is: 'Byggja reksturinn upp', en: 'Grow the business' }, { is: 'Í stað þess að sitja yfir pappírsvinnu', en: 'Instead of being buried in paperwork' }],
        ['annad', { is: 'Sinna öðru sem skiptir mig máli', en: 'Do other things that matter to me' }]
      ] },
    { id: 'ord', gerd: 'texti',
      texti: { is: 'Ef þú gætir losnað við eitt verk strax á morgun, hvað væri það?', en: 'If you could get rid of one task tomorrow, what would it be?' },
      hjalp: { is: 'Valfrjálst. Skrifaðu það eins og þú myndir segja það.', en: 'Optional. Write it the way you would say it.' },
      ph: { is: 'Til dæmis: að elta greiðslur um mánaðamót', en: 'For example: chasing payments at the end of the month' } }
  ];

  /* Markmiðin sem listi á niðurstöðunni, í annarri persónu */
  var MARKMID_SETNING = {
    fjolskylda: { is: 'Vera meira með fjölskyldunni', en: 'Spend more time with your family' },
    aefingar: { is: 'Mæta á æfingar og leiki barnanna', en: 'Be at your kids’ practices and games' },
    heima: { is: 'Vinna meira heima', en: 'Work from home more' },
    hvild: { is: 'Hvílast og hreyfa þig', en: 'Rest and exercise' },
    vaxa: { is: 'Byggja reksturinn upp', en: 'Grow the business' },
    annad: { is: 'Sinna öðru sem skiptir þig máli', en: 'Do other things that matter to you' }
  };
  var HVENAER_SETNING = {
    kvold: { is: 'Á kvöldin, eftir að börnin sofna', en: 'In the evening, after the kids are asleep' },
    helgar: { is: 'Um helgar', en: 'At the weekend' },
    morgnar: { is: 'Snemma á morgnana', en: 'Early in the morning' },
    daginn: { is: 'Inn á milli á daginn', en: 'Here and there during the day' },
    alltaf: { is: 'Smá í einu, alla daga', en: 'A little every day' }
  };

  /* ---------- Það sem við myndum gera ----------
     Hvert verk: flokkur, titill, hvað það þýðir og (valfrjálst) setning sem
     tengist forritunum eða svörunum. Engar tölur eru fundnar upp hér. */
  function hefur(listi, id) { return (listi || []).indexOf(id) > -1; }
  var RAD = {
    reikningar: { flokkur: { is: 'Reikningar', en: 'Invoices' },
      titill: { is: 'Reikningar sem fara sjálfir út', en: 'Invoices that send themselves' },
      hvad: { is: 'Reikningurinn verður til þegar verki lýkur eða í byrjun mánaðar og fer sjálfur til viðskiptavinarins. Þú þarft ekki að setjast niður á kvöldin til að búa hann til.', en: 'The invoice is created when a job is done, or at the start of the month, and goes to the customer on its own. You don’t have to sit down in the evening to put it together.' },
      med: function (s) { return hefur(s.tol, 'bokhaldskerfi') ? { is: 'Mörg bókhaldskerfi geta þetta nú þegar. Við skoðum hvað þitt kerfi býður upp á.', en: 'Many accounting systems can already do this. We’ll look at what yours offers.' } : null; } },
    innheimta: { flokkur: { is: 'Innheimta', en: 'Payments' },
      titill: { is: 'Áminningar sem fara sjálfar', en: 'Reminders that go out by themselves' },
      hvad: { is: 'Ef reikningur er ógreiddur fer kurteis áminning út á réttum tíma. Þú hættir að halda utan um hver skuldar hvað.', en: 'If an invoice is unpaid, a polite reminder goes out at the right time. You no longer have to keep track of who owes what.' },
      med: function (s) { return hefur(s.tol, 'bokhaldskerfi') ? { is: 'Þetta má oft stilla beint í bókhaldskerfinu þínu.', en: 'This can often be set up right in your accounting system.' } : null; } },
    tilbod: { flokkur: { is: 'Tilboð', en: 'Quotes' },
      titill: { is: 'Tilboð á nokkrum mínútum, ekki heilu kvöldi', en: 'Quotes in minutes, not a whole evening' },
      hvad: { is: 'Þú skrifar nokkra punkta eftir símtalið eða heimsóknina. Gervigreindin gerir úr þeim snyrtilegt tilboð eftir þínu sniði og þú ferð yfir verðin áður en það fer út.', en: 'You jot down a few notes after the call or visit. AI turns them into a tidy quote in your own format, and you check the prices before it goes out.' },
      med: function (s) { return hefur(s.tol, 'ai') ? { is: 'Þú notar nú þegar gervigreind, svo þetta er stutt skref.', en: 'You already use AI, so this is a small step.' } : null; } },
    bokanir: { flokkur: { is: 'Bókanir', en: 'Bookings' },
      titill: { is: 'Fólk bókar sjálft, án símtals', en: 'Customers book on their own, no phone call needed' },
      hvad: { is: 'Viðskiptavinir sjá lausa tíma og bóka sjálfir, líka á kvöldin. Staðfesting fer sjálfkrafa og tíminn lendir beint í dagatalinu þínu.', en: 'Customers see the free slots and book on their own, evenings too. The confirmation goes out automatically and the appointment lands straight in your calendar.' },
      med: function (s) {
        if (hefur(s.tol, 'bokunarkerfi')) return { is: 'Þú ert nú þegar með bókunarkerfi. Við hjálpum þér að nýta það til fulls.', en: 'You already have a booking system. We’ll help you get the most out of it.' };
        if (hefur(s.tol, 'google')) return { is: 'Þetta má gera með Google dagatalinu sem þú notar nú þegar.', en: 'This can be done with the Google Calendar you already use.' };
        return null;
      } },
    spurningar: { flokkur: { is: 'Skilaboð', en: 'Messages' },
      titill: { is: 'Sömu spurningunum svarað sjálfkrafa', en: 'The same questions answered automatically' },
      hvad: { is: 'Verð, opnunartími og algengustu spurningarnar: svörin eru skrifuð einu sinni og fara sjálf út í skilaboðum og tölvupósti. Ef spurt er um lausa tíma fylgir hlekkur á bókun. Þú svarar bara því sem þarf virkilega á þér að halda.', en: 'Prices, opening hours and the most common questions: the answers are written once and go out on their own in messages and email. If someone asks about free slots, the reply includes a booking link. You only answer what really needs you.' },
      med: function (s) { return (hefur(s.samband, 'meta') || hefur(s.tol, 'meta')) ? { is: 'Á Messenger og Instagram er hægt að setja upp sjálfvirk svör án aukakostnaðar.', en: 'Messenger and Instagram let you set up automatic replies at no extra cost.' } : null; } },
    postur: { flokkur: { is: 'Tölvupóstur', en: 'Email' },
      titill: { is: 'Innhólf sem flokkar sig sjálft', en: 'An inbox that sorts itself' },
      hvad: { is: 'Reikningar, tilkynningar og fréttabréf fara sjálf í sínar möppur, vistuð svör eru tilbúin og gervigreindin skrifar fyrsta uppkastið. Þú lest yfir og sendir.', en: 'Invoices, notifications and newsletters go into their own folders, saved replies are ready to use, and AI writes a first draft of each reply. You read it over and send it.' },
      med: function (s) {
        if (hefur(s.tol, 'google')) return { is: 'Þetta virkar í Gmail sem þú notar nú þegar.', en: 'This works in the Gmail you already use.' };
        if (hefur(s.tol, 'microsoft')) return { is: 'Þetta virkar í Outlook sem þú notar nú þegar.', en: 'This works in the Outlook you already use.' };
        return null;
      } },
    samfelag: { flokkur: { is: 'Samfélagsmiðlar', en: 'Social media' },
      titill: { is: 'Færslur vikunnar í einni lotu', en: 'The week’s posts in one sitting' },
      hvad: { is: 'Hugmyndir, textar og tímasetningar fyrir alla vikuna, allt í einu. Færslurnar birtast sjálfar á réttum tíma, svo þú þarft ekki að hugsa um samfélagsmiðla á hverjum degi.', en: 'Ideas, captions and scheduling, all done in one go. The posts go out by themselves at the right time, so you don’t have to think about social media every day.' },
      med: function (s) { return hefur(s.tol, 'meta') ? { is: 'Meta Business Suite er ókeypis og getur tímasett færslur á Facebook og Instagram.', en: 'Meta Business Suite is free and can schedule your Facebook and Instagram posts.' } : null; } },
    vaktir: { flokkur: { is: 'Starfsfólk', en: 'Staff' },
      titill: { is: 'Vaktaplan sem allir sjá', en: 'A shift schedule everyone can see' },
      hvad: { is: 'Vaktir á einum sameiginlegum stað. Starfsfólk sér sínar vaktir og getur óskað eftir skiptum án þess að hringja í þig á kvöldin.', en: 'Shifts in one shared place. Your staff see their own shifts and can ask to swap without calling you in the evening.' },
      med: function (s) {
        if (hefur(s.tol, 'google')) return { is: 'Sameiginlegt Google dagatal dugar oft vel.', en: 'A shared Google Calendar is often enough.' };
        if (hefur(s.tol, 'microsoft')) return { is: 'Teams eða sameiginlegt Outlook dagatal dugar oft vel.', en: 'Teams or a shared Outlook calendar is often enough.' };
        return null;
      } },
    bokhald: { flokkur: { is: 'Bókhald', en: 'Bookkeeping' },
      titill: { is: 'Kvittanir beint úr símanum', en: 'Receipts straight from your phone' },
      hvad: { is: 'Þú tekur mynd af kvittuninni um leið og þú færð hana. Hún fer sjálf á réttan stað. Enginn skókassi fullur af kvittunum um mánaðamót.', en: 'You take a photo of the receipt as soon as you get it, and it goes to the right place on its own. No shoebox full of receipts at the end of the month.' },
      med: function (s) { return hefur(s.tol, 'bokhaldskerfi') ? { is: 'Mörg bókhaldskerfi taka við mynd beint úr símanum.', en: 'Many accounting systems accept photos straight from your phone.' } : null; } },
    yfirlit: { flokkur: { is: 'Tölur', en: 'Numbers' },
      titill: { is: 'Tölurnar uppfærast sjálfar', en: 'Your numbers update themselves' },
      hvad: { is: 'Sala, bókanir og fyrirspurnir safnast sjálfkrafa í eitt yfirlit. Þú sérð hvernig gengur á einum stað, án þess að taka saman tölur.', en: 'Sales, bookings and enquiries are pulled together automatically into one overview. You see how things are going at a glance, without adding up numbers.' },
      med: function (s) {
        if (hefur(s.tol, 'google')) return { is: 'Google Sheets dugar oft vel í þetta.', en: 'Google Sheets is often enough for this.' };
        if (hefur(s.tol, 'microsoft')) return { is: 'Excel dugar oft vel í þetta.', en: 'Excel is often enough for this.' };
        return null;
      } }
  };
  var GERVI_KORT = { flokkur: { is: 'Fyrstu skrefin', en: 'First steps' },
    titill: { is: 'Gervigreind sem aðstoðarmaður', en: 'AI as your assistant' },
    hvad: { is: 'Gervigreind er eins og aðstoðarmaður sem skrifar, flokkar og útskýrir. Þú þarft ekkert að kunna fyrir fram. Við sýnum þér hvernig þú talar við hana um þinn rekstur.', en: 'AI is like an assistant that writes, sorts and explains. You don’t need to know anything about it first. We’ll show you how to talk to it about your business.' } };

  /* ---------- Orð á síðunni ---------- */
  var ORD = {
    afram: { is: 'Áfram', en: 'Next' },
    sjaNidurstodu: { is: 'Sjá hvað við getum gert', en: 'See what we can do' },
    sleppa: { is: 'Sleppa', en: 'Skip' },
    tilBaka: { is: '← Til baka', en: '← Back' },
    af: { is: ' af ', en: ' of ' },
    framvinda: { is: 'Framvinda', en: 'Progress' },
    klstViku: { is: 'klst. á viku', en: 'hours a week' },
    badge: { is: 'Þitt yfirlit', en: 'Your overview' },
    h1: { is: 'Þetta getum við <em>tekið af þér.</em>', en: 'This is what we can <em>take off your hands.</em>' },
    samtalsMerki: { is: 'Í þessi verk fara í dag', en: 'Right now, these tasks take you' },
    samtalsSkyring: { is: 'Samkvæmt þínu eigin mati. Þetta er tíminn sem við viljum gefa þér til baka.', en: 'By your own estimate. This is the time we want to give back to you.' },
    verkFjoldi: { is: 'verk sem tölvan getur tekið við', en: 'tasks the computer can take over' },
    verkEitt: { is: 'verk sem tölvan getur tekið við', en: 'task the computer can take over' },
    oftast: { is: 'Oftast', en: 'Usually' },
    markmidInn: { is: 'Þetta er það sem þú vilt gera við tímann sem losnar. Það er markmiðið okkar líka.', en: 'This is what you want to do with the time you get back. That is our goal too.' },
    thuSkrifadir: { is: 'Þú skrifaðir', en: 'You wrote' },
    tokumMed: { is: 'Við tökum það sérstaklega með í tilboðið.', en: 'We’ll make sure the quote covers it.' },
    listiH: { is: 'Þetta myndum við taka af þér', en: 'This is what we would take off your hands' },
    fyrirsognSkyring: { is: 'Þetta er tíminn sem verkin taka þig í dag, samkvæmt þínum svörum.', en: 'That is the time these tasks take you today, by your own answers.' },
    adstodStutt: { is: 'Þú nærð í okkur allan sólarhringinn ef eitthvað kemur upp.', en: 'You can reach us 24/7 if anything comes up.' },
    takkTilbod: { is: function (n, s) { return 'Takk! Við förum yfir þetta og höfum samband' + (n ? ' á ' + n : '') + (n && s ? ' eða' : '') + (s ? ' í síma ' + s : '') + ' fljótlega.'; }, en: function (n, s) { return 'Thank you! We\u2019ll go through this and get in touch' + (n ? ' at ' + n : '') + (n && s ? ' or' : '') + (s ? ' on ' + s : '') + ' soon.'; } },
    thuSagdir: { is: 'Tekur þig í dag: ', en: 'Takes you today: ' },
    mest: { is: 'Tekur mestan tíma hjá þér', en: 'Takes you the most time' },
    pepH: { is: 'Við erum hér til að létta þér lífið', en: 'We are here to make your life better' },
    pepP: { is: 'Tæknin er til staðar svo þú hafir tíma fyrir það sem skiptir máli. Þú þarft ekki að kunna neitt fyrir fram og þú þarft ekki að finna út úr þessu á eigin spýtur. Við tökum eitt skref í einu, með þér.', en: 'Technology is there to give you time for what matters. You don’t need to know anything about it first, and you don’t have to figure it out on your own. We take it one step at a time, with you.' },
    adstod: { is: 'Þú nærð í okkur allan sólarhringinn ef eitthvað fer úrskeiðis, þarf að laga eða þig vantar bara hjálp með hvað sem er.', en: 'You can reach us 24/7 if something goes wrong, needs fixing, or you just want help with anything.' },
    loford: { is: 'Við setjum allt upp fyrir þig og kennum þér að nota gervigreind til að viðhalda og framkvæma hlutina.', en: 'We set everything up for you and teach you to use AI to keep things running and get things done.' },
    skrefH: { is: 'Svona gengur þetta fyrir sig', en: 'How it works' },
    skref: [
      [{ is: 'Þú færð tilboð', en: 'You get a quote' }, { is: 'Við förum yfir svörin þín og sendum þér tilboð í það sem skiptir þig mestu.', en: 'We go through your answers and send you a quote for what matters most to you.' }],
      [{ is: 'Við setjum þetta upp með þér', en: 'We set it up with you' }, { is: 'Í forritunum sem þú notar nú þegar, eftir því sem hægt er.', en: 'In the tools you already use, wherever possible.' }],
      [{ is: 'Þú lærir á það í leiðinni', en: 'You learn as we go' }, { is: 'Við kennum þér á allt, á þínum hraða, svo þú skiljir hvað gerist og getir breytt því seinna.', en: 'We teach you everything at your own pace, so you understand how it works and can change it yourself later.' }]
    ],
    ctaH: { is: 'Viltu fá tilboð í þetta?', en: 'Would you like a quote for this?' },
    ctaP: { is: 'Tilboðið nær yfir uppsetningu og kennslu. Það kostar ekkert að spyrja og þú skuldbindur þig ekki til neins.', en: 'The quote covers setup and training. It costs nothing to ask, and you’re not committing to anything.' },
    ctaHn: { is: 'Fá tilboð í þetta', en: 'Get a quote for this' },
    nafn: { is: 'Nafn', en: 'Name' },
    netfang: { is: 'Netfang', en: 'Email' },
    simi: { is: 'Sími (valfrjálst)', en: 'Phone (optional)' },
    annad: { is: 'Eitthvað sem við ættum að vita? (valfrjálst)', en: 'Anything we should know? (optional)' },
    nafnPh: { is: 'Nafnið þitt', en: 'Your name' },
    netfangPh: { is: 'netfang@example.is', en: 'you@example.com' },
    annadPh: { is: 'Til dæmis hvenær best er að ná í þig', en: 'For example, the best time to reach you' },
    senda: { is: 'Senda beiðni', en: 'Send request' },
    sendir: { is: 'Sendi…', en: 'Sending…' },
    takk: { is: 'Takk! Við förum yfir svörin þín og heyrum í þér fljótlega.', en: 'Thank you! We will go through your answers and get back to you soon.' },
    villa: { is: 'Settu inn nafnið þitt og gilt netfang.', en: 'Please add your name and a valid email.' },
    netvilla: { is: 'Ekki tókst að senda. Prófaðu aftur eða sendu línu á tveir@tveir.is.', en: 'It could not be sent. Try again or drop us a line at tveir@tveir.is.' },
    tengMerki: { is: 'Áður en við byrjum', en: 'Before we start' },
    tengH: { is: 'Hvernig náum við í þig?', en: 'How can we reach you?' },
    tengHjalp: { is: 'Svo við getum farið yfir svörin þín og haft samband ef við getum hjálpað.', en: 'So we can go through your answers and get in touch if we can help.' },
    tengAfram: { is: 'Áfram í spurningarnar', en: 'Continue to the questions' },
    nafnValfrjalst: { is: 'Nafn (valfrjálst)', en: 'Name (optional)' },
    simiNr: { is: 'Símanúmer', en: 'Phone number' },
    simiPh: { is: 'Til dæmis 555 1234', en: 'For example +354 555 1234' },
    villaNetfang: { is: 'Settu inn gilt netfang.', en: 'Please enter a valid email.' },
    villaSimi: { is: 'Settu inn gilt símanúmer.', en: 'Please enter a valid phone number.' },
    villaBaedi: { is: 'Settu inn gilt netfang og símanúmer.', en: 'Please enter a valid email and phone number.' },
    hofumSamband: { is: function (n, s) { return 'Við höfum samband' + (n ? ' á ' + n : '') + (n && s ? ' eða' : '') + (s ? ' í síma ' + s : '') + '.'; }, en: function (n, s) { return 'We\u2019ll get in touch' + (n ? ' at ' + n : '') + (n && s ? ' or' : '') + (s ? ' on ' + s : '') + '.'; } },
    einkalif: { is: 'Við geymum svörin þín og samskiptaupplýsingarnar til að geta haft samband við þig. Við notum þau ekki í neitt annað.', en: 'We store your answers and contact details so we can get back to you. We don’t use them for anything else.' },
    aftur: { is: 'Byrja upp á nýtt', en: 'Start again' },
    sjaAftur: { is: 'Sjá yfirlitið mitt aftur', en: 'See my overview again' },
    gildra: { is: 'Ekki fylla þetta út', en: 'Do not fill this in' }
  };

  /* ---------- Staðan ---------- */
  var st = { i: -1, svor: {} };
  function geyma() { try { localStorage.setItem(LYKILL, JSON.stringify(st.svor)); } catch (e) { /* einkagluggi */ } }
  function saekja() {
    try { var s = JSON.parse(localStorage.getItem(LYKILL) || 'null'); return s && typeof s === 'object' ? s : null; } catch (e) { return null; }
  }
  function klaradi(s) { return !!(s && s.tengilidur && s.tengilidur.netfang && Array.isArray(s.verk) && s.verk.length && Array.isArray(s.markmid) && s.markmid.length); }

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
  function syna(born, fokus) {
    while (svid.firstChild) svid.removeChild(svid.firstChild);
    svid.classList.add('ef--i-gangi');
    var inn = h('div', { 'class': 'ef-svaedi' + (kyrrt ? '' : ' ef-inn') }, born);
    svid.appendChild(inn);
    if (fokus !== false) {
      var f = svid.querySelector('h1, h2');
      if (f) { f.setAttribute('tabindex', '-1'); f.focus({ preventScroll: true }); }
      var topp = svid.getBoundingClientRect().top + window.scrollY - 90;
      if (window.scrollY > topp) window.scrollTo({ top: Math.max(0, topp), behavior: kyrrt ? 'auto' : 'smooth' });
    }
  }

  /* ---------- Tími: bara út frá því sem fólk sló inn ---------- */
  function samtals(svor) {
    var lo = 0, hi = 0, opid = false, n = 0;
    (svor.verk || []).forEach(function (v) {
      var t = timabil((svor.klst || {})[v]);
      if (!t) return;
      n++; lo += t[0];
      if (t[1] === null) opid = true; else hi += t[1];
    });
    return n ? { lo: lo, hi: opid ? null : hi } : null;
  }
  /* „2 til 4“, „allt að 1“, „að minnsta kosti 8“ */
  function bil(lo, hi) {
    var en = enska();
    if (hi === null) return (en ? 'at least ' : 'að minnsta kosti ') + lo;
    if (lo === 0) return (en ? 'up to ' : 'allt að ') + hi;
    if (lo === hi) return String(lo);
    return lo + (en ? ' to ' : ' til ') + hi;
  }
  /* Sama og bil() en skipt í [forskeyti, tala] fyrir stóru töluna */
  function bilHlutar(lo, hi) {
    var en = enska();
    if (hi === null) return [en ? 'at least' : 'að minnsta kosti', String(lo)];
    if (lo === 0) return [en ? 'up to' : 'allt að', String(hi)];
    if (lo === hi) return ['', String(lo)];
    return ['', lo + (en ? ' to ' : ' til ') + hi];
  }
  function klstOrd(hi) { return enska() ? (hi === 1 ? 'hour a week' : 'hours a week') : 'klst. á viku'; }
  function vaegi(svor, v) { var t = timabil((svor.klst || {})[v]); return t ? (t[1] === null ? 100 : t[0] + t[1]) : 0; }

  /* ---------- Framvinda og stjórnhnappar ---------- */
  function framvinda(i) {
    return h('div', { 'class': 'ef-framvinda' }, [
      h('div', { 'class': 'ef-framvinda__lina', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(SPURNINGAR.length), 'aria-valuenow': String(i + 1), 'aria-label': T(ORD.framvinda) }, [
        h('i', { style: 'width:' + Math.round(((i + 1) / SPURNINGAR.length) * 100) + '%' })
      ]),
      h('span', { 'class': 'ef-framvinda__tala', texti: (i + 1) + T(ORD.af) + SPURNINGAR.length })
    ]);
  }
  function stjorn(i, afram, auka) {
    var til = h('button', { type: 'button', 'class': 'ef-til-baka', texti: T(ORD.tilBaka) });
    til.addEventListener('click', function () { if (i > 0) spurning(fyrri(i)); else tengilidurSkref(); });
    return h('div', { 'class': 'ef-stjorn' }, [til, h('div', { 'class': 'ef-stjorn__haegri' }, [auka, afram])]);
  }
  /* Spurningar sem eiga ekki við (t.d. starfsmannafjöldi án reksturs) hoppast yfir */
  function synileg(i) { var s = SPURNINGAR[i]; return !s.synd || s.synd(st.svor); }
  function naest(i) {
    geyma();
    var j = i + 1;
    while (j < SPURNINGAR.length && !synileg(j)) { delete st.svor[SPURNINGAR[j].id]; j++; }
    if (j < SPURNINGAR.length) spurning(j); else nidurstada(undefined, true);
  }
  function fyrri(i) { var j = i - 1; while (j > 0 && !synileg(j)) j--; return j; }

  /* ---------- Ein spurning ---------- */
  function spurning(i, fokus) {
    st.i = i;
    var s = SPURNINGAR[i];
    if (s.gerd === 'timar') return spurningTimar(i, s, fokus);
    if (s.gerd === 'texti') return spurningTexti(i, s, fokus);

    var fleiri = s.gerd === 'fleiri';
    var valid = fleiri ? (Array.isArray(st.svor[s.id]) ? st.svor[s.id].slice() : []) : st.svor[s.id];
    var afram = h('button', { type: 'button', 'class': 'btn btn--lg', texti: T(ORD.afram) });
    function uppfaeraAfram() { afram.disabled = fleiri ? !valid.length : !valid; }
    afram.addEventListener('click', function () { if (!afram.disabled) { st.svor[s.id] = fleiri ? valid.slice() : valid; naest(i); } });

    var listi = h('ul', {
      'class': 'ef-valkostir' + (fleiri ? ' ef-valkostir--fleiri' : '') + (s.valkostir.length <= 5 ? ' ef-valkostir--einn' : ''),
      'aria-labelledby': 'ef-s'
    }, s.valkostir.map(function (v) {
      var a = fleiri ? valid.indexOf(v[0]) > -1 : valid === v[0];
      var hn = h('button', { type: 'button', 'class': 'ef-val', 'data-val': v[0], 'aria-pressed': String(a) }, [
        h('span', { 'class': 'ef-val__merki', 'aria-hidden': 'true' }),
        h('span', { 'class': 'ef-val__texti' }, [T(v[1]), v[2] ? h('small', { texti: T(v[2]) }) : null])
      ]);
      hn.addEventListener('click', function () {
        if (fleiri) {
          var k = valid.indexOf(v[0]);
          if (k > -1) valid.splice(k, 1);
          else {
            /* Valkostur sem útilokar hina (t.d. „Mest í höndunum“) */
            if (s.eitt && v[0] === s.eitt) valid = [];
            else if (s.eitt) valid = valid.filter(function (x) { return x !== s.eitt; });
            valid.push(v[0]);
          }
          listi.querySelectorAll('.ef-val').forEach(function (b) { b.setAttribute('aria-pressed', String(valid.indexOf(b.getAttribute('data-val')) > -1)); });
          st.svor[s.id] = valid.slice();
          uppfaeraAfram();
        } else {
          valid = v[0];
          listi.querySelectorAll('.ef-val').forEach(function (b) { b.setAttribute('aria-pressed', String(b === hn)); });
          uppfaeraAfram();
          /* Einn valkostur: áfram sjálfkrafa eftir andartak */
          setTimeout(function () { if (st.i === i && valid === v[0]) { st.svor[s.id] = valid; naest(i); } }, kyrrt ? 0 : 280);
        }
      });
      return h('li', {}, [hn]);
    }));
    uppfaeraAfram();

    syna([
      framvinda(i),
      h('div', { 'class': 'ef-spurning' }, [
        h('h1', { id: 'ef-s', texti: T(s.texti) }),
        s.hjalp ? h('p', { 'class': 'ef-hjalp', texti: T(s.hjalp) }) : null,
        listi
      ]),
      /* Einn valkostur fer sjálfkrafa áfram; Áfram sést bara ef búið er að svara (eftir Til baka) */
      stjorn(i, fleiri || st.svor[s.id] ? afram : null, null)
    ], fokus);
  }

  /* Tími á hvert valið verk: ein röð af hnöppum á hvert verk */
  function spurningTimar(i, s, fokus) {
    var rod0 = VERK.map(function (x) { return x[0]; });
    var verk = (st.svor.verk || []).slice().sort(function (a, b) { return rod0.indexOf(a) - rod0.indexOf(b); });
    if (!verk.length) return spurning(i - 1, fokus);
    var klst = {};
    verk.forEach(function (v) { var gamalt = (st.svor.klst || {})[v]; if (timabil(gamalt)) klst[v] = gamalt; });
    var afram = h('button', { type: 'button', 'class': 'btn btn--lg', texti: T(ORD.afram) });
    function uppfaeraAfram() { afram.disabled = verk.some(function (v) { return !klst[v]; }); }
    afram.addEventListener('click', function () { if (!afram.disabled) { st.svor.klst = Object.assign({}, klst); naest(i); } });

    var radir = verk.map(function (v, j) {
      var merki = 'ef-t-' + j;
      var rod;
      var hopur = h('div', { 'class': 'ef-timar__val', role: 'group', 'aria-labelledby': merki }, TIMAR.map(function (t) {
        var b = h('button', { type: 'button', 'class': 'ef-flis', 'aria-pressed': String(klst[v] === t[0]), texti: T(t[1]) });
        b.addEventListener('click', function () {
          var fyrsta = !klst[v];
          klst[v] = t[0];
          hopur.querySelectorAll('.ef-flis').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
          st.svor.klst = Object.assign({}, klst);
          rod.classList.add('is-svarad');
          uppfaeraAfram();
          /* Fyrsta svar í röð: næsta röð sem vantar svar kemur í ljós */
          if (fyrsta && !kyrrt) {
            var naestaRod = svid.querySelector('.ef-timar__rod:not(.is-svarad)');
            if (naestaRod) naestaRod.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          }
        });
        return b;
      }));
      rod = h('li', { 'class': 'ef-timar__rod' + (klst[v] ? ' is-svarad' : '') }, [
        h('div', { 'class': 'ef-timar__haus' }, [
          h('span', { 'class': 'ef-timar__heiti', id: merki, texti: T(verkHeiti(v)) }),
          h('span', { 'class': 'ef-timar__eining', texti: T(ORD.klstViku) })
        ]),
        hopur
      ]);
      return rod;
    });
    uppfaeraAfram();

    syna([
      framvinda(i),
      h('div', { 'class': 'ef-spurning' }, [
        h('h1', { id: 'ef-s', texti: T(s.texti) }),
        h('p', { 'class': 'ef-hjalp', texti: T(s.hjalp) }),
        h('ul', { 'class': 'ef-timar' }, radir)
      ]),
      stjorn(i, afram, null)
    ], fokus);
  }

  /* Valfrjáls texti í lokin */
  function spurningTexti(i, s, fokus) {
    var svaedi = h('textarea', { id: 'ef-ord', 'class': 'ef-textasvar', rows: '3', maxlength: '400', placeholder: T(s.ph), 'aria-labelledby': 'ef-s', 'aria-describedby': 'ef-hj' });
    svaedi.value = typeof st.svor.ord === 'string' ? st.svor.ord : '';
    svaedi.addEventListener('input', function () { st.svor.ord = svaedi.value; geyma(); });
    var afram = h('button', { type: 'button', 'class': 'btn btn--lg', texti: T(ORD.sjaNidurstodu) });
    afram.addEventListener('click', function () { st.svor.ord = svaedi.value.trim(); naest(i); });
    var sleppa = h('button', { type: 'button', 'class': 'ef-sleppa', texti: T(ORD.sleppa) });
    sleppa.addEventListener('click', function () { st.svor.ord = ''; naest(i); });
    syna([
      framvinda(i),
      h('div', { 'class': 'ef-spurning' }, [
        h('h1', { id: 'ef-s', texti: T(s.texti) }),
        h('p', { 'class': 'ef-hjalp', id: 'ef-hj', texti: T(s.hjalp) }),
        svaedi
      ]),
      stjorn(i, afram, sleppa)
    ], fokus);
  }

  /* ---------- Niðurstaðan ---------- */
  function radLisi(svor) {
    var verk = (svor.verk || []).filter(function (v) { return RAD[v]; });
    /* Það sem tekur mestan tíma fyrst, samkvæmt þeirra eigin svörum */
    verk.sort(function (a, b) { return vaegi(svor, b) - vaegi(svor, a); });
    return verk;
  }

  function kort(rad, eig) {
    return h('li', { 'class': 'ef-kort' + (eig.mest ? ' ef-kort--fyrst' : '') }, [
      h('div', { 'class': 'ef-kort__efst' }, [
        h('span', { 'class': 'ef-kort__nr', 'aria-hidden': 'true' }),
        h('span', { 'class': 'ef-kort__flokkur', texti: T(rad.flokkur) }),
        eig.mest ? h('span', { 'class': 'ef-kort__byrja', texti: T(ORD.mest) }) : null
      ]),
      h('h3', { texti: T(rad.titill) }),
      h('p', { 'class': 'ef-kort__hvad', texti: T(rad.hvad) }),
      eig.med ? h('p', { 'class': 'ef-kort__med', texti: T(eig.med) }) : null,
      eig.timi ? h('p', { 'class': 'ef-kort__timi', texti: T(ORD.thuSagdir) + eig.timi }) : null
    ]);
  }

  /* Samantekt fyrir Tveir, alltaf á íslensku svo hún lesist eins í pósthólfinu */
  function samantekt(svor) {
    var ut = {};
    SPURNINGAR.forEach(function (s) {
      var gildi = svor[s.id];
      if (s.gerd === 'timar') {
        ut[TI(s.texti)] = (svor.verk || []).map(function (v) {
          var t = TIMAR.filter(function (x) { return x[0] === (svor.klst || {})[v]; })[0];
          return TI(verkHeiti(v)) + ': ' + (t ? TI(t[1]) + ' klst.' : '?');
        }).join('; ');
        return;
      }
      if (s.gerd === 'texti') { ut[TI(s.texti)] = (typeof gildi === 'string' && gildi.trim()) || '(sleppt)'; return; }
      var heiti = function (id) { var v = s.valkostir.filter(function (x) { return x[0] === id; })[0]; return v ? TI(v[1]) : id; };
      ut[TI(s.texti)] = Array.isArray(gildi) ? gildi.map(heiti).join(', ') : (gildi ? heiti(gildi) : '');
    });
    var sam = samtals(svor);
    if (sam) ut['Samtals á viku (þeirra mat)'] = (sam.hi === null ? 'að minnsta kosti ' + sam.lo : (sam.lo === 0 ? 'allt að ' + sam.hi : sam.lo + ' til ' + sam.hi)) + ' klst.';
    ut['Það sem við myndum gera'] = radLisi(svor).map(function (v) { return TI(RAD[v].titill); })
      .concat(svor.gervi === 'aldrei' ? [TI(GERVI_KORT.titill)] : []).join(' | ');
    return ut;
  }

  /* ---------- Sending til Tveir (Formspree) ----------
     gerd 'svor': sjálfkrafa þegar spurningunum lýkur.
     gerd 'tilbod': þegar ýtt er á Fá tilboð í þetta. */
  function sendaTilTveir(svor, gerd, skilabod) {
    var t = svor.tengilidur || {};
    var gogn = new FormData();
    gogn.append('nafn', t.nafn || '');
    gogn.append('netfang', t.netfang || '');
    gogn.append('simi', t.simi || '');
    gogn.append('_replyto', t.netfang || '');
    gogn.append('_gotcha', st.gildra || '');
    gogn.append('_subject', gerd === 'tilbod' ? 'Einfalda: beiðni um tilboð af tveir.is' : 'Einfalda: ný svör af tveir.is');
    gogn.append('gerd', gerd === 'tilbod' ? 'BEIÐNI UM TILBOÐ' : 'Svör (ekki enn beðið um tilboð)');
    gogn.append('tungumal', enska() ? 'enska' : 'íslenska');
    if (gerd === 'tilbod') gogn.append('skilabod', skilabod || '');
    var sam = samantekt(svor); Object.keys(sam).forEach(function (k) { gogn.append(k, sam[k]); });
    return fetch(FORMSPREE, { method: 'POST', body: gogn, headers: { Accept: 'application/json' } })
      .then(function (svar) { if (!svar.ok) throw new Error('villa'); return svar; });
  }

  /* ---------- Fyrsta skrefið: netfang og sími ---------- */
  function gildNetfang(x) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(x); }
  /* Íslenskt (7 tölustafir) eða erlent númer; bil, punktar, svigar og bandstrik leyfð */
  function gildurSimi(x) { var hreint = x.replace(/[\s().-]/g, ''); return /^\+?\d{7,15}$/.test(hreint); }

  function tengilidurSkref(fokus) {
    st.i = -2;
    var t = st.svor.tengilidur || {};
    var nafn = h('input', { type: 'text', name: 'nafn', id: 'ef-nafn', autocomplete: 'name', placeholder: T(ORD.nafnPh), maxlength: '120' });
    var netfang = h('input', { type: 'email', name: 'netfang', id: 'ef-netfang', autocomplete: 'email', inputmode: 'email', placeholder: T(ORD.netfangPh), required: true, maxlength: '160', 'aria-describedby': 'ef-t-stada' });
    var simi = h('input', { type: 'tel', name: 'simi', id: 'ef-simi', autocomplete: 'tel', inputmode: 'tel', placeholder: T(ORD.simiPh), required: true, maxlength: '40', 'aria-describedby': 'ef-t-stada' });
    var gildra = h('input', { type: 'text', name: '_gotcha', tabindex: '-1', autocomplete: 'off' });
    nafn.value = t.nafn || ''; netfang.value = t.netfang || ''; simi.value = t.simi || '';
    function vista() { st.svor.tengilidur = { nafn: nafn.value.trim(), netfang: netfang.value.trim(), simi: simi.value.trim() }; geyma(); }
    [nafn, netfang, simi].forEach(function (x) { x.addEventListener('input', vista); });
    var stada = h('p', { 'class': 'ef-form__stada ef-form__stada--villa', id: 'ef-t-stada', role: 'status', 'aria-live': 'polite', hidden: true });
    var afram = h('button', { type: 'submit', 'class': 'btn btn--lg', texti: T(ORD.tengAfram) });
    var form = h('form', { 'class': 'ef-form ef-form--tengilidur', novalidate: true }, [
      h('label', { 'class': 'ef-form__heil', 'for': 'ef-nafn' }, [h('span', { texti: T(ORD.nafnValfrjalst) }), nafn]),
      h('label', { 'for': 'ef-netfang' }, [h('span', { texti: T(ORD.netfang) }), netfang]),
      h('label', { 'for': 'ef-simi' }, [h('span', { texti: T(ORD.simiNr) }), simi]),
      h('div', { 'class': 'hp', 'aria-hidden': 'true' }, [h('label', {}, [T(ORD.gildra), gildra])]),
      stada,
      h('div', { 'class': 'ef-form__heil' }, [afram])
    ]);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nt = netfang.value.trim(), sm = simi.value.trim();
      var okN = gildNetfang(nt), okS = gildurSimi(sm);
      netfang.setAttribute('aria-invalid', String(!okN));
      simi.setAttribute('aria-invalid', String(!okS));
      if (!okN || !okS) {
        stada.textContent = !okN && !okS ? T(ORD.villaBaedi) : (!okN ? T(ORD.villaNetfang) : T(ORD.villaSimi));
        stada.hidden = false;
        (okN ? simi : netfang).focus();
        return;
      }
      vista();
      st.gildra = gildra.value;
      st.sentSvor = false;
      spurning(0);
    });
    syna([
      h('p', { 'class': 'ef-merki', texti: T(ORD.tengMerki) }),
      h('div', { 'class': 'ef-spurning' }, [
        h('h1', { id: 'ef-s', texti: T(ORD.tengH) }),
        h('p', { 'class': 'ef-hjalp', texti: T(ORD.tengHjalp) })
      ]),
      form,
      h('p', { 'class': 'ef-smatt', texti: T(ORD.einkalif) })
    ], fokus);
  }

  /* Ein skýr setning á hvert atriði: hvað það þýðir fyrir þig */
  var FYRIR = {
    reikningar: { is: 'Þú þarft ekki lengur að setjast niður á kvöldin til að búa til reikninga.', en: 'You no longer sit down in the evening to make invoices.' },
    innheimta: { is: 'Þú þarft ekki lengur að muna hver skuldar hvað eða elta greiðslur.', en: 'You no longer have to remember who owes what or chase payments.' },
    tilbod: { is: 'Þú skrifar nokkra punkta og tilboðið er tilbúið til að senda.', en: 'You jot down a few notes and the quote is ready to send.' },
    bokanir: { is: 'Þú hættir að svara í síma til að finna lausan tíma.', en: 'You stop answering the phone to find a free slot.' },
    spurningar: { is: 'Þú svarar bara því sem þarf virkilega á þér að halda.', en: 'You only answer what really needs you.' },
    postur: { is: 'Í innhólfinu er bara það sem þú þarft að svara og svörin eru tilbúin.', en: 'Your inbox only holds what you need to answer, with replies ready to go.' },
    samfelag: { is: 'Þú þarft ekki að hugsa um samfélagsmiðla á hverjum degi.', en: 'You don\u2019t have to think about social media every day.' },
    vaktir: { is: 'Starfsfólkið sér vaktirnar sínar án þess að hringja í þig.', en: 'Your staff see their shifts without calling you.' },
    bokhald: { is: 'Enginn bunki af kvittunum um mánaðamót.', en: 'No pile of receipts at the end of the month.' },
    yfirlit: { is: 'Þú sérð hvernig gengur á einum stað, án þess að taka saman tölur.', en: 'You see how things are going in one place, without adding up numbers.' },
    gervi: { is: 'Við kennum þér að nota hana í daglegu starfi, skref fyrir skref.', en: 'We teach you to use it in your daily work, step by step.' }
  };

  /* Fyrirsögnin: tíminn sem verkin taka í dag, eftir þeirra eigin svörum */
  function fyrirsogn(sam) {
    var en = enska();
    if (!sam) return en ? 'This is what we can take off your hands.' : 'Þetta getum við tekið af þér.';
    var tala;
    if (sam.hi === null) tala = en ? sam.lo + ' or more hours' : sam.lo + ' klst. eða meira';
    else if (sam.lo === 0) tala = en ? 'up to ' + sam.hi + (sam.hi === 1 ? ' hour' : ' hours') : 'allt að ' + sam.hi + ' klst.';
    else if (sam.lo === sam.hi) tala = en ? sam.lo + ' hours' : sam.lo + ' klst.';
    else tala = en ? sam.lo + ' to ' + sam.hi + ' hours' : sam.lo + ' til ' + sam.hi + ' klst.';
    return en ? 'You could get <em>' + tala + '</em> a week back.' : 'Þú gætir fengið <em>' + tala + '</em> á viku til baka.';
  }

  /* Takkinn í lokin: einn smellur sendir beiðni um tilboð */
  function tilbodTakki(svor) {
    var t = svor.tengilidur || {};
    var stada = h('p', { 'class': 'ef-form__stada', role: 'status', 'aria-live': 'polite', hidden: true });
    var senda = h('button', { type: 'button', 'class': 'btn btn--lg ef-tilbod__takki', texti: T(ORD.ctaHn) });
    var svaedi = h('div', { 'class': 'ef-tilbod' }, [senda, stada]);
    function birta(texti, gerd) { stada.textContent = texti; stada.className = 'ef-form__stada ef-form__stada--' + gerd; stada.hidden = false; }
    function buid() { senda.hidden = true; birta(T(ORD.takkTilbod)(t.netfang, t.simi), 'takk'); }
    if (st.tilbodSent) buid();
    senda.addEventListener('click', function () {
      if (senda.disabled || st.tilbodSent) return;
      senda.disabled = true; senda.textContent = T(ORD.sendir);
      st.tilbodSendir = true;
      stada.hidden = true; stada.textContent = '';
      sendaTilTveir(svor, 'tilbod', '')
        .then(function () {
          st.tilbodSendir = false; st.tilbodSent = true;
          buid(); stada.setAttribute('tabindex', '-1'); stada.focus();
          try { if (window.gtag) window.gtag('event', 'einfalda_tilbod'); } catch (er) { /* ekkert */ }
        })
        .catch(function () { st.tilbodSendir = false; birta(T(ORD.netvilla), 'villa'); senda.disabled = false; senda.textContent = T(ORD.ctaHn); });
    });
    return svaedi;
  }

  /* nytt: true þegar spurningunum var að ljúka (þá fara svörin sjálfkrafa til Tveir) */
  function nidurstada(fokus, nytt) {
    st.i = SPURNINGAR.length;
    var svor = st.svor;
    var verk = radLisi(svor);
    var sam = samtals(svor);

    var atridi = verk.map(function (v) {
      var t = timabil((svor.klst || {})[v]);
      return { titill: RAD[v].titill, fyrir: FYRIR[v], timi: t ? bil(t[0], t[1]) + ' ' + klstOrd(t[1]) : null };
    });
    if (svor.gervi === 'aldrei') atridi.push({ titill: GERVI_KORT.titill, fyrir: FYRIR.gervi, timi: null });

    var listi = h('ol', { 'class': 'ef-skyrsla' }, atridi.map(function (a, n) {
      return h('li', { 'class': 'ef-skyrsla__atridi' }, [
        h('span', { 'class': 'ef-skyrsla__nr', 'aria-hidden': 'true', texti: String(n + 1) }),
        h('div', { 'class': 'ef-skyrsla__texti' }, [
          h('h3', { texti: T(a.titill) }),
          h('p', { texti: T(a.fyrir) }),
          a.timi ? h('p', { 'class': 'ef-skyrsla__timi', texti: T(ORD.thuSagdir) + a.timi }) : null
        ])
      ]);
    }));

    var aftur = h('button', { type: 'button', 'class': 'ef-til-baka ef-aftur', texti: T(ORD.aftur) });
    aftur.addEventListener('click', function () {
      /* Tengiliðurinn helst, svörin hreinsast */
      st.svor = { tengilidur: st.svor.tengilidur }; st.tilbodSent = false; geyma(); tengilidurSkref();
    });

    syna([
      h('div', { 'class': 'ef-plan__haus' }, [
        h('p', { 'class': 'ef-merki', texti: T(ORD.badge) }),
        h('h1', { html: fyrirsogn(sam) }),
        sam ? h('p', { 'class': 'lead', texti: T(ORD.fyrirsognSkyring) }) : null
      ]),
      h('h2', { 'class': 'ef-plan__undir', texti: T(ORD.listiH) }),
      listi,
      h('div', { 'class': 'ef-lok', id: 'tilbod' }, [
        h('p', { 'class': 'ef-lok__lina', texti: T(ORD.loford) }),
        h('p', { 'class': 'ef-lok__lina', texti: T(ORD.adstodStutt) }),
        tilbodTakki(svor)
      ]),
      h('div', { 'class': 'ef-stjorn' }, [aftur])
    ], fokus);

    if (nytt && !st.sentSvor) {
      st.sentSvor = true;
      sendaTilTveir(svor, 'svor').catch(function () { st.sentSvor = false; });
      try { if (window.gtag) window.gtag('event', 'einfalda_plan'); } catch (e) { /* ekkert */ }
    }
  }

  /* ---------- Ræsing ---------- */
  var vistad = saekja();
  /* aria-label á upphafinu (main.js sér bara um texta) */
  var merktir = Array.prototype.slice.call(svid.querySelectorAll('[data-en-label]'));
  merktir.forEach(function (el) { el.setAttribute('data-is-label', el.getAttribute('aria-label') || ''); });
  function merkjaMal() { merktir.forEach(function (el) { el.setAttribute('aria-label', el.getAttribute(enska() ? 'data-en-label' : 'data-is-label')); }); }
  merkjaMal();
  (function () {
    var stadur = svid.querySelector('.ef-byrjun .hero-ctas');
    if (!stadur || !klaradi(vistad)) return;
    stadur.appendChild(h('button', { type: 'button', 'class': 'btn btn--lg btn--ghost', 'data-ef': 'sja-aftur', texti: T(ORD.sjaAftur) }));
  })();

  /* IS/EN rofinn (main.js) breytir lang á <html>: teikna það sem sést aftur á nýja málinu */
  new MutationObserver(function () {
    if (st.i === -2) tengilidurSkref(false);
    else if (st.i >= 0 && st.i < SPURNINGAR.length) spurning(st.i, false);
    else if (st.i === SPURNINGAR.length && !st.tilbodSendir) nidurstada(false);
    var sa = svid.querySelector('[data-ef="sja-aftur"]');
    if (sa) sa.textContent = T(ORD.sjaAftur);
    merkjaMal();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  svid.addEventListener('click', function (e) {
    if (e.target.closest('[data-ef="byrja"]')) {
      /* Ný umferð: tengiliður úr fyrri heimsókn er fylltur inn til þæginda */
      var fyrri = (vistad && vistad.tengilidur) || st.svor.tengilidur;
      st.svor = fyrri ? { tengilidur: fyrri } : {};
      st.tilbodSent = false; st.tilbodTexti = '';
      tengilidurSkref();
      return;
    }
    if (e.target.closest('[data-ef="sja-aftur"]') && klaradi(vistad)) { st.svor = vistad; st.sentSvor = true; nidurstada(); }
  });
})();
