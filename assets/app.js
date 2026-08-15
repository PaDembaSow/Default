/* ═══════════════════════════════════════════════════════════════════
   Facturation négoce BA13 — application locale (aucun serveur).
   Les données sont stockées dans le localStorage du navigateur.
   ═══════════════════════════════════════════════════════════════════ */

const CLE_STOCKAGE = 'ba13-facturation-v1';

const SOCIETE_DEFAUT = {
  nom: 'Casa Deco',
  adresse: '',
  cp: '',
  ville: '',
  tel: '',
  email: '',
  ninea: '',
  rccm: '',
  nif: '',
  forme: '',
  banque: '',
  compte: '',
  logo: '',
  signature: '',
  signataire: '',
  devise: 'FCFA',
  decimales: 0,
  prefixeFacture: 'FA',
  prochainFacture: 1,
  prefixeDevis: 'DE',
  prochainDevis: 1,
  prefixeAcompte: 'AC',
  prochainAcompte: 1,
  tvaDefaut: 18,
  delaiPaiement: 30,
  validiteDevis: 30,
  escompte: 'Prix nets, aucun escompte pour paiement anticipé.',
  mentions:
    "Pénalités de retard : 1,5 % du montant TTC par mois de retard, exigibles sans mise en demeure préalable à compter de la date d'échéance.\n" +
    "Clause de réserve de propriété : les marchandises vendues demeurent la propriété du vendeur jusqu'au paiement intégral du prix (Acte uniforme OHADA portant organisation des sûretés).\n" +
    "Les marchandises voyagent aux risques et périls du destinataire. Réclamations à formuler sous 48 h après réception.\n" +
    "Marchandises non reprises passé un délai de 15 jours ; aucun retour accepté sur produits déconditionnés ou commandés spécialement.\n" +
    "Tout litige relève de la compétence exclusive des tribunaux du siège du vendeur."
};

/* Reprise des sauvegardes créées avant le passage au FCFA / OHADA. */
function migrer(d) {
  const s = d.societe || {};
  if (s.siret !== undefined && !s.ninea) s.ninea = s.siret;
  if (s.rcs !== undefined && !s.rccm) s.rccm = s.rcs;
  if (s.tvaIntra !== undefined && !s.nif) s.nif = s.tvaIntra;
  if (s.iban !== undefined && !s.compte) s.compte = s.iban;
  if (s.bic !== undefined && !s.banque) s.banque = s.bic;
  ['siret', 'rcs', 'tvaIntra', 'iban', 'bic'].forEach(k => delete s[k]);

  const majClient = c => {
    if (!c) return;
    if (c.siret !== undefined && !c.ninea) c.ninea = c.siret;
    if (c.tvaIntra !== undefined && !c.nif) c.nif = c.tvaIntra;
    delete c.siret; delete c.tvaIntra;
  };
  (d.clients || []).forEach(majClient);
  (d.documents || []).forEach(doc => majClient(doc.client));
  return d;
}

/* ─── État ─────────────────────────────────────────────────────── */
let state = charger();
let docCourant = null;   // document en cours d'édition
let suggIndex = -1;      // ligne surlignée dans les suggestions

function charger() {
  try {
    const brut = localStorage.getItem(CLE_STOCKAGE);
    if (brut) {
      const d = migrer(JSON.parse(brut));
      d.societe = Object.assign({}, SOCIETE_DEFAUT, d.societe || {});
      d.produits = d.produits || [];
      d.clients = d.clients || [];
      d.documents = d.documents || [];
      return d;
    }
  } catch (e) {
    console.error('Sauvegarde illisible', e);
  }
  return {
    societe: Object.assign({}, SOCIETE_DEFAUT),
    produits: window.CATALOGUE_TYPE.map(p => Object.assign({ id: uid() }, p)),
    clients: [],
    documents: []
  };
}

function sauver() {
  try {
    localStorage.setItem(CLE_STOCKAGE, JSON.stringify(state));
  } catch (e) {
    toast("Impossible d'enregistrer (stockage plein ?)");
  }
}

/* ─── Utilitaires ──────────────────────────────────────────────── */
const $ = sel => document.querySelector(sel);
const $$ = sel => Array.from(document.querySelectorAll(sel));

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
function esc(v) {
  return String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function nb(v) {
  const n = parseFloat(String(v).replace(',', '.'));
  return isFinite(n) ? n : 0;
}
/* Arrondi à la précision de la devise : 0 décimale en FCFA, 2 en euro. */
function decimales() {
  const d = state && state.societe ? nb(state.societe.decimales) : 0;
  return Math.max(0, Math.min(3, d));
}
function arrondir(n) {
  const f = Math.pow(10, decimales());
  return Math.round(((n || 0) + Number.EPSILON) * f) / f;
}
const fmtNb = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 });
/* Montant formaté avec la devise du magasin (FCFA par défaut). */
function mnt(n) {
  const d = decimales();
  const texte = new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: d, maximumFractionDigits: d
  }).format(arrondir(n));
  return texte + ' ' + (state.societe.devise || 'FCFA');
}
function qte(n) { return fmtNb.format(n || 0); }
function aujourdhui() { return new Date().toISOString().slice(0, 10); }

/* Pluriel des unités de vente (seau → seaux, rouleau → rouleaux…) */
const PLURIELS = { u: 'u', 'm²': 'm²', ml: 'ml', seau: 'seaux', rouleau: 'rouleaux' };
function unitePlurielle(unite, quantite) {
  const u = String(unite || '');
  if (nb(quantite) <= 1) return u;
  return PLURIELS[u] !== undefined ? PLURIELS[u] : u + 's';
}
function plusJours(iso, j) {
  const d = new Date(iso + 'T12:00:00');
  d.setDate(d.getDate() + Number(j || 0));
  return d.toISOString().slice(0, 10);
}
function dateFr(iso) {
  if (!iso) return '—';
  const [a, m, j] = iso.split('-');
  return `${j}/${m}/${a}`;
}
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { t.hidden = true; }, 2600);
}

/* ─── Navigation ───────────────────────────────────────────────── */
$('#tabs').addEventListener('click', e => {
  const t = e.target.closest('.tab');
  if (t) activerVue(t.dataset.view);
});
function activerVue(nom) {
  $$('.tab').forEach(t => t.classList.toggle('is-active', t.dataset.view === nom));
  $$('.view').forEach(v => v.classList.toggle('is-active', v.id === 'view-' + nom));
  if (nom === 'documents') rendreDocuments();
  if (nom === 'catalogue') rendreCatalogue();
  if (nom === 'clients') rendreClients();
  if (nom === 'parametres') remplirParametres();
}

/* ═══════════════════════════════════════════════════════════════════
   CALCULS
   ═══════════════════════════════════════════════════════════════════ */
function calculerTotaux(doc) {
  const tauxDefaut = nb(state.societe.tvaDefaut);
  const remiseGlob = Math.min(100, Math.max(0, nb(doc.remiseGlobale)));

  let brutHT = 0;
  const lignes = (doc.lignes || []).map(l => {
    const montant = nb(l.qte) * nb(l.puHT) * (1 - Math.min(100, nb(l.remise)) / 100);
    brutHT += montant;
    return { tva: nb(l.tva), montant };
  });

  const coef = 1 - remiseGlob / 100;
  const parTaux = new Map();
  const ajouter = (taux, base) => {
    const cur = parTaux.get(taux) || { base: 0, tva: 0 };
    cur.base += base;
    cur.tva += base * taux / 100;
    parTaux.set(taux, cur);
  };

  lignes.forEach(l => ajouter(l.tva, l.montant * coef));

  const port = nb(doc.port);
  const consigne = nb(doc.consigne);
  if (port) ajouter(tauxDefaut, port);
  if (consigne) ajouter(tauxDefaut, consigne);

  let totalHT = 0, totalTVA = 0;
  const detailTVA = [];
  Array.from(parTaux.keys()).sort((a, b) => a - b).forEach(taux => {
    const v = parTaux.get(taux);
    totalHT += v.base;
    totalTVA += v.tva;
    detailTVA.push({ taux, base: arrondir(v.base), montant: arrondir(v.tva) });
  });

  totalHT = arrondir(totalHT);
  totalTVA = arrondir(totalTVA);
  const totalTTC = arrondir(totalHT + totalTVA);
  const acompte = nb(doc.acompte);

  /* Factures d'acompte déjà émises sur ce dossier, déduites du solde dû. */
  const deductions = doc.deductions || [];
  const deductionHT = arrondir(deductions.reduce((s, d) => s + nb(d.ht), 0));
  const deductionTVA = arrondir(deductions.reduce((s, d) => s + nb(d.tva), 0));
  const deductionTTC = arrondir(deductions.reduce((s, d) => s + nb(d.ttc), 0));

  return {
    brutHT: arrondir(brutHT),
    remiseMontant: arrondir(brutHT * remiseGlob / 100),
    port, consigne,
    totalHT, totalTVA, totalTTC,
    detailTVA,
    acompte,
    deductions, deductionHT, deductionTVA, deductionTTC,
    /* Chiffre d'affaires réellement porté par ce document, une fois retirés
       les acomptes déjà facturés : évite de compter deux fois la même vente. */
    caHT: arrondir(totalHT - deductionHT),
    netAPayer: arrondir(totalTTC - acompte - deductionTTC)
  };
}

