# BOITIER GITHUB EXPLORER

Un compagnon léger pour rechercher, découvrir et comparer des projets publiés sur GitHub — sans compte, sans abonnement, sans infrastructure, sur PC modeste (testé sur OptiPlex 780 / Windows 10).

## Statut

**Étape 1 — Maquette interactive (données simulées).** Le moteur GitHub sera branché à l'étape 2.

## Documentation

- [`docs/ANALYSE-ET-RECOMMANDATIONS.md`](docs/ANALYSE-ET-RECOMMANDATIONS.md) — analyse du projet, choix techniques (web local + écrin Tauri), feuille de route par étapes.

## Essayer le prototype

Ouvrir simplement `app/index.html` dans un navigateur (double-clic). Aucune installation, aucun serveur requis. Ouvrir aussi via un serveur statique fonctionne (`python3 -m http.server` depuis le dossier `app/`).

## Structure

```
app/                 Application (HTML/CSS/JS, aucun framework, aucune dépendance)
  index.html
  src/style.css
  src/data.js        Données simulées (repos, 45 familles, alternatives de référence)
  src/app.js         Logique d'interface
docs/                Analyse et feuille de route
```

## Licence

MIT — voir [LICENSE](LICENSE). Les données proviennent de l'API GitHub (étape 2) ; BOITIER GITHUB EXPLORER ne garantit ni la qualité, ni la sécurité, ni la fiabilité des projets référencés.
