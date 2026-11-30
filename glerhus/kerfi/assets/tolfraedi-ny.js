/* ==========================================================================
   Ný skýrsla: ein tölfræðiskýrsla á hvaða fyrirtæki sem er, líka fyrirtæki
   sem er ekki viðskiptavinur (styrktaraðili, félag, tilvonandi kúnni).
   Fyrirtækið er valið úr listanum eða skrifað inn. Sé það ekki til bætist það
   við í kerfinu, svo skýrslan geymist undir Senda skýrslu hjá því.
   Tölurnar koma úr skjáskoti (gervigreind les) eða eru skrifaðar inn.
   ========================================================================== */
import { el } from './portal.js';
import { opnaSkjaskot } from './tolfraedi-skjaskot.js';
import { fyrriNetfong } from './tolfraedi-sendingar.js';

const hreint = (t) => String(t || '').replace(/\s+/g, ' ').trim();

/* fyrirtaekin: listi fyrirtækja stofunnar. nyttFyrirtaeki(f): kallað þegar nýtt
   fyrirtæki varð til. eftirSendingu(f): kallað þegar skýrslan er farin. */
export function opnaNyjaSkyrslu({ g, ek, fyrirtaekin, nyttFyrirtaeki, eftirSendingu }) {
  const listi = fyrirtaekin || [];
  const d = el('dialog', { class: 'pdialog ts-gluggi tf-ny', 'aria-labelledby': 'tfny-h' });
  const nafnReitur = el('input', { id: 'tfny-nafn', type: 'text', class: 'ts-ord', maxlength: '120', autocomplete: 'off',
    list: 'tfny-listi', placeholder: 'Til dæmis Reykjavík Foto' });
  const val = el('datalist', { id: 'tfny-listi' }, listi.map((f) => el('option', { value: f.nafn })));
  const stada = el('p', { class: 'skyring', role: 'status' });
  const villa = el('p', { class: 'ts-villa', role: 'alert', hidden: true });
  let vinnur = false;

  const finna = () => {
    const n = hreint(nafnReitur.value).toLowerCase();
    return n ? listi.find((f) => hreint(f.nafn).toLowerCase() === n) || null : null;
  };
  const synaStodu = () => {
    const n = hreint(nafnReitur.value);
    const f = finna();
    stada.textContent = !n ? 'Veldu fyrirtæki úr listanum eða skrifaðu nýtt nafn.'
      : f ? f.nafn + ' er til í kerfinu. Skýrslan geymist hjá því.'
        : n + ' er nýtt. Það bætist við í kerfinu svo skýrslan geymist.';
  };
  nafnReitur.addEventListener('input', () => { villa.hidden = true; synaStodu(); });

  const afram = async (handvirkt) => {
    if (vinnur) return;
    const n = hreint(nafnReitur.value);
    if (!n) { villa.textContent = 'Skrifaðu nafn fyrirtækisins.'; villa.hidden = false; nafnReitur.focus(); return; }
    vinnur = true; villa.hidden = true;
    try {
      let f = finna();
      if (!f) {
        stada.textContent = 'Bý til ' + n + '…';
        f = await g.nyttFyrirtaeki({ nafn: n });
        listi.push(f);
        if (nyttFyrirtaeki) nyttFyrirtaeki(f);
      }
      let fyrri = [];
      try { fyrri = fyrriNetfong(await g.tolfraediSendingar(f.id)); } catch (e) { fyrri = []; }
      d.close();
      opnaSkjaskot({ g, ek, fid: f.id, fyrirtaeki: f.nafn, fyrri, handvirkt,
        eftirSendingu: () => { if (eftirSendingu) eftirSendingu(f); } });
    } catch (e) {
      vinnur = false;
      villa.textContent = e.message || 'Þetta gekk ekki. Reyndu aftur.'; villa.hidden = false;
      synaStodu();
    }
  };

  d.appendChild(el('div', { class: 'pdialog__kort ts-kort' }, [
    el('div', { class: 'pdialog__haus' }, [
      el('h2', { id: 'tfny-h', texti: 'Ný skýrsla' }),
      el('button', { type: 'button', class: 'loka', 'aria-label': 'Loka', texti: '✕', onclick: () => d.close() })
    ]),
    el('p', { class: 'skyring', texti: 'Sendu tölfræði á hvaða fyrirtæki sem er, líka fyrirtæki sem er ekki viðskiptavinur. '
      + 'Pósturinn fer í ykkar útliti og PDF af skýrslunni fylgir með.' }),
    el('div', { class: 'ts-hluti' }, [el('label', { class: 'ts-midi', for: 'tfny-nafn', texti: 'Fyrirtæki' }), nafnReitur, val, stada]),
    el('div', { class: 'tf-ss-hnappar' }, [
      el('button', { type: 'button', class: 'tf-ss-val', onclick: () => afram(false) }, [
        el('span', { class: 'tf-ss-val__takn', 'aria-hidden': 'true', texti: '📷' }),
        el('strong', { texti: 'Úr skjáskoti' }),
        el('small', { texti: 'Gervigreindin les tölurnar af skjáskotum og þú ferð yfir þær.' })
      ]),
      el('button', { type: 'button', class: 'tf-ss-val', onclick: () => afram(true) }, [
        el('span', { class: 'tf-ss-val__takn', 'aria-hidden': 'true', texti: '✍' }),
        el('strong', { texti: 'Skrifa tölurnar sjálf' }),
        el('small', { texti: 'Þú skrifar inn áhorf, fylgjendur og hinar tölurnar.' })
      ])
    ]),
    villa
  ]));
  document.body.appendChild(d);
  d.addEventListener('close', () => d.remove());
  synaStodu();
  d.showModal();
  nafnReitur.focus();
}
