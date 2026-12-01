/* ════════════════════════════════════════════════════════════════
   BOITIER GITHUB EXPLORER — Logique de l'interface (étape 1)
   Maquette : données simulées (data.js). Étape 2 → appels API GitHub.
   Organisation :
   1) Utilitaires   2) État & paramètres   3) Filtres & tri
   4) Rendu des fiches   5) Vues (recherche / domaines / découvertes /
   alternatives / paramètres)   6) Fiche détaillée   7) Démarrage
   ════════════════════════════════════════════════════════════════ */
'use strict';

/* ── 1) Utilitaires ─────────────────────────────────────────────── */

const $  = (sel, ctx) => (ctx || document).querySelector(sel);
const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

const esc = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const normalize = (s) => String(s || '')
  .toLowerCase()
  .normalize('NFD')
  .replace(/[̀-ͯ]/g, '');

const DAY_MS = 86400000;
const daysAgoToDate = (d) => new Date(Date.now() - d * DAY_MS);

const relAgo = (days) => {
  if (days <= 0) return "aujourd'hui";
  if (days === 1) return 'hier';
  if (days < 30)  return `il y a ${days} jours`;
  if (days < 365) {
    const m = Math.floor(days / 30.44);
    return m <= 1 ? 'il y a un mois' : `il y a ${m} mois`;
  }
  const y = Math.floor(days / 365.25);
  return y <= 1 ? 'il y a un an' : `il y a ${y} ans`;
};

const fmtDateFR = (iso) => {
  const d = new Date(iso + 'T00:00:00');
  return isNaN(d) ? '—' : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
};

const formatStars = (n) => {
  if (n < 1000) return String(n);
  const v = Math.round((n / 1000) * 10) / 10;
  return String(v).replace('.', ',') + ' k';
};

const exactNumberFR = (n) => n.toLocaleString('fr-FR');

const hueFromString = (s) => {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h % 360;
};

const initials = (name) => {
  const parts = name.split(/[^A-Za-z0-9À-ÿ]+/).filter(Boolean);
  if (parts.length === 0) return '·';
  const first = parts[0][0].toUpperCase();
  const second = parts.length > 1 ? parts[1][0].toUpperCase()
    : (parts[0][1] || '').toUpperCase();
  return first + second;
};

const ageInWeeks = (iso) => {
  const created = new Date(iso + 'T00:00:00').getTime();
  return Math.max(1, (Date.now() - created) / (7 * DAY_MS));
};

/* Indice de progression 0–99 (estimation : étoiles par semaine, plafonné).
   NB : heuristique volontairement simple et étiquetée comme telle. */
const progressionIndex = (repo) => {
  const perWeek = repo.stars / ageInWeeks(repo.created);
  return Math.max(1, Math.min(99, Math.round(Math.log10(perWeek + 1) * 33)));
};

const domainById = (id) => DOMAINS.find(d => d.id === id);
const repoBySlug = (slug) => REPOS.find(r => (r.owner + '/' + r.repo) === slug);

/* ── 2) État & paramètres ───────────────────────────────────────── */

const DEFAULT_SETTINGS = { popLow: 500, popMid: 5000, token: '' };
const SETTINGS_KEY = 'bge.settings.v1';

const state = {
  view: 'recherche',
  query: '',
  plateforme: 'Toutes',
  domaine: 'tous',
  langage: 'Tous',
  popularite: 'toutes',
  activite: 'toutes',
  sort: 'pertinence',
  forksMin: null,
  licence: 'toutes',
  archivage: 'exclure',
  settings: { ...DEFAULT_SETTINGS },
  altLastQuery: null
};

const loadSettings = () => {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) Object.assign(state.settings, JSON.parse(raw));
  } catch (e) { /* localStorage indisponible (fichier local) : valeurs par défaut */ }
};

const saveSettings = () => {
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(state.settings)); }
  catch (e) { /* stockage local impossible : on continue sans persister */ }
};

