/* ==========================================================================
   Glerhúsið: félagar
   Tekjur eftir eiganda viðskiptavinarins. Hvert fyrirtæki á einn stjórnandi
   (eigandi_id) eða það er Saman og skiptist jafnt. Hlutur hvers félaga í
   mánuði er það sem hann á sjálfur plús helmingur af Saman.

   Sami reikningur og á Bókhaldi (bokreikningur.js): tölur á vinnumánuði,
   greitt mánuðinn á eftir, Kannski ekki talið með og VSK rofinn sá sami.

   Félagi (notendur.felagi) fær bara Saman og sitt frá gagnagrunninum. Hér
   er heldur aldrei reiknað neitt fyrir hann sem sýnir hvað hinir eiga.
   Bara tekjur, enginn kostnaður.
   ========================================================================== */

import { gogn, el, fylla, kronur, vardaHlid, teiknaHaus, tilkynna, erFelagasida, harEigendur } from './portal.js';
import {
  MAN_LANGT, LYKILL_VSK, pPlus, pAn, pMed,
  mk, NU_AR, NU_MAN, naestiMan, NAESTI, manHeiti, lesaMedVsk, reiknivel
} from './bokreikningur.js';

const ek = await vardaHlid({ krefstAdmin: true });
if (ek && !erFelagasida(ek)) location.replace('stjornbord.html');
else if (ek) start();

const storFremst = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const fornafn = (n) => String((n && (n.nafn || n.netfang)) || '').split(' ')[0];
const summa = (listi) => listi.reduce((t, x) => t + x, 0);

/* Heilar krónur sem leggjast saman: hver hluti námundaður niður og það sem upp á
   vantar fer á hlutana með stærstu brotin. Samtalan er þá sú sama og Bókhald
   sýnir (summan námunduð), og hluti sem er 0 kr. verður aldrei 1 kr. */
function heilarKronur(gildi) {
  const nidur = gildi.map((x) => Math.floor(x));
  let afgangur = Math.round(summa(gildi)) - summa(nidur);
  const rod = gildi.map((x, i) => [x - nidur[i], i]).sort((a, b) => (b[0] - a[0]) || (a[1] - b[1]));
  for (let k = 0; k < rod.length && afgangur > 0; k++, afgangur--) nidur[rod[k][1]]++;
  return nidur;
}