/* ═══════════════════════════════════════════════════════════════════
   VUE DOCUMENTS
   ═══════════════════════════════════════════════════════════════════ */
const LIB_TYPE = { facture: 'Facture', devis: 'Devis', acompte: "Facture d'acompte", avoir: 'Avoir' };
const LIB_COURT = { facture: 'Facture', devis: 'Devis', acompte: 'Acompte', avoir: 'Avoir' };
const LIB_NOUVEAU = {
  facture: 'Nouvelle facture', devis: 'Nouveau devis',
  acompte: "Nouvelle facture d'acompte", avoir: 'Nouvel avoir'
};
const LIB_ENREGISTRE = { facture: 'enregistrée', devis: 'enregistré', acompte: 'enregistrée', avoir: 'enregistré' };
/* Les documents d'acompte et de solde sont rattachés à leur devis d'origine. */
function documentsLies(origineId) {
  return state.documents.filter(d => d.origineId === origineId);
}
function acomptesEmis(devis) {
  return state.documents
    .filter(d => d.origineId === devis.id && d.type === 'acompte' && d.statut !== 'annule')
    .sort((a, b) => (a.dateEmission || '').localeCompare(b.dateEmission || ''));
}
function docParNumero(numero) {
  return state.documents.find(d => d.numero === numero);
}
const LIB_STATUT = { brouillon: 'Brouillon', envoye: 'Envoyé', paye: 'Payé', annule: 'Annulé' };

function docsFiltres() {
  const q = $('#rechDoc').value.trim().toLowerCase();
  const type = $('#filtreType').value;
  const statut = $('#filtreStatut').value;
  return state.documents
    .filter(d => !type || d.type === type)
    .filter(d => !statut || d.statut === statut)
    .filter(d => !q ||
      (d.numero || '').toLowerCase().includes(q) ||
      (d.client.nom || '').toLowerCase().includes(q) ||
      (d.reference || '').toLowerCase().includes(q))
    .sort((a, b) => (b.dateEmission || '').localeCompare(a.dateEmission || '') ||
                    (b.creeLe || 0) - (a.creeLe || 0));
}

function rendreDocuments() {
  const liste = docsFiltres();
  const tb = $('#tableDocs tbody');
  tb.innerHTML = liste.map(d => {
    const t = calculerTotaux(d);
    const origine = d.origineId ? state.documents.find(x => x.id === d.origineId) : null;
    const enfants = d.type === 'devis' ? documentsLies(d.id) : [];
    const lien = origine
      ? `<div class="lien">↳ ${esc(origine.numero)}</div>`
      : enfants.length
        ? `<div class="lien">${enfants.length} facture${enfants.length > 1 ? 's' : ''} liée${enfants.length > 1 ? 's' : ''}</div>`
        : '';
    return `<tr>
      <td class="mono">${esc(d.numero || '—')}${lien}</td>
      <td><span class="badge badge-${d.type}">${LIB_COURT[d.type]}${d.type === 'acompte' && d.pourcentageAcompte ? ' ' + qte(d.pourcentageAcompte) + ' %' : ''}</span></td>
      <td>${dateFr(d.dateEmission)}</td>
      <td>${esc(d.client.nom || 'Client de passage')}</td>
      <td class="num">${mnt(t.totalHT)}</td>
      <td class="num"><strong>${mnt(t.totalTTC)}</strong>${
        t.netAPayer !== t.totalTTC ? `<div class="lien">net à payer ${mnt(t.netAPayer)}</div>` : ''}</td>
      <td><span class="badge badge-${d.statut}">${LIB_STATUT[d.statut]}</span></td>
      <td class="ta-r">
        <button class="icon-btn" data-act="ouvrir" data-id="${d.id}" title="Modifier">✎</button>
        <button class="icon-btn" data-act="apercu" data-id="${d.id}" title="Aperçu / PDF">🖨</button>
        <button class="icon-btn" data-act="dupliquer" data-id="${d.id}" title="Dupliquer">⧉</button>
        ${d.type === 'devis' ? `<button class="icon-btn" data-act="facturer" data-id="${d.id}" title="Facturer : acompte, solde ou facture complète">➜</button>` : ''}
        <button class="icon-btn danger" data-act="supprimer" data-id="${d.id}" title="Supprimer">🗑</button>
      </td>
    </tr>`;
  }).join('');
  $('#videDocs').hidden = liste.length > 0;
  rendreKpis();
}

function rendreKpis() {
  const annee = new Date().getFullYear().toString();
  const factures = state.documents.filter(d => ['facture', 'acompte'].includes(d.type)
    && (d.dateEmission || '').startsWith(annee) && d.statut !== 'annule');
  const ca = factures.reduce((s, d) => s + calculerTotaux(d).caHT, 0);
  const impayes = factures.filter(d => d.statut !== 'paye')
    .reduce((s, d) => s + calculerTotaux(d).netAPayer, 0);
  const devisEnCours = state.documents.filter(d => d.type === 'devis' && ['brouillon', 'envoye'].includes(d.statut));
  const mtDevis = devisEnCours.reduce((s, d) => s + calculerTotaux(d).totalTTC, 0);

  $('#kpis').innerHTML = `
    <div class="kpi"><span>CA HT ${annee}</span><strong>${mnt(ca)}</strong></div>
    <div class="kpi"><span>Reste à encaisser</span><strong>${mnt(impayes)}</strong></div>
    <div class="kpi"><span>Devis en cours</span><strong>${devisEnCours.length} · ${mnt(mtDevis)}</strong></div>
    <div class="kpi"><span>Factures ${annee}</span><strong>${factures.length}</strong></div>`;
}

$('#tableDocs').addEventListener('click', e => {
  const b = e.target.closest('button[data-act]');
  if (!b) return;
  const doc = state.documents.find(d => d.id === b.dataset.id);
  if (!doc) return;
  const act = b.dataset.act;
  if (act === 'ouvrir') ouvrirDocument(doc.id);
  if (act === 'apercu') afficherApercu(doc);
  if (act === 'dupliquer') dupliquer(doc);
  if (act === 'facturer') ouvrirAssistantFacturation(doc);
  if (act === 'supprimer') {
    if (confirm(`Supprimer définitivement ${doc.numero || 'ce document'} ?`)) {
      state.documents = state.documents.filter(d => d.id !== doc.id);
      sauver(); rendreDocuments(); toast('Document supprimé');
    }
  }
});
['#rechDoc', '#filtreType', '#filtreStatut'].forEach(s =>
  $(s).addEventListener('input', rendreDocuments));

function dupliquer(doc) {
  const copie = JSON.parse(JSON.stringify(doc));
  copie.id = uid();
  copie.numero = '';
  copie.statut = 'brouillon';
  copie.dateEmission = aujourdhui();
  copie.echeance = plusJours(copie.dateEmission, state.societe.delaiPaiement);
  copie.creeLe = Date.now();
  state.documents.push(copie);
  sauver();
  ouvrirDocument(copie.id);
  toast('Document dupliqué');
}

