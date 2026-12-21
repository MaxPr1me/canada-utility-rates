# Transfert de propriété du projet vers canmet-energy (procédure de bascule)

*Décisions 193 à 200 de la personne responsable du projet, 11 décembre 2026, mises à jour le 21 décembre 2026
pour transférer la propriété du dépôt GitHub plutôt que d'en créer une divergence ou un miroir. Bascule prévue :
**25 janvier 2027**. Version anglaise : [../handover.md](../handover.md). Traduction rédigée par l'agent,
acceptée pour cette version.*

La propriété du dépôt est transférée sur GitHub de `github.com/MaxPr1me/canada-utility-rates` vers
**`github.com/canmet-energy/canada-utility-rates`**, ce qui déplace le site Web vers
**`https://canmet-energy.github.io/canada-utility-rates/`**.

## Ce qui suit automatiquement lors d'un transfert de propriété GitHub

Comme GitHub transfère directement le dépôt existant plutôt que de créer un miroir, tout l'historique officiel
se déplace ensemble et intact :

- l'historique Git, les branches, les étiquettes (`data-history`, `data-exports-*`) et les demandes de tirage;
- la publication `data-history`, avec `rates.db` et toutes les sauvegardes datées `rates-YYYY-MM-DD.db.gz`,
  octet pour octet;
- chaque paquet de téléchargement publié `data-exports-*` et ses fichiers;
- les problèmes (numéros, commentaires, étiquettes) et l'historique des exécutions GitHub Actions;
- les redirections automatiques Web et Git de `MaxPr1me/canada-utility-rates` vers
  `canmet-energy/canada-utility-rates` (tant qu'aucun nouveau dépôt du même nom n'est créé sous `MaxPr1me`).

Aucun miroir Git ni aucune copie par `migrate_history.py` n'est nécessaire pour un transfert de propriété.
(`scripts/migrate_history.py` et les champs `migrate_from` de la collecte mensuelle restent disponibles
seulement si l'historique devait un jour être copié vers un autre dépôt distinct.) **Chaque étape ci-dessous
attend l'accord explicite de la personne responsable au moment voulu** (décision 193), et chacune indique
comment la vérifier avant de passer à la suivante.

## Préparé à l'avance

- **L'identité du dépôt est découverte**, jamais inscrite dans le code. Le téléchargement de la base
  (`scripts/pull_history_db.py`), l'identification des collecteurs, les liens vers les bâtiments simulés
  (`pipeline/archetype_costs.py`), les liens du dépôt dans les modèles (`pipeline/representative_models.py`),
  la surveillance (`scripts/model_monitoring_issue.js`, qui reconnaît les exécutions antérieures au transfert par
  l'identifiant immuable du dépôt), l'onglet Téléchargements (`scripts/describe_downloads.py`) et le pied de
  page (`site/js/site-config.js`) suivent tous le dépôt où ils s'exécutent (`pipeline/repository.py`,
  `GITHUB_REPOSITORY`).
- **Deux organisations** dans l'en-tête et un lien de contact dans le pied de page (décision 196). Le
  déploiement du site les remplit à partir de variables du dépôt (valeurs ci-dessous).
- La branche par défaut reste `main` (décision 200) : les déclencheurs des flux de travail en dépendent.

## Valeurs à saisir dans les variables du dépôt (étape 3)

Variables du dépôt (Settings, puis Secrets and variables, puis Actions, puis Variables) :

| Variable | Valeur |
|---|---|
| `CUC_ORGANIZATION_NAME_EN` | `Local Energy Efficiency Partnerships (LEEP)` |
| `CUC_ORGANIZATION_NAME_FR` | `Partenariat local pour l’efficacité énergétique (LEEP)` |
| `CUC_ORGANIZATION_URL` | `https://natural-resources.canada.ca/energy-efficiency/home-energy-efficiency/local-energy-efficiency-partnerships-leep` |
| `CUC_ORGANIZATION_URL_FR` | `https://ressources-naturelles.canada.ca/efficacite-energetique/efficacite-energetique-maison/partenariats-locaux-matiere-defficacite-energetique-leep` |
| `CUC_ORGANIZATION2_NAME_EN` | `CanmetENERGY in Ottawa` |
| `CUC_ORGANIZATION2_NAME_FR` | `CanmetÉNERGIE à Ottawa` |
| `CUC_ORGANIZATION2_URL` | `https://natural-resources.canada.ca/science-data/science-research/research-centres/ottawa-research-centre` |
| `CUC_ORGANIZATION2_URL_FR` | `https://ressources-naturelles.canada.ca/science-donnees/science-recherche/centre-recherche/centre-recherche-dottawa` |
| `CUC_CONTACT_URL` | `mailto:leep@nrcan-rncan.gc.ca` |
| `CUC_CONTACT_LABEL_EN` | `Safety and support contact` |
| `CUC_CONTACT_LABEL_FR` | `Contact pour la sécurité et le soutien` |

Les noms et adresses sont ceux des pages officielles de RNCan, vérifiés le 11 décembre 2026. Les variables de
logo (`CUC_LOGO_*`, `CUC_LOGO2_*`) restent vides tant que des fichiers de logo approuvés n'ont pas été fournis.

## Avant le jour J

1. **Accès et règles de l'organisation (personne responsable) :**
   - Vérifier que `MaxPr1me` a l'autorisation de transférer un dépôt vers `canmet-energy` et conserve l'accès
     administrateur après le transfert (décision 193).
   - Vérifier qu'aucun dépôt nommé `canada-utility-rates` n'existe déjà sous `canmet-energy`.
   - Vérifier que les règles de l'organisation `canmet-energy` autorisent GitHub Actions (`actions/checkout`,
     `actions/setup-python`, `actions/github-script`, `actions/upload-artifact`, `actions/configure-pages`,
     `actions/upload-pages-artifact`, `actions/deploy-pages`), les droits d'écriture de `GITHUB_TOKEN`
     (`contents`, `issues`, `pages`) et GitHub Pages public via GitHub Actions.
