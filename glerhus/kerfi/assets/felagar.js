/* ==========================================================================
   Glerhúsið: félagar
   Tekjur eftir eiganda viðskiptavinarins. Hvert fyrirtæki á einn stjórnandi
   (eigandi_id) eða það er Saman og skiptist jafnt á félagana.

   Sami reikningur og á Bókhaldi (bokreikningur.js): tölur á vinnumánuði,
   greitt mánuðinn á eftir, Kannski ekki talið með og VSK rofinn sá sami.

   Laun (18. des 2026): 20% af hverri sölu fer til félagsins (HLUTUR_FELAGSINS).
   Eigandi fær 80% af sínum viðskiptavinum og 80% af Saman skiptist jafnt.
   Allt án VSK, VSK rofinn á ekki við hér.

   Félagi (notendur.felagi) fær bara Saman og sitt frá gagnagrunninum. Hér
   er heldur aldrei reiknað neitt fyrir hann sem sýnir hvað hinir eiga.
   Bara tekjur, enginn kostnaður.
   ========================================================================== */

import { gogn, el, fylla, kronur, vardaHlid, teiknaHaus, tilkynna, erFelagasida, harEigendur } from './portal.js';
import {
  MAN_LANGT, pPlus, pAn,
  mk, NU_AR, NU_MAN, naestiMan, NAESTI, manHeiti, reiknivel, HLUTUR_FELAGSINS, heilarKronur
} from './bokreikningur.js';

const ek = await vardaHlid({ krefstAdmin: true });
if (ek && !erFelagasida(ek)) location.replace('stjornbord.html');
else if (ek) start();

const storFremst = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const fornafn = (n) => String((n && (n.nafn || n.netfang)) || '').split(' ')[0];
const summa = (listi) => listi.reduce((t, x) => t + x, 0);