/* ─── Facturation d'un devis : complète, acompte ou solde ──────── */
function ouvrirAssistantFacturation(devis) {
  const t = calculerTotaux(devis);
  const acomptes = acomptesEmis(devis);
  const dejaTTC = acomptes.reduce((s, a) => s + calculerTotaux(a).totalTTC, 0);
  const resteTTC = arrondir(t.totalTTC - dejaTTC);

  const listeAcomptes = acomptes.length
    ? `<div class="metre-result"><table>
         <tr><td colspan="2"><strong>Acomptes déjà facturés</strong></td></tr>
         ${acomptes.map(a => `<tr><td>${esc(a.numero)} du ${dateFr(a.dateEmission)}${a.statut === 'paye' ? ' · payé' : ''}</td><td>${mnt(calculerTotaux(a).totalTTC)}</td></tr>`).join('')}
         <tr><td>Reste à facturer</td><td>${mnt(resteTTC)}</td></tr>
       </table></div>`
    : '<p class="hint">Aucun acompte facturé sur ce devis pour le moment.</p>';

  ouvrirModale(`Facturer le devis ${devis.numero}`, `
    <p class="hint">Total du devis : <strong>${mnt(t.totalTTC)}</strong> TTC pour ${esc(devis.client.nom || 'client de passage')}.
    Le devis reste conservé tel quel.</p>
    <div class="form-grid">
      <label class="col-2">Type de facture à établir
        <select id="fbMode">
          <option value="acompte">Facture d'acompte (paiement partiel à la commande)</option>
          <option value="solde">Facture de solde (déduit les acomptes déjà facturés)</option>
          <option value="complete">Facture complète (totalité en une seule fois)</option>
        </select>
      </label>
      <label id="fbBlocPct">Pourcentage de l'acompte (%)
        <input type="number" id="fbPct" min="1" max="100" step="5" value="30">
      </label>
      <label id="fbBlocMontant">ou montant TTC souhaité
        <input type="number" id="fbMontant" min="0" step="1" placeholder="laisser vide">
      </label>
    </div>
    <div id="fbApercu" class="metre-result"></div>
    ${listeAcomptes}`, () => {
    const mode = $('#fbMode').value;
    if (mode === 'acompte') {
      const pct = pourcentageAcompte(t.totalTTC);
      if (pct <= 0 || pct > 100) { toast('Pourcentage invalide (entre 1 et 100)'); return false; }
      creerDepuisDevis(devis, 'acompte', pct);
    } else {
      if (mode === 'solde' && !acomptes.length &&
          !confirm("Aucun acompte n'a été facturé : la facture de solde portera la totalité du devis. Continuer ?")) return false;
      creerDepuisDevis(devis, mode, 0);
    }
    return true;
  }, 'Établir la facture');

  const majAffichage = () => {
    const mode = $('#fbMode').value;
    const estAcompte = mode === 'acompte';
    $('#fbBlocPct').style.display = estAcompte ? '' : 'none';
    $('#fbBlocMontant').style.display = estAcompte ? '' : 'none';
    if (estAcompte) {
      const pct = pourcentageAcompte(t.totalTTC);
      const ta = totauxAcompte(devis, pct);
      $('#fbApercu').innerHTML = `<table>
        <tr><td>Acompte de ${qte(arrondir(pct))} % — montant HT</td><td>${mnt(ta.totalHT)}</td></tr>
        <tr><td>TVA</td><td>${mnt(ta.totalTVA)}</td></tr>
        <tr><td><strong>À encaisser TTC</strong></td><td><strong>${mnt(ta.totalTTC)}</strong></td></tr>
        <tr><td>Restera à facturer</td><td>${mnt(arrondir(t.totalTTC - dejaTTC - ta.totalTTC))}</td></tr></table>`;
    } else if (mode === 'solde') {
      $('#fbApercu').innerHTML = `<table>
        <tr><td>Total du devis</td><td>${mnt(t.totalTTC)}</td></tr>
        <tr><td>Acomptes déduits</td><td>− ${mnt(dejaTTC)}</td></tr>
        <tr><td><strong>Net à payer sur le solde</strong></td><td><strong>${mnt(resteTTC)}</strong></td></tr></table>`;
    } else {
      $('#fbApercu').innerHTML = `<table><tr><td><strong>Net à payer</strong></td><td><strong>${mnt(t.totalTTC)}</strong></td></tr></table>`;
    }
  };
  ['#fbMode', '#fbPct', '#fbMontant'].forEach(s => $(s).addEventListener('input', majAffichage));
  majAffichage();
}

/* Le montant saisi, s'il est renseigné, prime sur le pourcentage. */
function pourcentageAcompte(totalTTC) {
  const montant = nb($('#fbMontant').value);
  if ($('#fbMontant').value.trim() !== '' && montant > 0 && totalTTC > 0) {
    return Math.min(100, montant / totalTTC * 100);
  }
  return nb($('#fbPct').value);
}

/* Lignes d'une facture d'acompte : une par taux de TVA du devis, pour que
   la ventilation de TVA de l'acompte reflète celle de la commande. */
function lignesAcompte(devis, pct) {
  const t = calculerTotaux(devis);
  return t.detailTVA.map(v => ({
    ref: 'ACOMPTE',
    designation: `Acompte de ${qte(arrondir(pct))} % sur le devis ${devis.numero} du ${dateFr(devis.dateEmission)}`
      + (t.detailTVA.length > 1 ? ` — part soumise à TVA ${qte(v.taux)} %` : ''),
    unite: 'forfait', qte: 1,
    puHT: arrondir(v.base * pct / 100),
    remise: 0, tva: v.taux
  }));
}

/* Totaux réels de l'acompte, arrondis compris : l'aperçu affiche ainsi
   exactement les montants qui figureront sur la facture. */
function totauxAcompte(devis, pct) {
  return calculerTotaux({ lignes: lignesAcompte(devis, pct), remiseGlobale: 0, port: 0, consigne: 0 });
}

function creerDepuisDevis(devis, mode, pct) {
  const f = JSON.parse(JSON.stringify(devis));
  f.id = uid();
  f.numero = '';
  f.statut = 'brouillon';
  f.dateEmission = aujourdhui();
  f.dateLivraison = devis.dateLivraison || aujourdhui();
  f.echeance = plusJours(f.dateEmission, state.societe.delaiPaiement);
  f.origineId = devis.id;
  f.deductions = [];
  f.acompte = 0;
  f.creeLe = Date.now();

  if (mode === 'acompte') {
    f.type = 'acompte';
    f.pourcentageAcompte = arrondir(pct);
    f.remiseGlobale = 0; f.port = 0; f.consigne = 0;
    f.lignes = lignesAcompte(devis, pct);
    f.reference = `Acompte sur devis ${devis.numero}`;
    f.notes = `Cet acompte sera déduit de la facture de solde du devis ${devis.numero}.`;
  } else {
    f.type = 'facture';
    if (mode === 'solde') {
      f.reference = `Solde du devis ${devis.numero}`;
      f.deductions = acomptesEmis(devis).map(a => {
        const ta = calculerTotaux(a);
        return { numero: a.numero, date: a.dateEmission, ht: ta.totalHT, tva: ta.totalTVA, ttc: ta.totalTTC };
      });
    } else {
      f.reference = `Suite au devis ${devis.numero}`;
    }
  }

  state.documents.push(f);
  sauver();
  ouvrirDocument(f.id);
  toast(mode === 'acompte' ? "Facture d'acompte créée" : mode === 'solde' ? 'Facture de solde créée' : 'Facture créée');
}

/* ═══════════════════════════════════════════════════════════════════
   ÉDITEUR
   ═══════════════════════════════════════════════════════════════════ */
function delaiDuType(type) {
  return type === 'devis' ? state.societe.validiteDevis : state.societe.delaiPaiement;
}

function documentVide(type) {
  const d = aujourdhui();
  return {
    id: uid(),
    type,
    numero: '',
    dateEmission: d,
    dateLivraison: d,
    echeance: plusJours(d, delaiDuType(type)),
    statut: 'brouillon',
    reglement: 'Carte bancaire',
    reference: '',
    clientId: '',
    client: { nom: '', adresse: '', cp: '', ville: '', ninea: '', nif: '', tel: '', email: '' },
    lignes: [],
    remiseGlobale: 0,
    acompte: 0,
    port: 0,
    consigne: 0,
    notes: '',
    origineId: '',
    deductions: [],
    creeLe: Date.now()
  };
}

$('#btnNouvelleFacture').addEventListener('click', () => nouveauDocument('facture'));
$('#btnNouveauDevis').addEventListener('click', () => nouveauDocument('devis'));

function nouveauDocument(type) {
  docCourant = documentVide(type);
  remplirEditeur();
  activerVue('editeur');
}

function ouvrirDocument(id) {
  const d = state.documents.find(x => x.id === id);
  if (!d) return;
  docCourant = JSON.parse(JSON.stringify(d));
  remplirEditeur();
  activerVue('editeur');
}

function remplirEditeur() {
  const d = docCourant;
  $('#titreEditeur').textContent = d.numero
    ? `${LIB_TYPE[d.type]} ${d.numero}`
    : LIB_NOUVEAU[d.type];
  $('#docType').value = d.type;
  $('#docNumero').value = d.numero;
  $('#docDate').value = d.dateEmission;
  $('#docDateLivraison').value = d.dateLivraison;
  $('#docEcheance').value = d.echeance;
  $('#docStatut').value = d.statut;
  $('#docReglement').value = d.reglement;
  $('#docReference').value = d.reference;
  $('#docNotes').value = d.notes;
  $('#docRemise').value = d.remiseGlobale;
  $('#docAcompte').value = d.acompte;
  $('#docPort').value = d.port;
  $('#docConsigne').value = d.consigne;

  majSelectClients();
  $('#docClient').value = d.clientId || '';
  $('#cliNom').value = d.client.nom;
  $('#cliAdresse').value = d.client.adresse;
  $('#cliCP').value = d.client.cp;
  $('#cliVille').value = d.client.ville;
  $('#cliNinea').value = d.client.ninea;
  $('#cliNif').value = d.client.nif;
  $('#cliTel').value = d.client.tel;
  $('#cliEmail').value = d.client.email;

  rendreLignes();
}

