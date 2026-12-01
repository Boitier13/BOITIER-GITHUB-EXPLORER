/* ════════════════════════════════════════════════════════════════
   BOITIER GITHUB EXPLORER — Données simulées (étape 1, maquette)
   L'étape 2 remplacera ces données par des appels à l'API GitHub.
   ⚠️ Noms, étoiles, dates : valeurs fictives à des fins de démo.
   ════════════════════════════════════════════════════════════════ */
'use strict';

/* ── 45 familles de projets (source unique : menu, filtre, tuiles) ── */
const DOMAINS = [
  { id: 'ia',             label: 'Intelligence artificielle' },
  { id: 'recherche',      label: 'Recherche et découverte' },
  { id: 'internet',       label: 'Internet et navigateurs' },
  { id: 'telechargement', label: 'Téléchargement et récupération' },
  { id: 'video',          label: 'Vidéo et cinéma' },
  { id: 'audio',          label: 'Audio et musique' },
  { id: 'photo',          label: 'Image et photographie' },
  { id: 'documents',      label: 'Documents et bureautique' },
  { id: 'cloud',          label: 'Fichiers, stockage et cloud' },
  { id: 'communication',  label: 'Réseaux sociaux et communication' },
  { id: 'automatisation', label: 'Automatisation et flux de travail' },
  { id: 'developpement',  label: 'Développement et programmation' },
  { id: 'webdev',         label: 'Création de sites web' },
  { id: 'securite',       label: 'Sécurité et confidentialité' },
  { id: 'systeme',        label: 'Système et optimisation' },
  { id: 'reseau',         label: 'Réseau et connectivité' },
  { id: 'jeux',           label: 'Jeux vidéo et gaming' },
  { id: 'animation3d',    label: '3D, animation et création' },
  { id: 'education',      label: 'Éducation et apprentissage' },
  { id: 'sciences',       label: 'Sciences et recherche' },
  { id: 'finance',        label: 'Finance et économie' },
  { id: 'sante',          label: 'Santé et médecine' },
  { id: 'cartes',         label: 'Cartes et géographie' },
  { id: 'maison',         label: 'Maison connectée et objets intelligents' },
  { id: 'serveurs',       label: 'Serveurs et infrastructures' },
  { id: 'donnees',        label: 'Données et analyse' },
  { id: 'design',         label: 'Design et créativité' },
  { id: 'productivite',   label: 'Entreprise et productivité' },
  { id: 'droit',          label: 'Droit et administration' },
  { id: 'livres',         label: 'Livres et bibliothèques numériques' },
  { id: 'langues',        label: 'Langues et traduction' },
  { id: 'accessibilite',  label: 'Accessibilité et assistance' },
  { id: 'quotidien',      label: 'Vie quotidienne et famille' },
  { id: 'environnement',  label: 'Agriculture et environnement' },
  { id: 'transport',      label: 'Transport et mobilité' },
  { id: 'materiel',       label: 'Matériel informatique' },
  { id: 'robotique',      label: 'Robotique et systèmes autonomes' },
  { id: 'blockchain',     label: 'Blockchain et décentralisé' },
  { id: 'archivage',      label: 'Archivage et compression' },
  { id: 'loisirs',        label: 'Loisirs et centres d’intérêt' },
  { id: 'religion',       label: 'Religion et spiritualité' },
  { id: 'politique',      label: 'Politique et société' },
  { id: 'personnalisation', label: 'Personnalisation et apparence' },
  { id: 'identite',       label: 'Identité numérique et authentification' },
  { id: 'maths',          label: 'Calculatrices et outils mathématiques' }
].map((d, i) => ({
  ...d,
  hue: (i * 47 + 205) % 360,
  // Nombre fictif de dépôts correspondants (démo)
  count: 118 + ((i * 331 + 97) % 2350)
}));

/* ── Langages courants proposés dans le filtre ── */
const LANGUAGES = [
  'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C', 'C#', 'Go',
  'Rust', 'PHP', 'Dart', 'Swift', 'Kotlin', 'Pascal', 'Ruby', 'Clojure',
  'HTML', 'CSS', 'Shell', 'SQL'
];