const popularityOf = (stars) => {
  if (stars < state.settings.popLow) return 'faible';
  if (stars < state.settings.popMid) return 'moyen';
  return 'fort';
};
const POPULARITY_LABELS = { faible: 'Peu connus', moyen: 'Moyennement populaires', fort: 'Très populaires' };

/* ── 3) Filtres & tri ─────────────────────────────────────────── */

const matchesQuery = (repo, q) => {
  if (!q.trim()) return true;
  const haystack = normalize([
    repo.name, repo.owner, repo.repo, repo.language || '', repo.description,
    repo.topics.join(' '), repo.platforms.join(' '),
    repo.domains.map(d => (domainById(d) || {}).label || '').join(' ')
  ].join(' '));
  return normalize(q).split(/\s+/).filter(Boolean).every(tok => haystack.includes(tok));
};

const applyFilters = (list) => list.filter(repo => {
  if (state.plateforme !== 'Toutes' && !repo.platforms.includes(state.plateforme)) return false;
  if (state.domaine !== 'tous' && !repo.domains.includes(state.domaine)) return false;
  if (state.langage !== 'Tous' && repo.language !== state.langage) return false;
  if (state.popularite !== 'toutes' && popularityOf(repo.stars) !== state.popularite) return false;
  if (state.activite !== 'toutes') {
    const limit = { '1mois': 31, '6mois': 186, '1an': 366 }[state.activite];
    if (limit && repo.pushDaysAgo > limit) return false;
  }
  if (state.forksMin != null && repo.forks < state.forksMin) return false;
  if (state.licence !== 'toutes') {
    if (state.licence === 'inconnue') { if (repo.license) return false; }
    else if (repo.license !== state.licence) return false;
  }
  if (state.archivage === 'exclure' && repo.archived) return false;
  if (state.archivage === 'seulement' && !repo.archived) return false;
  return matchesQuery(repo, state.query);
});

const pertinenceScore = (repo, q) => {
  if (!q.trim()) return repo.stars;
  const tokens = normalize(q).split(/\s+/).filter(Boolean);
  const name = normalize(repo.name + ' ' + repo.repo + ' ' + repo.owner);
  let score = 0;
  for (const tok of tokens) {
    if (name.includes(tok)) score += 100;
    if (normalize(repo.topics.join(' ')).includes(tok)) score += 30;
    if (normalize(repo.description).includes(tok)) score += 15;
    if (normalize(repo.language || '').includes(tok)) score += 10;
  }
  return score + Math.log10(repo.stars + 1);
};

const sortRepos = (list) => {
  const arr = list.slice();
  switch (state.sort) {
    case 'etoiles':    arr.sort((a, b) => b.stars - a.stars); break;
    case 'activite':   arr.sort((a, b) => a.pushDaysAgo - b.pushDaysAgo); break;
    case 'creation':   arr.sort((a, b) => b.created.localeCompare(a.created)); break;
    case 'progression': arr.sort((a, b) => progressionIndex(b) - progressionIndex(a)); break;
    case 'pertinence': default:
      arr.sort((a, b) => pertinenceScore(b, state.query) - pertinenceScore(a, state.query));
  }
  return arr;
};

/* ── 4) Rendu des fiches compactes ─────────────────────────────── */

const SVG_STAR  = '<svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.9 6.2 20.9l1.1-6.5L2.6 9.4l6.5-.9L12 2.6Z"/></svg>';
const SVG_CAL   = '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M8 3v4M16 3v4M3.5 10h17"/></svg>';
const SVG_INFO  = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.6"/><path d="M12 11v5M12 7.6h.01"/></svg>';
const SVG_EXT   = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6"/><path d="M20 4 11 13"/><path d="M9 6H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3"/></svg>';

const BADGE_LABELS = { complete: 'Alternative complète', partial: 'Alternative partielle', addon: 'Outil complémentaire', unknown: 'À vérifier' };