function lireEditeur() {
  const d = docCourant;
  d.type = $('#docType').value;
  d.numero = $('#docNumero').value.trim();
  d.dateEmission = $('#docDate').value;
  d.dateLivraison = $('#docDateLivraison').value;
  d.echeance = $('#docEcheance').value;
  d.statut = $('#docStatut').value;
  d.reglement = $('#docReglement').value;
  d.reference = $('#docReference').value.trim();
  d.notes = $('#docNotes').value;
  d.remiseGlobale = nb($('#docRemise').value);
  d.acompte = nb($('#docAcompte').value);
  d.port = nb($('#docPort').value);
  d.consigne = nb($('#docConsigne').value);
  d.clientId = $('#docClient').value;
  d.client = {
    nom: $('#cliNom').value.trim(),
    adresse: $('#cliAdresse').value.trim(),
    cp: $('#cliCP').value.trim(),
    ville: $('#cliVille').value.trim(),
    ninea: $('#cliNinea').value.trim(),
    nif: $('#cliNif').value.trim(),
    tel: $('#cliTel').value.trim(),
    email: $('#cliEmail').value.trim()
  };
  return d;
}

/* Recalcul en direct des totaux */
['#docRemise', '#docAcompte', '#docPort', '#docConsigne'].forEach(s =>
  $(s).addEventListener('input', () => { lireEditeur(); majTotaux(); }));

['#docType', '#docDate'].forEach(sel => $(sel).addEventListener('change', () => {
  $('#docEcheance').value = plusJours($('#docDate').value || aujourdhui(),
    delaiDuType($('#docType').value));
}));

/* ─── Lignes ───────────────────────────────────────────────────── */
function rendreLignes() {
  const d = docCourant;
  const tb = $('#tableLignes tbody');
  tb.innerHTML = (d.lignes || []).map((l, i) => {
    const totalLigne = nb(l.qte) * nb(l.puHT) * (1 - nb(l.remise) / 100);
    return `<tr data-i="${i}">
      <td><input type="text" data-f="ref" value="${esc(l.ref)}" class="mono"></td>
      <td><input type="text" data-f="designation" value="${esc(l.designation)}"></td>
      <td><input type="text" data-f="unite" value="${esc(l.unite)}"></td>
      <td><input type="number" data-f="qte" value="${l.qte}" step="0.01" min="0" class="num"></td>
      <td><input type="number" data-f="puHT" value="${l.puHT}" step="0.01" class="num"></td>
      <td><input type="number" data-f="remise" value="${l.remise}" step="1" min="0" max="100" class="num"></td>
      <td><input type="number" data-f="tva" value="${l.tva}" step="0.1" min="0" class="num"></td>
      <td class="num"><strong>${mnt(totalLigne)}</strong></td>
      <td><button class="icon-btn danger" data-suppr="${i}" title="Supprimer">✕</button></td>
    </tr>`;
  }).join('');
  $('#videLignes').hidden = (d.lignes || []).length > 0;
  majTotaux();
}

$('#tableLignes').addEventListener('input', e => {
  const inp = e.target.closest('input[data-f]');
  if (!inp) return;
  const tr = inp.closest('tr');
  const l = docCourant.lignes[Number(tr.dataset.i)];
  const f = inp.dataset.f;
  l[f] = ['qte', 'puHT', 'remise', 'tva'].includes(f) ? nb(inp.value) : inp.value;
  const totalLigne = nb(l.qte) * nb(l.puHT) * (1 - nb(l.remise) / 100);
  tr.querySelector('td.num strong').textContent = mnt(totalLigne);
  majTotaux();
});

$('#tableLignes').addEventListener('click', e => {
  const b = e.target.closest('button[data-suppr]');
  if (!b) return;
  docCourant.lignes.splice(Number(b.dataset.suppr), 1);
  rendreLignes();
});

function ajouterLigne(l) {
  docCourant.lignes.push(Object.assign({
    ref: '', designation: '', unite: 'u', qte: 1, puHT: 0,
    remise: 0, tva: nb(state.societe.tvaDefaut)
  }, l));
  rendreLignes();
}

$('#btnLigneLibre').addEventListener('click', () => {
  ajouterLigne({ designation: '' });
  const inputs = $$('#tableLignes tbody tr:last-child input');
  if (inputs[1]) inputs[1].focus();
});

/* ─── Recherche produit + suggestions ──────────────────────────── */
const rechProduit = $('#rechProduit');
const boiteSugg = $('#suggestions');

rechProduit.addEventListener('input', () => { suggIndex = -1; afficherSuggestions(); });
rechProduit.addEventListener('focus', afficherSuggestions);
rechProduit.addEventListener('keydown', e => {
  const items = $$('.sugg');
  if (e.key === 'ArrowDown') { e.preventDefault(); suggIndex = Math.min(suggIndex + 1, items.length - 1); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); suggIndex = Math.max(suggIndex - 1, 0); }
  else if (e.key === 'Enter') {
    e.preventDefault();
    const cible = items[suggIndex >= 0 ? suggIndex : 0];
    if (cible) cible.click();
    return;
  } else if (e.key === 'Escape') { boiteSugg.hidden = true; return; }
  items.forEach((el, i) => el.classList.toggle('is-hl', i === suggIndex));
  if (items[suggIndex]) items[suggIndex].scrollIntoView({ block: 'nearest' });
});
document.addEventListener('click', e => {
  if (!e.target.closest('.card-head')) boiteSugg.hidden = true;
});

/* Sans recherche saisie, déroule la totalité du catalogue classée par famille.
   Avec une recherche, ne garde que les articles correspondants. */
function afficherSuggestions() {
  const q = rechProduit.value.trim().toLowerCase();
  const mots = q.split(/\s+/).filter(Boolean);
  const res = state.produits.filter(p => {
    const hay = (p.ref + ' ' + p.designation + ' ' + p.famille).toLowerCase();
    return mots.every(m => hay.includes(m));
  });

  if (!res.length) {
    boiteSugg.innerHTML = '<div class="sugg-vide">Aucun article ne correspond. Utilisez « + Ligne libre » pour saisir un article hors catalogue.</div>';
    boiteSugg.hidden = false;
    return;
  }

  const familles = new Map();
  res.sort((a, b) => a.famille.localeCompare(b.famille) || a.designation.localeCompare(b.designation))
     .forEach(p => {
       if (!familles.has(p.famille)) familles.set(p.famille, []);
       familles.get(p.famille).push(p);
     });

  boiteSugg.innerHTML = Array.from(familles.entries()).map(([famille, articles]) => `
    <div class="sugg-famille">${esc(famille)} <span>${articles.length}</span></div>
    ${articles.map(p => `
      <div class="sugg" data-id="${p.id}">
        <div>
          <div>${esc(p.designation)}</div>
          <div class="sugg-ref">${esc(p.ref)} · ${p.unite === 'u' ? "vendu à l'unité" : 'vendu par ' + esc(p.unite)}${p.stock != null ? ' · stock ' + qte(p.stock) : ''}</div>
        </div>
        <div class="sugg-prix">${mnt(p.puHT)}</div>
      </div>`).join('')}`).join('');
  boiteSugg.hidden = false;
  boiteSugg.scrollTop = 0;
}

/* Bouton « Tout le catalogue » : ouvre ou referme la liste complète. */
$('#btnToutCatalogue').addEventListener('click', () => {
  if (!boiteSugg.hidden && !rechProduit.value) { boiteSugg.hidden = true; return; }
  rechProduit.value = '';
  suggIndex = -1;
  afficherSuggestions();
  rechProduit.focus();
});

boiteSugg.addEventListener('click', e => {
  const el = e.target.closest('.sugg');
  if (!el) return;
  const p = state.produits.find(x => x.id === el.dataset.id);
  if (!p) return;
  const existante = docCourant.lignes.find(l => l.ref === p.ref && nb(l.puHT) === nb(p.puHT));
  if (existante) existante.qte = nb(existante.qte) + 1;
  else ajouterLigne({ ref: p.ref, designation: p.designation, unite: p.unite, qte: 1, puHT: p.puHT, tva: p.tva });
  rendreLignes();
  rechProduit.value = '';
  boiteSugg.hidden = true;
  rechProduit.focus();
});

/* ─── Totaux dans l'éditeur ────────────────────────────────────── */
function majTotaux() {
  const t = calculerTotaux(docCourant);
  const ajustements = t.remiseMontant || t.port || t.consigne;
  const lignesTVA = t.detailTVA.map(v =>
    `<tr class="sub"><td>TVA ${qte(v.taux)} % sur ${mnt(v.base)}</td><td>${mnt(v.montant)}</td></tr>`).join('');

  $('#cardTotaux').innerHTML = `
    <h2>Totaux</h2>
    <table>
      <tr><td>${ajustements ? 'Sous-total HT' : 'Total HT'}</td><td>${mnt(t.brutHT)}</td></tr>
      ${t.remiseMontant ? `<tr class="sub"><td>Remise globale (${qte(docCourant.remiseGlobale)} %)</td><td>− ${mnt(t.remiseMontant)}</td></tr>` : ''}
      ${t.port ? `<tr class="sub"><td>Livraison / port HT</td><td>${mnt(t.port)}</td></tr>` : ''}
      ${t.consigne ? `<tr class="sub"><td>Consigne palettes</td><td>${mnt(t.consigne)}</td></tr>` : ''}
      ${ajustements ? `<tr class="sep"><td>Net HT</td><td>${mnt(t.totalHT)}</td></tr>` : ''}
      ${lignesTVA}
      <tr><td>Total TVA</td><td>${mnt(t.totalTVA)}</td></tr>
      <tr class="grand"><td>Total TTC</td><td>${mnt(t.totalTTC)}</td></tr>
      ${t.deductions.map(dd => `<tr class="sub"><td>Acompte ${esc(dd.numero)} du ${dateFr(dd.date)}</td><td>− ${mnt(dd.ttc)}</td></tr>`).join('')}
      ${t.acompte ? `<tr class="sub"><td>Acompte versé au comptoir</td><td>− ${mnt(t.acompte)}</td></tr>` : ''}
      ${(t.acompte || t.deductionTTC) ? `<tr class="sep"><td><strong>Net à payer</strong></td><td><strong>${mnt(t.netAPayer)}</strong></td></tr>` : ''}
    </table>`;
}