/* ── Dépôts simulés ───────────────────────────────────────────────
   platforms : 'PC' | 'Web' | 'Mobile'
   created   : date ISO (fictive/approx.)
   pushDaysAgo : il y a N jours (mis à jour)
   license   : SPDX ou null (→ « Licence : inconnue »)
─────────────────────────────────────────────────────────────────── */
const REPOS = [
  { id: 1,  name: 'Stirling PDF', owner: 'Stirling-Tools', repo: 'Stirling-PDF',
    url: 'https://github.com/Stirling-Tools/Stirling-PDF',
    description: 'Suite d’outils PDF : fusionner, découper, convertir, OCR, annoter vos documents.',
    platforms: ['PC', 'Web'], domains: ['documents', 'productivite'], language: 'Java',
    stars: 8400, forks: 1120, created: '2023-02-09', pushDaysAgo: 2, license: 'MIT', archived: false,
    topics: ['pdf', 'ocr', 'documents', 'conversion'] },

  { id: 2,  name: 'LocalSend', owner: 'localsend', repo: 'localsend',
    url: 'https://github.com/localsend/localsend',
    description: 'Partage de fichiers entre appareils sur le réseau local, sans Internet.',
    platforms: ['PC', 'Mobile'], domains: ['reseau', 'quotidien'], language: 'Dart',
    stars: 16200, forks: 890, created: '2021-07-21', pushDaysAgo: 14, license: null, archived: false,
    topics: ['réseaux', 'transfert', 'airdrop', 'wifi'] },

  { id: 3,  name: 'Joplin', owner: 'laurent22', repo: 'joplin',
    url: 'https://github.com/laurent22/joplin',
    description: 'Application de prise de notes et de gestion de documents. Markdown, chiffré, synchronisé.',
    platforms: ['PC', 'Mobile'], domains: ['productivite', 'documents'], language: 'TypeScript',
    stars: 12100, forks: 1010, created: '2016-02-24', pushDaysAgo: 9, license: 'MIT', archived: false,
    topics: ['notes', 'markdown', 'synchro', 'chiffrement'] },

  { id: 4,  name: 'KeePassXC', owner: 'keepassxreboot', repo: 'keepassxc',
    url: 'https://github.com/keepassxreboot/keepassxc',
    description: 'Gestionnaire de mots de passe, libre et hors ligne. Coffre-fort chiffré en local.',
    platforms: ['PC'], domains: ['securite', 'identite'], language: 'C++',
    stars: 19500, forks: 1450, created: '2016-03-18', pushDaysAgo: 5, license: 'GPL-2.0', archived: false,
    topics: ['mots-de-passe', 'chiffrement', 'coffre', 'offline'] },

  { id: 5,  name: 'Syncthing', owner: 'syncthing', repo: 'syncthing',
    url: 'https://github.com/syncthing/syncthing',
    description: 'Synchronisation continue et chiffrée de fichiers entre vos propres machines.',
    platforms: ['PC'], domains: ['cloud', 'reseau'], language: 'Go',
    stars: 6400, forks: 520, created: '2014-01-30', pushDaysAgo: 21, license: 'MPL-2.0', archived: false,
    topics: ['synchro', 'p2p', 'chiffrement', 'fichiers'] },

  { id: 6,  name: 'Gitea', owner: 'go-gitea', repo: 'gitea',
    url: 'https://github.com/go-gitea/gitea',
    description: 'Forge logicielle légère : Git, suivi de tickets, revues de code, auto-hébergée.',
    platforms: ['PC'], domains: ['developpement', 'serveurs'], language: 'Go',
    stars: 42000, forks: 5200, created: '2016-11-04', pushDaysAgo: 1, license: 'MIT', archived: false,
    topics: ['git', 'forge', 'auto-hébergement', 'devops'] },

  { id: 7,  name: 'OBS Studio', owner: 'obsproject', repo: 'obs-studio',
    url: 'https://github.com/obsproject/obs-studio',
    description: 'Enregistrement vidéo et diffusion en direct : scènes, sources multiples, plugins.',
    platforms: ['PC'], domains: ['video', 'audio'], language: 'C++',
    stars: 54000, forks: 7100, created: '2012-09-28', pushDaysAgo: 4, license: 'GPL-2.0', archived: false,
    topics: ['streaming', 'enregistrement', 'streaming-live', 'capture'] },

  { id: 8,  name: 'Kdenlive', owner: 'KDE', repo: 'kdenlive',
    url: 'https://github.com/KDE/kdenlive',
    description: 'Montage vidéo non-linéaire professionnel : multipiste, effets, rendu libre.',
    platforms: ['PC'], domains: ['video'], language: 'C++',
    stars: 3100, forks: 690, created: '2015-01-12', pushDaysAgo: 30, license: 'GPL-3.0', archived: false,
    topics: ['montage', 'vidéo', 'édition', 'kde'] },

  { id: 9,  name: 'ONLYOFFICE Desktop Editors', owner: 'ONLYOFFICE', repo: 'DesktopEditors',
    url: 'https://github.com/ONLYOFFICE/DesktopEditors',
    description: 'Traitement de texte, tableur et présentation compatibles avec les formats Office.',
    platforms: ['PC', 'Web'], domains: ['documents', 'productivite'], language: 'JavaScript',
    stars: 2600, forks: 640, created: '2015-10-08', pushDaysAgo: 12, license: 'AGPL-3.0', archived: false,
    topics: ['bureau', 'docx', 'tableur', 'présentation'] },

  { id: 10, name: 'LibreOffice', owner: 'LibreOffice', repo: 'core',
    url: 'https://github.com/LibreOffice/core',
    description: 'La suite bureautique libre : Writer, Calc, Impress, Draw, Base, Math.',
    platforms: ['PC'], domains: ['documents', 'productivite'], language: 'C++',
    stars: 15000, forks: 2600, created: '2010-01-22', pushDaysAgo: 3, license: 'MPL-2.0', archived: false,
    topics: ['bureautique', 'writer', 'calc', 'suite-office'] },

  { id: 11, name: 'GIMP', owner: 'GIMP', repo: 'gimp',
    url: 'https://github.com/GIMP/gimp',
    description: 'Retouche et création d’images : calques, filtres, scripts, formats pro.',
    platforms: ['PC'], domains: ['photo', 'design'], language: 'C',
    stars: 17000, forks: 1300, created: '2013-05-16', pushDaysAgo: 25, license: 'GPL-3.0', archived: false,
    topics: ['image', 'retouche', 'photo', 'calques'] },

  { id: 12, name: 'FreeCAD', owner: 'FreeCAD', repo: 'FreeCAD',
    url: 'https://github.com/FreeCAD/FreeCAD',
    description: 'Conception 3D paramétrique : CAO, architecture, impression 3D, simulation.',
    platforms: ['PC'], domains: ['animation3d', 'materiel'], language: 'C++',
    stars: 19000, forks: 2100, created: '2012-02-14', pushDaysAgo: 7, license: 'LGPL-2.1', archived: false,
    topics: ['cao', '3d', 'paramétrique', 'impression-3d'] },

  { id: 13, name: 'Nextcloud', owner: 'nextcloud', repo: 'server',
    url: 'https://github.com/nextcloud/server',
    description: 'Votre nuage privé : fichiers, calendrier, contacts, visioconférence, hébergé par vous.',
    platforms: ['PC', 'Web', 'Mobile'], domains: ['cloud', 'productivite'], language: 'PHP',
    stars: 27000, forks: 8300, created: '2016-06-07', pushDaysAgo: 2, license: 'AGPL-3.0', archived: false,
    topics: ['cloud', 'fichiers', 'auto-hébergement', 'collabora'] },

  { id: 14, name: 'Home Assistant', owner: 'home-assistant', repo: 'core',
    url: 'https://github.com/home-assistant/core',
    description: 'Domotique libre : pilotez lumières, chauffage, capteurs et automatisations locales.',
    platforms: ['PC', 'Web', 'Mobile'], domains: ['maison', 'automatisation'], language: 'Python',
    stars: 66000, forks: 30000, created: '2013-11-17', pushDaysAgo: 1, license: 'Apache-2.0', archived: false,
    topics: ['domotique', 'maison-connectée', 'iot', 'automatisation'] },

  { id: 15, name: 'uBlock Origin', owner: 'gorhill', repo: 'uBlock',
    url: 'https://github.com/gorhill/uBlock',
    description: 'Bloqueur de publicités et de traceurs efficace et peu gourmand en mémoire.',
    platforms: ['Web'], domains: ['internet', 'securite'], language: 'JavaScript',
    stars: 29000, forks: 2400, created: '2014-06-19', pushDaysAgo: 45, license: 'GPL-3.0', archived: false,
    topics: ['publicité', 'traceurs', 'navigateur', 'vie-privée'] },

  { id: 16, name: '7-Zip', owner: 'ip7z', repo: '7zip',
    url: 'https://github.com/ip7z/7zip',
    description: 'Compression et décompression puissantes : 7z, zip, tar, rar, iso…',
    platforms: ['PC'], domains: ['archivage', 'systeme'], language: 'C',
    stars: 2600, forks: 380, created: '2022-05-02', pushDaysAgo: 60, license: 'LGPL-2.1', archived: false,
    topics: ['compression', 'archive', '7z', 'décompression'] },

  { id: 17, name: 'PeaZip', owner: 'peazip', repo: 'peazip',
    url: 'https://github.com/peazip/peazip',
    description: 'Archiveur graphique multi-formats : 200+ formats, gestionnaire de fichiers intégré.',
    platforms: ['PC'], domains: ['archivage'], language: 'Pascal',
    stars: 480, forks: 95, created: '2018-04-03', pushDaysAgo: 75, license: 'LGPL-3.0', archived: false,
    topics: ['compression', 'archive', 'interface', 'multiformat'] },

  { id: 18, name: 'uGet', owner: 'ugetdm', repo: 'uget',
    url: 'https://github.com/ugetdm/uget',
    description: 'Gestionnaire de téléchargements léger : files, reprise sur erreur, multi-connexions.',
    platforms: ['PC'], domains: ['telechargement'], language: 'C',
    stars: 2100, forks: 310, created: '2014-08-11', pushDaysAgo: 210, license: null, archived: false,
    topics: ['download', 'téléchargement', 'gestionnaire', 'multi-connexions'] },

  { id: 19, name: 'RustDesk', owner: 'rustdesk', repo: 'rustdesk',
    url: 'https://github.com/rustdesk/rustdesk',
    description: 'Prise de main à distance libre : alternative à TeamViewer/AnyDesk.',
    platforms: ['PC', 'Mobile'], domains: ['reseau', 'communication'], language: 'Rust',
    stars: 78000, forks: 11000, created: '2021-09-14', pushDaysAgo: 3, license: null, archived: false,
    topics: ['remote-desktop', 'assistance', 'auto-hébergement', 'rust'] },

  { id: 20, name: 'Duplicati', owner: 'duplicati', repo: 'duplicati',
    url: 'https://github.com/duplicati/duplicati',
    description: 'Sauvegardes chiffrées planifiées vers le cloud ou un disque externe.',
    platforms: ['PC', 'Web'], domains: ['cloud', 'archivage'], language: 'C#',
    stars: 12000, forks: 1600, created: '2013-08-05', pushDaysAgo: 16, license: 'MIT', archived: false,
    topics: ['backup', 'sauvegarde', 'chiffrement', 'planification'] },

  { id: 21, name: 'restic', owner: 'restic', repo: 'restic',
    url: 'https://github.com/restic/restic',
    description: 'Sauvegardes rapides, chiffrées et vérifiables en ligne de commande.',
    platforms: ['PC'], domains: ['archivage', 'cloud'], language: 'Go',
    stars: 26000, forks: 1900, created: '2014-11-21', pushDaysAgo: 11, license: 'BSD-2-Clause', archived: false,
    topics: ['backup', 'sauvegarde', 'cli', 'déduplication'] },

  { id: 22, name: 'BleachBit', owner: 'bleachbit', repo: 'bleachbit',
    url: 'https://github.com/bleachbit/bleachbit',
    description: 'Nettoyage du système : fichiers temporaires, caches, sécurisation de l’effacement.',
    platforms: ['PC'], domains: ['systeme', 'securite'], language: 'Python',
    stars: 3900, forks: 430, created: '2017-06-09', pushDaysAgo: 130, license: 'GPL-3.0', archived: false,
    topics: ['nettoyage', 'vie-privée', 'cache', 'disque'] },

  { id: 23, name: 'Tabby', owner: 'Eugeny', repo: 'tabby',
    url: 'https://github.com/Eugeny/tabby',
    description: 'Terminal moderne et extensible : SSH, onglets, thèmes, multi-plateformes.',
    platforms: ['PC'], domains: ['developpement', 'systeme'], language: 'TypeScript',
    stars: 22000, forks: 1400, created: '2016-08-23', pushDaysAgo: 6, license: 'MIT', archived: false,
    topics: ['terminal', 'ssh', 'windows', 'themes'] },

  { id: 24, name: 'Double Commander', owner: 'doublecmd', repo: 'doublecmd',
    url: 'https://github.com/doublecmd/doublecmd',
    description: 'Gestionnaire de fichiers à deux volets, façon Total Commander.',
    platforms: ['PC'], domains: ['systeme', 'productivite'], language: 'Pascal',
    stars: 1450, forks: 180, created: '2014-03-19', pushDaysAgo: 55, license: null, archived: false,
    topics: ['fichiers', 'gestionnaire', 'deux-volets', 'total-commander'] },

  { id: 25, name: 'Mattermost', owner: 'mattermost', repo: 'mattermost',
    url: 'https://github.com/mattermost/mattermost',
    description: 'Messagerie d’équipe libre et auto-hébergée : canaux, intégrations, mobile.',
    platforms: ['PC', 'Web', 'Mobile'], domains: ['communication', 'productivite'], language: 'Go',
    stars: 34000, forks: 8000, created: '2015-08-27', pushDaysAgo: 2, license: 'MIT', archived: false,
    topics: ['chat', 'équipe', 'auto-hébergement', 'slack-alternative'] },

  { id: 26, name: 'Penpot', owner: 'penpot', repo: 'penpot',
    url: 'https://github.com/penpot/penpot',
    description: 'Conception UI/UX open source : maquettes, prototypes, design systems.',
    platforms: ['Web', 'PC'], domains: ['design', 'webdev'], language: 'Clojure',
    stars: 36000, forks: 1400, created: '2019-11-12', pushDaysAgo: 5, license: 'MPL-2.0', archived: false,
    topics: ['design', 'ui-ux', 'prototypage', 'design-system'] },

  { id: 27, name: 'qBittorrent', owner: 'qbittorrent', repo: 'qBittorrent',
    url: 'https://github.com/qbittorrent/qBittorrent',
    description: 'Client BitTorrent libre, sans publicité ni fonctions payantes cachées.',
    platforms: ['PC'], domains: ['telechargement', 'reseau'], language: 'C++',
    stars: 28000, forks: 3100, created: '2013-06-02', pushDaysAgo: 95, license: 'GPL-2.0', archived: false,
    topics: ['bittorrent', 'torrent', 'client', 'p2p'] },

  { id: 28, name: 'ClamAV', owner: 'Cisco-Talos', repo: 'clamav',
    url: 'https://github.com/Cisco-Talos/clamav',
    description: 'Moteur antivirus libre : détection de malwares en ligne de commande.',
    platforms: ['PC'], domains: ['securite', 'systeme'], language: 'C++',
    stars: 1500, forks: 240, created: '2021-03-17', pushDaysAgo: 40, license: 'GPL-2.0', archived: false,
    topics: ['antivirus', 'malware', 'sécurité', 'cli'] },

  { id: 29, name: 'ShareX', owner: 'ShareX', repo: 'ShareX',
    url: 'https://github.com/ShareX/ShareX',
    description: 'Captures d’écran et enregistrement : annotations, téléversement, flux personnalisés.',
    platforms: ['PC'], domains: ['productivite', 'photo'], language: 'C#',
    stars: 20000, forks: 1000, created: '2011-06-18', pushDaysAgo: 8, license: 'GPL-3.0', archived: false,
    topics: ['capture', 'screenshot', 'annotation', 'partage'] },

  { id: 30, name: 'DBeaver', owner: 'dbeaver', repo: 'dbeaver',
    url: 'https://github.com/dbeaver/dbeaver',
    description: 'Client universel de bases de données : SQL, diagrammes, import/export.',
    platforms: ['PC'], domains: ['donnees', 'developpement'], language: 'Java',
    stars: 23000, forks: 2100, created: '2014-09-29', pushDaysAgo: 2, license: 'Apache-2.0', archived: false,
    topics: ['sql', 'base-de-données', 'client', 'admin'] }
];

