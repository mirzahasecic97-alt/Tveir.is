/* ==========================================================================
   Glerhúsið: reikningurinn á bak við bókhaldið
   Bókhaldssíðan og stjórnborðið nota bæði þessa skrá, svo tölurnar eru
   alltaf þær sömu á báðum stöðum.

   Upphæðir eru geymdar án VSK nema færslan sé merkt vsklaus, þá er talan
   endanleg. Því fer allur reikningur fram í pari: [VSK-skylt, VSK-laust].
   Vinna í mánuði greiðist í næsta mánuði.
   ========================================================================== */

export const MAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Maí', 'Jún', 'Júl', 'Ágú', 'Sep', 'Okt', 'Nóv', 'Des'];
export const MAN_LANGT = ['janúar', 'febrúar', 'mars', 'apríl', 'maí', 'júní', 'júlí',
                          'ágúst', 'september', 'október', 'nóvember', 'desember'];
export const VSK = 0.24;
/* Félagar: hlutur félagsins (Tveir) af hverri sölu. Afgangurinn (80%) eru laun:
   eigandi viðskiptavinarins fær hann, sameiginlegir skiptast jafnt á félagana.
   Laun eru alltaf reiknuð án VSK (VSK er ekki tekjur). Mirza, 18. des 2026. */
export const HLUTUR_FELAGSINS = 0.2;
export const LYKILL_VSK = 'tveir-vsk';

/* ---------- pörin ---------- */
export const P = (a, b) => [a || 0, b || 0];
export const pPlus = (a, b) => [a[0] + b[0], a[1] + b[1]];
export const pAf = (r) => (r && r.vsklaust ? [0, Number(r.upphaed) || 0] : [Number(r && r.upphaed) || 0, 0]);
export const pAn = (p) => p[0] + p[1];
export const pMed = (p) => p[0] * (1 + VSK) + p[1];

/* ---------- mánuðir ---------- */
export const mk = (ar, i) => ar + '-' + String(i + 1).padStart(2, '0');
const nuDags = new Date();
export const NU_AR = nuDags.getFullYear();
export const NU_MAN = mk(NU_AR, nuDags.getMonth());
export const naestiMan = (m, n) => {
  const [a, mm] = m.split('-').map(Number);
  const d = new Date(a, mm - 1 + n, 1);
  return mk(d.getFullYear(), d.getMonth());
};
export const NAESTI = naestiMan(NU_MAN, 1);
export const manHeiti = (m) => MAN_LANGT[Number(m.slice(5, 7)) - 1];

/* Er notandinn með rofann á Með VSK? Sama stilling á öllum síðum. */
export function lesaMedVsk() {
  try { return localStorage.getItem(LYKILL_VSK) === '1'; } catch (e) { return false; }
}

/* Föll sem svara: hvað er fast og hvað kemur aukalega í mánuði m */
export function reiknivel(sam, auka) {
  const virkurI = (s, m) => s.hefst && s.hefst <= m && (!s.lykur || s.lykur >= m);
  const fastI = (m) => sam.reduce((t, s) => (virkurI(s, m) ? pPlus(t, pAf(s)) : t), P());
  const aukaI = (m, kannski) => auka.reduce((t, a) =>
    (String(a.dags || '').slice(0, 7) === m && (a.stada === 'kannski') === !!kannski
      ? pPlus(t, pAf(a)) : t), P());
  return { virkurI, fastI, aukaI };
}

/* Heilar krónur sem leggjast saman: hver hluti námundaður niður og það sem upp á
   vantar fer á hlutana með stærstu brotin. Samtalan er þá summan námunduð, og
   hluti sem er 0 kr. verður aldrei 1 kr. */
export function heilarKronur(gildi) {
  const summa = (l) => l.reduce((t, x) => t + x, 0);
  const nidur = gildi.map((x) => Math.floor(x));
  let afgangur = Math.round(summa(gildi)) - summa(nidur);
  const rod = gildi.map((x, i) => [x - nidur[i], i]).sort((a, b) => (b[0] - a[0]) || (a[1] - b[1]));
  for (let k = 0; k < rod.length && afgangur > 0; k++, afgangur--) nidur[rod[k][1]]++;
  return nidur;
}

/* ---------- áskriftir og kostnaður ----------
   verd er hver greiðsla: á mánuði, eða á ári ef arleg. Sagt upp telst ekki með. */