const cardHTML = (repo, opts) => {
  opts = opts || {};
  const hue = hueFromString(repo.name);
  const domainChips = repo.domains.slice(0, 2).map(id => {
    const d = domainById(id);
    return d ? `<span class="chip chip-domaine">${esc(d.label)}</span>` : '';
  }).join('');
  const chips = repo.platforms.map(p => `<span class="chip chip-plateforme">${esc(p)}</span>`).join('')
    + domainChips
    + (repo.language ? `<span class="chip chip-lang">${esc(repo.language)}</span>` : '');
  const actif = repo.pushDaysAgo <= 90;
  const badge = opts.badge ? `<span class="badge badge--${esc(opts.badge)}">${BADGE_LABELS[opts.badge] || esc(opts.badge)}</span>` : '';
  const archived = repo.archived ? '<span class="chip-archived">Archivé</span>' : '';
  const extra = opts.progression != null ? `<span class="progression-chip">Indice de progression : ${opts.progression}/100</span>` : '';

  return `
<article class="card" tabindex="0" role="button" data-id="${repo.id}"
         aria-label="Voir la fiche de ${esc(repo.name)}">
  <div class="tile" style="--h:${hue}" aria-hidden="true">${esc(initials(repo.name))}</div>
  <div class="card-body">
    <div class="card-top"><h3>${esc(repo.name)}</h3>${archived}${badge}${extra}</div>
    <p class="desc" title="${esc(repo.description)}">${esc(repo.description)}</p>
    <div class="chips">${chips}</div>
  </div>
  <div class="card-meta">
    <span class="state ${actif ? 'is-active' : 'is-inactive'}"><span class="dot"></span>${actif ? 'Actif' : 'Peu actif'}</span>
    <span class="stars">${SVG_STAR}${formatStars(repo.stars)}</span>
    <span class="updated">${SVG_CAL}Mis à jour ${esc(relAgo(repo.pushDaysAgo))}</span>
    <span class="licence">Licence : ${repo.license ? esc(repo.license) : 'inconnue'}</span>
  </div>
  <div class="card-actions">
    <button class="icon-btn btn-fiche" type="button" title="Voir la fiche" aria-label="Voir la fiche de ${esc(repo.name)}">${SVG_INFO}</button>
    <a class="icon-btn" href="${esc(repo.url)}" target="_blank" rel="noopener noreferrer" title="Ouvrir sur GitHub" aria-label="Ouvrir ${esc(repo.name)} sur GitHub">${SVG_EXT}</a>
  </div>
</article>`;
};

const bindCardContainer = (container, onOpen) => {
  container.addEventListener('click', (e) => {
    const card = e.target.closest('.card');
    if (!card) return;
    if (e.target.closest('a.icon-btn')) return;          // lien externe : laisser le navigateur
    openFiche(Number(card.dataset.id));
  });
  container.addEventListener('keydown', (e) => {
    const card = e.target.closest('.card');
    if (!card) return;
    if (e.target.closest('a.icon-btn, button')) return;  // boutons internes : action native
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openFiche(Number(card.dataset.id));
    }
  });
};

const showToast = (msg) => {
  const toast = $('#toast');
  toast.textContent = msg;
  toast.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => { toast.hidden = true; }, 3400);
};

/* ── 5) Vues ────────────────────────────────────────────────────── */

const switchView = (name) => {
  state.view = name;
  $$('.view').forEach(v => v.classList.toggle('is-active', v.id === 'view-' + name));
  $$('[data-nav]').forEach(btn => btn.classList.toggle('is-active', btn.dataset.nav === name));
  $$('.platform-item').forEach(btn => btn.classList.toggle('is-active',
    name === 'recherche' && btn.dataset.platform === state.plateforme));
  $('#zone-principale').scrollTop = 0;
};

const renderResults = () => {
  const filtered = sortRepos(applyFilters(REPOS));
  $('#resultCount').textContent = `— ${filtered.length} résultat${filtered.length > 1 ? 's' : ''}`;
  $('#results').innerHTML = filtered.map(r => cardHTML(r)).join('');
  $('#resultsEmpty').hidden = filtered.length !== 0;
  $('#results').hidden = filtered.length === 0;
};

