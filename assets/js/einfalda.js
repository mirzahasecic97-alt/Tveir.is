/* ==========================================================================
   Tveir.is: einfalda.html (og /bs/ á bosnísku)
   Við seljum tíma til baka, ekki tækni. Þrjár leiðir:
     rekstur  Ég er með rekstur
     fritimi  Mig langar í meiri frítíma
     stofna   Mig langar að stofna fyrirtæki (Leiðin að fyrstu sölunni)
   Fyrst netfang og sími, svo ein spurning í einu. Svörin fara sjálfkrafa
   til Tveir þegar spurningunum lýkur; takkinn í lokin sendir beiðni.
   Allur texti er { is, en, bs }. Tungumálið kemur úr <html lang>.
   ========================================================================== */
(function () {
  'use strict';

  var svid = document.getElementById('ef');
  if (!svid) return;
  var LYKILL = 'tveir-einfalda-v4';
  var FORMSPREE = 'https://formspree.io/f/xqpzylpb';
  var kyrrt = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function mal() { var l = document.documentElement.lang; return l === 'en' ? 'en' : (l === 'bs' ? 'bs' : 'is'); }
  /* Texti á réttu máli. T fyrir síðuna, TI alltaf á íslensku (samantekt fyrir Tveir) */
  function T(x) { if (x == null) return ''; if (typeof x !== 'object') return x; var m = mal(); return x[m] != null ? x[m] : (x.en != null ? x.en : x.is); }
  function TI(x) { return x == null ? '' : (typeof x === 'object' ? x.is : x); }

  /* ---------- Leiðirnar ---------- */
  var LEIDIR = {
    rekstur: { is: 'Er með rekstur', en: 'Runs a business', bs: 'Ima firmu' },
    fritimi: { is: 'Vill meiri frítíma', en: 'Wants more free time', bs: 'Želi više slobodnog vremena' },
    stofna: { is: 'Vill stofna fyrirtæki', en: 'Wants to start a business', bs: 'Želi otvoriti firmu' }
  };
  function leid(s) { return (s || st.svor).put || 'rekstur'; }
  function a(listi) { return function (s) { return listi.indexOf(leid(s)) > -1; }; }
  var R = ['rekstur'], F = ['fritimi'], RF = ['rekstur', 'fritimi'], S = ['stofna'];

  /* ---------- Verkin sem taka kvöldin ----------
     [id, heiti, undirtexti, leiðir sem sjá valkostinn] */
  var VERK = [
    ['reikningar', { is: 'Senda reikninga', en: 'Sending invoices', bs: 'Slanje računa' }, null, R],
    ['innheimta', { is: 'Elta greiðslur', en: 'Chasing payments', bs: 'Naplata neplaćenih računa' }, null, R],
    ['tilbod', { is: 'Gera tilboð', en: 'Writing quotes', bs: 'Pisanje ponuda' }, null, R],
    ['bokanir', { is: 'Bókanir og tímar', en: 'Bookings and appointments', bs: 'Rezervacije i termini' }, null, R],
    ['spurningar', { is: 'Svara sömu spurningunum', en: 'Answering the same questions', bs: 'Odgovaranje na ista pitanja' }, null, R],
    ['postur', { is: 'Tölvupósturinn', en: 'Email', bs: 'Mailovi' }, null, RF],
    ['samfelag', { is: 'Færslur á samfélagsmiðla', en: 'Social media posts', bs: 'Objave na društvenim mrežama' }, null, RF],
    ['vaktir', { is: 'Vaktir og skipulag starfsfólks', en: 'Staff schedules and shifts', bs: 'Smjene i raspored radnika' }, null, R],
    ['bokhald', { is: 'Kvittanir og bókhald', en: 'Receipts and bookkeeping', bs: 'Priznanice i knjigovodstvo' }, null, R],
    ['yfirlit', { is: 'Tölur og yfirlit', en: 'Numbers and reports', bs: 'Brojke i izvještaji' }, null, R],
    ['dagatal', { is: 'Dagatal og skipulag fjölskyldunnar', en: 'Family calendar and planning', bs: 'Porodični kalendar i planiranje' }, null, F],
    ['heimili', { is: 'Reikningar og pappírsvinna heimilisins', en: 'Household bills and paperwork', bs: 'Kućni računi i papirologija' }, null, F],
    ['innkaup', { is: 'Matarplan og innkaup', en: 'Meal planning and shopping', bs: 'Plan obroka i kupovina' }, null, F],
    ['vinna', { is: 'Endurtekin verk í vinnunni', en: 'Repetitive tasks at work', bs: 'Zadaci koji se ponavljaju na poslu' }, null, F]
  ];
  function verkHeiti(id) { var v = VERK.filter(function (x) { return x[0] === id; })[0]; return v ? v[1] : id; }

  /* Tímabil á viku, [lægst, hæst] í klukkutímum. null = engin efri mörk */
  var TIMAR = [
    ['0-1', { is: 'Minna en 1', en: 'Under 1', bs: 'Manje od 1' }, [0, 1]],
    ['1-2', { is: '1 til 2', en: '1 to 2', bs: '1 do 2' }, [1, 2]],
    ['2-4', { is: '2 til 4', en: '2 to 4', bs: '2 do 4' }, [2, 4]],
    ['4-8', { is: '4 til 8', en: '4 to 8', bs: '4 do 8' }, [4, 8]],
    ['8+', { is: 'Meira en 8', en: 'Over 8', bs: 'Više od 8' }, [8, null]]
  ];
  function timabil(id) { var t = TIMAR.filter(function (x) { return x[0] === id; })[0]; return t ? t[2] : null; }

  /* Kerfi og forrit í dag (rekstur) og léttari útgáfa (frítími) */
  var TOL = [
    ['excel', { is: 'Excel eða Google Sheets', en: 'Excel or Google Sheets', bs: 'Excel ili Google Sheets' }],
    ['blad', { is: 'Pappír, minnisbók eða í hausnum', en: 'Paper, a notebook or in my head', bs: 'Papir, sveska ili u glavi' }],
    ['bokunarkerfi', { is: 'Skráningar- eða bókunarkerfi', en: 'Sign-up or booking system', bs: 'Sistem za prijave ili rezervacije' }, { is: 'Til dæmis Abler, Sportabler, Noona, Calendly', en: 'For example Calendly, Acuity, Mindbody, Fresha', bs: 'Na primjer Calendly, Fresha ili Noona' }],
    ['crm', { is: 'Viðskiptamannakerfi (CRM)', en: 'Customer system (CRM)', bs: 'Sistem za kupce (CRM)' }, { is: 'Til dæmis HubSpot, Pipedrive', en: 'For example HubSpot, Pipedrive, Salesforce', bs: 'Na primjer HubSpot, Pipedrive, Salesforce' }],
    ['bokhaldskerfi', { is: 'Bókhaldskerfi', en: 'Accounting software', bs: 'Knjigovodstveni program' }, { is: 'Til dæmis Payday, Regla, DK', en: 'For example QuickBooks, Xero, FreshBooks', bs: 'Na primjer QuickBooks, Xero ili Pantheon' }],
    ['greidslur', { is: 'Greiðslukerfi eða áskriftir', en: 'Payments or subscriptions', bs: 'Sistem za plaćanja ili pretplate' }, { is: 'Til dæmis Stripe, Straumur, SaltPay', en: 'For example Stripe, PayPal, Square', bs: 'Na primjer Stripe, PayPal' }],
    ['netverslun', { is: 'Netverslun', en: 'Online shop', bs: 'Online shop' }, { is: 'Til dæmis Shopify, WooCommerce', en: 'For example Shopify, WooCommerce', bs: 'Na primjer Shopify, WooCommerce' }],
    ['verkefni', { is: 'Verkefna- eða skipulagsforrit', en: 'Task or project tool', bs: 'Program za zadatke ili projekte' }, { is: 'Til dæmis Trello, Asana, Notion, Monday', en: 'For example Trello, Asana, Notion, Monday', bs: 'Na primjer Trello, Asana, Notion, Monday' }],
    ['skrifstofa', { is: 'Google Workspace eða Microsoft 365', en: 'Google Workspace or Microsoft 365', bs: 'Google Workspace ili Microsoft 365' }, { is: 'Gmail, Outlook, Drive, Teams', en: 'Gmail, Outlook, Drive, Teams', bs: 'Gmail, Outlook, Drive, Teams' }],
    ['vefsida', { is: 'Vefsíða', en: 'Website', bs: 'Web stranica' }, { is: 'Wix, Squarespace, WordPress eða annað', en: 'Wix, Squarespace, WordPress, Webflow or other', bs: 'Wix, Squarespace, WordPress ili drugo' }],
    ['postlisti', { is: 'Póstlisti eða fréttabréf', en: 'Mailing list or newsletter', bs: 'Mailing lista ili newsletter' }, { is: 'Til dæmis Mailchimp', en: 'For example Mailchimp, Klaviyo', bs: 'Na primjer Mailchimp' }],
    ['samfelag', { is: 'Samfélagsmiðlar', en: 'Social media', bs: 'Društvene mreže' }, { is: 'Facebook, Instagram, TikTok', en: 'Facebook, Instagram, TikTok', bs: 'Facebook, Instagram, TikTok' }],
    ['skilabod', { is: 'Messenger, SMS eða tölvupóstur', en: 'Messenger, WhatsApp, text or email', bs: 'Messenger, WhatsApp, Viber, SMS ili email' }, { is: 'Til að svara fyrirspurnum', en: 'To answer enquiries', bs: 'Za odgovaranje na upite' }],
    ['ekkert', { is: 'Ekkert kerfi', en: 'No system', bs: 'Nikakav sistem' }],
    ['annad', { is: 'Annað', en: 'Something else', bs: 'Nešto drugo' }]
  ];
  var TOL_FRI = [
    ['dagatal', { is: 'Dagatal í símanum', en: 'A calendar app', bs: 'Kalendar na telefonu' }],
    ['excel', { is: 'Excel eða minnisforrit', en: 'Excel or a notes app', bs: 'Excel ili aplikacija za bilješke' }],
    ['banki', { is: 'Bankaapp', en: 'A banking app', bs: 'Bankovna aplikacija' }],
    ['postur', { is: 'Tölvupóstur', en: 'Email', bs: 'Email' }],
    ['ekkert', { is: 'Ekkert sérstakt', en: 'Nothing in particular', bs: 'Ništa posebno' }]
  ];
  function hefur(listi, id) { return Array.isArray(listi) && listi.indexOf(id) > -1; }
  function heitiAf(listi, id) { var v = listi.filter(function (x) { return x[0] === id; })[0]; return v ? v[1] : id; }

  /* Það sem myndi efla reksturinn (rekstur) */
  var BAETA = [
    ['vefsida', { is: 'Ný eða betri vefsíða', en: 'A new or better website', bs: 'Nova ili bolja web stranica' }],
    ['greidslur', { is: 'Greiðslukerfi, að fólk geti borgað á netinu', en: 'A payment system, so people can pay online', bs: 'Sistem plaćanja, da ljudi mogu platiti online' }],
    ['bokun', { is: 'Bókunarkerfi', en: 'A booking system', bs: 'Sistem za rezervacije' }],
    ['netverslun', { is: 'Netverslun', en: 'An online shop', bs: 'Online shop' }],
    ['askriftir', { is: 'Áskriftir eða gjafabréf', en: 'Subscriptions or gift cards', bs: 'Pretplate ili poklon bonovi' }],
    ['crm', { is: 'Betri yfirsýn yfir viðskiptavini (CRM)', en: 'A better overview of customers (CRM)', bs: 'Bolji pregled kupaca (CRM)' }],
    ['fleiri', { is: 'Fleiri viðskiptavinir og fyrirspurnir', en: 'More customers and enquiries', bs: 'Više kupaca i upita' }],
    ['auglysingar', { is: 'Auglýsingar á Facebook, Instagram eða Google', en: 'Ads on Facebook, Instagram or Google', bs: 'Reklame na Facebooku, Instagramu ili Googleu' }],
    ['samfelag', { is: 'Efni fyrir samfélagsmiðla', en: 'Social media content', bs: 'Sadržaj za društvene mreže' }],
    ['postlisti', { is: 'Póstlisti og fréttabréf', en: 'Email list and newsletter', bs: 'Mailing lista i newsletter' }],
    ['vorumerki', { is: 'Vörumerki, merki eða útlit', en: 'Brand, logo or look', bs: 'Brend, logo ili izgled' }],
    ['umsagnir', { is: 'Fleiri umsagnir á Google', en: 'More Google reviews', bs: 'Više recenzija na Googleu' }],
    ['gervigreind', { is: 'Gervigreind og sjálfvirkni', en: 'AI and automation', bs: 'Vještačka inteligencija i automatizacija' }],
    ['ekkert', { is: 'Ekkert sérstakt núna', en: 'Nothing right now', bs: 'Ništa posebno trenutno' }]
  ];

  var VELDU_ALLT = { is: 'Veldu allt sem á við.', en: 'Pick all that apply.', bs: 'Izaberi sve što se odnosi na tebe.' };

  /* ---------- Spurningarnar ----------
     gerd: einn (fer sjálfkrafa áfram), fleiri, timar, texti
     synd: hvenær spurningin á við (eftir leið og svörum) */
  var SPURNINGAR = [
    { id: 'put', gerd: 'einn', synd: function (s) { return !s.putFast; },
      texti: { is: 'Hvað á best við um þig?', en: 'Which fits you best?', bs: 'Šta te najbolje opisuje?' },
      valkostir: [
        ['rekstur', { is: 'Ég er með rekstur', en: 'I run a business', bs: 'Imam svoju firmu' }],
        ['fritimi', { is: 'Mig langar í meiri frítíma', en: 'I want more free time', bs: 'Želim više slobodnog vremena' }],
        ['stofna', { is: 'Mig langar að stofna fyrirtæki', en: 'I want to start a business', bs: 'Želim otvoriti svoju firmu' }]
      ] },

    /* --- Rekstur --- */
    { id: 'rekstur', gerd: 'einn', synd: a(R),
      texti: { is: 'Hvernig rekstur ert þú með?', en: 'What kind of business do you run?', bs: 'Kakvu firmu imaš?' },
      valkostir: [
        ['thjonusta', { is: 'Þjónusta við fólk', en: 'Personal services', bs: 'Lične usluge' }],
        ['idnadur', { is: 'Iðnaður eða verktaka', en: 'Trades or contracting', bs: 'Zanat ili građevina' }],
        ['verslun', { is: 'Verslun eða netverslun', en: 'Shop or online shop', bs: 'Trgovina ili online shop' }],
        ['veitingar', { is: 'Veitingar eða kaffihús', en: 'Restaurant or café', bs: 'Restoran ili kafić' }],
        ['radgjof', { is: 'Ráðgjöf eða sérfræðiþjónusta', en: 'Consulting or professional services', bs: 'Savjetovanje ili stručne usluge' }],
        ['ithrottir', { is: 'Íþróttir, líkamsrækt eða þjálfun', en: 'Sports, fitness or coaching', bs: 'Sport, fitness ili treniranje' }],
        ['fegurd', { is: 'Snyrting, hár eða heilsa', en: 'Beauty, hair or health', bs: 'Ljepota, frizure ili zdravlje' }],
        ['ferdir', { is: 'Ferðaþjónusta eða gisting', en: 'Tourism or accommodation', bs: 'Turizam ili smještaj' }],
        ['fasteignir', { is: 'Fasteignir', en: 'Real estate', bs: 'Nekretnine' }],
        ['skapandi', { is: 'Hönnun, ljósmyndun eða miðlar', en: 'Design, photography or media', bs: 'Dizajn, fotografija ili mediji' }],
        ['annad', { is: 'Eitthvað annað', en: 'Something else', bs: 'Nešto drugo' }]
      ] },
    { id: 'reksturLysing', gerd: 'texti', synd: a(R),
      texti: { is: 'Hvað gerir fyrirtækið þitt?', en: 'What does your business do?', bs: 'Čime se bavi tvoja firma?' },
      hjalp: { is: 'Ein eða tvær setningar duga. Valfrjálst.', en: 'One or two sentences is enough. Optional.', bs: 'Jedna ili dvije rečenice su dovoljne. Nije obavezno.' },
      ph: { is: 'Til dæmis: við rekum hárgreiðslustofu með fjórum stólum', en: 'For example: we run a hair salon with four chairs', bs: 'Na primjer: imamo frizerski salon sa četiri stolice' } },
    { id: 'starfsmenn', gerd: 'einn', synd: a(R),
      texti: { is: 'Hversu margir vinna í rekstrinum, með þér?', en: 'How many people work in the business, including you?', bs: 'Koliko ljudi radi u firmi, uključujući tebe?' },
      valkostir: [
        ['1', { is: 'Bara ég', en: 'Just me', bs: 'Samo ja' }],
        ['2-5', { is: '2 til 5', en: '2 to 5', bs: '2 do 5' }],
        ['6-15', { is: '6 til 15', en: '6 to 15', bs: '6 do 15' }],
        ['16-50', { is: '16 til 50', en: '16 to 50', bs: '16 do 50' }],
        ['50+', { is: 'Fleiri en 50', en: 'More than 50', bs: 'Više od 50' }]
      ] },
    { id: 'aldur', gerd: 'einn', synd: a(R),
      texti: { is: 'Hversu lengi hefur reksturinn verið í gangi?', en: 'How long has the business been running?', bs: 'Koliko dugo firma radi?' },
      valkostir: [
        ['u1', { is: 'Minna en 1 ár', en: 'Less than 1 year', bs: 'Manje od 1 godine' }],
        ['1-3', { is: '1 til 3 ár', en: '1 to 3 years', bs: '1 do 3 godine' }],
        ['3-10', { is: '3 til 10 ár', en: '3 to 10 years', bs: '3 do 10 godina' }],
        ['10+', { is: 'Meira en 10 ár', en: 'More than 10 years', bs: 'Više od 10 godina' }]
      ] },
    { id: 'vidskiptavinir', gerd: 'einn', synd: a(R),
      texti: { is: 'Hverjir eru viðskiptavinirnir þínir?', en: 'Who are your customers?', bs: 'Ko su tvoji kupci?' },
      valkostir: [
        ['einstak', { is: 'Einstaklingar', en: 'Individuals', bs: 'Pojedinci' }],
        ['fyrirtaeki', { is: 'Fyrirtæki', en: 'Businesses', bs: 'Firme' }],
        ['baedi', { is: 'Bæði', en: 'Both', bs: 'I jedni i drugi' }]
      ] },
    { id: 'verk', gerd: 'fleiri', synd: a(RF),
      texti: { is: 'Hvaða verk taka kvöldin frá þér?', en: 'Which tasks take up your evenings?', bs: 'Koji poslovi ti uzimaju večeri?' },
      hjalp: { is: 'Veldu allt sem á við. Verkin sem bíða þegar deginum ætti að vera lokið.', en: 'Pick all that apply. The tasks still waiting when the day should be over.', bs: 'Izaberi sve što se odnosi na tebe. Poslovi koji čekaju kad bi dan već trebao biti gotov.' },
      valkostir: VERK },
    { id: 'klst', gerd: 'timar', synd: a(RF),
      texti: { is: 'Hvað fer langur tími í hvert verk á viku?', en: 'How many hours a week does each task take?', bs: 'Koliko sati sedmično ti uzima svaki posao?' },
      hjalp: { is: 'Gróft mat dugar. Við notum bara þínar tölur, ekkert annað.', en: 'A rough guess is fine. We only use your numbers, nothing else.', bs: 'Okvirno je dovoljno. Koristimo samo tvoje brojke, ništa drugo.' } },
    { id: 'tol', gerd: 'fleiri', eitt: 'ekkert', synd: a(R),
      texti: { is: 'Hvaða kerfi og forrit notar þú í dag?', en: 'Which tools and systems do you use today?', bs: 'Koje sisteme i programe danas koristiš?' },
      hjalp: { is: 'Veldu allt sem á við. Þá vitum við hvað er til staðar áður en við svörum þér.', en: 'Pick all that apply. That way we know your setup before we reply.', bs: 'Izaberi sve što koristiš. Tako znamo šta već imaš prije nego što ti odgovorimo.' },
      valkostir: TOL,
      aukareitir: [
        { id: 'vefsida', key: 'vefSlod', type: 'url', inputmode: 'url', label: { is: 'Slóð á vefsíðuna (valfrjálst)', en: 'Website address (optional)', bs: 'Adresa web stranice (nije obavezno)' }, ph: { is: 'til dæmis fyrirtaeki.is', en: 'for example yourbusiness.com', bs: 'na primjer tvojafirma.ba' } },
        { id: 'annad', key: 'tolAnnad', type: 'text', label: { is: 'Hvað annað notar þú?', en: 'What else do you use?', bs: 'Šta još koristiš?' }, ph: { is: 'Nafn á kerfi eða forriti', en: 'Name of the tool or system', bs: 'Naziv sistema ili programa' } }
      ] },
    { id: 'tolVerst', gerd: 'einn', synd: function (s) { return leid(s) === 'rekstur' && (s.tol || []).filter(function (x) { return x !== 'ekkert'; }).length > 0; },
      texti: { is: 'Hvað af þessu tekur mestan tíma eða pirrar þig mest?', en: 'Which of these takes the most time or annoys you the most?', bs: 'Šta od ovoga ti uzima najviše vremena ili te najviše nervira?' },
      valkostirFn: function (svor) {
        var valid = svor.tol || [];
        return TOL.filter(function (o) { return o[0] !== 'ekkert' && valid.indexOf(o[0]) > -1; }).map(function (o) {
          if (o[0] === 'annad' && svor.tolAnnad) return ['annad', svor.tolAnnad];
          return [o[0], o[1]];
        }).concat([['ekkertSer', { is: 'Ekkert sérstakt', en: 'Nothing in particular', bs: 'Ništa posebno' }]]);
      } },
    { id: 'baeta', gerd: 'fleiri', eitt: 'ekkert', synd: a(R),
      texti: { is: 'Hvað myndi efla reksturinn þinn?', en: 'What would help your business grow?', bs: 'Šta bi pomoglo tvojoj firmi da raste?' },
      hjalp: { is: 'Veldu allt sem á við. Líka það sem þú hefur bara velt fyrir þér.', en: 'Pick all that apply. Even things you have only thought about.', bs: 'Izaberi sve što se odnosi na tebe. Čak i ono o čemu si samo razmišljao.' },
      valkostir: BAETA },
    { id: 'hugmyndir', gerd: 'texti', synd: a(R),
      texti: { is: 'Er eitthvað fleira sem þú hefur verið að hugsa um?', en: 'Anything else on your mind for the business?', bs: 'Ima li još nešto o čemu razmišljaš za firmu?' },
      hjalp: { is: 'Hugmyndir, vandamál eða eitthvað sem þig hefur lengi langað að laga. Valfrjálst.', en: 'Ideas, problems or something you have wanted to fix for a while. Optional.', bs: 'Ideje, problemi ili nešto što dugo želiš popraviti. Nije obavezno.' },
      ph: { is: 'Til dæmis: mig langar að selja gjafabréf á netinu', en: 'For example: I want to sell gift cards online', bs: 'Na primjer: želim prodavati poklon bonove online' } },
    { id: 'tolFri', gerd: 'fleiri', eitt: 'ekkert', synd: a(F),
      texti: { is: 'Hvað notar þú í dag til að halda utan um hlutina?', en: 'What do you use today to keep track of things?', bs: 'Šta danas koristiš da sve držiš pod kontrolom?' },
      hjalp: VELDU_ALLT,
      valkostir: TOL_FRI },
    { id: 'markmid', gerd: 'fleiri', synd: a(RF),
      texti: { is: 'Hvað myndir þú gera við tímann sem losnar?', en: 'What would you do with the time you get back?', bs: 'Šta želiš raditi s vremenom koje se oslobodi?' },
      hjalp: { is: 'Veldu allt sem á við. Þetta er það sem skiptir máli.', en: 'Pick all that apply. This is what matters.', bs: 'Izaberi sve što se odnosi na tebe. To je ono što je važno.' },
      valkostir: [
        ['fjolskylda', { is: 'Vera meira með fjölskyldunni', en: 'Spend more time with my family', bs: 'Biti više s porodicom' }],
        ['aefingar', { is: 'Mæta á æfingar og leiki barnanna', en: 'Be at my kids’ practices and games', bs: 'Ići djeci na treninge i utakmice' }],
        ['heima', { is: 'Vinna meira heima', en: 'Work from home more', bs: 'Više raditi od kuće' }],
        ['hvild', { is: 'Hvílast og hreyfa mig', en: 'Rest and exercise', bs: 'Odmarati se i vježbati' }],
        ['vaxa', { is: 'Byggja reksturinn upp', en: 'Grow the business', bs: 'Razvijati firmu' }, null, R],
        ['annad', { is: 'Sinna öðru sem skiptir mig máli', en: 'Do other things that matter to me', bs: 'Baviti se drugim stvarima koje su mi važne' }]
      ] },
    { id: 'hugmynd', gerd: 'einn', synd: a(S),
      texti: { is: 'Ertu með hugmynd?', en: 'Do you have an idea?', bs: 'Imaš li ideju?' },
      valkostir: [
        ['ja', { is: 'Já, eina skýra', en: 'Yes, a clear one', bs: 'Da, jednu jasnu' }],
        ['nokkrar', { is: 'Nokkrar', en: 'A few', bs: 'Nekoliko njih' }],
        ['ekki', { is: 'Ekki enn', en: 'Not yet', bs: 'Još ne' }]
      ] },
    { id: 'styrkur', gerd: 'fleiri', synd: a(S),
      texti: { is: 'Hvað kanntu vel og hvað finnst þér gaman að gera?', en: 'What are you good at and enjoy doing?', bs: 'Šta dobro znaš i voliš raditi?' },
      hjalp: VELDU_ALLT,
      valkostir: [
        ['handverk', { is: 'Handverk og smíði', en: 'Crafts and building', bs: 'Zanat i ručni rad' }],
        ['matur', { is: 'Matur og bakstur', en: 'Food and baking', bs: 'Kuhanje i pečenje' }],
        ['ithrottir', { is: 'Íþróttir og þjálfun', en: 'Sports and coaching', bs: 'Sport i treniranje' }],
        ['honnun', { is: 'Hönnun, list og ljósmyndun', en: 'Design, art and photography', bs: 'Dizajn, umjetnost i fotografija' }],
        ['taekni', { is: 'Tækni og tölvur', en: 'Tech and computers', bs: 'Tehnologija i računari' }],
        ['sala', { is: 'Sala og samskipti', en: 'Sales and working with people', bs: 'Prodaja i rad s ljudima' }],
        ['kennsla', { is: 'Kennsla og ráðgjöf', en: 'Teaching and advice', bs: 'Podučavanje i savjetovanje' }],
        ['fegurd', { is: 'Snyrting og heilsa', en: 'Beauty and health', bs: 'Ljepota i zdravlje' }],
        ['annad', { is: 'Eitthvað annað', en: 'Something else', bs: 'Nešto drugo' }]
      ] },
    { id: 'timarStofna', gerd: 'einn', synd: a(S),
      texti: { is: 'Hversu marga tíma á viku getur þú sett í þetta?', en: 'How many hours a week can you put into this?', bs: 'Koliko sati sedmično možeš uložiti u ovo?' },
      valkostir: [
        ['u5', { is: 'Minna en 5', en: 'Under 5', bs: 'Manje od 5' }],
        ['5-10', { is: '5 til 10', en: '5 to 10', bs: '5 do 10' }],
        ['10-20', { is: '10 til 20', en: '10 to 20', bs: '10 do 20' }],
        ['20+', { is: 'Meira en 20', en: 'Over 20', bs: 'Više od 20' }]
      ] },
    { id: 'kaupandi', gerd: 'einn', synd: a(S),
      texti: { is: 'Hverjir yrðu viðskiptavinirnir?', en: 'Who would your customers be?', bs: 'Ko bi bili tvoji kupci?' },
      valkostir: [
        ['einstak', { is: 'Einstaklingar', en: 'Individuals', bs: 'Pojedinci' }],
        ['fyrirtaeki', { is: 'Fyrirtæki', en: 'Businesses', bs: 'Firme' }],
        ['baedi', { is: 'Bæði', en: 'Both', bs: 'I jedni i drugi' }],
        ['veitekki', { is: 'Veit ekki enn', en: 'Not sure yet', bs: 'Još ne znam' }]
      ] },
    { id: 'hindrun', gerd: 'fleiri', synd: a(S),
      texti: { is: 'Hvað heldur aftur af þér?', en: 'What’s holding you back?', bs: 'Šta te koči?' },
      hjalp: VELDU_ALLT,
      valkostir: [
        ['timi', { is: 'Tímaleysi', en: 'Not enough time', bs: 'Nedostatak vremena' }],
        ['peningar', { is: 'Peningaleysi', en: 'Not enough money', bs: 'Nedostatak novca' }],
        ['sjalfstraust', { is: 'Lítið sjálfstraust', en: 'Low confidence', bs: 'Manjak samopouzdanja' }],
        ['byrja', { is: 'Veit ekki hvar ég á að byrja', en: 'I don’t know where to start', bs: 'Ne znam odakle početi' }]
      ] },
    { id: 'lysing', gerd: 'texti', synd: function (s) { return leid(s) === 'stofna' && s.hugmynd !== 'ekki'; },
      aframTexti: { is: 'Sjá leiðina', en: 'See your path', bs: 'Pogledaj svoj put' },
      texti: { is: 'Lýstu hugmyndinni í einni setningu', en: 'Describe your idea in one sentence', bs: 'Opiši svoju ideju u jednoj rečenici' },
      hjalp: { is: 'Valfrjálst.', en: 'Optional.', bs: 'Nije obavezno.' },
      ph: { is: 'Til dæmis: heimabakað brauð fyrir vinnustaði', en: 'For example: homemade bread for workplaces', bs: 'Na primjer: domaći hljeb za firme' } }
  ];
  function synilegS(s, svor) { return !s.synd || s.synd(svor); }
  function synileg(i) { return synilegS(SPURNINGAR[i], st.svor); }
  function valkostirFyrir(s) { var l = leid(); return s.valkostir.filter(function (v) { return !v[3] || v[3].indexOf(l) > -1; }); }

  /* ---------- Það sem við myndum taka af þér ---------- */
  var RAD = {
    reikningar: { t: { is: 'Reikningar sem fara sjálfir út', en: 'Invoices that send themselves', bs: 'Računi koji se šalju sami' },
      f: { is: 'Þú þarft ekki lengur að setjast niður á kvöldin til að búa til reikninga.', en: 'You no longer sit down in the evening to make invoices.', bs: 'Više ne sjediš navečer da praviš račune.' } },
    innheimta: { t: { is: 'Áminningar sem fara sjálfar', en: 'Reminders that go out by themselves', bs: 'Podsjetnici koji se šalju sami' },
      f: { is: 'Þú þarft ekki lengur að muna hver skuldar hvað eða elta greiðslur.', en: 'You no longer have to remember who owes what or chase payments.', bs: 'Ne moraš više pamtiti ko ti šta duguje niti juriti uplate.' } },
    tilbod: { t: { is: 'Tilboð á nokkrum mínútum, ekki heilu kvöldi', en: 'Quotes in minutes, not a whole evening', bs: 'Ponuda za par minuta, a ne cijelo veče' },
      f: { is: 'Þú skrifar nokkra punkta og tilboðið er tilbúið til að senda.', en: 'You jot down a few notes and the quote is ready to send.', bs: 'Napišeš par natuknica i ponuda je spremna za slanje.' } },
    bokanir: { t: { is: 'Fólk bókar sjálft, án símtals', en: 'Customers book on their own, no phone call needed', bs: 'Mušterije same rezervišu, bez poziva' },
      f: { is: 'Þú hættir að svara í síma til að finna lausan tíma.', en: 'You stop answering the phone to find a free slot.', bs: 'Više ne moraš preko telefona dogovarati termine.' } },
    spurningar: { t: { is: 'Sömu spurningunum svarað sjálfkrafa', en: 'The same questions answered automatically', bs: 'Ista pitanja dobijaju odgovor automatski' },
      f: { is: 'Þú svarar bara því sem þarf virkilega á þér að halda.', en: 'You only answer what really needs you.', bs: 'Odgovaraš samo tamo gdje je zaista potreban tvoj odgovor.' } },
    postur: { t: { is: 'Innhólf sem flokkar sig sjálft', en: 'An inbox that sorts itself', bs: 'Inbox koji se sam sređuje' },
      f: { is: 'Í innhólfinu er bara það sem þú þarft að svara og svörin eru tilbúin.', en: 'Your inbox only holds what you need to answer, with replies ready to go.', bs: 'U inboxu ostaje samo ono na šta trebaš odgovoriti, a odgovori su spremni.' } },
    samfelag: { t: { is: 'Færslur vikunnar í einni lotu', en: 'The week’s posts in one sitting', bs: 'Objave za cijelu sedmicu odjednom' },
      f: { is: 'Þú þarft ekki að hugsa um samfélagsmiðla á hverjum degi.', en: 'You don’t have to think about social media every day.', bs: 'Ne moraš svaki dan misliti na društvene mreže.' } },
    vaktir: { t: { is: 'Vaktaplan sem allir sjá', en: 'A shift schedule everyone can see', bs: 'Raspored smjena koji svi vide' },
      f: { is: 'Starfsfólkið sér vaktirnar sínar án þess að hringja í þig.', en: 'Your staff see their shifts without calling you.', bs: 'Radnici vide svoje smjene, a da te ne moraju zvati.' } },
    bokhald: { t: { is: 'Kvittanir beint úr símanum', en: 'Receipts straight from your phone', bs: 'Priznanice direktno s telefona' },
      f: { is: 'Enginn bunki af kvittunum um mánaðamót.', en: 'No pile of receipts at the end of the month.', bs: 'Nema više gomile priznanica na kraju mjeseca.' } },
    yfirlit: { t: { is: 'Tölurnar uppfærast sjálfar', en: 'Your numbers update themselves', bs: 'Brojke se same ažuriraju' },
      f: { is: 'Þú sérð hvernig gengur á einum stað, án þess að taka saman tölur.', en: 'You see how things are going in one place, without adding up numbers.', bs: 'Na jednom mjestu vidiš kako ide, bez sabiranja brojki.' } },
    dagatal: { t: { is: 'Eitt dagatal fyrir alla fjölskylduna', en: 'One calendar for the whole family', bs: 'Jedan kalendar za cijelu porodicu' },
      f: { is: 'Allir sjá tíma, viðburði og plön á einum stað og fá áminningar sjálfkrafa.', en: 'Everyone sees appointments, events and plans in one place and gets reminders automatically.', bs: 'Svi vide termine, događaje i planove na jednom mjestu i automatski dobijaju podsjetnike.' } },
    heimili: { t: { is: 'Reikningar heimilisins á sjálfstýringu', en: 'Household bills on autopilot', bs: 'Kućni računi na autopilotu' },
      f: { is: 'Greiðslur og skjöl fara á réttan stað án þess að þú þurfir að muna eftir þeim.', en: 'Payments and paperwork go to the right place without you having to remember them.', bs: 'Plaćanja i papiri idu na pravo mjesto, a ti ne moraš misliti na njih.' } },
    innkaup: { t: { is: 'Matarplan og innkaupalisti á nokkrum mínútum', en: 'A meal plan and shopping list in minutes', bs: 'Plan obroka i spisak za kupovinu za par minuta' },
      f: { is: 'Gervigreindin setur saman vikuplan og innkaupalista. Þú þarft bara að versla.', en: 'AI makes the weekly meal plan and the shopping list. You just do the shopping.', bs: 'Vještačka inteligencija napravi sedmični plan i spisak, a ti samo odeš u nabavku.' } },
    vinna: { t: { is: 'Endurteknu verkin í vinnunni sjá um sig sjálf', en: 'Repetitive work tasks made simple', bs: 'Poslovi koji se ponavljaju, pojednostavljeni' },
      f: { is: 'Við finnum verkin sem endurtaka sig og látum þau gerast sjálfkrafa.', en: 'We find the tasks that repeat and make them happen automatically.', bs: 'Pronađemo poslove koji se ponavljaju i učinimo da se dešavaju automatski.' } }
  };
  var GERVI_RAD = { t: { is: 'Gervigreind sem aðstoðarmaður', en: 'AI as your assistant', bs: 'Vještačka inteligencija kao asistent' },
    f: { is: 'Við kennum þér að nota hana í daglegu lífi, skref fyrir skref.', en: 'We teach you to use it day to day, step by step.', bs: 'Naučimo te da je koristiš svaki dan, korak po korak.' } };

  /* ---------- Orð á síðunni ---------- */
  var ORD = {
    afram: { is: 'Áfram', en: 'Next', bs: 'Dalje' },
    sjaNidurstodu: { is: 'Sjá hvað við getum gert', en: 'See what we can do', bs: 'Pogledaj šta možemo uraditi' },
    sleppa: { is: 'Sleppa', en: 'Skip', bs: 'Preskoči' },
    tilBaka: { is: '← Til baka', en: '← Back', bs: '← Nazad' },
    af: { is: ' af ', en: ' of ', bs: ' od ' },
    framvinda: { is: 'Framvinda', en: 'Progress', bs: 'Napredak' },
    klstViku: { is: 'klst. á viku', en: 'hours a week', bs: 'sati sedmično' },
    badge: { is: 'Þitt yfirlit', en: 'Your overview', bs: 'Tvoj pregled' },
    fyrirsognSkyring: { is: 'Þetta er tíminn sem verkin taka þig í dag, samkvæmt þínum svörum.', en: 'That’s how much time these tasks take you now, based on your answers.', bs: 'Toliko vremena ti ovi poslovi trenutno uzimaju, prema tvojim odgovorima.' },
    listiH: { is: 'Þetta myndum við taka af þér', en: 'This is what we would take off your hands', bs: 'Ovo bismo preuzeli od tebe' },
    tillogurH: { is: 'Út frá því sem þú notar í dag', en: 'Based on what you use today', bs: 'Na osnovu onoga što danas koristiš' },
    tekurIDag: { is: 'Tekur þig í dag: ', en: 'Time it takes you now: ', bs: 'Trenutno ti uzima: ' },
    tryggingH: { is: 'Tímatrygging', en: 'Time guarantee', bs: 'Garancija vremena' },
    trygging: { is: 'Ef þú færð ekki að minnsta kosti 5 klukkustundir á viku til baka innan 30 daga, höldum við áfram að vinna fyrir þig án endurgjalds.', en: 'If you don’t get at least 5 hours a week back within 30 days, we keep working for you free of charge.', bs: 'Ako u roku od 30 dana ne dobiješ nazad najmanje 5 sati sedmično, nastavljamo raditi za tebe besplatno.' },
    loford: { is: 'Við setjum allt upp fyrir þig og kennum þér að nota gervigreind til að halda öllu gangandi og koma hlutunum í verk.', en: 'We set everything up for you and teach you to use AI to keep things running and get things done.', bs: 'Sve ti postavimo i naučimo te kako da uz pomoć vještačke inteligencije sve održavaš i obavljaš poslove.' },
    samdaegurs: { is: 'Þú færð alltaf svar samdægurs ef eitthvað kemur upp.', en: 'You always get an answer the same day if anything comes up.', bs: 'Uvijek dobiješ odgovor istog dana ako nešto iskrsne.' },
    ctaHn: { is: 'Fá tilboð í þetta', en: 'Get a quote for this', bs: 'Zatraži ponudu' },
    sendir: { is: 'Sendi…', en: 'Sending…', bs: 'Šaljem…' },
    takkTilbod: {
      is: function (n, s) { return 'Takk! Við förum yfir þetta og höfum samband' + (n ? ' á ' + n : '') + (n && s ? ' eða' : '') + (s ? ' í síma ' + s : '') + ' fljótlega.'; },
      en: function (n, s) { return 'Thank you! We’ll go through this and be in touch soon' + (n ? ' at ' + n : '') + (n && s ? ' or' : '') + (s ? ' on ' + s : '') + '.'; },
      bs: function (n, s) { return 'Hvala! Pogledat ćemo sve i javiti ti se uskoro' + (n ? ' na ' + n : '') + (n && s ? ' ili' : '') + (s ? ' na broj ' + s : '') + '.'; }
    },
    netvilla: { is: 'Ekki tókst að senda. Prófaðu aftur eða sendu línu á tveir@tveir.is.', en: 'It could not be sent. Try again or drop us a line at tveir@tveir.is.', bs: 'Slanje nije uspjelo. Pokušaj ponovo ili piši na tveir@tveir.is.' },
    aftur: { is: 'Byrja upp á nýtt', en: 'Start again', bs: 'Počni ispočetka' },
    sjaAftur: { is: 'Sjá yfirlitið mitt aftur', en: 'See my overview again', bs: 'Pogledaj ponovo svoj pregled' },

    /* Leiðin að fyrstu sölunni */
    stofnaMerki: { is: 'Þín leið', en: 'Your path', bs: 'Tvoj put' },
    stofnaH1: { is: 'Leiðin að <em>fyrstu sölunni</em>', en: 'The path to <em>your first sale</em>', bs: 'Put do <em>prve prodaje</em>' },
    stofnaListiH: { is: 'Fimm skref, eitt í einu', en: 'Five steps, one at a time', bs: 'Pet koraka, jedan po jedan' },
    stofnaMed: { is: 'Við förum í gegnum þetta með þér, skref fyrir skref, og kennum þér jafnóðum.', en: 'We go through it with you, step by step, and teach you along the way.', bs: 'Prolazimo kroz ovo s tobom, korak po korak, i učimo te usput.' },
    stofnaHn: { is: 'Hjálpið mér að ná fyrstu sölunni', en: 'Help me make my first sale', bs: 'Pomozite mi da dođem do prve prodaje' },

    /* Fyrsta skrefið: tengiliður */
    tengMerki: { is: 'Áður en við byrjum', en: 'Before we start', bs: 'Prije nego što počnemo' },
    tengH: { is: 'Hvernig náum við í þig?', en: 'How can we reach you?', bs: 'Kako te možemo kontaktirati?' },
    tengHjalp: { is: 'Svo við getum farið yfir svörin þín og haft samband ef við getum hjálpað.', en: 'So we can go through your answers and get in touch if we can help.', bs: 'Da možemo pogledati tvoje odgovore i javiti ti se ako možemo pomoći.' },
    tengAfram: { is: 'Áfram í spurningarnar', en: 'Continue to the questions', bs: 'Dalje na pitanja' },
    nafnValfrjalst: { is: 'Nafn (valfrjálst)', en: 'Name (optional)', bs: 'Ime (nije obavezno)' },
    netfang: { is: 'Netfang', en: 'Email', bs: 'Email' },
    simiNr: { is: 'Símanúmer', en: 'Phone number', bs: 'Broj telefona' },
    nafnPh: { is: 'Nafnið þitt', en: 'Your name', bs: 'Tvoje ime' },
    netfangPh: { is: 'netfang@example.is', en: 'you@example.com', bs: 'ime@example.com' },
    simiPh: { is: 'Til dæmis 555 1234', en: 'For example +354 555 1234', bs: 'Na primjer +387 61 123 456' },
    villaNetfang: { is: 'Settu inn gilt netfang.', en: 'Please enter a valid email.', bs: 'Upiši ispravan email.' },
    villaSimi: { is: 'Settu inn gilt símanúmer.', en: 'Please enter a valid phone number.', bs: 'Upiši ispravan broj telefona.' },
    villaBaedi: { is: 'Settu inn gilt netfang og símanúmer.', en: 'Please enter a valid email and phone number.', bs: 'Upiši ispravan email i broj telefona.' },
    einkalif: { is: 'Við geymum svörin þín og samskiptaupplýsingarnar til að geta haft samband við þig. Við notum þau ekki í neitt annað.', en: 'We store your answers and contact details so we can get back to you. We don’t use them for anything else.', bs: 'Čuvamo tvoje odgovore i kontakt podatke da bismo ti se mogli javiti. Ne koristimo ih ni za šta drugo.' },
    gildra: { is: 'Ekki fylla þetta út', en: 'Do not fill this in', bs: 'Ne popunjavaj ovo' }
  };

  /* ---------- Staðan ---------- */
  var st = { i: -1, svor: {} };
  function geyma() { try { localStorage.setItem(LYKILL, JSON.stringify(st.svor)); } catch (e) { /* einkagluggi */ } }
  function saekja() {
    try { var s = JSON.parse(localStorage.getItem(LYKILL) || 'null'); return s && typeof s === 'object' ? s : null; } catch (e) { return null; }
  }
  function klaradi(s) {
    if (!s || !s.tengilidur || !s.tengilidur.netfang || !s.put) return false;
    if (s.put === 'stofna') return Array.isArray(s.hindrun) && s.hindrun.length > 0;
    return Array.isArray(s.verk) && s.verk.length > 0 && Array.isArray(s.markmid) && s.markmid.length > 0;
  }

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
  /* Bosníska: 1 sat, 2 til 4 sata, 5 og fleiri sati (21 sat, 22 sata, 25 sati) */
  function satiGen(n) { var x = sati(n); return x === 'sat' ? 'sata' : x; } /* genitiv iza „do“ */
  function sati(n) { var e = n % 10, t = n % 100; if (e === 1 && t !== 11) return 'sat'; if (e >= 2 && e <= 4 && (t < 12 || t > 14)) return 'sata'; return 'sati'; }
  /* „2 til 4 klst.“, „allt að 1 klst.“, „8 klst. eða meira“ (+ „á viku“ ef vika) */
  function timiTexti(lo, hi, vika) {
    var m = mal(), x;
    if (m === 'en') {
      var hr = function (n) { return n === 1 ? 'hour' : 'hours'; };
      if (hi === null) x = lo + ' or more hours';
      else if (lo === 0) x = 'up to ' + hi + ' ' + hr(hi);
      else if (lo === hi) x = lo + ' ' + hr(lo);
      else x = lo + ' to ' + hi + ' hours';
      return x + (vika ? ' a week' : '');
    }
    if (m === 'bs') {
      if (hi === null) x = lo + ' ili više sati';
      else if (lo === 0) x = 'do ' + hi + ' ' + satiGen(hi);
      else if (lo === hi) x = lo + ' ' + sati(lo);
      else x = 'od ' + lo + ' do ' + hi + ' ' + satiGen(hi);
      return x + (vika ? ' sedmično' : '');
    }
    if (hi === null) x = lo + ' klst. eða meira';
    else if (lo === 0) x = 'allt að ' + hi + ' klst.';
    else if (lo === hi) x = lo + ' klst.';
    else x = lo + ' til ' + hi + ' klst.';
    return x + (vika ? ' á viku' : '');
  }
  function timiTextiIs(lo, hi) {
    if (hi === null) return lo + ' klst. eða meira';
    if (lo === 0) return 'allt að ' + hi + ' klst.';
    if (lo === hi) return lo + ' klst.';
    return lo + ' til ' + hi + ' klst.';
  }
  function vaegi(svor, v) { var t = timabil((svor.klst || {})[v]); return t ? (t[1] === null ? 100 : t[0] + t[1]) : 0; }

  /* ---------- Framvinda og stjórnhnappar ---------- */
  function synilegar() { var ut = []; SPURNINGAR.forEach(function (s, i) { if (synileg(i)) ut.push(i); }); return ut; }
  function framvinda(i) {
    var vis = synilegar(), nr = vis.indexOf(i) + 1, alls = vis.length;
    return h('div', { 'class': 'ef-framvinda' }, [
      h('div', { 'class': 'ef-framvinda__lina', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(alls), 'aria-valuenow': String(nr), 'aria-label': T(ORD.framvinda) }, [
        h('i', { style: 'width:' + Math.round((nr / alls) * 100) + '%' })
      ]),
      h('span', { 'class': 'ef-framvinda__tala', texti: (st.svor.put ? nr + '/' + alls : String(nr)) })
    ]);
  }
  function fyrsta() { for (var j = 0; j < SPURNINGAR.length; j++) if (synileg(j)) return j; return 0; }
  function fyrri(i) { var j = i - 1; while (j >= 0 && !synileg(j)) j--; return j; }
  function stjorn(i, afram, auka) {
    var til = h('button', { type: 'button', 'class': 'ef-til-baka', texti: T(ORD.tilBaka) });
    til.addEventListener('click', function () { var j = fyrri(i); if (j >= 0) spurning(j); else tengilidurSkref(); });
    return h('div', { 'class': 'ef-stjorn ef-stjorn--quiz' }, [til, h('div', { 'class': 'ef-stjorn__haegri' }, [auka, afram])]);
  }
  /* Hreinsar svör sem eiga ekki lengur við (t.d. eftir að skipt var um leið) */
  function hreinsa() {
    var l = leid();
    if (Array.isArray(st.svor.verk)) {
      st.svor.verk = st.svor.verk.filter(function (v) { var x = VERK.filter(function (y) { return y[0] === v; })[0]; return x && x[3].indexOf(l) > -1; });
      if (st.svor.klst) Object.keys(st.svor.klst).forEach(function (k) { if (st.svor.verk.indexOf(k) < 0) delete st.svor.klst[k]; });
    }
  }
  function naest(i) {
    hreinsa(); geyma();
    var j = i + 1;
    while (j < SPURNINGAR.length && !synileg(j)) { delete st.svor[SPURNINGAR[j].id]; j++; }
    if (j < SPURNINGAR.length) spurning(j); else greina(function () { nidurstada(undefined, true); });
  }

  /* ---------- Greining: stutt hleðsla áður en niðurstaðan birtist ---------- */
  function greina(buid) {
    st.i = SPURNINGAR.length;
    var svor = st.svor, m = mal();
    var stofna = leid(svor) === 'stofna';
    var nVerk = (svor.verk || []).length;
    var nTol = (svor.tol || []).filter(function (x) { return x !== 'ekkert'; }).length;
    function fj(n, eitt, mork) { return n + ' ' + (n === 1 ? eitt : mork); }
    var skref = stofna ? [
      { is: 'Les svörin þín', en: 'Reading your answers', bs: 'Čitamo tvoje odgovore' },
      { is: 'Skoða hugmyndina og styrkleikana', en: 'Looking at your idea and strengths', bs: 'Gledamo tvoju ideju i jake strane' },
      { is: 'Met tímann sem þú hefur', en: 'Weighing the time you have', bs: 'Procjenjujemo vrijeme koje imaš' },
      { is: 'Teikna leiðina að fyrstu sölunni', en: 'Mapping your path to the first sale', bs: 'Crtamo put do prve prodaje' }
    ] : [
      { is: 'Les svörin þín', en: 'Reading your answers', bs: 'Čitamo tvoje odgovore' },
      leid(svor) === 'rekstur'
        ? { is: 'Skoða greinina og stærð rekstrarins', en: 'Looking at your industry and team size', bs: 'Gledamo djelatnost i veličinu firme' }
        : { is: 'Skoða daginn þinn', en: 'Looking at your day', bs: 'Gledamo tvoj dan' },
      nVerk === 0
        ? { is: 'Kortlegg verkin og kerfin', en: 'Mapping your tasks and systems', bs: 'Mapiramo poslove i sisteme' }
        : nTol > 0
        ? { is: 'Kortlegg ' + fj(nVerk, 'verk', 'verk') + ' og ' + fj(nTol, 'kerfi', 'kerfi'), en: 'Mapping ' + fj(nVerk, 'task', 'tasks') + ' and ' + fj(nTol, 'system', 'systems'), bs: 'Mapiramo poslove (' + nVerk + ') i sisteme (' + nTol + ')' }
        : { is: 'Kortlegg ' + fj(nVerk, 'verk', 'verk'), en: 'Mapping ' + fj(nVerk, 'task', 'tasks'), bs: 'Mapiramo poslove (' + nVerk + ')' },
      { is: 'Finn það sem getur gerst sjálfkrafa', en: 'Finding what can run on its own', bs: 'Tražimo šta može ići samo od sebe' },
      { is: 'Reikna tímann sem þú færð til baka', en: 'Calculating the time you get back', bs: 'Računamo vrijeme koje dobijaš nazad' }
    ];
    var titill = stofna
      ? { is: 'Við greinum hugmyndina þína', en: 'Analyzing your idea', bs: 'Analiziramo tvoju ideju' }
      : { is: 'Við greinum svörin þín', en: 'Analyzing your business', bs: 'Analiziramo tvoje poslovanje' };
    if (leid(svor) === 'fritimi') titill = { is: 'Við greinum svörin þín', en: 'Analyzing your answers', bs: 'Analiziramo tvoje odgovore' };
    var lina = h('div', { 'class': 'ef-greining__lina' });
    var listi = h('ul', { 'class': 'ef-greining__skref' }, skref.map(function (x) {
      return h('li', {}, [h('span', { 'class': 'ef-greining__merki', 'aria-hidden': 'true' }), h('span', { texti: T(x) })]);
    }));
    var stada = h('p', { 'class': 'ef-greining__stada', role: 'status', 'aria-live': 'polite', texti: T(skref[0]) });
    syna([h('div', { 'class': 'ef-greining' }, [
      h('h1', { texti: T(titill) }),
      h('div', { 'class': 'ef-greining__braut', 'aria-hidden': 'true' }, [lina]),
      listi, stada
    ])]);
    var lidir = listi.children, bil = kyrrt ? 500 : 1300, k = 0;
    var audkenni = st.greiningId = (st.greiningId || 0) + 1;
    function skrefFram() {
      if (st.greiningId !== audkenni) return;
      if (k > 0) { lidir[k - 1].classList.remove('is-virkt'); lidir[k - 1].classList.add('is-buid'); }
      lina.style.width = Math.round((k / skref.length) * 100) + '%';
      if (k === skref.length) { setTimeout(function () { if (st.greiningId === audkenni) buid(); }, kyrrt ? 200 : 600); return; }
      lidir[k].classList.add('is-virkt');
      stada.textContent = T(skref[k]) + '...';
      k++;
      setTimeout(skrefFram, bil + (k === skref.length ? 300 : 0));
    }
    skrefFram();
  }
  function erSidust(i) { for (var j = i + 1; j < SPURNINGAR.length; j++) if (synileg(j)) return false; return true; }

  /* ---------- Ein spurning ---------- */
  function spurning(i, fokus) {
    st.i = i;
    var s = SPURNINGAR[i];
    if (s.gerd === 'timar') return spurningTimar(i, s, fokus);
    if (s.gerd === 'texti') return spurningTexti(i, s, fokus);

    var fleiri = s.gerd === 'fleiri';
    var kostir = s.valkostirFn ? s.valkostirFn(st.svor) : valkostirFyrir(s);
    var leyfd = kostir.map(function (v) { return v[0]; });
    var valid = fleiri ? (Array.isArray(st.svor[s.id]) ? st.svor[s.id].filter(function (x) { return leyfd.indexOf(x) > -1; }) : []) : st.svor[s.id];
    var aframTexti = erSidust(i) ? (leid() === 'stofna' ? SPURNINGAR.filter(function (q) { return q.id === 'lysing'; })[0].aframTexti : ORD.sjaNidurstodu) : ORD.afram;
    var afram = h('button', { type: 'button', 'class': 'btn btn--lg', texti: T(aframTexti) });
    function uppfaeraAfram() { afram.disabled = fleiri ? !valid.length : !valid; }
    afram.addEventListener('click', function () { if (!afram.disabled) { st.svor[s.id] = fleiri ? valid.slice() : valid; naest(i); } });

    var listi = h('ul', {
      'class': 'ef-valkostir' + (fleiri ? ' ef-valkostir--fleiri' : '') + (kostir.length <= 5 ? ' ef-valkostir--einn' : ''),
      'aria-labelledby': 'ef-s'
    }, kostir.map(function (v) {
      var virkur = fleiri ? valid.indexOf(v[0]) > -1 : valid === v[0];
      var hn = h('button', { type: 'button', 'class': 'ef-val', 'data-val': v[0], 'aria-pressed': String(virkur) }, [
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
          syndAuka();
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
    /* Auka reitir sem birtast bara þegar ákveðinn valkostur er valinn (slóð, annað) */
    var auka = (s.aukareitir || []).map(function (r) {
      var reitur = h('input', { type: r.type, id: 'ef-a-' + r.key, inputmode: r.inputmode || null, placeholder: T(r.ph), maxlength: '200', autocomplete: 'off' });
      reitur.value = typeof st.svor[r.key] === 'string' ? st.svor[r.key] : '';
      reitur.addEventListener('input', function () { st.svor[r.key] = reitur.value.trim(); geyma(); });
      var lbl = h('label', { 'class': 'ef-auka', 'for': 'ef-a-' + r.key, 'data-fyrir': r.id }, [h('span', { texti: T(r.label) }), reitur]);
      return lbl;
    });
    function syndAuka() { auka.forEach(function (l) { l.hidden = !(fleiri && valid.indexOf(l.getAttribute('data-fyrir')) > -1); }); }
    syndAuka();
    uppfaeraAfram();

    syna([
      framvinda(i),
      h('div', { 'class': 'ef-spurning' }, [
        h('h1', { id: 'ef-s', texti: T(s.texti) }),
        s.hjalp ? h('p', { 'class': 'ef-hjalp', texti: T(s.hjalp) }) : null,
        listi,
        auka.length ? h('div', { 'class': 'ef-aukareitir' }, auka) : null
      ]),
      /* Einn valkostur fer sjálfkrafa áfram; Áfram sést bara ef búið er að svara (eftir Til baka) */
      stjorn(i, fleiri || st.svor[s.id] ? afram : null, null)
    ], fokus);
  }

  /* Tími á hvert valið verk: ein röð af hnöppum á hvert verk */
  function spurningTimar(i, s, fokus) {
    var rod0 = VERK.map(function (x) { return x[0]; });
    var verk = (st.svor.verk || []).slice().sort(function (x, y) { return rod0.indexOf(x) - rod0.indexOf(y); });
    if (!verk.length) return spurning(fyrri(i), fokus);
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
          var fyrstaSvar = !klst[v];
          klst[v] = t[0];
          hopur.querySelectorAll('.ef-flis').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
          st.svor.klst = Object.assign({}, klst);
          rod.classList.add('is-svarad');
          uppfaeraAfram();
          if (fyrstaSvar && !kyrrt) {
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

  /* Valfrjáls texti */
  function spurningTexti(i, s, fokus) {
    var svaedi = h('textarea', { id: 'ef-ord', 'class': 'ef-textasvar', rows: '3', maxlength: '400', placeholder: T(s.ph), 'aria-labelledby': 'ef-s', 'aria-describedby': 'ef-hj' });
    svaedi.value = typeof st.svor[s.id] === 'string' ? st.svor[s.id] : '';
    svaedi.addEventListener('input', function () { st.svor[s.id] = svaedi.value; geyma(); });
    var sidust = erSidust(i);
    var afram = h('button', { type: 'button', 'class': 'btn btn--lg', texti: T(sidust ? (s.aframTexti || ORD.sjaNidurstodu) : ORD.afram) });
    afram.addEventListener('click', function () { st.svor[s.id] = svaedi.value.trim(); naest(i); });
    var sleppa = h('button', { type: 'button', 'class': 'ef-sleppa', texti: T(ORD.sleppa) });
    sleppa.addEventListener('click', function () { st.svor[s.id] = ''; naest(i); });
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

  /* ---------- Það sem kemur fram í niðurstöðunni ---------- */
  function radLisi(svor) {
    var verk = (svor.verk || []).filter(function (v) { return RAD[v]; });
    verk.sort(function (x, y) { return vaegi(svor, y) - vaegi(svor, x); });
    return verk;
  }

  /* Leiðin að fyrstu sölunni: fimm skref sniðin að svörunum */
  function stofnaSkref(svor) {
    var styrkur = (svor.styrkur || []).filter(function (x) { return x !== 'annad'; }).map(function (id) {
      var v = SPURNINGAR.filter(function (q) { return q.id === 'styrkur'; })[0].valkostir.filter(function (x) { return x[0] === id; })[0];
      return v ? v[1] : null;
    }).filter(Boolean);
    /* Stutt heiti á styrkleikunum (á íslensku í þágufalli á eftir „í“) */
    var STYRK = {
      handverk: { is: 'handverki', en: 'crafts', bs: 'zanat' }, matur: { is: 'matargerð', en: 'food', bs: 'kuhanje' },
      ithrottir: { is: 'íþróttum', en: 'sports', bs: 'sport' }, honnun: { is: 'hönnun', en: 'design', bs: 'dizajn' },
      taekni: { is: 'tækni', en: 'tech', bs: 'tehnologija' }, sala: { is: 'sölu', en: 'sales', bs: 'prodaja' },
      kennsla: { is: 'kennslu', en: 'teaching', bs: 'podučavanje' }, fegurd: { is: 'snyrtingu', en: 'beauty', bs: 'ljepota' }
    };
    var styrkIds = (svor.styrkur || []).filter(function (x) { return STYRK[x]; });
    function listiStyrk(m) {
      var l = styrkIds.map(function (x) { return STYRK[x][m]; });
      var og = m === 'en' ? ' and ' : (m === 'bs' ? ' i ' : ' og ');
      return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + og + l[l.length - 1];
    }
    var fyrirtaeki = svor.kaupandi === 'fyrirtaeki';
    var skref = [];
    if (svor.hugmynd === 'ja') skref.push({
      t: { is: 'Prófaðu hugmyndina', en: 'Test the idea', bs: 'Testiraj ideju' },
      f: { is: 'Þú talar við fimm manns sem gætu keypt af þér, áður en þú eyðir krónu.', en: 'Before you spend any money, you talk to five people who might buy from you.', bs: 'Razgovaraš s pet ljudi koji bi mogli kupiti od tebe, prije nego što išta potrošiš.' } });
    else if (svor.hugmynd === 'nokkrar') skref.push({
      t: { is: 'Veldu eina hugmynd', en: 'Pick one idea', bs: 'Izaberi jednu ideju' },
      f: { is: 'Við berum hugmyndirnar saman og veljum þá sem er auðveldast að selja fyrst.', en: 'We compare your ideas and pick the one that is easiest to sell first.', bs: 'Uporedimo tvoje ideje i izaberemo onu koju je najlakše prvo prodati.' } });
    else skref.push({
      t: { is: 'Finndu hugmyndina', en: 'Find your idea', bs: 'Pronađi svoju ideju' },
      f: styrkIds.length ? {
        is: 'Við byrjum á styrkleikum þínum í ' + listiStyrk('is') + '. Svo finnum við tvær til þrjár hugmyndir sem passa.',
        en: 'We start with your strengths in ' + listiStyrk('en') + '. Then we find two or three ideas that fit.',
        bs: 'Krećemo od tvojih jakih strana: ' + listiStyrk('bs') + '. Onda nađemo dvije do tri ideje koje ti odgovaraju.'
      } : { is: 'Við byrjum á því sem þú kannt og finnum tvær til þrjár hugmyndir sem passa.', en: 'We start with what you’re good at and find two or three ideas that fit.', bs: 'Krećemo od onoga što znaš i nađemo dvije do tri ideje koje ti odgovaraju.' } });
    skref.push({
      t: { is: 'Það sem þú selur', en: 'One simple offer', bs: 'Jedna jednostavna ponuda' },
      f: fyrirtaeki
        ? { is: 'Ein þjónusta á einu verði, sem leysir skýran vanda fyrir fyrirtæki.', en: 'One service, one price and a clear answer to which problem it solves for businesses.', bs: 'Jedna usluga, jedna cijena, jasno koji problem rješava firmi.' }
        : { is: 'Ein vara eða þjónusta á einu verði, og þú veist nákvæmlega fyrir hvern hún er.', en: 'One product or service, one price and a clear idea of who it’s for.', bs: 'Jedan proizvod ili usluga, jedna cijena, jasno za koga je.' } });
    skref.push({
      t: { is: 'Einföld síða', en: 'A one-page site', bs: 'Jednostavna stranica' },
      f: { is: 'Ein síða sem segir hvað þú býður upp á, fyrir hvern það er og hvernig fólk kaupir.', en: 'One page that says what you offer, who it’s for and how people buy.', bs: 'Jedna stranica koja kaže šta nudiš, za koga i kako se kupuje.' } });
    skref.push({
      t: { is: 'Fyrstu 10 viðskiptavinirnir', en: 'The first 10 customers', bs: 'Prvih 10 kupaca' },
      f: fyrirtaeki
        ? { is: 'Þú hefur beint samband við 10 fyrirtæki sem passa. Við hjálpum þér með skilaboðin.', en: 'You reach out directly to 10 businesses that are a good fit. We help you write the messages.', bs: 'Direktno kontaktiraš 10 firmi kojima tvoja ponuda odgovara. Pomažemo ti s porukama.' }
        : { is: 'Þú byrjar á fólkinu sem þú þekkir og samfélagsmiðlunum. Við hjálpum þér með skilaboðin.', en: 'You start with people you know and your social media. We help you write the messages.', bs: 'Počinješ od ljudi koje poznaješ i društvenih mreža. Pomažemo ti s porukama.' } });
    skref.push({
      t: { is: 'Fyrsta salan', en: 'The first sale', bs: 'Prva prodaja' },
      f: svor.selt === 'oft'
        ? { is: 'Þú kannt að selja. Nú gerirðu það undir þínu eigin nafni.', en: 'You know how to sell. Now you do it under your own name.', bs: 'Znaš prodavati. Sada to radiš pod svojim imenom.' }
        : { is: 'Þú nærð fyrstu sölunni og lærir af henni áður en þú byggir ofan á hana.', en: 'You make your first sale and learn from it before you build more.', bs: 'Ostvariš prvu prodaju i učiš iz nje prije nego što kreneš dalje.' } });
    return skref;
  }
  /* Tillögur út frá kerfunum sem fólk notar í dag (engin verð, engar tölur) */
  var TILLOGUR = [
    { id: 'bokun', ef: function (s) { var t = s.tol || []; return leid(s) === 'rekstur' && !hefur(t, 'bokunarkerfi') && (hefur(t, 'excel') || hefur(t, 'blad') || hefur(t, 'ekkert') || hefur(s.verk, 'bokanir')); },
      t: { is: 'Sjálfvirkt bókunarkerfi tengt við greiðslur', en: 'An automatic booking system connected to payments', bs: 'Automatski sistem za rezervacije povezan s plaćanjima' },
      f: { is: 'Viðskiptavinir bóka og greiða sjálfir, og þú þarft ekki að færa neitt inn í töflu.', en: 'Customers book and pay on their own, and you don’t have to enter anything into a spreadsheet.', bs: 'Mušterije same rezervišu i plate, a ti ništa ne moraš upisivati u tabelu.' } },
    { id: 'crm', ef: function (s) { var t = s.tol || []; return leid(s) === 'rekstur' && hefur(t, 'excel') && !hefur(t, 'crm'); },
      t: { is: 'Eitt viðskiptamannakerfi í stað Excel', en: 'One customer system instead of Excel', bs: 'Jedan sistem za kupce umjesto Excela' },
      f: { is: 'Allir viðskiptavinir, samskipti og næstu skref á einum stað sem uppfærist sjálfur.', en: 'All your customers, conversations and next steps in one place that updates itself.', bs: 'Svi kupci, razgovori i sljedeći koraci na jednom mjestu koje se samo ažurira.' } },
    { id: 'greidslur', ef: function (s) { var t = s.tol || []; return leid(s) === 'rekstur' && hefur(t, 'bokunarkerfi') && !hefur(t, 'greidslur'); },
      t: { is: 'Greiðslur tengdar við bókunarkerfið', en: 'Payments connected to your booking system', bs: 'Plaćanja povezana sa sistemom za rezervacije' },
      f: { is: 'Fólk greiðir um leið og það bókar eða skráir sig, og þú þarft ekki að rukka eftir á.', en: 'People pay when they book or sign up, so you don’t have to chase payment afterwards.', bs: 'Ljudi plate čim rezervišu ili se prijave, pa ne moraš naknadno naplaćivati.' } },
    { id: 'bokhald', ef: function (s) { return leid(s) === 'rekstur' && hefur(s.tol, 'bokhaldskerfi') && (hefur(s.verk, 'reikningar') || hefur(s.verk, 'innheimta')); },
      t: { is: 'Bókhaldskerfið sendir reikninga og áminningar', en: 'Your accounting software sends invoices and reminders', bs: 'Knjigovodstveni program sam šalje račune i podsjetnike' },
      f: { is: 'Reikningar og áminningar fara sjálfir út úr kerfinu sem þú ert nú þegar með.', en: 'Invoices and reminders go out on their own from the system you already have.', bs: 'Računi i podsjetnici idu sami iz sistema koji već imaš.' } },
    { id: 'fyrirspurnir', ef: function (s) { return leid(s) === 'rekstur' && hefur(s.tol, 'skilabod'); },
      t: { is: 'Allar fyrirspurnir á einum stað', en: 'All enquiries in one place', bs: 'Svi upiti na jednom mjestu' },
      f: { is: 'Fyrirspurnir af Messenger, SMS og tölvupósti koma á einn stað, með tilbúnum svörum.', en: 'Enquiries from Messenger, text and email arrive in one place, with replies ready to go.', bs: 'Upiti s Messengera, SMS-a i emaila stižu na jedno mjesto, s pripremljenim odgovorima.' } },
    { id: 'postlisti', ef: function (s) { var t = s.tol || []; return leid(s) === 'rekstur' && hefur(t, 'samfelag') && !hefur(t, 'postlisti'); },
      t: { is: 'Póstlisti sem fylgjendur skrá sig á', en: 'A mailing list your followers can join', bs: 'Mailing lista na koju se pratioci mogu prijaviti' },
      f: { is: 'Fólk sem fylgir þér skráir sig á póstlista og fær sjálfvirka kveðju.', en: 'People who follow you join your mailing list and get an automatic welcome.', bs: 'Ljudi koji te prate prijave se na mailing listu i automatski dobiju poruku dobrodošlice.' } },
    { id: 'vefur', ef: function (s) { var t = s.tol || []; return leid(s) === 'rekstur' && !hefur(t, 'vefsida'); },
      t: { is: 'Einföld vefsíða með skráningu', en: 'A simple website with sign-up', bs: 'Jednostavna web stranica s prijavom' },
      f: { is: 'Vefsíða þar sem fólk getur skráð sig eða bókað beint.', en: 'A website where people can sign up or book directly.', bs: 'Web stranica na kojoj se ljudi mogu direktno prijaviti ili rezervisati.' } },
    { id: 'dagatalFri', ef: function (s) { return leid(s) === 'fritimi' && !hefur(s.tolFri, 'dagatal'); },
      t: { is: 'Dagatal sem minnir á sjálft', en: 'A calendar that reminds you by itself', bs: 'Kalendar koji te sam podsjeća' },
      f: { is: 'Eitt dagatal í símanum fyrir alla fjölskylduna, með áminningum sem koma sjálfkrafa.', en: 'One calendar on your phone for the whole family, with reminders that come automatically.', bs: 'Jedan kalendar na telefonu za cijelu porodicu, s podsjetnicima koji stižu sami.' } },
    { id: 'bankiFri', ef: function (s) { return leid(s) === 'fritimi' && hefur(s.tolFri, 'banki'); },
      t: { is: 'Greiðslur heimilisins á sjálfstýringu', en: 'Household payments on autopilot', bs: 'Kućna plaćanja na autopilotu' },
      f: { is: 'Við setjum upp sjálfvirkar greiðslur og yfirlit í bankaappinu sem þú notar nú þegar, eftir því sem bankinn býður upp á.', en: 'We set up automatic payments and an overview in the banking app you already use, as far as your bank allows.', bs: 'Postavimo automatska plaćanja i pregled u bankovnoj aplikaciji koju već koristiš, koliko banka dozvoljava.' } },
    { id: 'ekkertFri', ef: function (s) { return leid(s) === 'fritimi' && hefur(s.tolFri, 'ekkert'); },
      t: { is: 'Eitt einfalt forrit til að byrja', en: 'One simple app to start with', bs: 'Jedna jednostavna aplikacija za početak' },
      f: { is: 'Við byrjum á einu forriti sem heldur utan um allt, svo ekkert gleymist.', en: 'We start with one app that keeps track of everything, so nothing gets forgotten.', bs: 'Počinjemo s jednom aplikacijom koja prati sve, da se ništa ne zaboravi.' } }
  ];
  function tillogur(svor) {
    var listi = TILLOGUR.filter(function (x) { return x.ef(svor); });
    /* Það sem pirrar mest fær forgang */
    var verst = { bokunarkerfi: 'greidslur', excel: 'crm', blad: 'bokun', bokhaldskerfi: 'bokhald', skilabod: 'fyrirspurnir', samfelag: 'postlisti' }[svor.tolVerst];
    if (verst) listi.sort(function (x, y) { return (y.id === verst) - (x.id === verst); });
    return listi.slice(0, 2);
  }

  /* Ein lína á hverja hindrun sem var valin */
  var HINDRUN_LINA = {
    timi: { is: 'Leiðin er sniðin að þeim tíma sem þú hefur.', en: 'The path is set up to fit the time you have.', bs: 'Put je napravljen tako da stane u vrijeme koje imaš.' },
    peningar: { is: 'Þú prófar hugmyndina áður en þú eyðir peningum.', en: 'You test the idea before you spend any money.', bs: 'Prvo testiraš, pa tek onda trošiš novac.' },
    sjalfstraust: { is: 'Þú þarft ekki að hafa allt á hreinu. Við gerum þetta saman.', en: 'You don’t need to have it all figured out. We’ll do this together.', bs: 'Ne moraš imati sve riješeno. Idemo zajedno.' },
    byrja: { is: 'Þú byrjar á skrefi 1 og hugsar ekki lengra í bili.', en: 'You start with step 1 and don’t think further ahead for now.', bs: 'Počinješ s korakom 1. Samo s tim.' }
  };

  var PAKKAR = {
    timi: { is: 'Tími til baka', en: 'Time back', bs: 'Vrijeme nazad' },
    kerfi: { is: 'Allt kerfið', en: 'The whole system', bs: 'Cijeli sistem' },
    fyrsta: { is: 'Fyrsta salan', en: 'The first sale', bs: 'Prva prodaja' }
  };

  /* Samantekt fyrir Tveir, alltaf á íslensku svo hún lesist eins í pósthólfinu */
  function samantekt(svor) {
    var ut = {};
    ut['Leið'] = TI(LEIDIR[leid(svor)]);
    if (svor.pakki && PAKKAR[svor.pakki]) ut['Pakki sem smellt var á'] = TI(PAKKAR[svor.pakki]);
    /* Kerfin fremst svo Mirza sjái uppsetninguna strax */
    if (leid(svor) === 'rekstur' && Array.isArray(svor.tol)) {
      ut['Kerfi í dag'] = svor.tol.map(function (id) { return id === 'annad' && svor.tolAnnad ? 'Annað: ' + svor.tolAnnad : TI(heitiAf(TOL, id)); }).join(', ') || '(ekkert valið)';
      if (svor.tolVerst) ut['Tekur mestan tíma eða pirrar mest'] = svor.tolVerst === 'ekkertSer' ? 'Ekkert sérstakt' : (svor.tolVerst === 'annad' && svor.tolAnnad ? svor.tolAnnad : TI(heitiAf(TOL, svor.tolVerst)));
      ut['Vefsíða'] = hefur(svor.tol, 'vefsida') ? (svor.vefSlod || 'Já, slóð ekki gefin') : 'Nei, ekki valin';
    }
    if (leid(svor) === 'fritimi' && Array.isArray(svor.tolFri)) ut['Kerfi í dag'] = svor.tolFri.map(function (id) { return TI(heitiAf(TOL_FRI, id)); }).join(', ');
    SPURNINGAR.forEach(function (s) {
      if (s.id === 'put' || s.id === 'tol' || s.id === 'tolVerst' || s.id === 'tolFri' || !synilegS(s, svor)) return;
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
    if (leid(svor) === 'stofna') {
      ut['Leiðin að fyrstu sölunni'] = stofnaSkref(svor).map(function (x) { return TI(x.t); }).join(' | ');
    } else {
      var sam = samtals(svor);
      if (sam) ut['Samtals á viku (þeirra mat)'] = timiTextiIs(sam.lo, sam.hi);
      ut['Það sem við myndum gera'] = radLisi(svor).map(function (v) { return TI(RAD[v].t); })
        .concat(svor.gervi === 'aldrei' ? [TI(GERVI_RAD.t)] : []).join(' | ');
      var tl = tillogur(svor);
      if (tl.length) ut['Tillögur út frá kerfum'] = tl.map(function (x) { return TI(x.t); }).join(' | ');
    }
    return ut;
  }

  /* ---------- Sending til Tveir (Formspree) ----------
     gerd 'svor': sjálfkrafa þegar spurningunum lýkur.
     gerd 'tilbod': þegar ýtt er á takkann í lokin. */
  function sendaTilTveir(svor, gerd) {
    var t = svor.tengilidur || {};
    var stofna = leid(svor) === 'stofna';
    var forskeyti = mal() === 'bs' ? '[BS] ' : '';
    var efni = gerd === 'tilbod'
      ? (stofna ? 'Einfalda: Fyrsta salan, beiðni um hjálp af tveir.is' : 'Einfalda: beiðni um tilboð af tveir.is')
      : (stofna ? 'Einfalda: ný svör, Fyrsta salan' : 'Einfalda: ný svör af tveir.is');
    var gogn = new FormData();
    gogn.append('nafn', t.nafn || '');
    gogn.append('netfang', t.netfang || '');
    gogn.append('simi', t.simi || '');
    gogn.append('_replyto', t.netfang || '');
    gogn.append('_gotcha', st.gildra || '');
    gogn.append('_subject', forskeyti + efni);
    gogn.append('gerd', gerd === 'tilbod' ? (stofna ? 'BEIÐNI: STARTER KIT TILBOÐ' : 'BEIÐNI UM TILBOÐ') : 'Svör (ekki enn beðið um tilboð)');
    gogn.append('tungumal', { is: 'íslenska', en: 'enska', bs: 'bosníska' }[mal()]);
    var sam = samantekt(svor); Object.keys(sam).forEach(function (k) { gogn.append(k, sam[k]); });
    if (window.tveirRakning) {
      try { gogn.append('uppruni', window.tveirRakning.lysing()); window.tveirRakning.skra(gogn, gerd === 'tilbod' ? 'Einfalda: beiðni' : 'Einfalda: svör'); } catch (e) { /* rakning má aldrei stöðva sendinguna */ }
    }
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
      spurning(fyrsta());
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

  /* Takkinn í lokin: einn smellur sendir beiðnina */
  function lokaTakki(svor, texti) {
    var t = svor.tengilidur || {};
    var stada = h('p', { 'class': 'ef-form__stada', role: 'status', 'aria-live': 'polite', hidden: true });
    var senda = h('button', { type: 'button', 'class': 'btn btn--lg ef-tilbod__takki', texti: T(texti) });
    var svaedi = h('div', { 'class': 'ef-tilbod' }, [senda, stada]);
    function birta(x, gerd) { stada.textContent = x; stada.className = 'ef-form__stada ef-form__stada--' + gerd; stada.hidden = false; }
    function buid() { senda.hidden = true; birta(T(ORD.takkTilbod)(t.netfang, t.simi), 'takk'); }
    if (st.tilbodSent) buid();
    senda.addEventListener('click', function () {
      if (senda.disabled || st.tilbodSent) return;
      senda.disabled = true; senda.textContent = T(ORD.sendir);
      st.tilbodSendir = true;
      stada.hidden = true; stada.textContent = '';
      sendaTilTveir(svor, 'tilbod')
        .then(function () {
          st.tilbodSendir = false; st.tilbodSent = true;
          buid(); stada.setAttribute('tabindex', '-1'); stada.focus();
          try { if (window.gtag) window.gtag('event', 'einfalda_tilbod'); } catch (er) { /* ekkert */ }
        })
        .catch(function () { st.tilbodSendir = false; birta(T(ORD.netvilla), 'villa'); senda.disabled = false; senda.textContent = T(texti); });
    });
    return svaedi;
  }

  function afturTakki() {
    var aftur = h('button', { type: 'button', 'class': 'ef-til-baka ef-aftur', texti: T(ORD.aftur) });
    aftur.addEventListener('click', function () {
      /* Tengiliðurinn helst, svörin hreinsast */
      st.svor = { tengilidur: st.svor.tengilidur }; st.tilbodSent = false; geyma(); tengilidurSkref();
    });
    return h('div', { 'class': 'ef-stjorn' }, [aftur]);
  }

  function numeradur(atridi) {
    return h('ol', { 'class': 'ef-skyrsla' }, atridi.map(function (x, n) {
      return h('li', { 'class': 'ef-skyrsla__atridi' }, [
        h('span', { 'class': 'ef-skyrsla__nr', 'aria-hidden': 'true', texti: String(n + 1) }),
        h('div', { 'class': 'ef-skyrsla__texti' }, [
          h('h3', { texti: T(x.t) }),
          h('p', { texti: T(x.f) }),
          x.timi ? h('p', { 'class': 'ef-skyrsla__timi', texti: T(ORD.tekurIDag) + x.timi }) : null
        ])
      ]);
    }));
  }

  /* Fyrirsögnin: tíminn sem verkin taka í dag, eftir þeirra eigin svörum */
  function fyrirsogn(sam) {
    var m = mal();
    if (!sam) return { is: 'Þetta getum við tekið af þér.', en: 'This is what we can take off your hands.', bs: 'Ovo možemo preuzeti od tebe.' }[m];
    var x = timiTexti(sam.lo, sam.hi, false);
    if (m === 'en') return 'You could get <em>' + x + '</em> a week back.';
    if (m === 'bs') return 'Moglo bi ti se vratiti <em>' + x + '</em> sedmično.';
    return 'Þú gætir fengið <em>' + x + '</em> á viku til baka.';
  }

  /* nytt: true þegar spurningunum var að ljúka (þá fara svörin sjálfkrafa til Tveir) */
  function nidurstada(fokus, nytt) {
    st.i = SPURNINGAR.length;
    var svor = st.svor;
    if (leid(svor) === 'stofna') nidurstadaStofna(svor, fokus);
    else nidurstadaTimi(svor, fokus);
    if (nytt && !st.sentSvor) {
      st.sentSvor = true;
      sendaTilTveir(svor, 'svor')
        .then(function () { svor.sent = true; geyma(); })
        .catch(function () { st.sentSvor = false; });
      try { if (window.gtag) window.gtag('event', 'einfalda_plan'); } catch (e) { /* ekkert */ }
    }
  }

  function nidurstadaTimi(svor, fokus) {
    var sam = samtals(svor);
    var atridi = radLisi(svor).map(function (v) {
      var t = timabil((svor.klst || {})[v]);
      return { t: RAD[v].t, f: RAD[v].f, timi: t ? timiTexti(t[0], t[1], true) : null };
    });
    if (svor.gervi === 'aldrei') atridi.push(GERVI_RAD);
    syna([
      h('div', { 'class': 'ef-plan__haus' }, [
        h('p', { 'class': 'ef-merki', texti: T(ORD.badge) }),
        h('h1', { html: fyrirsogn(sam) }),
        sam ? h('p', { 'class': 'lead', texti: T(ORD.fyrirsognSkyring) }) : null
      ]),
      h('h2', { 'class': 'ef-plan__undir', texti: T(ORD.listiH) }),
      numeradur(atridi),
      (function (tl) {
        if (!tl.length) return null;
        return h('section', { 'class': 'ef-tillogur', 'aria-labelledby': 'ef-till-h' }, [
          h('h2', { id: 'ef-till-h', texti: T(ORD.tillogurH) }),
          h('ul', {}, tl.map(function (x) { return h('li', {}, [h('h3', { texti: T(x.t) }), h('p', { texti: T(x.f) })]); }))
        ]);
      })(tillogur(svor)),
      (function (b) {
        b = (b || []).filter(function (x) { return x !== 'ekkert'; });
        if (leid(svor) !== 'rekstur' || !b.length) return null;
        return h('section', { 'class': 'ef-baeta', 'aria-labelledby': 'ef-baeta-h' }, [
          h('h2', { id: 'ef-baeta-h', texti: T({ is: 'Og það sem þú vilt bæta við', en: 'And what you want to add', bs: 'I ono što želiš dodati' }) }),
          h('ul', { 'class': 'ef-baeta__listi' }, b.map(function (id) { return h('li', { texti: T(heitiAf(BAETA, id)) }); })),
          h('p', { 'class': 'ef-baeta__texti', texti: T({ is: 'Við förum yfir þetta með þér í sama tilboðinu.', en: 'We cover this with you in the same quote.', bs: 'Ovo prolazimo s tobom u istoj ponudi.' }) })
        ]);
      })(svor.baeta),
      h('div', { 'class': 'ef-trygging' }, [
        h('h2', { texti: T(ORD.tryggingH) }),
        h('p', { texti: T(ORD.trygging) })
      ]),
      h('div', { 'class': 'ef-lok', id: 'tilbod' }, [
        h('p', { 'class': 'ef-lok__lina', texti: T(ORD.loford) }),
        h('p', { 'class': 'ef-lok__lina', texti: T(ORD.samdaegurs) }),
        personulegt(),
        lokaTakki(svor, ORD.ctaHn)
      ]),
      afturTakki()
    ], fokus);
  }

  /* Áhersla rétt fyrir ofan tilboðstakkann: persónulegur aðstoðarmaður, ekki eitt verk */
  var PERSONULEGT = {
    h: { is: 'Ég verð þinn persónulegi aðstoðarmaður', en: 'I will be your personal assistant', bs: 'Ja ću biti tvoj lični asistent' },
    t: { is: 'Þetta er ekki bara hjálp við eitt verk. Ég fylgi þér alla leið að markmiðunum þínum og frelsinu sem þú ert að sækjast eftir.', en: 'This is not just me helping you with one thing. I work with you all the way to your goals and the freedom you are after.', bs: 'Ovo nije samo pomoć oko jedne stvari. Idem s tobom cijelim putem do tvojih ciljeva i slobode koju želiš.' }
  };
  function personulegt() {
    return h('div', { 'class': 'ef-personulegt' }, [
      h('span', { 'class': 'ef-personulegt__merki', 'aria-hidden': 'true', texti: '★' }),
      h('div', {}, [h('strong', { texti: T(PERSONULEGT.h) }), h('p', { texti: T(PERSONULEGT.t) })])
    ]);
  }

  /* Starter kit tilboðið í lok leiðarinnar að fyrstu sölunni */
  var STARTKIT = {
    merki: { is: 'Starter kit', en: 'Starter kit', bs: 'Starter kit' },
    h: { is: 'Byrjaðu með Starter kit', en: 'Get started with the Starter kit', bs: 'Kreni sa Starter kitom' },
    lead: { is: 'Allt sem þú þarft til að fara frá hugmynd að fyrstu sölunni, sett upp fyrir þig.', en: 'Everything you need to go from idea to first sale, set up for you.', bs: 'Sve što ti treba da od ideje dođeš do prve prodaje, postavljeno za tebe.' },
    atridi: [
      [{ is: 'Vörumerki', en: 'Brand', bs: 'Brend' }, { is: 'Nafn, merki, litir og tónn, svo þú lítur út eins og alvöru fyrirtæki frá fyrsta degi.', en: 'Name, logo, colours and tone, so you look like a real company from day one.', bs: 'Ime, logo, boje i ton, da od prvog dana izgledaš kao prava firma.' }],
      [{ is: 'Vefsíða', en: 'Website', bs: 'Web stranica' }, { is: 'Ein síða sem selur, með formi og mælingum.', en: 'One page that sells, with a form and analytics.', bs: 'Jedna stranica koja prodaje, s formom i analitikom.' }],
      [{ is: 'Fyrstu auglýsingarnar', en: 'Your first ads', bs: 'Prve reklame' }, { is: 'Meta uppsetning, markhópur og fyrsta herferðin, mæld frá byrjun.', en: 'Meta setup, targeting and the first campaign, measured from the start.', bs: 'Meta postavke, ciljanje i prva kampanja, mjereno od početka.' }],
      [{ is: 'Leiðsögn að fyrstu sölunni', en: 'Guidance to your first sale', bs: 'Vođenje do prve prodaje' }, { is: 'Við förum í gegnum skrefin fimm með þér og kennum þér jafnóðum.', en: 'We go through the five steps with you and teach you along the way.', bs: 'Prolazimo kroz pet koraka s tobom i učimo te usput.' }]
    ],
    svar: { is: 'Þú færð plan og verð innan sólarhrings. Og alltaf svar samdægurs ef eitthvað kemur upp.', en: 'You get a plan and a price within 24 hours. And always an answer the same day if anything comes up.', bs: 'Plan i cijenu dobiješ u roku od 24 sata. I uvijek odgovor istog dana ako nešto iskrsne.' },
    takki: { is: 'Fá Starter kit tilboð', en: 'Get the Starter kit deal', bs: 'Uzmi Starter kit ponudu' }
  };
  function startkit(svor) {
    return h('section', { 'class': 'ef-startkit', id: 'tilbod', 'aria-labelledby': 'ef-startkit-h' }, [
      h('p', { 'class': 'ef-merki', texti: T(STARTKIT.merki) }),
      h('h2', { id: 'ef-startkit-h', texti: T(STARTKIT.h) }),
      h('p', { 'class': 'ef-startkit__lead', texti: T(STARTKIT.lead) }),
      h('ul', { 'class': 'ef-startkit__listi' }, STARTKIT.atridi.map(function (x) {
        return h('li', {}, [h('span', { 'class': 'ef-startkit__hak', 'aria-hidden': 'true' }), h('div', {}, [h('strong', { texti: T(x[0]) }), h('span', { texti: T(x[1]) })])]);
      })),
      h('p', { 'class': 'ef-startkit__svar', texti: T(STARTKIT.svar) }),
      personulegt(),
      lokaTakki(svor, STARTKIT.takki)
    ]);
  }

  function nidurstadaStofna(svor, fokus) {
    var linur = (svor.hindrun || []).map(function (x) { return HINDRUN_LINA[x]; }).filter(Boolean);
    syna([
      h('div', { 'class': 'ef-plan__haus' }, [
        h('p', { 'class': 'ef-merki', texti: T(ORD.stofnaMerki) }),
        h('h1', { html: T(ORD.stofnaH1) }),
        linur.length ? h('p', { 'class': 'lead', texti: linur.map(T).join(' ') }) : null
      ]),
      h('h2', { 'class': 'ef-plan__undir', texti: T(ORD.stofnaListiH) }),
      numeradur(stofnaSkref(svor)),
      startkit(svor),
      afturTakki()
    ], fokus);
  }

  /* ---------- Ræsing ---------- */
  var vistad = saekja();
  /* aria-label á upphafinu (main.js sér bara um texta) */
  var merktir = Array.prototype.slice.call(svid.querySelectorAll('[data-en-label]'));
  merktir.forEach(function (el) { el.setAttribute('data-is-label', el.getAttribute('aria-label') || ''); });
  function merkjaMal() { merktir.forEach(function (el) { el.setAttribute('aria-label', el.getAttribute(mal() === 'en' ? 'data-en-label' : 'data-is-label')); }); }
  merkjaMal();
  (function () {
    var stadur = svid.querySelector('.ef-byrjun .hero-ctas');
    if (!stadur || !klaradi(vistad)) return;
    stadur.appendChild(h('button', { type: 'button', 'class': 'btn btn--lg btn--ghost', 'data-ef': 'sja-aftur', texti: T(ORD.sjaAftur) }));
  })();

  /* Svona gerum við þetta: mjúk innkoma þegar skrefin birtast (ekki ef fólk vill minni hreyfingu) */
  (function () {
    var skref = Array.prototype.slice.call(document.querySelectorAll('.ef-svona li'));
    if (!skref.length || kyrrt || !('IntersectionObserver' in window)) return;
    document.documentElement.classList.add('ef-fade');
    var io = new IntersectionObserver(function (faerslur) {
      faerslur.forEach(function (f) { if (f.isIntersecting) { f.target.classList.add('is-synilegt'); io.unobserve(f.target); } });
    }, { rootMargin: '0px 0px -10% 0px' });
    skref.forEach(function (li) { io.observe(li); });
    /* Öryggi: ekkert má haldast ósýnilegt ef observerinn svarar ekki */
    setTimeout(function () { skref.forEach(function (li) { li.classList.add('is-synilegt'); }); }, 2500);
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
    var byrja = e.target.closest('[data-ef="byrja"]');
    if (byrja) {
      /* Ný umferð: tengiliður úr fyrri heimsókn er fylltur inn til þæginda */
      var fyrriT = (vistad && vistad.tengilidur) || st.svor.tengilidur;
      st.svor = fyrriT ? { tengilidur: fyrriT } : {};
      /* Pakkatakkarnir: Fyrsta salan fer beint í leiðina að fyrstu sölunni */
      var pakki = byrja.getAttribute('data-pakki');
      if (pakki && PAKKAR[pakki]) {
        st.svor.pakki = pakki;
        if (pakki === 'fyrsta') { st.svor.put = 'stofna'; st.svor.putFast = true; }
      }
      st.tilbodSent = false;
      tengilidurSkref();
      return;
    }
    if (e.target.closest('[data-ef="sja-aftur"]') && klaradi(vistad)) { st.svor = vistad; st.sentSvor = !!vistad.sent; nidurstada(undefined, !vistad.sent); }
  });
})();