async function start() {
  const g = await gogn();
  teiknaHaus(ek, 'Félagar');
  const innihald = document.getElementById('innihald');
  const felagi = !!ek.felagi;

  let synaAr = NU_AR;
  let gogn_ = null;

  /* Alltaf án VSK: laun og hlutur félagsins eru reiknuð án VSK */
  const syna = (p) => pAn(p);
  const LAUN = 1 - HLUTUR_FELAGSINS;
  const pr = (x) => Math.round(x * 100) + '%';
  const kr = (n) => kronur(n) || kronur(0);

  fylla(innihald, [el('p', { class: 'tomt', texti: 'Sæki tölurnar' })]);

  /* Ekkert af þessu er geymt í flipanum: bara sótt og teiknað */
  async function saekja() {
    const [sam, auka, fyr, notendur] = await Promise.all([
      g.bokhald('samningar'), g.bokhald('aukaverkefni'),
      g.fyrirtaeki().catch(() => []), g.notendur().catch(() => [])
    ]);
    gogn_ = { sam: sam || [], auka: auka || [], fyr: fyr || [], notendur: notendur || [] };
  }

  async function hlada() {
    try {
      await saekja();
    } catch (villa) {
      fylla(innihald, [el('div', { class: 'card pblokk' }, [
        el('h2', { texti: 'Náði ekki í tölurnar' }),
        el('p', { class: 'lead', style: 'margin-top:10px', texti: villa.message || 'Prófaðu aftur eftir smá stund.' })
      ])]);
      return;
    }
    teikna();
  }

  /* ------------------------------------------------------------------
     Reikningurinn: raðirnar flokkaðar eftir eiganda fyrirtækisins
     ------------------------------------------------------------------ */
  function reikna() {
    const { sam, auka, fyr, notendur } = gogn_;
    const fyrKort = new Map(fyr.map((f) => [f.id, f]));
    const stjornendur = notendur.filter((n) => n.hlutverk === 'admin');
    /* Félagi fær bara sjálfan sig. Aðrir sjá alla stjórnendur, sjálfa sig fyrst. */
    const felagar = felagi ? [stjornendur.find((n) => n.id === ek.id) || ek]
      : [...stjornendur].sort((a, b) => (a.id === ek.id ? -1 : b.id === ek.id ? 1 : 0)
          || String(a.nafn || a.netfang).localeCompare(String(b.nafn || b.netfang), 'is'));
    const felagaId = new Set(felagar.map((n) => n.id));

    const hopur = (r) => {
      const f = r.fyrirtaeki_id ? fyrKort.get(r.fyrirtaeki_id) : null;
      /* Reiðufé (reidufe) eru laun í reiðufé eftir sömu eignarreglu, lykill 'R:...'.
         Ómerkt reiðufé fer í Ómerkt eins og annað. */
      const R = r.reidufe ? 'R:' : '';
      if (felagi) {
        /* Bara Saman og hans eigið. Allt annað er hunsað, aldrei reiknað. */
        if (!f) return null;
        if (f.saman === true) return R + 'saman';
        return f.eigandi_id === ek.id ? R + ek.id : null;
      }
      if (!f) return 'omerkt';
      if (f.saman === true) return R + 'saman';
      return f.eigandi_id && felagaId.has(f.eigandi_id) ? R + f.eigandi_id : 'omerkt';
    };

    const lyklar = ['saman', ...felagar.map((n) => n.id)].concat(felagi ? [] : ['omerkt'],
      ['R:saman', ...felagar.map((n) => 'R:' + n.id)]);
    const hopar = {};
    lyklar.forEach((k) => { hopar[k] = { sam: [], auka: [] }; });
    sam.forEach((r) => { const k = hopur(r); if (k && hopar[k]) hopar[k].sam.push(r); });
    auka.forEach((r) => { const k = hopur(r); if (k && hopar[k]) hopar[k].auka.push(r); });

    const manudur = {};
    for (const k of lyklar) {
      const { fastI, aukaI } = reiknivel(hopar[k].sam, hopar[k].auka);
      manudur[k] = (m) => pPlus(fastI(m), aukaI(m));
    }
    const omerktFjoldi = felagi ? 0 : hopar.omerkt.sam.length + hopar.omerkt.auka.length;
    const erReidufe = lyklar.some((k) => k.startsWith('R:') && hopar[k].sam.length + hopar[k].auka.length > 0);

    const rodun = stjornendur.map((n) => String(n.id)).sort();

    /* Nákvæmar upphæðir dálkanna (í röð lyklanna) fyrir einn mánuð, eða ár */
    const nakvaemt = (m) => lyklar.map((k) => syna(manudur[k](m)));
    /* Ein röð í heilum krónum: hlutarnir leggjast saman í samtöluna */
    const fjoldi = Math.max(rodun.length, 1);
    function rod(gildi) {
      const h = heilarKronur(gildi);
      const saman = h[0];
      const eigin = new Map(felagar.map((n, i) => [n.id, h[1 + i]]));
      /* Laun: 80% af eigin og jafn hlutur af 80% af Saman. Félagið fær 20% af
         öllu merktu. Reiknað nákvæmt og námundað saman, svo laun, félagið og
         Ómerkt leggjast saman í Samtals. */
      const exS = gildi[0];
      const exE = felagar.map((n, i) => gildi[1 + i]);
      const exRS = gildi[lyklar.indexOf('R:saman')];
      const exRE = felagar.map((n) => gildi[lyklar.indexOf('R:' + n.id)]);
      /* Laun hvers félaga námunduð ein og sér, svo talan er sú sama hvor sem skoðar.
         Félagið tekur krónuna sem stendur út af, svo röðin leggst saman í Samtals. */
      const launR = exE.map((e) => Math.round(LAUN * e + LAUN * exS / fjoldi));
      /* Laun í reiðufé: eigið reiðufé og jafn hlutur af reiðufé Saman, ekkert til félagsins */
      const reidR = exRE.map((e) => Math.round(e + exRS / fjoldi));
      const omerkt = felagi ? 0 : Math.round(gildi[lyklar.indexOf('omerkt')]);
      const samtals = summa(h);
      const felag = felagi ? 0 : samtals - summa(launR) - summa(reidR) - omerkt;
      const laun = new Map(felagar.map((n, i) => [n.id, launR[i]]));
      const reid = new Map(felagar.map((n, i) => [n.id, reidR[i]]));
      return {
        saman,
        eigid: (id) => eigin.get(id) || 0,
        laun: (id) => laun.get(id) || 0,
        reid: (id) => reid.get(id) || 0,
        felag, omerkt, samtals
      };
    }
    /* Árið: summa tólf námundaðra mánaða, svo dálkarnir leggjast saman í línuna Alls
       og tölurnar eru þær sömu og á Bókhaldi */
    function rodAr(ar) {
      const radir = [];
      for (let k2 = 0; k2 < 12; k2++) radir.push(rod(nakvaemt(mk(ar, k2))));
      const sum = (f) => radir.reduce((t, x) => t + f(x), 0);
      return {
        saman: sum((x) => x.saman),
        eigid: (id) => sum((x) => x.eigid(id)),
        laun: (id) => sum((x) => x.laun(id)),
        reid: (id) => sum((x) => x.reid(id)),
        felag: sum((x) => x.felag), omerkt: sum((x) => x.omerkt), samtals: sum((x) => x.samtals)
      };
    }
    return { felagar, rodMan: (m) => rod(nakvaemt(m)), rodAr, omerktFjoldi, erReidufe };
  }

  /* ------------------------------------------------------------------
     Teikning
     ------------------------------------------------------------------ */
  function teikna() {
    const { fyr } = gogn_;
    const anDalka = fyr.length > 0 && !harEigendur(fyr);
    const r = anDalka ? null : reikna();

    fylla(innihald, [
      el('div', { class: 'page-head bok__haus', style: 'padding-top:0' }, [
        el('div', {}, [
          el('h1', { style: 'font-size:clamp(28px,24px+1.3vw,40px)', texti: 'Félagar' }),
          el('p', { class: 'lead', texti: 'Laun eftir mánuðum: ' + pr(LAUN) + ' af eigin viðskiptavinum og '
            + pr(LAUN / Math.max(rodunFjoldi(), 1)) + ' af sameiginlegum. ' + pr(HLUTUR_FELAGSINS) + ' af hverri sölu fer til félagsins.' })
        ])
      ]),

      anDalka ? el('div', { class: 'card pblokk' }, [
        el('h2', { texti: 'Eigendur vantar í gagnagrunninn' }),
        el('p', { class: 'lead', style: 'margin-top:10px',
          texti: 'Fyrirtækin eru ekki komin með eiganda. Keyrðu migrations/2026-12-18-felagar.sql og hlaðið síðunni aftur.' })
      ]) : null,

      r ? tolurEfst(r) : null,
      r ? el('p', { class: 'skyring', style: 'margin-top:10px',
        texti: 'Allar tölur án VSK. Laun eru ' + pr(LAUN) + ' af eigin og jafn hlutur af ' + pr(LAUN) + ' af Saman. '
          + 'Félagið fær ' + pr(HLUTUR_FELAGSINS) + ' af öllu nema reiðufé. Reiðufé eru laun í reiðufé eftir sömu eignarreglu. Kannski er ekki talið með.' }) : null,

      r ? manadaTafla(r) : null,
      r && r.omerktFjoldi ? omerktSkyring(r) : null,

      eigendaListi(),

      g.prufa ? el('div', { class: 'prufubanner', style: 'margin-top:14px' }, [
        el('strong', { texti: 'Prufustilling. ' }),
        document.createTextNode(felagi
          ? 'Þú ert skráður inn sem félagi og sérð bara Saman og þín fyrirtæki. Skráðu þig inn sem sara@nordurljos.is til að sjá allt.'
          : 'Skráðu þig inn sem baldur@nordurljos.is til að sjá hvað félagi sér.')
      ]) : null
    ]);
  }

  /* Fjöldi stjórnenda (félaga) sem Saman skiptist á */
  function rodunFjoldi() { return gogn_ ? gogn_.notendur.filter((n) => n.hlutverk === 'admin').length : 2; }

  /* Tölurnar efst: hlutur hvers félaga fyrir þennan mánuð, greitt í þeim næsta.
     Íslensku bútarnir eru hver í sínum textahnút, svo þýðingin þarf engin
     almenn orðasambönd sem gætu breytt texta sem notendur skrifa. */
  function tolurEfst(r) {
    const n0 = r.rodMan(NU_MAN);
    const greidist = ', greiðist í ' + manHeiti(NAESTI);
    const born = r.felagar.map((n, i) => tala(i === 0 ? 'adal' : '',
      [n.id === ek.id ? el('span', { texti: 'Þín laun' }) : document.createTextNode(fornafn(n) + ': laun'), document.createTextNode(greidist)],
      n0.laun(n.id),
      [el('span', { texti: 'Eigið' }), document.createTextNode(' ' + kr(n0.eigid(n.id)) + ', '),
       el('span', { texti: 'Saman' }), document.createTextNode(' ' + kr(n0.saman))]));
    if (!felagi) born.push(tala('', [el('span', { texti: 'Félagið' }), document.createTextNode(' (' + pr(HLUTUR_FELAGSINS) + ')' + greidist)], n0.felag,
      [el('span', { texti: 'af öllum merktum tekjum' })]));
    if (r.erReidufe) r.felagar.forEach((n) => born.push(tala('',
      [n.id === ek.id ? el('span', { texti: 'Þín laun í reiðufé' }) : document.createTextNode(fornafn(n) + ': laun í reiðufé'), document.createTextNode(greidist)],
      n0.reid(n.id), [el('span', { texti: 'Greitt beint, ekkert til félagsins' })])));
    return el('dl', { class: 'tekjur bok__tolur', style: 'margin-top:4px' }, born);
  }

  function tala(klasi, merki, upphaed, undir) {
    return el('div', { class: klasi }, [
      el('dt', {}, merki),
      el('dd', { texti: kr(upphaed) }),
      el('p', { class: 'bok__undir' }, undir)
    ]);
  }

  /* Tafla: tólf vinnumánuðir valins árs og samtala ársins */
  function manadaTafla(r) {
    /* Hver dálkur les sína tölu úr röð í heilum krónum (r.rodMan / r.rodAr), svo
       Saman, eigið og Ómerkt leggjast saman í Samtals í hverri röð */
    const dalkar = [{ heiti: 'Saman', undir: 'Til helminga', fall: (x) => x.saman }];
    r.felagar.forEach((n) => {
      const nafn = n.id === ek.id ? 'Þú' : fornafn(n);
      dalkar.push({ heiti: nafn, undir: 'Eigið', fall: (x) => x.eigid(n.id) });
      dalkar.push({ heiti: nafn, undir: 'Laun', fall: (x) => x.laun(n.id), feitt: true });
      if (r.erReidufe) dalkar.push({ heiti: nafn, undir: 'Laun í reiðufé', fall: (x) => x.reid(n.id), feitt: true });
    });
    if (!felagi) {
      dalkar.push({ heiti: 'Félagið', undir: pr(HLUTUR_FELAGSINS), fall: (x) => x.felag, feitt: true });
      dalkar.push({ heiti: 'Ómerkt', undir: 'Enginn eigandi', fall: (x) => x.omerkt });
      dalkar.push({ heiti: 'Samtals', undir: 'Sama og Bókhald', fall: (x) => x.samtals, feitt: true });
    }

    const arsalls = dalkar.map((d) => d.fall(r.rodAr(synaAr)));
    const radir = [];
    for (let i = 0; i < 12; i++) {
      const m = mk(synaAr, i);
      const x = r.rodMan(m);
      const gildi = dalkar.map((d) => d.fall(x));
      radir.push(el('tr', { class: m === NU_MAN ? 'er-nu' : m > NU_MAN ? 'er-framtid' : null }, [
        el('td', { class: 'fel__man' }, [
          document.createTextNode(storFremst(MAN_LANGT[i])),
          el('small', { texti: 'Greiðist í ' + manHeiti(naestiMan(m, 1)) })
        ])
      ].concat(gildi.map((n, k) => el('td', {
        class: 'tala' + (dalkar[k].feitt ? ' fel__alls' : '') + (n ? '' : ' er-null'), texti: kr(n)
      })))));
    }

    return el('section', { class: 'card pblokk', style: 'margin-top:clamp(18px,2.2vw,26px)' }, [
      el('div', { class: 'pyfir' }, [
        el('h2', { texti: 'Laun eftir mánuðum ' + synaAr }),
        el('div', { class: 'bok__skyring' }, [
          el('span', { class: 'bok__ar' }, [
            el('button', { type: 'button', class: 'loka', 'aria-label': 'Fyrra ár', texti: '‹',
                           onclick: () => { synaAr--; teikna(); } }),
            el('b', { texti: String(synaAr) }),
            el('button', { type: 'button', class: 'loka', 'aria-label': 'Næsta ár', texti: '›',
                           onclick: () => { synaAr++; teikna(); } })
          ])
        ])
      ]),
      el('div', { class: 'ptafla-skrun' }, [
        el('table', { class: 'ptafla fel__tafla' }, [
          el('thead', {}, [el('tr', {}, [el('th', { texti: 'Mánuður' })].concat(dalkar.map((d) =>
            el('th', { class: 'tala' + (d.feitt ? ' fel__alls' : '') }, [
              document.createTextNode(d.heiti), el('small', { texti: d.undir })
            ]))))]),
          el('tbody', {}, radir),
          el('tfoot', {}, [el('tr', {}, [el('td', { texti: 'Alls ' + synaAr })].concat(arsalls.map((n, k) =>
            el('td', { class: 'tala' + (dalkar[k].feitt ? ' fel__alls' : ''), texti: kr(n) }))))])
        ])
      ])
    ]);
  }

  function omerktSkyring(r) {
    return el('p', { class: 'skyring', style: 'margin-top:12px' }, [
      el('span', { texti: 'Færslur í Ómerkt:' }), document.createTextNode(' ' + r.omerktFjoldi + '. '),
      el('span', { texti: 'Það eru samningar og aukaverkefni án fyrirtækis, eða fyrirtæki sem enginn á.' }),
      document.createTextNode(' '),
      el('span', { texti: 'Tengdu þau fyrirtæki á' }), document.createTextNode(' '),
      el('a', { href: 'bokhald.html', texti: 'Bókhaldi' }), document.createTextNode(' '),
      el('span', { texti: 'og merktu eigandann hér fyrir neðan eða á' }), document.createTextNode(' '),
      el('a', { href: 'stjornbord.html', texti: 'Stjórnborði' }),
      document.createTextNode('.')
    ]);
  }

  /* ------------------------------------------------------------------
     Hver á viðskiptavininn. Bara aðalstjórnandi breytir, félagi les.
     ------------------------------------------------------------------ */
  function eigendaListi() {
    const { fyr, notendur } = gogn_;
    if (fyr.length && !harEigendur(fyr)) return null;
    const stjornendur = notendur.filter((n) => n.hlutverk === 'admin');
    const gildi = (f) => (f.saman ? 'saman' : f.eigandi_id || '');
    const heiti = (f) => {
      if (f.saman) return 'Saman';
      if (f.eigandi_id === ek.id) return felagi ? 'Þitt' : (fornafn(ek) || 'Þitt') + ' (þú)';
      const n = stjornendur.find((x) => x.id === f.eigandi_id);
      return n ? fornafn(n) : 'Ómerkt';
    };
    const rodud = [...fyr].sort((a, b) => String(a.nafn).localeCompare(String(b.nafn), 'is'));

    const val = (f) => {
      const v = gildi(f);
      const kunnugt = v === 'saman' || stjornendur.some((n) => n.id === v);
      const s = el('select', { 'aria-label': 'Hver á viðskiptavininn: ' + f.nafn }, [
        el('option', { value: 'saman', texti: 'Saman', selected: v === 'saman' })
      ].concat(stjornendur.map((n) => el('option', {
        value: n.id, texti: (n.nafn || n.netfang) + (n.id === ek.id ? ' (þú)' : ''), selected: v === n.id
      }))).concat(kunnugt ? [] : [el('option', { value: v, texti: 'Ómerkt', selected: true })]));
      s.addEventListener('change', async () => {
        const ny = s.value;
        s.disabled = true;
        try {
          await g.uppfaeraFyrirtaeki(f.id, ny === 'saman' ? { saman: true, eigandi_id: null } : { saman: false, eigandi_id: ny });
          await saekja();
          teikna();
        } catch (villa) {
          s.value = v;
          s.disabled = false;
          tilkynna(villa.message || 'Þetta gekk ekki. Prófaðu aftur.');
        }
      });
      return s;
    };

    return el('section', { class: 'card pblokk', style: 'margin-top:clamp(16px,2vw,22px)' }, [
      el('div', { class: 'pyfir' }, [el('h2', { texti: 'Hver á viðskiptavininn' })]),
      el('p', { class: 'skyring', style: 'margin:-6px 0 8px', texti: felagi
        ? 'Þú sérð fyrirtækin sem eru Saman og þín eigin. Aðalstjórnandinn breytir eigendum.'
        : 'Hvert fyrirtæki á einn ykkar, eða þið eigið það saman og skiptið jafnt. Bara þú getur breytt þessu.' }),
      rodud.length
        ? el('div', { class: 'ptafla-skrun' }, [el('table', { class: 'ptafla fel__eigendur' }, [el('tbody', {}, rodud.map((f) => el('tr', {}, [
            el('td', { class: 'nafn', texti: f.nafn }),
            el('td', { style: 'text-align:right' }, [felagi
              ? el('span', { class: 'eign' + (f.saman ? ' eign--saman' : ''), texti: heiti(f) })
              : val(f)])
          ])))])])
        : el('p', { class: 'tomt', texti: felagi
            ? 'Ekkert fyrirtæki er merkt Saman eða þitt ennþá.'
            : 'Engin fyrirtæki skráð.' })
    ]);
  }

  hlada();
}