/* ─── Enregistrement ───────────────────────────────────────────── */
$('#btnEnregistrer').addEventListener('click', () => { enregistrerDocument(); });

function enregistrerDocument(silencieux) {
  const d = lireEditeur();
  if (!d.lignes.length) { toast('Ajoutez au moins une ligne'); return null; }

  if (!d.numero) {
    d.numero = genererNumero(d.type);
    const cpt = COMPTEURS[d.type] || COMPTEURS.facture;
    state.societe[cpt.suivant] = nb(state.societe[cpt.suivant]) + 1;
  }
  // Enregistre le client dans la fiche liée s'il y en a une
  if (d.clientId) {
    const c = state.clients.find(x => x.id === d.clientId);
    if (c) Object.assign(c, d.client);
  }

  const i = state.documents.findIndex(x => x.id === d.id);
  if (i >= 0) state.documents[i] = JSON.parse(JSON.stringify(d));
  else state.documents.push(JSON.parse(JSON.stringify(d)));

  sauver();
  $('#docNumero').value = d.numero;
  $('#titreEditeur').textContent = `${LIB_TYPE[d.type]} ${d.numero}`;
  if (!silencieux) toast(`${LIB_TYPE[d.type]} ${d.numero} ${LIB_ENREGISTRE[d.type]}`);
  return d;
}

const COMPTEURS = {
  devis: { prefixe: 'prefixeDevis', suivant: 'prochainDevis' },
  acompte: { prefixe: 'prefixeAcompte', suivant: 'prochainAcompte' },
  facture: { prefixe: 'prefixeFacture', suivant: 'prochainFacture' },
  avoir: { prefixe: 'prefixeFacture', suivant: 'prochainFacture' }
};

function genererNumero(type) {
  const s = state.societe;
  const annee = new Date().getFullYear();
  const cpt = COMPTEURS[type] || COMPTEURS.facture;
  const prefixe = s[cpt.prefixe];
  const n = nb(s[cpt.suivant]);
  const base = `${prefixe}-${annee}-${String(n).padStart(4, '0')}`;
  // Sécurité : évite les doublons si le compteur a été modifié à la main
  let candidat = base, k = n;
  while (state.documents.some(d => d.numero === candidat)) {
    k++;
    candidat = `${prefixe}-${annee}-${String(k).padStart(4, '0')}`;
  }
  state.societe[cpt.suivant] = k;
  return candidat;
}

/* ═══════════════════════════════════════════════════════════════════
   CLIENTS
   ═══════════════════════════════════════════════════════════════════ */
function majSelectClients() {
  const sel = $('#docClient');
  const val = sel.value;
  sel.innerHTML = '<option value="">— Client de passage —</option>' +
    state.clients
      .slice().sort((a, b) => a.nom.localeCompare(b.nom))
      .map(c => `<option value="${c.id}">${esc(c.nom)}${c.ville ? ' — ' + esc(c.ville) : ''}</option>`).join('');
  sel.value = val;
}

$('#docClient').addEventListener('change', () => {
  const c = state.clients.find(x => x.id === $('#docClient').value);
  if (!c) return;
  $('#cliNom').value = c.nom || '';
  $('#cliAdresse').value = c.adresse || '';
  $('#cliCP').value = c.cp || '';
  $('#cliVille').value = c.ville || '';
  $('#cliNinea').value = c.ninea || '';
  $('#cliNif').value = c.nif || '';
  $('#cliTel').value = c.tel || '';
  $('#cliEmail').value = c.email || '';
});

$('#btnNouveauClient').addEventListener('click', () => formulaireClient(null, c => {
  majSelectClients();
  $('#docClient').value = c.id;
  $('#docClient').dispatchEvent(new Event('change'));
}));
$('#btnAjouterClient').addEventListener('click', () => formulaireClient(null, () => rendreClients()));

function formulaireClient(client, apres) {
  const c = client || { id: uid(), nom: '', type: 'pro', adresse: '', cp: '', ville: '', ninea: '', nif: '', tel: '', email: '', notes: '' };
  ouvrirModale(client ? 'Modifier le client' : 'Nouveau client', `
    <div class="form-grid">
      <label class="col-2">Nom / Raison sociale <input id="mcNom" value="${esc(c.nom)}"></label>
      <label>Type <select id="mcType">
        <option value="pro"${c.type === 'pro' ? ' selected' : ''}>Professionnel</option>
        <option value="particulier"${c.type === 'particulier' ? ' selected' : ''}>Particulier</option>
      </select></label>
      <label>Téléphone <input id="mcTel" value="${esc(c.tel)}"></label>
      <label class="col-2">Adresse <input id="mcAdresse" value="${esc(c.adresse)}"></label>
      <label>Code postal <input id="mcCP" value="${esc(c.cp)}"></label>
      <label>Ville <input id="mcVille" value="${esc(c.ville)}"></label>
      <label>NINEA <input id="mcNinea" value="${esc(c.ninea)}"></label>
      <label>NIF / N° contribuable <input id="mcNif" value="${esc(c.nif)}"></label>
      <label class="col-2">E-mail <input id="mcEmail" type="email" value="${esc(c.email)}"></label>
      <label class="col-2">Notes internes <input id="mcNotes" value="${esc(c.notes || '')}"></label>
    </div>`, () => {
    const nom = $('#mcNom').value.trim();
    if (!nom) { toast('Le nom est obligatoire'); return false; }
    Object.assign(c, {
      nom, type: $('#mcType').value,
      adresse: $('#mcAdresse').value.trim(), cp: $('#mcCP').value.trim(),
      ville: $('#mcVille').value.trim(), ninea: $('#mcNinea').value.trim(),
      nif: $('#mcNif').value.trim(), tel: $('#mcTel').value.trim(),
      email: $('#mcEmail').value.trim(), notes: $('#mcNotes').value.trim()
    });
    if (!client) state.clients.push(c);
    sauver();
    toast('Client enregistré');
    if (apres) apres(c);
    return true;
  });
}

function rendreClients() {
  const q = $('#rechClient').value.trim().toLowerCase();
  const liste = state.clients
    .filter(c => !q || (c.nom + ' ' + c.ville + ' ' + c.tel + ' ' + c.ninea).toLowerCase().includes(q))
    .sort((a, b) => a.nom.localeCompare(b.nom));

  $('#tableClients tbody').innerHTML = liste.map(c => {
    const ca = state.documents
      .filter(d => d.clientId === c.id && ['facture', 'acompte'].includes(d.type) && d.statut !== 'annule')
      .reduce((s, d) => s + calculerTotaux(d).caHT, 0);
    return `<tr>
      <td><strong>${esc(c.nom)}</strong></td>
      <td>${c.type === 'pro' ? 'Professionnel' : 'Particulier'}</td>
      <td>${esc(c.ville)}</td>
      <td>${esc(c.tel)}</td>
      <td class="mono">${esc(c.ninea)}</td>
      <td class="num">${mnt(ca)}</td>
      <td class="ta-r">
        <button class="icon-btn" data-cli-edit="${c.id}" title="Modifier">✎</button>
        <button class="icon-btn danger" data-cli-suppr="${c.id}" title="Supprimer">🗑</button>
      </td>
    </tr>`;
  }).join('') || `<tr><td colspan="7" class="empty">Aucun client enregistré.</td></tr>`;
}

$('#rechClient').addEventListener('input', rendreClients);
$('#tableClients').addEventListener('click', e => {
  const edit = e.target.closest('[data-cli-edit]');
  const suppr = e.target.closest('[data-cli-suppr]');
  if (edit) {
    const c = state.clients.find(x => x.id === edit.dataset.cliEdit);
    formulaireClient(c, () => rendreClients());
  }
  if (suppr) {
    const c = state.clients.find(x => x.id === suppr.dataset.cliSuppr);
    if (c && confirm(`Supprimer le client ${c.nom} ? Les documents existants sont conservés.`)) {
      state.clients = state.clients.filter(x => x.id !== c.id);
      sauver(); rendreClients(); toast('Client supprimé');
    }
  }
});

