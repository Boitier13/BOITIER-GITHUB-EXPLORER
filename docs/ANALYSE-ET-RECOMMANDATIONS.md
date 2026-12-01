# BOITIER GITHUB EXPLORER — Analyse et proposition de réalisation

**Date :** 1er décembre 2026 · **Branche :** `arena/d0216b8b-boitier-github-explorer`
**Documents associés :** maquette `INTERFACE PROJET.png` (prototype sombre graphite/bleu)
**Statut :** propositions en attente de validation — aucun développement n'a été lancé.

---

## 0. Synthèse (le verdict en quelques lignes)

Le projet est **réalisable** avec les sources gratuites et légales de GitHub, pour un coût d'infrastructure **nul**, sur la machine visée (OptiPlex 780, E8400, 6 Go RAM, disque mécanique) — à condition de faire des choix sobres :

1. **Ne pas utiliser Electron.** Construire l'application comme une **page web locale ultra-légère** (HTML + CSS + JavaScript, sans framework lourd), puis l'emballer en fin de parcours dans un petit écrin **Tauri** pour obtenir une vraie application Windows (.exe, icône, raccourci), éventuellement portable.
2. **Un seul moteur de recherche**, paramétré différemment selon les quatre modes (Recherche, Domaines, Découvertes, Alternatives). Pas quatre systèmes.
3. **Des mensonges honnêtes remplacés par des étiquettes honnêtes** : la plateforme (PC/Web/Mobile), le potentiel d'un projet et les alternatives ne sont jamais brillants mais approximatifs — on l'assume dans l'affichage (« Plateforme non confirmée », « Indice de progression », « Correspondance à vérifier ») au lieu de prétendre à la précision.
4. **GitHub limite les requêtes** : tout repose sur une strate de cache local et sur des requêtes rares et bien construites. Jamais de requête par fiche dans une liste.

---

## Réponses aux 10 questions posées

### 1. Toutes les fonctions envisagées sont-elles réalisables à partir de GitHub ?

**Oui, presque toutes — avec des nuances franches.**

| Fonction | Réalisable ? | Comment / limite |
|---|---|---|
| Recherche classique + filtres (langage, étoiles, forks, dates, licence, archivés) | ✅ Oui, facilement | API de recherche GitHub (`search/repositories`) + filtres côté client pour les champs absents de la recherche (ex. `archived`) |
| Tri (pertinence, étoiles, date de mise à jour, date de création) | ✅ Oui | Paramètres `sort`/`order` de l'API + tri local pour le reste |
| Explorer par domaine (45 familles) | ✅ Oui | Chaque famille = une liste de mots-clés/sujets (`topics`) dans un fichier de configuration. C'est de la configuration, pas 45 systèmes |
| Plateformes PC / Web / Mobile | ⚠️ Partiellement | **GitHub ne connaît pas la plateforme d'un dépôt.** On l'estime : sujets (`android`, `ios`, `windows`, `linux`, `macos`, `web`, `cli`…), langage (Swift/Kotlin → mobile probable), description. Résultat affiché avec **niveau de confiance** : Confirmée / Probable / Non confirmée. Jamais affirmé sans preuve |
| Découvertes « Populaires » | ✅ Oui | Recherche `stars:>seuil`, trié par étoiles — trivial |
| Découvertes « Récemment ajoutés » | ✅ Oui | Recherche `created:>date` — trivial |
| Découvertes « Prometteurs » | ⚠️ Indicativement | GitHub ne publie pas l'historique des étoiles. Indice faisable : étoiles ÷ âge du projet + activité récente + seuil min/max. Étiquette obligatoire : « Indice de progression — estimation, pas une garantie ». L'historique réel viendra plus tard grâce au cache local (v1.x) |
| Alternatives à un logiciel commercial | ⚠️ Avec honnêteté | Il n'existe pas de champ « alternative à X ». Moteur = liste de référence locale (~100 entrées de départ, enrichie progressivement) + recherche par mots-clés. Les badges **Complète / Partielle / Complémentaire** ne peuvent pas être calculés automatiquement de façon fiable : ils doivent venir de la liste de référence (évaluation manuelle par entrée), sinon ce serait un mensonge. Sans entrée dans la liste, on affiche « Correspondance à vérifier » |
| Score indicatif /100 | ✅ Oui, indicativement | Combinaison pondérée de 5 indices normalisés (voir §7). Utilité réelle mais facultative : à livrer en v1.1/v1.2, pas bloquant pour la v1 |
| Nombre de contributeurs par projet | ⚠️ Au cas par cas | Coûte 1 requête **par dépôt**. À réserver à la fiche détaillée, jamais dans les listes. Astuce : `GET /contributors?per_page=1` et lecture de l'en-tête `Link` (dernier numéro de page ≈ nombre de contributeurs) |
| README consultable | ✅ Oui, allégé | 1 requête **à l'ouverture de la fiche**, mise en cache 7 jours, rendu en texte brut légèrement mis en forme (pas de parseur Markdown complet lourd en v1) |
| Nombre exact « 128 projets trouvés » | ⚠️ À nuancer | L'API renvoie `total_count`, souvent surestimé ; on affiche « 128 résultats », sans prétendre que tout a été analysé |
| Parcourir le code de chaque dépôt | ❌ Volontairement exclu | Conforme à votre décision. Analyse complète = coûts, délais et blocages massifs. Les métadonnées suffisent à la v1 |
| Recherche française parfaite | ⚠️ Limitée | GitHub indexe surtout l'anglais ; « gestionnaire de mots de passe » fonctionnera moins bien que « password manager ». Le moteur interroge les deux (dictionnaire de synonymes fr→en, ~200 termes) |