export const askriftAMan = (a) => (Number(a && a.verd) || 0) / (a && a.arleg ? 12 : 1);
export function askriftaTolur(listi, eigendur) {
  const telst = listi.filter((a) => a.stada !== 'sagt_upp');
  const lyklar = [...new Set(['', ...eigendur, ...telst.map((a) => a.eigandi_id || '')])];   // '' = félagið
  const summa = (l) => l.reduce((t, a) => t + askriftAMan(a), 0);
  const hlutar = heilarKronur(lyklar.map((k) => summa(telst.filter((a) => (a.eigandi_id || '') === k))));
  const manudur = hlutar.reduce((t, x) => t + x, 0);
  const sagtUpp = listi.filter((a) => a.stada === 'sagt_upp');
  return { manudur, ar: Math.round(summa(telst) * 12),
           eftirEiganda: lyklar.map((k, i) => [k, hlutar[i]]).filter(([, v]) => v > 0),
           segjaUpp: Math.round(summa(telst.filter((a) => a.stada === 'segja_upp'))),
           sparad: Math.round(summa(sagtUpp)) };
}
/* Næsti greiðsludagur 'ÁÁÁÁ-MM-DD': árlegar úr naesta_greidsla, mánaðarlegar úr greidsludagur */
export function naestaGreidsla(a, nu = new Date()) {
  if (a.arleg) {
    /* Liðin dagsetning færist fram um heil ár */
    if (!a.naesta_greidsla) return null;
    const idag = mk(nu.getFullYear(), nu.getMonth()) + '-' + String(nu.getDate()).padStart(2, '0');
    let d = a.naesta_greidsla;
    while (d < idag) d = (Number(d.slice(0, 4)) + 1) + d.slice(4);
    return d;
  }
  if (!a.greidsludagur) return null;
  let y = nu.getFullYear(), m = nu.getMonth();
  const dagur = () => Math.min(a.greidsludagur, new Date(y, m + 1, 0).getDate());
  if (dagur() < nu.getDate()) { m++; if (m > 11) { m = 0; y++; } }
  return mk(y, m) + '-' + String(dagur()).padStart(2, '0');
}

/* ---------- Saldó ----------
   Afrit úr Saldó (ekkert API): rekstrartölur án VSK, opnir reikningar með VSK. */
export const SALDO_TOLUR = [['tekjur', 'Tekjur'], ['gjold', 'Gjöld'], ['laun', 'Laun'],
  ['annar_kostnadur', 'Annar kostnaður'], ['vaxtagjold', 'Vaxtagjöld'], ['hagnadur', 'Hagnaður']];
export function hreinsaSaldo(o) {
  if (!o || typeof o !== 'object' || Array.isArray(o)) throw new Error('Gögnin eiga að vera JSON hlutur.');
  const tala = (v) => { const n = Math.round(Number(v)); if (!Number.isFinite(n)) throw new Error('Ógild tala: ' + v); return n; };
  const dags = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(v || '') ? v : null);
  const ut = {};
  for (const [k] of SALDO_TOLUR) ut[k] = tala(o[k] ?? 0);
  ut.manudir = (o.manudir || []).map((r) => {
    if (!/^\d{4}-\d{2}$/.test(r.m || '')) throw new Error('Mánuður á að vera ÁÁÁÁ-MM: ' + r.m);
    return { m: r.m, tekjur: tala(r.tekjur) };
  });
  ut.vidskiptavinir = (o.vidskiptavinir || []).map((r) => ({ nafn: String(r.nafn || '').trim().slice(0, 120), tekjur: tala(r.tekjur) }))
    .filter((r) => r.nafn).sort((a, b) => b.tekjur - a.tekjur);
  ut.opnir_reikningar = (o.opnir_reikningar || []).map((r) => ({
    vidskiptavinur: String(r.vidskiptavinur || '').trim().slice(0, 120), numer: r.numer ? String(r.numer).slice(0, 40) : null,
    dags: dags(r.dags), gjalddagi: dags(r.gjalddagi), upphaed: tala(r.upphaed), gjaldfallid: !!r.gjaldfallid }));
  ut.askriftir = (o.askriftir || []).map((r) => ({
    vidskiptavinur: String(r.vidskiptavinur || '').trim().slice(0, 120), tidni: String(r.tidni || '').slice(0, 40),
    naest: dags(r.naest), upphaed: tala(r.upphaed) }));
  if (o.athugasemd) ut.athugasemd = String(o.athugasemd).slice(0, 500);
  return ut;
}