/* ═══════════════════════════════════════════════════════════════════
   CATALOGUE
   ═══════════════════════════════════════════════════════════════════ */
function rendreCatalogue() {
  const familles = Array.from(new Set(state.produits.map(p => p.famille))).sort();
  const selF = $('#filtreFamille');
  const valF = selF.value;
  selF.innerHTML = '<option value="">Toutes les familles</option>' +
    familles.map(f => `<option value="${esc(f)}">${esc(f)}</option>`).join('');
  selF.value = valF;

  const q = $('#rechCatalogue').value.trim().toLowerCase();
  const liste = state.produits
    .filter(p => !valF || p.famille === valF)
    .filter(p => !q || (p.ref + ' ' + p.designation).toLowerCase().includes(q))
    .sort((a, b) => a.famille.localeCompare(b.famille) || a.ref.localeCompare(b.ref));

  $('#tableCatalogue tbody').innerHTML = liste.map(p => `<tr>
    <td class="mono">${esc(p.ref)}</td>
    <td>${esc(p.designation)}</td>
    <td>${esc(p.famille)}</td>
    <td>${esc(p.unite)}</td>
    <td class="num"><strong>${mnt(p.puHT)}</strong></td>
    <td class="num">${qte(p.tva)} %</td>
    <td class="num">${p.stock == null ? '—' : qte(p.stock)}</td>
    <td class="ta-r">
      <button class="icon-btn" data-prod-edit="${p.id}" title="Modifier">✎</button>
      <button class="icon-btn danger" data-prod-suppr="${p.id}" title="Supprimer">🗑</button>
    </td>
  </tr>`).join('') || `<tr><td colspan="8" class="empty">Aucun article.</td></tr>`;
}

['#rechCatalogue', '#filtreFamille'].forEach(s => $(s).addEventListener('input', rendreCatalogue));
$('#btnNouveauProduit').addEventListener('click', () => formulaireProduit(null));
$('#tableCatalogue').addEventListener('click', e => {
  const edit = e.target.closest('[data-prod-edit]');
  const suppr = e.target.closest('[data-prod-suppr]');
  if (edit) formulaireProduit(state.produits.find(p => p.id === edit.dataset.prodEdit));
  if (suppr) {
    const p = state.produits.find(x => x.id === suppr.dataset.prodSuppr);
    if (p && confirm(`Supprimer l'article ${p.ref} ?`)) {
      state.produits = state.produits.filter(x => x.id !== p.id);
      sauver(); rendreCatalogue(); toast('Article supprimé');
    }
  }
});

function formulaireProduit(produit) {
  const p = produit || { id: uid(), ref: '', designation: '', famille: 'Plaques', unite: 'u', puHT: 0, tva: nb(state.societe.tvaDefaut), stock: 0 };
  const familles = Array.from(new Set(state.produits.map(x => x.famille).concat(['Plaques', 'Ossature', 'Visserie', 'Enduits', 'Isolation', 'Accessoires', 'Outillage', 'Services']))).sort();
  ouvrirModale(produit ? 'Modifier l\'article' : 'Nouvel article', `
    <div class="form-grid">
      <label>Référence <input id="mpRef" value="${esc(p.ref)}"></label>
      <label>Famille <input id="mpFamille" list="listeFamilles" value="${esc(p.famille)}">
        <datalist id="listeFamilles">${familles.map(f => `<option value="${esc(f)}">`).join('')}</datalist>
      </label>
      <label class="col-2">Désignation <input id="mpDesignation" value="${esc(p.designation)}"></label>
      <label>Unité <input id="mpUnite" list="listeUnites" value="${esc(p.unite)}">
        <datalist id="listeUnites">
          ${['u', 'plaque', 'barre', 'boîte', 'sac', 'seau', 'rouleau', 'paquet', 'sachet', 'bidon', 'm²', 'ml', 'palette', 'forfait']
            .map(u => `<option value="${u}">`).join('')}
        </datalist>
      </label>
      <label>Prix unitaire HT (€) <input id="mpPu" type="number" step="0.01" value="${p.puHT}"></label>
      <label>TVA (%) <input id="mpTva" type="number" step="0.1" value="${p.tva}"></label>
      <label>Stock <input id="mpStock" type="number" step="1" value="${p.stock == null ? '' : p.stock}"></label>
    </div>`, () => {
    const ref = $('#mpRef').value.trim();
    const designation = $('#mpDesignation').value.trim();
    if (!ref || !designation) { toast('Référence et désignation obligatoires'); return false; }
    const stockBrut = $('#mpStock').value.trim();
    Object.assign(p, {
      ref, designation,
      famille: $('#mpFamille').value.trim() || 'Divers',
      unite: $('#mpUnite').value.trim() || 'u',
      puHT: nb($('#mpPu').value),
      tva: nb($('#mpTva').value),
      stock: stockBrut === '' ? null : nb(stockBrut)
    });
    if (!produit) state.produits.push(p);
    sauver(); rendreCatalogue(); toast('Article enregistré');
    return true;
  });
}

$('#btnRestaurerCatalogue').addEventListener('click', () => {
  if (!confirm('Ajouter les articles du catalogue type manquants ? Vos articles et vos prix actuels sont conservés.')) return;
  let ajoutes = 0;
  window.CATALOGUE_TYPE.forEach(p => {
    if (!state.produits.some(x => x.ref === p.ref)) {
      state.produits.push(Object.assign({ id: uid() }, p));
      ajoutes++;
    }
  });
  sauver(); rendreCatalogue();
  toast(ajoutes ? `${ajoutes} article(s) ajouté(s)` : 'Catalogue déjà complet');
});

/* ═══════════════════════════════════════════════════════════════════
   CALCULATEUR DE MÉTRÉ
   ═══════════════════════════════════════════════════════════════════ */
$('#btnMetre').addEventListener('click', ouvrirMetre);

function ouvrirMetre() {
  const plaques = state.produits.filter(p => p.famille === 'Plaques');
  ouvrirModale('Calculateur de métré', `
    <p class="hint">Estime les quantités à vendre à partir d'une surface. Les lignes sont ajoutées au document en cours, quantités arrondies au conditionnement supérieur.</p>
    <div class="form-grid">
      <label>Type d'ouvrage <select id="mtType">
        ${Object.keys(window.RATIOS_METRE).map(k => `<option value="${k}">${esc(window.RATIOS_METRE[k].libelle)}</option>`).join('')}
      </select></label>
      <label>Surface (m²) <input id="mtSurface" type="number" min="0" step="0.5" value="20"></label>
      <label>Plaque utilisée <select id="mtPlaque">
        ${plaques.map(p => `<option value="${p.id}">${esc(p.designation)}</option>`).join('')}
      </select></label>
      <label>Chutes / pertes (%) <input id="mtPerte" type="number" min="0" max="30" step="1" value="10"></label>
      <label class="col-2"><span style="display:flex;gap:8px;align-items:center;margin-top:6px">
        <input type="checkbox" id="mtIsolation" style="width:auto;margin:0"> Inclure l'isolation (laine de verre)
      </span></label>
    </div>
    <div class="metre-result" id="mtResultat"></div>`, () => {
    const lignes = calculerMetre();
    if (!lignes.length) { toast('Surface invalide'); return false; }
    lignes.forEach(l => ajouterLigne(l));
    toast(`${lignes.length} ligne(s) ajoutée(s)`);
    return true;
  }, 'Ajouter au document');

  ['#mtType', '#mtSurface', '#mtPlaque', '#mtPerte', '#mtIsolation'].forEach(s =>
    $(s).addEventListener('input', apercuMetre));
  apercuMetre();
}

function calculerMetre() {
  const r = window.RATIOS_METRE[$('#mtType').value];
  const surface = nb($('#mtSurface').value);
  if (surface <= 0) return [];
  const coefPerte = 1 + nb($('#mtPerte').value) / 100;
  const s = surface * coefPerte;

  const parRef = ref => state.produits.find(p => p.ref === ref);
  const plaque = state.produits.find(p => p.id === $('#mtPlaque').value) || parRef('PL-BA13-250');
  const lignes = [];

  const pousser = (produit, quantite) => {
    if (!produit || quantite <= 0) return;
    lignes.push({
      ref: produit.ref, designation: produit.designation, unite: produit.unite,
      qte: quantite, puHT: produit.puHT, remise: 0, tva: produit.tva
    });
  };

  // Plaques (surface unitaire réelle si connue)
  const surfPlaque = plaque && plaque.surface ? plaque.surface : 3;
  const nbParements = $('#mtType').value === 'cloison' ? 2 : 1;
  pousser(plaque, Math.ceil(s * nbParements / surfPlaque));

  // Ossature : conversion des mètres linéaires en barres de 3 m
  const typeOuvrage = $('#mtType').value;
  pousser(parRef('OS-R48-300'), Math.ceil(s * r.railMlParM2 / 3));
  pousser(parRef(typeOuvrage === 'plafond' ? 'OS-F530-300' : 'OS-M48-300'), Math.ceil(s * r.montantMlParM2 / 3));
  if (r.suspentesParM2) {
    pousser(parRef('OS-SUS-200'), Math.ceil(s * r.suspentesParM2));
    pousser(parRef('OS-CAV-F530'), Math.ceil(s * r.suspentesParM2));
  }
  pousser(parRef('OS-BR-45'), Math.ceil(s * r.railMlParM2 / 30));

  // Visserie : boîtes de 1000
  pousser(parRef('VI-TTPC-25'), Math.ceil(s * r.visParM2 / 1000));
  pousser(parRef('FI-CHF-640'), Math.ceil(s * r.railMlParM2 / 0.6 / 100));

  // Traitement des joints
  pousser(parRef('EN-JT-25'), Math.ceil(s * r.enduitKgParM2 / 25));
  pousser(parRef('EN-BJ-150'), Math.ceil(s * r.bandeMlParM2 / 150));

  // Isolation
  if ($('#mtIsolation').checked) {
    const iso = parRef('IS-GR32-100');
    pousser(iso, Math.ceil(s * r.isolationM2ParM2 / 6.5));
  }
  return lignes;
}