const runSearch = (withSkeleton) => {
  const doRender = () => {
    $('#skeleton').hidden = true;
    renderResults();
  };
  if (withSkeleton) {
    $('#skeleton').innerHTML = Array.from({ length: 4 }, () => '<div class="skeleton-card"></div>').join('');
    $('#skeleton').hidden = false;
    $('#results').innerHTML = '';
    $('#resultsEmpty').hidden = true;
    setTimeout(doRender, 650);
  } else {
    doRender();
  }
};

/* ── Domaines ── */

const renderDomainGrid = (filter) => {
  const f = normalize(filter || '');
  const grid = $('#domainGrid');
  const items = DOMAINS.filter(d => !f || normalize(d.label).includes(f));
  grid.innerHTML = items.map(d => `
    <button class="domain-tile" style="--h:${d.hue}" data-domain="${esc(d.id)}">
      <span class="domain-tile-icon" style="--h:${d.hue}">${esc(initials(d.label))}</span>
      <span class="domain-tile-text">
        <span class="domain-tile-name">${esc(d.label)}</span>
        <span class="domain-tile-count">≈ ${exactNumberFR(d.count)} dépôts</span>
      </span>
    </button>`).join('');
  if (!items.length) {
    grid.innerHTML = '<p class="muted" style="padding:18px 4px">Aucun domaine ne correspond à ce filtre.</p>';
  }
};

const applyDomainAndGo = (domainId) => {
  setFilterValue('domaine', domainId);
  switchView('recherche');
  runSearch(false);
};

/* ── Découvertes ── */

const DISCOVER_EXPLAIN = {
  populaires:  () => `Des projets déjà reconnus par la communauté (≥ ${exactNumberFR(state.settings.popMid)} étoiles). La reconnaissance n'est pas une garantie de qualité — lisez toujours la licence et l'activité récente.`,
  prometteurs: () => 'Des projets encore peu connus mais actifs et en croissance rapide. L’indice affiché est une estimation fondée sur les étoiles et l’âge du dépôt — jamais une prédiction, jamais une garantie.',
  recents:     () => 'Des projets créés récemment sur GitHub, triés par date de création. Récent ne veut pas dire meilleur : un projet ancien et entretenu peut être excellent.'
};

const renderDiscover = (kind) => {
  $('#discoverExplain').textContent = DISCOVER_EXPLAIN[kind]();
  $$('.segment').forEach(b => {
    const on = b.dataset.discover === kind;
    b.classList.toggle('is-active', on);
    b.setAttribute('aria-selected', String(on));
  });
  let html = '';
  if (kind === 'populaires') {
    const list = REPOS.filter(r => r.stars >= state.settings.popMid)
      .sort((a, b) => b.stars - a.stars);
    html = list.map(r => cardHTML(r)).join('');
  } else if (kind === 'recents') {
    const list = REPOS.slice().sort((a, b) => b.created.localeCompare(a.created));
    html = list.map(r => cardHTML(r)).join('');
  } else if (kind === 'prometteurs') {
    const list = REPOS
      .filter(r => r.pushDaysAgo <= 120 && r.stars >= 50)
      .sort((a, b) => progressionIndex(b) - progressionIndex(a))
      .slice(0, 12);
    html = list.map(r => cardHTML(r, { progression: progressionIndex(r) })).join('');
  }
  $('#discoverList').innerHTML = html;
};

/* ── Alternatives ── */

const findAlternativeEntry = (q) => {
  const nq = normalize(q);
  if (!nq) return null;
  let best = null, bestScore = 0;
  for (const e of ALTERNATIVES) {
    const nc = normalize(e.commercial);
    let score = 0;
    if (nc === nq) score = 100;
    else if (nc.startsWith(nq)) score = 80;
    else if (nc.includes(nq)) score = 60;
    else if ((e.keywords || []).some(k => normalize(k).includes(nq) || nq.includes(normalize(k)))) score = 40;
    if (score > bestScore) { bestScore = score; best = e; }
  }
  return bestScore > 0 ? best : null;
};