/* ── Liste de référence : alternatives à des logiciels commerciaux ──
   Les badges proviennent d'une ÉVALUATION MANUELLE des fonctions
   essentielles — jamais d'un seul calcul automatique.
   badge : 'complete' | 'partial' | 'addon' | 'unknown'              */
const ALTERNATIVES = [
  { commercial: 'Adobe Acrobat Pro', domain: 'documents', keywords: ['pdf', 'acrobat'],
    matches: [{ repo: 'Stirling-Tools/Stirling-PDF', badge: 'partial' }],
    note: 'Remplit l’essentiel (fusion, conversion, OCR, annotation). Signature certifiée et formulaires XFA complexes non couverts.' },

  { commercial: 'Foxit PDF Editor', domain: 'documents', keywords: ['pdf', 'foxit'],
    matches: [{ repo: 'Stirling-Tools/Stirling-PDF', badge: 'partial' }],
    note: 'Même couverture que ci-dessus : parfait pour un usage courant, limité pour l’édition avancée payante de Foxit.' },

  { commercial: 'PDFelement', domain: 'documents', keywords: ['pdf', 'element'],
    matches: [{ repo: 'Stirling-Tools/Stirling-PDF', badge: 'partial' }],
    note: 'Création et édition PDF du quotidien ; les modèles premium et la reconnaissance avancée ne sont pas inclus.' },

  { commercial: 'WinRAR', domain: 'archivage', keywords: ['rar', 'compression', 'archive'],
    matches: [{ repo: 'ip7z/7zip', badge: 'complete' }, { repo: 'peazip/peazip', badge: 'complete' }],
    note: 'Création/extraction 7z, zip, tar, rar ; extraction RAR couverte. Interface PeaZip incluse.' },

  { commercial: 'WinZip', domain: 'archivage', keywords: ['zip', 'compression'],
    matches: [{ repo: 'peazip/peazip', badge: 'complete' }, { repo: 'ip7z/7zip', badge: 'complete' }],
    note: 'Fonctions essentielles couvertes, y compris l’emballage multi-volumes et les mots de passe.' },

  { commercial: 'IDM (Internet Download Manager)', domain: 'telechargement', keywords: ['download', 'idm', 'téléchargement'],
    matches: [{ repo: 'ugetdm/uget', badge: 'partial' }],
    note: 'Files d’attente et reprise sur erreur couvertes. Pas d’intégration navigateur aussi profonde que IDM.' },

  { commercial: 'Adobe Photoshop', domain: 'photo', keywords: ['photoshop', 'retouche', 'image'],
    matches: [{ repo: 'GIMP/gimp', badge: 'partial' }],
    note: 'Retouche raster complète, calques, filtres. Objets intelligents, fidélité PSD parfaite et plugins pro non garantis.' },

  { commercial: 'Adobe Premiere Pro', domain: 'video', keywords: ['premiere', 'montage', 'vidéo'],
    matches: [{ repo: 'KDE/kdenlive', badge: 'partial' }, { repo: 'obsproject/obs-studio', badge: 'addon' }],
    note: 'Montage multipiste et effets : le cœur du métier. Flux collaboratif et intégration Creative Cloud absents. OBS capture l’écran en plus.' },

  { commercial: 'Final Cut Pro', domain: 'video', keywords: ['final cut', 'montage', 'vidéo'],
    matches: [{ repo: 'KDE/kdenlive', badge: 'partial' }],
    note: 'Montage professionnel sur PC/Linux. L’écosystème Final Cut (motion graphics, prores) n’est pas reproduit.' },

  { commercial: 'Acronis True Image', domain: 'cloud', keywords: ['acronis', 'sauvegarde', 'backup'],
    matches: [{ repo: 'duplicati/duplicati', badge: 'partial' }, { repo: 'restic/restic', badge: 'addon' }],
    note: 'Sauvegardes chiffrées planifiées et externalisées. Pas de clone de disque système amorçable en un clic.' },

  { commercial: 'EaseUS Todo Backup', domain: 'archivage', keywords: ['easeus', 'sauvegarde', 'backup'],
    matches: [{ repo: 'duplicati/duplicati', badge: 'partial' }, { repo: 'restic/restic', badge: 'addon' }],
    note: 'Sauvegarde de données au quotidien. La restauration complète de partition système et l’interface guidée EaseUS ne sont pas couvertes.' },

  { commercial: 'TeamViewer', domain: 'reseau', keywords: ['teamviewer', 'remote', 'assistance'],
    matches: [{ repo: 'rustdesk/rustdesk', badge: 'partial' }],
    note: 'Prise de main à distance, transfert de fichiers, multi-plateformes, auto-hébergeable. Pas de réunions vidéo groupées dignes de ce nom.' },

  { commercial: 'Microsoft Office', domain: 'documents', keywords: ['office', 'word', 'excel'],
    matches: [{ repo: 'LibreOffice/core', badge: 'complete' }, { repo: 'ONLYOFFICE/DesktopEditors', badge: 'partial' }],
    note: 'Writer/Calc/Impress couvrent les usages courants et les formats docx/xlsx. L’intégration Microsoft 365 et le formatage très complexe peuvent déraper.' },

  { commercial: 'CCleaner', domain: 'systeme', keywords: ['ccleaner', 'nettoyage', 'cache'],
    matches: [{ repo: 'bleachbit/bleachbit', badge: 'partial' }],
    note: 'Nettoyage de fichiers temporaires et caches. Pas de « registre Windows » magique (et c’est tant mieux).' },

  { commercial: 'Total Commander', domain: 'systeme', keywords: ['total commander', 'fichiers', 'file manager'],
    matches: [{ repo: 'doublecmd/doublecmd', badge: 'partial' }],
    note: 'Deux volets, onglets, renommage multiple : le cœur de Total Commander. Plugins WCX/WLX partiellement compatibles.' },

  { commercial: 'Slack (version payante)', domain: 'communication', keywords: ['slack', 'messagerie', 'équipe'],
    matches: [{ repo: 'mattermost/mattermost', badge: 'partial' }],
    note: 'Canaux, fils, intégrations, applications mobiles et auto-hébergement. Certaines intégrations Slack natives doivent être ré-achetées/réécrites.' },

  { commercial: 'Microsoft Teams', domain: 'communication', keywords: ['teams', 'réunion', 'messagerie'],
    matches: [{ repo: 'mattermost/mattermost', badge: 'partial' }],
    note: 'Chat d’équipe solide. La brique « visioconférence intégrée » est limitée face à Teams.' },

  { commercial: 'Dropbox (Plus)', domain: 'cloud', keywords: ['dropbox', 'cloud', 'fichiers'],
    matches: [{ repo: 'nextcloud/server', badge: 'partial' }],
    note: 'Synchronisation, partage, versioning, collaboration — sur VOTRE serveur. L’expérience « zéro maintenance » de Dropbox disparaît.' },

  { commercial: 'Sketch', domain: 'design', keywords: ['sketch', 'ui', 'prototypage'],
    matches: [{ repo: 'penpot/penpot', badge: 'partial' }],
    note: 'Maquettes, prototypes, design systems dans le navigateur. Export Sketch natif absent ; courbe d’apprentissage propre.' },

  { commercial: 'µTorrent', domain: 'telechargement', keywords: ['torrent', 'bittorrent', 'utorrent'],
    matches: [{ repo: 'qbittorrent/qBittorrent', badge: 'complete' }],
    note: 'Client BitTorrent complet, sans pubs ni négociations commerciales. Interface volontairement proche, elle ne dépayse pas.' },

  { commercial: 'Norton (antivirus)', domain: 'securite', keywords: ['norton', 'antivirus'],
    matches: [{ repo: 'Cisco-Talos/clamav', badge: 'addon' }],
    note: 'Moteur de détection efficace en plus de votre pile existante. Ne remplace pas une suite tout-en-un avec pare-feu et support.' },

  { commercial: 'Snagit', domain: 'productivite', keywords: ['snagit', 'capture', 'screenshot'],
    matches: [{ repo: 'ShareX/ShareX', badge: 'complete' }],
    note: 'Captures, annotations, flux d’upload : couvre et dépasse les usages Snagit. Même puissance, sans le tarif, avec plus de réglages.' },

  { commercial: 'Navicat', domain: 'donnees', keywords: ['navicat', 'sql', 'base de données'],
    matches: [{ repo: 'dbeaver/dbeaver', badge: 'partial' }],
    note: 'Client SQL multi-moteurs, Community gratuite. Les assistants d’administration avancés et le support sont payants.' },

  { commercial: 'Evernote (Pro)', domain: 'documents', keywords: ['evernote', 'notes'],
    matches: [{ repo: 'laurent22/joplin', badge: 'partial' }],
    note: 'Notes Markdown chiffrées, synchronisation libre, extensions navigateur. OCR et recherche dans les PDF absents en standard.' }
];

/* ── Suggestions affichées dans la vue Alternatives (ordre d'affichage) ── */
const ALTERNATIVE_SUGGESTIONS = [
  'Adobe Acrobat Pro', 'WinRAR', 'Adobe Photoshop', 'Premiere Pro', 'IDM (Internet Download Manager)',
  'Microsoft Office', 'TeamViewer', 'Acronis True Image', 'EaseUS Todo Backup', 'CCleaner',
  'Total Commander', 'Dropbox (Plus)', 'Slack (version payante)', 'µTorrent', 'Snagit'
];