function apercuMetre() {
  const lignes = calculerMetre();
  const total = lignes.reduce((s, l) => s + l.qte * l.puHT, 0);
  $('#mtResultat').innerHTML = lignes.length
    ? `<table>${lignes.map(l =>
        `<tr><td>${esc(l.designation)}</td><td>${qte(l.qte)} ${esc(unitePlurielle(l.unite, l.qte))}</td></tr>`).join('')}
       <tr><td colspan="2" style="border-top:1px solid var(--line-strong);padding-top:6px"></td></tr>
       <tr><td><strong>Estimation HT</strong></td><td><strong>${mnt(total)}</strong></td></tr></table>`
    : '<span class="muted">Saisissez une surface.</span>';
}

/* ═══════════════════════════════════════════════════════════════════
   APERÇU / IMPRESSION
   ═══════════════════════════════════════════════════════════════════ */
$('#btnApercu').addEventListener('click', () => {
  const d = enregistrerDocument(true);
  if (d) afficherApercu(d);
});
$('#btnFermerApercu').addEventListener('click', () => { $('#overlayApercu').hidden = true; });
$('#btnImprimer').addEventListener('click', () => window.print());

function afficherApercu(doc) {
  $('#apercu').innerHTML = genererHTML(doc);
  $('#apercuTitre').textContent = `${LIB_TYPE[doc.type]} ${doc.numero || ''} — ${doc.client.nom || 'Client de passage'}`;
  $('#overlayApercu').hidden = false;
  window.scrollTo(0, 0);
}

function genererHTML(doc) {
  const s = state.societe;
  const t = calculerTotaux(doc);
  const estDevis = doc.type === 'devis';
  const estAvoir = doc.type === 'avoir';
  const estAcompte = doc.type === 'acompte';
  /* Le sous-total ne se distingue du net HT que s'il y a remise, transport
     ou consigne : sans cela, une seule ligne suffit. */
  const ajustements = t.remiseMontant || t.port || t.consigne;

  const adresseSociete = [
    s.adresse,
    [s.cp, s.ville].filter(Boolean).join(' '),
    s.tel ? 'Tél. ' + s.tel : '',
    s.email
  ].filter(Boolean).map(l => `<div>${esc(l)}</div>`).join('');

  const identifiants = [
    s.forme,
    s.ninea ? 'NINEA ' + s.ninea : '',
    s.rcs ? 'RCS ' + s.rcs : '',
    s.nif ? 'NIF ' + s.nif : ''
  ].filter(Boolean).join(' · ');

  const client = doc.client;
  const blocClient = [
    client.adresse,
    [client.cp, client.ville].filter(Boolean).join(' '),
    client.ninea ? 'NINEA ' + client.ninea : '',
    client.nif ? 'NIF ' + client.nif : '',
    client.tel, client.email
  ].filter(Boolean).map(l => `<div>${esc(l)}</div>`).join('');

  const lignesHTML = doc.lignes.map(l => {
    const montant = nb(l.qte) * nb(l.puHT) * (1 - nb(l.remise) / 100);
    return `<tr>
      <td>
        <div>${esc(l.designation)}</div>
        ${l.ref ? `<div class="f-ref">Réf. ${esc(l.ref)}</div>` : ''}
      </td>
      <td class="num">${qte(l.qte)} ${esc(unitePlurielle(l.unite, l.qte))}</td>
      <td class="num">${mnt(l.puHT)}</td>
      <td class="num">${nb(l.remise) ? qte(l.remise) + ' %' : '—'}</td>
      <td class="num">${qte(l.tva)} %</td>
      <td class="num">${mnt(montant)}</td>
    </tr>`;
  }).join('');

  const detailTVA = t.detailTVA.map(v =>
    `<tr><td>${qte(v.taux)} %</td><td class="num">${mnt(v.base)}</td><td class="num">${mnt(v.montant)}</td></tr>`).join('');

  const libelleEcheance = estDevis ? 'Validité du devis' : 'Date de règlement';

  return `
  <div class="f-head">
    <div class="f-emetteur">
      ${s.logo ? `<img class="f-logo" src="${s.logo}" alt="">` : ''}
      <strong>${esc(s.nom)}</strong>
      ${adresseSociete}
    </div>
    <div class="f-titre">
      <h1>${estAvoir ? 'Avoir' : estDevis ? 'Devis' : estAcompte ? "Facture d'acompte" : 'Facture'}</h1>
      <div class="f-num">N° ${esc(doc.numero || '—')}</div>
      <div class="f-meta">
        <div><b>Date :</b> ${dateFr(doc.dateEmission)}</div>
        ${doc.dateLivraison ? `<div><b>Livraison / retrait :</b> ${dateFr(doc.dateLivraison)}</div>` : ''}
        <div><b>${libelleEcheance} :</b> ${dateFr(doc.echeance)}</div>
        ${doc.reference ? `<div><b>Réf. :</b> ${esc(doc.reference)}</div>` : ''}
      </div>
    </div>
  </div>

  <div class="f-client">
    <em>${estDevis ? 'Devis établi pour' : 'Facturé à'}</em>
    <strong>${esc(client.nom || 'Client de passage')}</strong>
    ${blocClient}
  </div>

  <table class="f-table">
    <thead>
      <tr>
        <th>Désignation</th>
        <th class="num">Quantité</th>
        <th class="num">P.U. HT</th>
        <th class="num">Remise</th>
        <th class="num">TVA</th>
        <th class="num">Total HT</th>
      </tr>
    </thead>
    <tbody>
      ${lignesHTML}
      ${t.port ? `<tr><td>Livraison / participation au transport</td><td class="num">1</td><td class="num">${mnt(t.port)}</td><td class="num">—</td><td class="num">${qte(s.tvaDefaut)} %</td><td class="num">${mnt(t.port)}</td></tr>` : ''}
      ${t.consigne ? `<tr><td>Consigne palettes (remboursable au retour)</td><td class="num">1</td><td class="num">${mnt(t.consigne)}</td><td class="num">—</td><td class="num">${qte(s.tvaDefaut)} %</td><td class="num">${mnt(t.consigne)}</td></tr>` : ''}
    </tbody>
  </table>

  <div class="f-bas">
    <div class="f-notes">
      ${doc.notes ? `<h4>Note</h4><div>${esc(doc.notes).replace(/\n/g, '<br>')}</div>` : ''}
      <div class="f-tva-detail">
        <h4>Détail de la TVA</h4>
        <table>
          <tr><th>Taux</th><th class="num">Base HT</th><th class="num">Montant</th></tr>
          ${detailTVA}
        </table>
      </div>
    </div>
    <div class="f-totaux">
      <table>
        <tr><td>${ajustements ? 'Sous-total HT' : 'Total HT'}</td><td>${mnt(t.brutHT)}</td></tr>
        ${t.remiseMontant ? `<tr><td>Remise ${qte(doc.remiseGlobale)} %</td><td>− ${mnt(t.remiseMontant)}</td></tr>` : ''}
        ${t.port ? `<tr><td>Transport HT</td><td>${mnt(t.port)}</td></tr>` : ''}
        ${t.consigne ? `<tr><td>Consigne</td><td>${mnt(t.consigne)}</td></tr>` : ''}
        ${ajustements ? `<tr class="sep"><td>Net HT</td><td>${mnt(t.totalHT)}</td></tr>` : ''}
        <tr><td>TVA</td><td>${mnt(t.totalTVA)}</td></tr>
        <tr class="ttc"><td>${estAvoir ? 'Total avoir TTC' : 'Total TTC'}</td><td>${mnt(t.totalTTC)}</td></tr>
        ${t.deductions.map(dd => `<tr><td>Acompte ${esc(dd.numero)}</td><td>− ${mnt(dd.ttc)}</td></tr>`).join('')}
        ${t.acompte ? `<tr><td>Acompte versé</td><td>− ${mnt(t.acompte)}</td></tr>` : ''}
        ${(t.acompte || t.deductionTTC) ? `<tr class="sep"><td><b>Net à payer</b></td><td><b>${mnt(t.netAPayer)}</b></td></tr>` : ''}
      </table>
    </div>
  </div>

  <div class="f-reglement">
    <div><b>Mode de règlement :</b> ${esc(doc.reglement)}${estDevis ? '' : ` — <b>${libelleEcheance} :</b> ${dateFr(doc.echeance)}`}</div>
    ${s.compte ? `<div><b>Coordonnées bancaires :</b> ${esc(s.banque)}${s.banque ? ' — ' : ''}N° de compte ${esc(s.compte)}</div>` : ''}
    ${s.escompte ? `<div>${esc(s.escompte)}</div>` : ''}
  </div>

  <div class="f-signatures">
    ${estDevis ? `<div class="f-signature">
      <b>Bon pour accord</b> — devis valable ${esc(s.validiteDevis)} jours à compter de sa date d'émission.<br>
      Date, signature et mention « Bon pour accord » du client :<br><br><br>
    </div>` : '<div></div>'}
    <div class="f-cachet">
      <div class="f-cachet-titre">${esc(s.nom)}</div>
      ${s.signature ? `<img class="f-signature-img" src="${s.signature}" alt="">` : '<div class="f-cachet-vide"></div>'}
      ${s.signataire ? `<div class="f-cachet-nom">${esc(s.signataire)}</div>` : ''}
    </div>
  </div>

  <div class="f-mentions">${esc(identifiants)}${identifiants ? '\n' : ''}${esc(s.mentions)}</div>`;
}