const renderAlternative = (rawQuery) => {
  const q = rawQuery.trim();
  if (!q) return;
  state.altLastQuery = q;
  $('#altEmpty').hidden = true;
  $('#altResult').hidden = false;

  const entry = findAlternativeEntry(q);
  const titleEl = $('#altResultTitle');
  const disclaimerEl = $('#altDisclaimer');
  const resultsEl = $('#altResults');

  if (entry) {
    titleEl.textContent = `Alternatives à ${entry.commercial}`;
    disclaimerEl.textContent = entry.note + ' Badges établis par évaluation manuelle de notre liste de référence — pas par un calcul automatique.';
    resultsEl.innerHTML = entry.matches.map(m => {
      const repo = repoBySlug(m.repo);
      return repo ? cardHTML(repo, { badge: m.badge }) : '';
    }).join('');
  } else {
    titleEl.textContent = `Pistes pour « ${q} »`;
    disclaimerEl.textContent = `Aucune entrée manuelle pour « ${q} » dans notre liste de référence (${ALTERNATIVES.length} logiciels pour cette version). Résultats bruts de recherche ci-dessous : considérez-les comme des pistes, à vérifier un par un — pas comme des remplaçants validés.`;
    const raw = sortRepos(applyFilters(REPOS.filter(r => matchesQuery(r, q))));
    resultsEl.innerHTML = raw.length
      ? raw.map(r => cardHTML(r, { badge: 'unknown' })).join('')
      : '<p class="muted" style="padding:14px 4px">Aucun dépôt simulé ne correspond pour l’instant. Essayez un autre nom (ex. « WinRAR », « Photoshop », « Acronis »).</p>';
  }
};

const renderAltSuggestions = () => {
  $('#altSuggestions').innerHTML = ALTERNATIVE_SUGGESTIONS.map(name =>
    `<button class="alt-chip" type="button" data-alt="${esc(name)}">${esc(name)}</button>`
  ).join('');
};

/* ── Fiche détaillée (modal) ────────────────────────────────────── */

let lastFocused = null;

const openFiche = (id) => {
  const repo = REPOS.find(r => r.id === id);
  if (!repo) return;
  lastFocused = document.activeElement;

  $('#ficheTile').textContent = initials(repo.name);
  $('#ficheTile').style.setProperty('--h', hueFromString(repo.name));
  $('#ficheName').textContent = repo.name;
  $('#ficheRepo').textContent = repo.owner + '/' + repo.repo;

  const actif = repo.pushDaysAgo <= 90;
  const ficheState = $('#ficheState');
  ficheState.textContent = actif ? `● Actif — dernière activité ${relAgo(repo.pushDaysAgo)}` : `○ Peu actif — dernière activité ${relAgo(repo.pushDaysAgo)}`;
  ficheState.className = 'fiche-state ' + (actif ? 'actif' : 'inactif');

  $('#ficheDesc').textContent = repo.description;

  $('#ficheTopics').innerHTML = repo.topics.map(t => `<span class="chip chip-domaine">${esc(t)}</span>`).join('')
    + repo.platforms.map(p => `<span class="chip chip-plateforme">${esc(p)}</span>`).join('');

  const platformConfidence = repo.platforms.length
    ? `${repo.platforms.join(' · ')}<small>Plateformes déduites des sujets et du langage — confiance variable</small>`
    : 'Non confirmée';

  $('#ficheGrid').innerHTML = `
    <div><dt>Plateformes</dt><dd>${platformConfidence}</dd></div>
    <div><dt>Langage</dt><dd>${repo.language ? esc(repo.language) : '—'}</dd></div>
    <div><dt>Popularité</dt><dd>${POPULARITY_LABELS[popularityOf(repo.stars)]}<small>${exactNumberFR(repo.stars)} étoiles au total</small></dd></div>
    <div><dt>Forks</dt><dd>${exactNumberFR(repo.forks)}</dd></div>
    <div><dt>Licence</dt><dd>${repo.license ? esc(repo.license) : 'Inconnue'}</dd></div>
    <div><dt>Créé le</dt><dd>${fmtDateFR(repo.created)}</dd></div>
    <div><dt>Dernière mise à jour</dt><dd>${esc(relAgo(repo.pushDaysAgo))}</dd></div>
    <div><dt>Domaines</dt><dd>${repo.domains.map(d => esc((domainById(d) || {}).label || d)).join('<small>')}</small></dd></div>`;

  $('#ficheReadme').textContent =
`${repo.description}

Fonctions principales : ${repo.topics.join(' · ')}

Projet public hébergé sur GitHub (${repo.owner}/${repo.repo}).
Ceci est un aperçu simulé pour la maquette : l'étape 2 affichera
le vrai README récupéré via l'API, mis en cache 7 jours.`;

  $('#ficheOpen').href = repo.url;

  const overlay = $('#ficheOverlay');
  overlay.hidden = false;
  document.body.style.overflow = 'hidden';
  $('#ficheClose').focus();
};