**En résumé :** rien n'est bloqué ; trois choses ne seront jamais exactes (plateforme, potentiel, alternatives) et seront affichées comme **indications honnêtes**, jamais comme des certitudes.

### 2. Ce qui est facile, difficile, et les limites

**Facile (jours)** — interface per maquette, recherche + filtres principaux, tri, fiche projet, cache local, gestion des erreurs/limites, Explorer par domaine, Populaires / Récents, français complet, thème sombre.

**Moyen (jours, avec soin)** — inférence de plateforme à 3 niveaux de confiance, indice « Prometteurs », badges d'alternatives via liste de référence, déduplication multi-plateformes, compteur "résultats", état hors-ligne depuis le cache.

**Difficile / à cadrer** — classement « pertinence + intérêt global » (aucun vérité terrain côté GitHub ; ce sera une pondération documentée et réglable), progression réelle dans le temps (impossible sans historique local — seulement par accumulation de caches), 100 % de précision sur plateforme/alternatives (jamais atteignable).

**Limites à assumer noir sur blanc :**
- Recherche GitHub : 10 requêtes/min sans jeton (30/min avec jeton facultatif), 1000 résultats max par requête, 100 par page.
- Les descriptions sont majoritairement en anglais — on affiche l'original (pas de traduction automatique obligatoire).
- Un dépôt sans licence ni description n'est **pas** rejeté ; on affiche « Licence : inconnue ».
- GitHub peut changer son API : en restant sur les endpoints stables et sans dépendances, l'app vieillit bien.

### 3. Technologie recommandée (simple, pour un public non-développeur)