/* ═══════════════════════════════════════════════════════════════════
   PARAMÈTRES
   ═══════════════════════════════════════════════════════════════════ */
const CHAMPS_SOCIETE = {
  '#stNom': 'nom', '#stAdresse': 'adresse', '#stCP': 'cp', '#stVille': 'ville',
  '#stTel': 'tel', '#stEmail': 'email', '#stNinea': 'ninea', '#stRccm': 'rccm',
  '#stNif': 'nif', '#stForme': 'forme', '#stBanque': 'banque', '#stCompte': 'compte',
  '#stDevise': 'devise', '#stDecimales': 'decimales', '#stSignataire': 'signataire',
  '#stPrefFacture': 'prefixeFacture', '#stNumFacture': 'prochainFacture',
  '#stPrefDevis': 'prefixeDevis', '#stNumDevis': 'prochainDevis',
  '#stPrefAcompte': 'prefixeAcompte', '#stNumAcompte': 'prochainAcompte',
  '#stTvaDefaut': 'tvaDefaut', '#stDelai': 'delaiPaiement',
  '#stValidite': 'validiteDevis', '#stEscompte': 'escompte', '#stMentions': 'mentions'
};

function remplirParametres() {
  Object.entries(CHAMPS_SOCIETE).forEach(([sel, cle]) => { $(sel).value = state.societe[cle] ?? ''; });
  apercuImage('#logoPreview', 'logo', 'Aucun logo chargé.', 'Retirer le logo');
  apercuImage('#signaturePreview', 'signature', 'Aucune signature ou cachet chargé.', 'Retirer la signature');
}

/* Affiche l'image enregistrée (logo ou cachet) avec son bouton de retrait. */
function apercuImage(selecteur, cle, texteVide, texteBouton) {
  const zone = $(selecteur);
  if (!zone) return;
  zone.innerHTML = state.societe[cle]
    ? `<img src="${state.societe[cle]}" alt=""><br><button class="btn btn-sm" data-retirer="${cle}">${texteBouton}</button>`
    : `<span class="muted">${texteVide}</span>`;
  const b = zone.querySelector('[data-retirer]');
  if (b) b.addEventListener('click', () => {
    state.societe[cle] = '';
    sauver(); remplirParametres(); toast('Image retirée');
  });
}

/* Lecture d'un fichier image vers une image intégrée au document. */
function chargerImage(input, cle) {
  input.addEventListener('change', e => {
    const f = e.target.files[0];
    if (!f) return;
    if (f.size > 900 * 1024) { toast('Image trop lourde (900 Ko maximum)'); e.target.value = ''; return; }
    const r = new FileReader();
    r.onload = () => {
      state.societe[cle] = r.result;
      sauver(); remplirParametres(); toast('Image enregistrée');
    };
    r.readAsDataURL(f);
    e.target.value = '';
  });
}
chargerImage($('#stLogoFichier'), 'logo');
chargerImage($('#stSignatureFichier'), 'signature');

Object.entries(CHAMPS_SOCIETE).forEach(([sel, cle]) => {
  $(sel).addEventListener('input', () => {
    const v = $(sel).value;
    state.societe[cle] = ['prochainFacture', 'prochainDevis', 'prochainAcompte', 'tvaDefaut', 'delaiPaiement', 'validiteDevis', 'decimales'].includes(cle)
      ? nb(v) : v;
    sauver();
    $('#brandName').textContent = state.societe.nom || 'Facturation';
  });
});

/* ─── Sauvegardes ──────────────────────────────────────────────── */
$('#btnExportJson').addEventListener('click', () => {
  telecharger(`sauvegarde-facturation-${aujourdhui()}.json`,
    JSON.stringify(state, null, 2), 'application/json');
  toast('Sauvegarde exportée');
});

$('#btnImportJson').addEventListener('click', () => $('#fileImport').click());
$('#fileImport').addEventListener('change', e => {
  const f = e.target.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result);
      if (!d.societe || !Array.isArray(d.documents)) throw new Error('format');
      if (!confirm('Remplacer toutes les données actuelles par cette sauvegarde ?')) return;
      state = migrer(d);
      state.societe = Object.assign({}, SOCIETE_DEFAUT, state.societe);
      sauver();
      demarrer();
      toast('Sauvegarde importée');
    } catch (err) {
      toast('Fichier de sauvegarde invalide');
    }
  };
  r.readAsText(f);
  e.target.value = '';
});

$('#btnExportCsv').addEventListener('click', () => {
  const sep = ';';
  const entetes = ['Numero', 'Type', 'Date', 'Client', 'Ville', 'Reference', 'Statut', 'Total HT', 'Total TVA', 'Total TTC', 'Acompte', 'Net a payer'];
  const lignes = state.documents.map(d => {
    const t = calculerTotaux(d);
    return [d.numero, LIB_TYPE[d.type], d.dateEmission, d.client.nom, d.client.ville,
      d.reference, LIB_STATUT[d.statut], t.totalHT, t.totalTVA, t.totalTTC, t.acompte, t.netAPayer]
      .map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(sep);
  });
  telecharger(`documents-${aujourdhui()}.csv`, '﻿' + [entetes.join(sep)].concat(lignes).join('\r\n'), 'text/csv');
  toast('Export CSV généré');
});

$('#btnReset').addEventListener('click', () => {
  if (!confirm('Effacer TOUTES les données (documents, clients, catalogue) ? Cette action est irréversible.')) return;
  if (!confirm('Confirmez-vous définitivement la suppression ?')) return;
  localStorage.removeItem(CLE_STOCKAGE);
  state = charger();
  demarrer();
  toast('Données effacées');
});

function telecharger(nom, contenu, type) {
  const blob = new Blob([contenu], { type: type + ';charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = nom;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 0);
}

/* ═══════════════════════════════════════════════════════════════════
   MODALE GÉNÉRIQUE
   ═══════════════════════════════════════════════════════════════════ */
let modaleValider = null;

function ouvrirModale(titre, html, onValider, libelleValider) {
  $('#modalTitre').textContent = titre;
  $('#modalBody').innerHTML = html;
  $('#modalValider').textContent = libelleValider || 'Valider';
  modaleValider = onValider;
  $('#modal').hidden = false;
  const premier = $('#modalBody input, #modalBody select');
  if (premier) premier.focus();
}
function fermerModale() {
  $('#modal').hidden = true;
  modaleValider = null;
}
$('#modalFermer').addEventListener('click', fermerModale);
$('#modalAnnuler').addEventListener('click', fermerModale);
$('#modalValider').addEventListener('click', () => {
  if (!modaleValider || modaleValider() !== false) fermerModale();
});
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') fermerModale(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (!$('#modal').hidden) fermerModale();
    else if (!$('#overlayApercu').hidden) $('#overlayApercu').hidden = true;
  }
  if ((e.ctrlKey || e.metaKey) && e.key === 's') {
    e.preventDefault();
    if ($('#view-editeur').classList.contains('is-active')) enregistrerDocument();
  }
});

/* ═══════════════════════════════════════════════════════════════════
   DÉMARRAGE
   ═══════════════════════════════════════════════════════════════════ */
function demarrer() {
  $('#brandName').textContent = state.societe.nom || 'Facturation';
  docCourant = documentVide('facture');
  remplirEditeur();
  remplirParametres();
  activerVue('documents');
}
demarrer();
