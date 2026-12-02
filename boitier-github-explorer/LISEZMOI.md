# Boitier GitHub Explorer (version Windows)

Application Windows légère pour explorer les projets GitHub. Interface en HTML (dossier `dist`), emballée avec Tauri.

## Obtenir le programme (sans rien installer sur ton PC)
1. Sur github.com, crée un nouveau dépôt (par exemple `BOITIER-GITHUB-EXPLORER`).
2. Dépose-y tout le contenu de ce dossier, y compris le dossier caché `.github` (bouton « uploading an existing file »).
3. Ouvre l'onglet **Actions**, choisis « Construire pour Windows », puis **Run workflow**. Compter 10 à 20 minutes.
4. Quand la ligne est verte, ouvre-la et télécharge **Boitier-GitHub-Explorer-Windows** (en bas de page).
5. Décompresse :
   - `boitier-github-explorer.exe` = version portable (nécessite le composant Edge WebView2, déjà présent sur la plupart des Windows 10 à jour) ;
   - le fichier d'installation `...setup.exe` = version installable (installe WebView2 si besoin).

## Jeton GitHub (facultatif)
Colle-le uniquement dans le champ « Jeton GitHub » de l'application. Ne l'envoie à personne.