**Le contexte matériel change tout** : E8400 (2008), disque mécanique, 6 Go. Electron démarre "lourd" (~200 Mo de RAM, 200+ Mo d'installation) et se sentira poussif. On écarte. Comparatif en mots simples :

| Option | Analogie | Poids / RAM | Installation | Qualité visuelle possible | Avis |
|---|---|---|---|---|---|
| **A. Web local + écrin Tauri** ✅ recommandée | Un site ouvert sur le PC lui-même, habillé en .exe | ~5–15 Mo, RAM faible (WebView2 du système, déjà présent sur Windows 10 à jour) | Double-clic sur `BOITIER.exe`, ou dossier portable copié sur clé USB | Excellente (CSS moderne, même niveau que la maquette) | **Notre recommandation** |
| B. .NET 8 + WPF (Windows) | Application classique de Windows, comme un vrai .exe maison | Faible (natif) | .exe (auto-contenu ~90–150 Mo) ou runtime requis | Très bonne avec thèmes (MaterialDesignInXaml) mais travail de style plus long | Alternative sérieuse si vous préférez le monde Microsoft |
| C. Electron | Chrome complet empaqueté dans l'app | **Lourd** (200–300 Mo RAM) | .exe ~90 Mo | Excellente | **Écarté pour cette machine** |
| D. Python + PySide6 (Qt) | Boîte à outils d'interface écrite en Python | Moyen (~100–150 Mo, Qt est rapide, C++) | PyInstaller, dossier portable possible | Bonne, un peu moins "web-moderne" sans efforts | Correct mais pas meilleur que A pour moins cher |
| E. Flutter Windows | Moteur graphique cross-plateforme | Moyen | .exe | Bonne | Surdimensionné pour une cible 100 % Windows |


**Pourquoi l'option A, simplement :**
1. **C'est la plus légère** : la maquette elle-même est du HTML/CSS. Zéro framework = quelques centaines de Ko, démarrage quasi instantané même depuis un disque mécanique.
2. **GitHub autorise les appels directs depuis le navigateur** (en-têtes CORS « * » sur api.github.com) : **aucun serveur n'est nécessaire**, aucune clé obligatoire, aucune donnée ne passe par nous — les recherches vont directement du PC de l'utilisateur vers GitHub.
3. **Portable naturellement** : un dossier `BOITIER GITHUB EXPLORER\` copié sur clé USB fonctionne (double-clic sur `index.html`). L'écrin Tauri ajoute plus tard l'expérience « vraie application » : icône, raccourci Bureau, fenêtre sans barre de navigateur.
4. **Risque limité pour des non-professionnels** : HTML/CSS/JavaScript est l'écosystème le plus documenté qui existe ; aucune chaîne de compilation complexe n'est requise pour les versions quotidiennes.

**Avantages / inconvénients de A, honnêtement :**
- ➕ Léger, gratuit, sans serveur, portable, visuellement fidèle à la maquette, maintenable durablement.
- ➖ L'écrin Tauri demande un peu plus de outillage (une fois, côté développeur : Node + Rust) — pour un exécutable signé et "propre" ; sinon on reste sur la version portable, parfaitement viable.
- ➖ WebView2 requis pour l'exe (présent par défaut sur Windows 10 tenu à jour ; sinon petit installateur additionnel gratuit de Microsoft).

**Point d'attention Windows :** un .exe non signé déclenche l'avertissement SmartScreen. Solutions : distribuer en dossier portable, publier via GitHub Releases (réputation), ou (plus tard) certificat de signature (~100–300 €/an, facultatif, à reporter).

### 4. Tout ensemble, ou séparer la présentation et le moteur ?

**Séparer logiquement, pas physiquement.** Un seul programme, aucune architecture lourde, mais 3 couches nettes :

```
┌─────────────────────────────────────────┐
│  Interface (ce que l'utilisateur voit)  │  → affichage, clics, fiches, thème
├─────────────────────────────────────────┤
│  Moteur (le cerveau)                    │  → construit la requête, trie, filtre,
│                                         │    score, déduplique, catégories
├─────────────────────────────────────────┤
│  Accès GitHub (le messager)             │  → appels API, cache, limites, erreurs,
│                                         │    jeton facultatif, hors-ligne
└─────────────────────────────────────────┘
```

Règle d'or : l'interface **ne parle jamais directement à GitHub** ; elle passe par le moteur. Conséquences concrètes : on peut tester le moteur sans interface, changer l'habillage sans toucher à la logique, remplacer/compléter la source plus tard (ex. GitLab) sans refonte. **Pas de micro-services, pas de serveur séparé** — juste des fichiers bien découpés.

### 5. Une interface de grande qualité sans rendre le programme lourd

- **CSS "fait main"** avec vos variables graphites/bleues (`--fond:#171C25; --panneau:#222B38; --bleu:#3478F6; …`). Aucun framework CSS, aucun fichier police externe si Segoe UI suffit ; Inter en police variable compressée (~40 Ko) seulement si voulu.
- **Icônes SVG en ligne** (vos pictogrammes actuels), pas de police d'icônes.
- **Vignettes de projets = tuiles à initiales colorées** (fond teinté par thème, initiale du nom en gras) : zéro téléchargement supplémentaire, zéro logo tiers empaqueté (question de poids **et de droits**), rendu propre et homogène. L'avatar GitHub peut être proposé en option plus tard, chargé paresseusement.
- **Pas d'animations lourdes** : transitions ≤ 150 ms (survol, ouverture de fiche), respect de « réduire les animations », zéro ombre portée onéreuse, zéro backdrop-filter permanent.
- **Liste virtuelle inutile** : 10–30 fiches par page, rendu classique largement suffisant.
- **Budget strict** : < 1 Mo hors police, < 80 Mo de RAM, démarrage < 2 s sur votre OptiPlex (testé réellement à l'étape 1).
- **Thème clair** plus tard = mêmes variables CSS, coût marginal — prévu dans l'architecture, pas dans la v1.

### 6. Un seul moteur pour tout (recherche, filtres, tri, alternatives)

Principe : **une fonction `buildQuery()`** qui transforme « texte + filtres » en requête GitHub + post-traitement local. Les quatre modes sont des **préréglages** du même moteur.

```
Entrée utilisateur / préréglage
        │
        ▼
q = "stirling pdf" + "language:Java" + "stars:>50" + "pushed:>2025-06-01" …
        │            (in:name,description,topics · tri · pagination)
        ▼
GitHub API (1 requête par page, cache 24 h)
        │
        ▼
Post-traitement local : dédup (par id) → inférence plateforme (confirmée/probable/non)
→ familles détectées (config) → tri → score indicatif optionnel → fiches
```

- **Recherche classique** = préréglage vide + texte utilisateur.
- **Explorer par domaine** = préréglage `domaine = X` depuis `domains.json` (45 familles, chacune : id, libellé, icône, 5–12 mots-clés/topics, alias fr/en). La même liste alimente le menu « Explorer » **et** le filtre « Domaine » : une seule source de vérité.
- **Découvertes** = trois préréglages : `Populaires` (stars:>seuil), `Prometteurs` (âge < N années ET stars entre bornes ET pushed < 90 j), `Récemment ajoutés` (created:>date).
- **Alternatives** = préréglage `domaine = <famille de l'app de référence>` + mots-clés de la fiche de référence (`alternatives.json`) + éventuellement « alternative to » ; accès identique depuis la recherche classique (bouton « Chercher des alternatives » préremplit le même moteur).
- **Filtres** = qualifications ajoutées au même `q`. Les filtres avancés (forks, contributeurs, archivés) sont dans un **panneau repliable** comme sur la maquette ; `archived` et `fork` sont filtrés côté client (plus fiable que la syntaxe de recherche).
- **Tri** = `sort` API (étoiles/mises à jour) ou tri local (pertinence=ordre API, dates). « Progression » = tri par l'indice Prometteurs.
- **Déduplication** : par identifiant GitHub + normalisation des noms (minuscules) entre pages et entre requêtes plateforme.

**Score indicatif /100 (avis franc)** : utile **seulement** comme aide au tri, jamais comme certificat. Proposition de formule (réglable dans `config.json`, affiché uniquement sur demande) :

```
Pertinence 40 %  (position GitHub best-match transformée en échelle)
Activité   20 %  (pushed_at : il y a <1 mois = 20, <6 mois = 12, <1 an = 6, sinon 2)
Popularité 15 %  (log10(étoiles) normalisé, plafonné)
Progression 15 % (étoiles ÷ âge, normalisé, plafonné — « Prometteurs » déplié en nombre)
Complétude 10 %  (description + licence + homepage + topics présents)
```
Affichage permanent d'une mention : « Indice indicatif — estimation, ni qualité ni sécurité garanties. » Si le score complique la v1 ou trompe, on le retire : c'est le composant le moins critique.

### 7. Gérer les limites GitHub et éviter les recherches inutiles

**Compteurs officiels :** recherche = 10 req/min sans jeton, 30/min avec jeton ; quota général = 60/h sans jeton, 5 000/h avec jeton. **Tous les en-têtes `X-RateLimit-*` sont lus et exploités.**

Mécanismes prévus (tous simples) :
1. **Déclenchement explicite** : la recherche part sur Entrée/clic « Rechercher », jamais à chaque frappe ; anti-rebond de 400 ms en bonus.
2. **Cache local** : résultats de recherche 24 h (clé = requête normalisée + page), détails/README de fiche 7 jours. Stockage : localStorage (JSON), sans base de données distante. Hors-ligne → bannière « Résultats en cache du … ».
3. **Pagination à la demande** : 30 résultats d'abord, « Afficher plus » charge la page suivante uniquement.
4. **Une seule requête par écran** : jamais d'appel « contributeurs » dans les listes ; jamais de README avant ouverture de la fiche ; avatars non chargés (tuiles initiales).
5. **Respect et retour d'information** : lecture de `X-RateLimit-Remaining` ; à zéro → message « Limite GitHub atteinte — réessayez dans X min » (compte à rebours calculé depuis `X-RateLimit-Reset`), pas de réessai en boucle ; backoff exponentiel en cas d'erreur 5xx ; erreurs réseau gérées sans planter.
6. **Jeton facultatif** (Paramètres → « Jeton GitHub (facultatif) ») : sans portée (scope) nécessaire car données publiques ; stocké uniquement en local ; double les/le multiplie les quotas ; explication claire « ni obligatoire, ni partagé ».
7. **Déduplication** entre requêtes pour ne pas compter deux fois le même dépôt.
8. **Pas de rafraîchissement automatique agressif** : « Dernière actualisation » + bouton « Actualiser » (ignore le cache sur demande explicite uniquement).
9. **Contribuer honnêtement aux limites** : URLs appelées = endpoints stables `api.github.com`, User-Agent propre, mention « Source : API GitHub » (déjà présente en pied de votre maquette — on la garde).

### 8. Ce qui doit figurer en v1, et ce qu'on reporte

**V1 — indispensable :**
- Recherche classique (texte + plateforme + domaine + langage + étoiles + activité + date création + tri) et fiches compactes per vos exigences §8 du brief (nom, description, plateformes, domaines, langage, étoiles, popularité, activité, licence, lien).
- Fiche détaillée agrandie (dialogue, pas nouvel écran) : description complète, fonctions principales si détectées (topics), plateformes + niveau de confiance, licence ou « inconnue », dates, lien GitHub, README texte.
- Explorer par domaine : 45 familles en **un écran de tuiles filtrables** (pas de menus profonds) + affinage par filtres.
- Découvertes : Populaires, Récemment ajoutés, Prometteurs (indice honnête).
- Alternatives : menu + recherche contextuelle (même moteur), liste de référence initiale (~100 logiciels commerciaux couvrant vos exemples : Acrobat, Foxit, EaseUS, WinRAR, IDM, Photoshop, Premiere Pro, Acronis, TeamViewer…), badges Complète/Partielle/Complémentaire **issus de la liste** + mention « à vérifier ».
- Filtres avancés repliables (forks min, archivés oui/non/exclure, popularité en 3 bornes réglables).
- Cache + limites + hors-ligne + erreurs ; langue 100 % française ; thème sombre graphite/bleu de la maquette ; portable + .exe Tauri ; documentation utilisateur courte.

**V1.1 / v1.2 (après v1 testée) :** score indicatif affichable, thème clair, contributeurs sur fiche uniquement, compteur « Dernière actualisation » affiné, synonymes fr→en enrichis, liste alternatives étendue (~300).

**Reporté (réclamé par vous, volontairement) :** favoris, historique, notifications, progression réelle (snapshots locaux), installer vs portable définitif, signature de code.

**Jamais dans cette ligne d'idées simple :** comptes utilisateurs, serveur distant, IA payante obligatoire, analyse de code, statistiques décoratives.

### 9. Feuille de route par étapes (conception → Windows testable)

Hypothèse de rythme : quelques soirées/week-ends, personne non professionnelle assistée par IA. Charges **indicatives**, à affiner après validation.

| Étape | Contenu | Livrable / validation | Charge indicative |
|---|---|---|---|
| **0 — Validation** (aujourd'hui) | Choix techno, périmètre v1, nom, score oui/non, liste alternatives de départ | Ce document signé/validé ensemble | — |
| **1 — Maquette fonctionnelle** | HTML/CSS/JS statique per maquette, données simulées ; **test réel sur l'OptiPlex 780** (démarrage, défilement, rendu) | Capture validée « ça ressemble et ça tourne » | 1–2 jours |
| **2 — Moteur GitHub** | Appels API, cache local + TTL, limites/erreurs/hors-ligne, recherche classique complète + fiche | Recherche « stirling pdf » réelle, sans limite atteinte | 2–3 jours |
| **3 — Filtres + tri** | Tous les filtres combinables, tri, filtres avancés repliables, dédup | 20 combinaisons testées sans doublon | 1–2 jours |
| **4 — Domaines + Plateformes** | `domains.json` (45), inférence plateforme 3 niveaux, Explorer par domaine | 45 familles navigables, badges honnêtes | 2 jours |
| **5 — Découvertes** | 3 préréglages + réglage des seuils (ajustables sans coder) | 3 écrans de découverte utiles | 1–2 jours |
| **6 — Alternatives** | `alternatives.json` (~100 entrées), moteur partagé, badges, honnêteté des mentions | « Acrobat » → résultats sérieux, étiquetés | 2–3 jours |
| **7 — Emballage Windows** | Version portable (dossier+zip) **et** .exe Tauri (icône, raccourci) ; tests perf OptiPlex ; doc utilisateur (PDF/MD 2 pages) | « Double-clic → ça marche » sur la machine cible | 1–2 jours |
| **8 — Tests utilisateurs + v1.0** | Corrections, seuils popularité ajustés, liste connue de bugs | Release v1.0 sur GitHub Releases | 1–2 jours |

**Total v1 : ~11–17 jours de travail effectif** (plutôt 4 à 8 semaines en rythme loisir). Chaque étape produit quelque chose de testable — jamais de « big bang ».

**Ordre validé par la matière** : on commence par ce qui tue le risque (étape 1 : est-ce fluide sur *cette* machine ?), puis le cœur (2–3), puis les modes (4–6), puis l'emballage (7–8).

### 10. Avis francs : ce qui serait trop compliqué ou peu utile ici

1. **« Score de qualité » perçu comme certificat** — retirons le mot qualité/fiabilité ; « Indice indicatif », facultatif, sinon à retirer.
2. **Alternatives étiquetées par un algorithme seul** — mensonge inévitable ; seule une liste de référence curée (même courte) est honnête. Démarrer à ~100 entrées, enrichir ensuite.
3. **Plateforme affichée comme fait certain** — préférer 3 niveaux de confiance + « Non confirmée » ; sinon déception garantie (« ça marche pas sous Windows »).
4. **Contributeurs sur chaque fiche de liste** — explose le quota ; fiche seulement.
5. **Historique d'étoiles (star history)** — exige GitHub Archive/BigQuery (infra, SQL, coûts) : **abandonné** ; étoiles ÷ âge suffit, label honnête.
6. **Détection automatique « alternative parfaite »** — interdite par notre propre exigence d'honnêteté.
7. **Electron** — trop lourd pour E8400/disque mécanique ; écarté.
8. **Scraper github.com en HTML** — contre les conditions et fragile ; API officielle uniquement.
9. **Sous-catégories des 45 familles** — refusé ; mots-clés + filtres complètent, conformément à votre brief.
10. **Mode « Prometteurs » présenté comme prédiction** — c'est un tri heuristique ; la doc et l'UI doivent le dire.
11. **Installation avec services permanents / compte nécessaire** — contraire à la cible ; rester sans compte, sans service.
12. **45 familles comme menu principal** — refusé ; tuiles + filtre, conforme à la maquette.

---

## Retour sur la maquette (ce qui est très bien, et ce qu'on ajuste)

**Très bien :** hiérarchie claire, pied « Source : API GitHub / dernière actualisation » (exactement ce qu'il faut), filtres sur une ligne + « Filtres avancés » repliable, fiches compactes avec étoiles/activité/licence implicite, sidebar sobre, français impeccable, palette conforme au brief.

**Ajustements proposés :**
1. Cohérence du nom : l'écran titre affiche « BOITIER **REPO** EXPLORER » — le projet s'appelle **BOITIER GITHUB EXPLORER** ; uniformiser (titre fenêtre, en-tête, pied de page, nom de l'exe).
2. **Ne pas embarquer de logos d'applications tierces** (PDF/LocalSend/Joplin dans la maquette) : premier risque juridique (marques) et de poids. Remplacer par **tuiles à initiales teintées** (ou avatar GitHub chargé paresseusement en option).
3. « 128 projets trouvés » → « **128 résultats** » (l'API n'analyse rien, elle compte des correspondances).
4. Ajouter les états absents de la maquette mais indispensables : **chargement (squelette), erreur/hors-ligne (bannière), liste vide (suggestions de requêtes), fiche ouverte, Paramètres (jeton facultatif)**.
5. Le bouton « ↗ » externe : conserver, plus info-bulle « Ouvrir le dépôt sur GitHub ». Le marque-page 🔖 : **sans favoris en v1**, soit on retire l'icône, soit elle ouvre la fiche (décision à prendre).
6. Contraste #AAB5C5 sur #171C25 : conforme (~7:1) ✅ ; vérifier aussi #F5C542 (étoiles) sur panneau #222B38 (OK en 13px gras).
7. Accessibilité légère : navigation clavier complète (Tab dans la liste, Échap ferme la fiche), focus visibles, `aria-labels` — coût faible, qualité forte.
8. Barre de titre Windows (min/max/fermer) : pertinente uniquement pour l'écrin Tauri ; en portable navigateur, la chrome navigateur fait foi — ne pas la dessiner en dur.

---

## Décisions à valider ensemble (avant d'écrire la première ligne de code)

1. **Technologie** : confirmer l'option recommandée (**Web local léger + écrin Tauri optionnel** ; alternative acceptable : .NET/WPF ; Electron écarté).
2. **Nom officiel** : « BOITIER GITHUB EXPLORER » partout (la maquette dit « REPO EXPLORER »).
3. **Score indicatif /100** : (a) présent en v1 en option, (b) reporté v1.1, ou (c) abandonné ? (Ma préférence : **b**.)
4. **Jeton GitHub facultatif** dans Paramètres : oui / non (fortement conseillé, sans obligation).
5. **Taille de la liste Alternatives de départ** : ~100 logiciels (couvre vos exemples) ou moins ?
6. **Icône marque-page sur les fiches v1** : retirée, ou conservée pour « ouvrir la fiche » ?
7. **Licence du projet** : MIT / GPLv3 / propriétaire (à décider avant la première publication).
8. **Langue** : français uniquement en v1, anglais ensuite ?

---

## Ce que je propose comme prochaine étape

Après vos réponses (même brèves) à la section précédente, je démarrerai par **l'étape 1 (maquette interactive en HTML/CSS per ce document)** avec de fausses données, testée sur l'OptiPlex 780 — moment où l'on valide ensemble l'apparence et la fluidité avant d'écrire la moindre ligne de logique.

*Document préparé le 1er décembre 2026 — à amender selon vos retours.*
