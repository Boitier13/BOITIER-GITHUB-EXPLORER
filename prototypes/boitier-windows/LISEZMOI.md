# BOITIER GITHUB EXPLORER — prototype Windows (Tauri)

Application Windows légère pour explorer les projets GitHub. Interface en HTML (dossier `dist/`), emballée avec Tauri 2. C'est le prototype Windows du projet (branche `arena/d0216b8b-boitier-github-explorer`).

> ⚠️ **Historique** : la version d'origine de ce prototype supposait un projet seul dans un nouveau dépôt GitHub. Il vit désormais dans ce dépôt à la racine `prototypes/boitier-windows/` ; la compilation se fait **ici**, dans l'onglet Actions de ce dépôt.

## Obtenir le programme (rien à installer sur le PC)

1. Ouvrez l'onglet **Actions** de ce dépôt : https://github.com/Boitier13/BOITIER-GITHUB-EXPLORER/actions
2. Choisissez **« Construire pour Windows »**, puis **« Run workflow »** (branche `arena/d0216b8b-boitier-github-explorer`), puis confirmez.
3. Comptez 10 à 20 minutes. Quand la ligne est verte, ouvrez-la.
4. En bas de la page, téléchargez les artefacts :
   - **Boitier-GitHub-Explorer-portable** → `boitier-github-explorer.exe` (version portable ; nécessite la WebView2 d'Edge, présente sur la plupart des Windows 10 à jour) ;
   - **Boitier-GitHub-Explorer-Setup** → `…setup.exe` (installe aussi la WebView2 si besoin).

## Jeton GitHub (facultatif)

Collez-le uniquement dans le champ **« Jeton GitHub »** de l'application, une fois lancée. Il reste sur ce PC, n'est jamais partagé. Ne l'envoyez à personne. (S'il a déjà été collé ailleurs par erreur : supprimez-le dans GitHub → Settings → Developer settings → Personal access tokens, puis recréez-en un.)

## À savoir

- **Windows 64 bits** requis (Paramètres → Système → À propos).
- **SmartScreen** peut avertir que le programme n'est pas signé : « Informations complémentaires » → « Exécuter quand même ».
- Le bouton **« Traduire en français »** envoie les descriptions à un service gratuit (MyMemory) : n'utilisez pas un écran de recherche sur des données sensibles, et vérifiez la traduction (qualité correcte, pas parfaite).
- Les badges d'alternatives sont **des suggestions à vérifier**, jamais des garanties de remplacement.