2. **Dernières exécutions avant transfert :** les collectes mensuelles du 1er et du 4 janvier et l'archive du
   prix de l'Ontario du 15 janvier doivent avoir réussi, sans problème ouvert sur la base de données.

## Le 25 janvier 2027

### Étape 1. Mettre en pause les écritures programmées et noter la référence (accord requis)

Dans `MaxPr1me/canada-utility-rates`, ouvrir Actions et désactiver temporairement ces flux afin qu'aucune
exécution ne se produise pendant le transfert :

- Monthly Scrape
- Ontario Price Archive
- Market Benchmarks
- Source Health
- Data Exports

Noter la référence de vérification :

- **SHA-256 de `rates.db` :** l'empreinte SHA-256 affichée sur la page de la publication `data-history`.
- **Dernier numéro de collecte (`scrape_runs`) :** lancer `python scripts/pull_history_db.py`, puis :

  ```
  python -c "import sqlite3; print(sqlite3.connect('data/db/rates.db').execute('select max(id) from scrape_runs').fetchone()[0])"
  ```

**Vérification :** aucun flux de données n'est en cours ou en attente.

### Étape 2. Transférer la propriété sur GitHub (accord requis)

Dans `MaxPr1me/canada-utility-rates`, ouvrir **Settings → General → Danger Zone → Transfer ownership** :

- Nouveau propriétaire : `canmet-energy`
- Nom du dépôt : `canada-utility-rates` (la branche par défaut reste `main`, décision 200)

**Vérification :**
- `https://github.com/canmet-energy/canada-utility-rates` s'ouvre avec tous les commits, branches, problèmes,
  étiquettes et publications intacts.
- L'empreinte SHA-256 de `rates.db` dans `data-history` correspond à la référence de l'étape 1, et toutes les
  sauvegardes datées ainsi que les paquets `data-exports-*` sont présents.

### Étape 3. Vérifier les réglages et saisir les variables de marque (accord requis)

Dans `canmet-energy/canada-utility-rates` :

- **Settings → Actions → General :** vérifier qu'Actions est activé et que les flux peuvent utiliser leurs
  droits `GITHUB_TOKEN` (`contents: write`, `issues: write`, `pages: write`).
- **Settings → Pages :** vérifier que la source est **GitHub Actions** et que l'adresse du site est
  `https://canmet-energy.github.io/canada-utility-rates/`.
- **Settings → Environments → `github-pages` :** vérifier que `main` est autorisée à déployer.
- **Settings → Secrets and variables → Actions → Variables :** saisir les valeurs du tableau ci-dessus (si
  elles ne sont pas déjà présentes).
- **Actions :** réactiver les flux mis en pause à l'étape 1.

**Vérification :** l'onglet Actions affiche tous les flux activés et `main` est la branche par défaut.

### Étape 4. Exécutions d'essai et actualisation du site (accord requis; décision 195)

1. **Deploy Site :** Run workflow.
   - **Vérification :** `https://canmet-energy.github.io/canada-utility-rates/` s'ouvre en anglais et en
     français.
   - L'en-tête nomme LEEP et CanmetÉNERGIE à Ottawa, chacun lié à sa page dans la langue de la page; le pied de
     page pointe vers `canmet-energy/canada-utility-rates` et affiche le lien de contact.
   - L'onglet Téléchargements présente le paquet `data-exports-*` le plus récent avec des liens fonctionnels
     sous `canmet-energy/canada-utility-rates`.
2. **Market Benchmarks :** Run workflow.
   - **Vérification :** l'exécution est verte, et les liens enregistrés dans `site/data/archetype_costs.json`
     et `site/data/representative_models.json` pointent désormais vers `canmet-energy/canada-utility-rates`.
3. **Monthly Scrape** avec l'entreprise `BC Hydro`.
   - **Vérification :** l'exécution est verte, et sa note « Database history » confirme l'intégrité de
     l'historique par rapport à la base `data-history` existante (à partir du numéro noté à l'étape 1).
   - Une nouvelle sauvegarde datée apparaît dans `data-history`, et **Deploy Site** ainsi que **Data Exports**
     suivent sans erreur.

### Étape 5. Mettre à jour les dépôts distants locaux et les exemples de documentation (accord requis)

- Faire pointer les copies locales vers la nouvelle adresse :

  ```
  git remote set-url origin https://github.com/canmet-energy/canada-utility-rates.git
  ```

- Mettre à jour les exemples d'adresse (`MaxPr1me/canada-utility-rates` → `canmet-energy/canada-utility-rates`)
  dans `README.md`, `AGENTS.md` et `docs/fr/demarrage-rapide.md` (conserver les liens d'attribution vers les
  anciennes exécutions lorsqu'ils documentent des preuves passées).
- Ne pas créer de nouveau dépôt nommé `canada-utility-rates` sous `MaxPr1me` afin que les redirections
  automatiques de GitHub restent actives.

## Retour en arrière

Avant l'étape 2, réactiver les flux mis en pause à l'étape 1. Après l'étape 2, un administrateur de
l'organisation peut transférer la propriété de nouveau vers `MaxPr1me`, et `data-history` conserve ses
sauvegardes datées antérieures au transfert.