const closeFiche = () => {
  $('#ficheOverlay').hidden = true;
  document.body.style.overflow = '';
  if (lastFocused && lastFocused.focus) lastFocused.focus();
};

/* ── 6) Filtres (panneaux déroulants) ──────────────────────────── */

const FILTER_DEFS = {
  plateforme: () => [['Toutes', 'Toutes'], ['PC', 'PC'], ['Web', 'Web'], ['Mobile', 'Mobile']],
  popularite: () => {
    const { popLow, popMid } = state.settings;
    return [
      ['toutes', 'Toutes', ''],
      ['faible', `Peu connus`, `< ${exactNumberFR(popLow)} ★`],
      ['moyen', `Moyennement populaires`, `${exactNumberFR(popLow)}–${exactNumberFR(popMid)} ★`],
      ['fort', `Très populaires`, `≥ ${exactNumberFR(popMid)} ★`]
    ];
  },
  activite: () => [
    ['toutes', 'Toutes', ''],
    ['1mois', 'Mis à jour il y a moins d’un mois', ''],
    ['6mois', 'Mis à jour il y a moins de 6 mois', ''],
    ['1an', 'Mis à jour il y a moins d’un an', '']
  ],
  domaine: () => [['tous', 'Tous', '']].concat(DOMAINS.map(d => [d.id, d.label, `≈${exactNumberFR(d.count)}`])),
  langage: () => [['Tous', 'Tous', '']].concat(LANGUAGES.map(l => [l, l, '']))
};

const FILTER_LABELS = { plateforme: 'Plateforme', domaine: 'Domaine', langage: 'Langage', popularite: 'Popularité', activite: 'Activité' };

const filterButtonHTML = (key, value) => {
  const el = $(`.filter[data-filter="${key}"] [data-value]`);
  if (!el) return;
  const defs = FILTER_DEFS[key]();
  const found = defs.find(([v]) => String(v) === String(value));
  el.textContent = found ? found[1] : String(value);
};

const setFilterValue = (key, value) => {
  state[key === 'plateforme' ? 'plateforme' : key] = value;
  filterButtonHTML(key, value);
  $$(`.filter[data-filter="${key}"] .filter-option`).forEach(opt =>
    opt.classList.toggle('is-selected', opt.dataset.value === String(value)));
};

const buildFilterPanel = (key) => {
  const panel = $(`.filter[data-filter="${key}"] .filter-panel`);
  const defs = FILTER_DEFS[key]();
  panel.innerHTML = defs.map(([value, label, small]) => `
    <button class="filter-option${String(state[key]) === String(value) ? ' is-selected' : ''}" data-value="${esc(value)}" role="menuitem">
      <span>${esc(label)}</span>${small ? `<small>${esc(small)}</small>` : ''}
    </button>`).join('');
};

const buildAllFilterPanels = () => {
  Object.keys(FILTER_DEFS).forEach(buildFilterPanel);
};