async function start() {
  const g = await gogn();
  teiknaHaus(ek, 'Félagar');
  const innihald = document.getElementById('innihald');
  const felagi = !!ek.felagi;

  let medVsk = lesaMedVsk();
  let synaAr = NU_AR;
  let gogn_ = null;

  const syna = (p) => (medVsk ? pMed(p) : pAn(p));
  const kr = (n) => kronur(n) || kronur(0);
  const vskOrd = () => (medVsk ? 'með VSK' : 'án VSK');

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
      if (felagi) {
        /* Bara Saman og hans eigið. Allt annað er hunsað, aldrei reiknað. */
        if (!f) return null;
        if (f.saman === true) return 'saman';
        return f.eigandi_id === ek.id ? ek.id : null;
      }
      if (!f) return 'omerkt';
      if (f.saman === true) return 'saman';
      return f.eigandi_id && felagaId.has(f.eigandi_id) ? f.eigandi_id : 'omerkt';
    };

    const lyklar = ['saman', ...felagar.map((n) => n.id)].concat(felagi ? [] : ['omerkt']);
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

    /* Helmingur af Saman í heilum krónum. Tveir stjórnendur: sá með lægra
       auðkenni fær krónuna sem stendur út af, svo helmingarnir leggjast saman
       í Saman. Sama regla hjá báðum, hvor sem skoðar. */
    const rodun = stjornendur.map((n) => String(n.id)).sort();
    const helmingur = (id, saman) => (rodun.length === 2 && rodun.includes(String(id))
      ? (rodun[0] === String(id) ? Math.ceil(saman / 2) : Math.floor(saman / 2))
      : Math.round(saman / 2));

    /* Nákvæmar upphæðir dálkanna (í röð lyklanna) fyrir einn mánuð, eða ár */
    const nakvaemt = (m) => lyklar.map((k) => syna(manudur[k](m)));
    const nakvaemtAr = (ar) => lyklar.map((k, i) => {
      let t = 0;
      for (let k2 = 0; k2 < 12; k2++) t += nakvaemt(mk(ar, k2))[i];
      return t;
    });
    /* Ein röð í heilum krónum: hlutarnir leggjast saman í samtöluna */
    function rod(gildi) {
      const h = heilarKronur(gildi);
      const saman = h[0];
      const eigin = new Map(felagar.map((n, i) => [n.id, h[1 + i]]));
      return {
        saman,
        eigid: (id) => eigin.get(id) || 0,
        helmingur: (id) => helmingur(id, saman),
        alls: (id) => (eigin.get(id) || 0) + helmingur(id, saman),
        omerkt: felagi ? 0 : h[h.length - 1],
        samtals: summa(h)
      };
    }
    return { felagar, rodMan: (m) => rod(nakvaemt(m)), rodAr: (ar) => rod(nakvaemtAr(ar)), omerktFjoldi };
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
          el('p', { class: 'lead', texti: felagi
            ? 'Tekjur af sameiginlegum viðskiptavinum og þínum eigin, eftir mánuðum.'
            : 'Tekjur hvers félaga eftir mánuðum. Saman skiptist jafnt.' })
        ]),
        el('div', { class: 'pflipar', style: 'margin:0', role: 'group', 'aria-label': 'Sýna upphæðir' }, [
          vskHnappur(false, 'Án VSK'), vskHnappur(true, 'Með VSK')
        ])
      ]),

      anDalka ? el('div', { class: 'card pblokk' }, [
        el('h2', { texti: 'Eigendur vantar í gagnagrunninn' }),
        el('p', { class: 'lead', style: 'margin-top:10px',
          texti: 'Fyrirtækin eru ekki komin með eiganda. Keyrðu migrations/2026-12-18-felagar.sql og hlaðið síðunni aftur.' })
      ]) : null,

      r ? tolurEfst(r) : null,
      r ? el('p', { class: 'skyring', style: 'margin-top:10px',
        texti: 'Allar tölur ' + vskOrd() + '. Alls er eigið plús helmingur af Saman. Kannski er ekki talið með.' }) : null,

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

  function vskHnappur(gildi, heiti) {
    return el('button', {
      type: 'button', class: 'pflipi', 'aria-pressed': String(medVsk === gildi), texti: heiti,
      onclick: () => {
        medVsk = gildi;
        try { localStorage.setItem(LYKILL_VSK, gildi ? '1' : '0'); } catch (e) { /* lokað */ }
        teikna();
      }
    });
  }

  /* Tölurnar efst: hlutur hvers félaga fyrir þennan mánuð, greitt í þeim næsta.
     Íslensku bútarnir eru hver í sínum textahnút, svo þýðingin þarf engin
     almenn orðasambönd sem gætu breytt texta sem notendur skrifa. */
  function tolurEfst(r) {
    const n0 = r.rodMan(NU_MAN);
    const greidist = ', greiðist í ' + manHeiti(NAESTI);
    const born = r.felagar.map((n, i) => tala(i === 0 ? 'adal' : '',
      [n.id === ek.id ? el('span', { texti: 'Þinn hlutur' }) : document.createTextNode(fornafn(n)), document.createTextNode(greidist)],
      n0.alls(n.id),
      [el('span', { texti: 'Eigið' }), document.createTextNode(' ' + kr(n0.eigid(n.id)) + ', '),
       el('span', { texti: 'helmingur af Saman' }), document.createTextNode(' ' + kr(n0.helmingur(n.id)))]));
    born.push(tala('', [el('span', { texti: 'Saman' }), document.createTextNode(greidist)], n0.saman,
      [el('span', { texti: 'Til helminga' })]));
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
      dalkar.push({ heiti: nafn, undir: 'Alls', fall: (x) => x.alls(n.id), feitt: true });
    });
    if (!felagi) {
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
        el('h2', { texti: 'Tekjur eftir mánuðum ' + synaAr }),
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