const resetAllFilters = () => {
  Object.assign(state, {
    query: '', plateforme: 'Toutes', domaine: 'tous', langage: 'Tous',
    popularite: 'toutes', activite: 'toutes', sort: 'pertinence',
    forksMin: null, licence: 'toutes', archivage: 'exclure'
  });
  $('#searchInput').value = '';
  $('#advForksMin').value = '';
  $('#advLicense').value = 'toutes';
  $('#advArchived').value = 'exclure';
  $('#sortSelect').value = 'pertinence';
  ['plateforme', 'domaine', 'langage', 'popularite', 'activite'].forEach(k =>
    filterButtonHTML(k, state[k]));
  buildAllFilterPanels();
  runSearch(false);
};

/* ── 7) Démarrage & événements ─────────────────────────────────── */

const init = () => {
  loadSettings();

  // Paramètres → champs
  $('#popLow').value = state.settings.popLow;
  $('#popMid').value = state.settings.popMid;
  $('#tokenInput').value = state.settings.token || '';
  $('#popularitySummary').textContent =
    `Peu connus : moins de ${exactNumberFR(state.settings.popLow)} ★ · Moyennement populaires : ${exactNumberFR(state.settings.popLow)}–${exactNumberFR(state.settings.popMid)} ★ · Très populaires : ${exactNumberFR(state.settings.popMid)} ★ et plus`;

  buildAllFilterPanels();
  renderDomainGrid('');
  renderAltSuggestions();
  renderDiscover('populaires');
  renderResults();

  // Navigation principale
  $$('[data-nav]').forEach(btn => btn.addEventListener('click', () => switchView(btn.dataset.nav)));
  $$('.platform-item').forEach(btn => btn.addEventListener('click', () => {
    setFilterValue('plateforme', btn.dataset.platform);
    switchView('recherche');
    runSearch(false);
  }));

  // Recherche classique
  $('#searchForm').addEventListener('submit', (e) => {
    e.preventDefault();
    state.query = $('#searchInput').value;
    runSearch(true);
  });
  $('#searchInput').addEventListener('input', () => { state.query = $('#searchInput').value; });

  // Suggestions de l'état vide
  $('#emptySuggestions').innerHTML = ['pdf', 'sauvegarde', 'mots de passe', 'vidéo', 'torrent']
    .map(s => `<button class="suggestion-chip" type="button" data-q="${esc(s)}">${esc(s)}</button>`).join('');
  $('#emptySuggestions').addEventListener('click', (e) => {
    const btn = e.target.closest('.suggestion-chip');
    if (!btn) return;
    $('#searchInput').value = btn.dataset.q;
    state.query = btn.dataset.q;
    runSearch(true);
  });

  // Panneaux de filtre (ouverture/fermeture)
  $$('.filters .filter').forEach(filterEl => {
    const btn = $('.filter-btn', filterEl);
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !filterEl.classList.contains('is-open');
      $$('.filters .filter.is-open').forEach(f => {
        f.classList.remove('is-open');
        $('.filter-btn', f).setAttribute('aria-expanded', 'false');
      });
      if (willOpen) {
        filterEl.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });
  document.addEventListener('click', () => {
    $$('.filters .filter.is-open').forEach(f => {
      f.classList.remove('is-open');
      $('.filter-btn', f).setAttribute('aria-expanded', 'false');
    });
  });
  $$('.filter-panel').forEach(panel => panel.addEventListener('click', (e) => {
    const opt = e.target.closest('.filter-option');
    if (!opt) return;
    const key = panel.closest('.filter').dataset.filter;
    setFilterValue(key, opt.dataset.value);
    panel.closest('.filter').classList.remove('is-open');
    runSearch(false);
  }));

  // Filtres avancés
  const adv = $('#advancedPanel');
  $('#toggleAdvanced').addEventListener('click', () => {
    const open = adv.hidden;
    adv.hidden = !open;
    $('#toggleAdvanced').setAttribute('aria-expanded', String(open));
  });
  $('#advForksMin').addEventListener('input', (e) => {
    const v = e.target.value.trim();
    state.forksMin = v === '' ? null : Math.max(0, Number(v) || 0);
    runSearch(false);
  });
  $('#advLicense').addEventListener('change', (e) => { state.licence = e.target.value; runSearch(false); });
  $('#advArchived').addEventListener('change', (e) => { state.archivage = e.target.value; runSearch(false); });
  $('#resetFilters').addEventListener('click', resetAllFilters);

  // Tri
  $('#sortSelect').addEventListener('change', (e) => { state.sort = e.target.value; runSearch(false); });

  // Clics sur les cartes (résultats + découvertes + alternatives)
  ['#results', '#discoverList', '#altResults'].forEach(sel => bindCardContainer($(sel), openFiche));

  // Domaines
  $('#domainFilterInput').addEventListener('input', (e) => renderDomainGrid(e.target.value));
  $('#domainGrid').addEventListener('click', (e) => {
    const tile = e.target.closest('.domain-tile');
    if (tile) applyDomainAndGo(tile.dataset.domain);
  });

  // Découvertes
  $$('.segment').forEach(btn => btn.addEventListener('click', () => renderDiscover(btn.dataset.discover)));

  // Alternatives
  $('#altSearchForm').addEventListener('submit', (e) => {
    e.preventDefault();
    renderAlternative($('#altSearchInput').value);
  });
  $('#altSuggestions').addEventListener('click', (e) => {
    const chip = e.target.closest('.alt-chip');
    if (!chip) return;
    $('#altSearchInput').value = chip.dataset.alt;
    renderAlternative(chip.dataset.alt);
  });

  // Paramètres — jeton facultatif
  $('#tokenForm').addEventListener('submit', (e) => {
    e.preventDefault();
    state.settings.token = $('#tokenInput').value.trim();
    saveSettings();
    showToast(state.settings.token
      ? 'Jeton enregistré localement. Il ne quittera jamais ce PC (hors api.github.com).'
      : 'Aucun jeton enregistré — accès anonyme (10 recherches/min).');
  });
  $('#clearToken').addEventListener('click', () => {
    $('#tokenInput').value = '';
    state.settings.token = '';
    saveSettings();
    showToast('Jeton effacé.');
  });

  // Paramètres — seuils de popularité
  $('#popularityForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const low = Number($('#popLow').value), mid = Number($('#popMid').value);
    if (!(low >= 1) || !(mid > low)) {
      showToast('Vérifiez les seuils : « Très populaires » doit être strictement supérieur à « Peu connus ».');
      return;
    }
    state.settings.popLow = Math.round(low);
    state.settings.popMid = Math.round(mid);
    saveSettings();
    buildFilterPanel('popularite');
    $('#popularitySummary').textContent =
      `Peu connus : moins de ${exactNumberFR(low)} ★ · Moyennement populaires : ${exactNumberFR(low)}–${exactNumberFR(mid)} ★ · Très populaires : ${exactNumberFR(mid)} ★ et plus`;
    renderResults();
    showToast('Seuils de popularité appliqués.');
  });
  $('#resetPopularity').addEventListener('click', () => {
    $('#popLow').value = DEFAULT_SETTINGS.popLow;
    $('#popMid').value = DEFAULT_SETTINGS.popMid;
    $('#popularityForm').dispatchEvent(new Event('submit', { cancelable: true }));
  });

  // Paramètres — cache
  $('#clearCache').addEventListener('click', () => {
    try {
      Object.keys(localStorage).filter(k => k.startsWith('bge.cache')).forEach(k => localStorage.removeItem(k));
    } catch (e) { /* rien à supprimer */ }
    showToast('Cache local effacé. La prochaine recherche interrogera GitHub à nouveau (étape 2).');
  });

  // Fiche projet
  $('#ficheClose').addEventListener('click', closeFiche);
  $('#ficheOverlay').addEventListener('click', (e) => { if (e.target.id === 'ficheOverlay') closeFiche(); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!$('#ficheOverlay').hidden) closeFiche();
    $$('.filters .filter.is-open').forEach(f => f.classList.remove('is-open'));
  });

  // Barre de statut — actualisation (démo)
  $('#refreshMock').addEventListener('click', () =>
    showToast('Maquette : les données sont simulées. L\'API GitHub sera branchée à l\'étape 2.'));

  switchView('recherche');
};

init();
