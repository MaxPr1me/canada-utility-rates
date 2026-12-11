# Transfert du projet vers canmet-energy (procédure de bascule)

*Décisions 193 à 200 de la personne responsable du projet, 11 décembre 2026. Bascule prévue : **25 janvier 2027**.
Version anglaise : [../handover.md](../handover.md). Traduction rédigée par l'agent, acceptée pour cette
version.*

Le projet passe de `github.com/MaxPr1me/canada-utility-rates` à
**`github.com/canmet-energy/canada-utility-rates`**, avec le site Web à
**`https://canmet-energy.github.io/canada-utility-rates/`**. Quatre éléments sont transférés :

- le code et son historique : toutes les branches et étiquettes, copiées en miroir avec Git;
- la base de données historique : la publication `data-history`, avec `rates.db` et ses sauvegardes datées;
- les paquets de téléchargement publiés (les publications `data-exports-*`);
- les réglages du site : la source GitHub Pages ainsi que les noms et la personne-ressource affichés.

Rien n'est reconstruit à partir des exportations. La base est copiée octet pour octet, et chaque fichier est
vérifié par son empreinte SHA-256. **Chaque étape ci-dessous attend l'accord explicite de la personne responsable au
moment voulu** (décision 193), et chacune indique comment la vérifier avant de passer à la suivante.

## Préparé à l'avance (11 décembre 2026)

- **Mode migration** de la collecte mensuelle (`scripts/migrate_history.py`, décision 194) : la collecte
  mensuelle du nouveau dépôt copie elle-même la base, ses sauvegardes et chaque paquet de téléchargement publié.
  Chaque copie est vérifiée par son empreinte, et l'exécution ne collecte rien. Elle refuse d'écraser une base
  différente et peut être relancée si elle s'arrête en cours de route. Elle est testée sur des bases
  synthétiques; sa première exécution réelle sera la migration elle-même.
- **Deux organisations** dans l'en-tête et un lien de contact dans le pied de page (décision 196). Le
  déploiement du site les remplit à partir de variables du dépôt (valeurs ci-dessous).
- **L'identité du dépôt est découverte**, jamais inscrite dans le code. Le téléchargement de la base,
  l'identification des collecteurs, les liens vers les bâtiments simulés et le pied de page suivent le dépôt où
  ils s'exécutent (`pipeline/repository.py`, `site/js/site-config.js`).
- La branche par défaut reste `main` (décision 200) : les déclencheurs des flux de travail en dépendent.

## Valeurs à saisir dans le nouveau dépôt (étape 3)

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

1. **Accès (personne responsable) :** MaxPr1me obtient l'accès administrateur au nouveau dépôt (décision 193).
2. **Créer le dépôt (accord requis) :** créer `canmet-energy/canada-utility-rates` comme dépôt **vide et
   public**, sans README, licence ni `.gitignore`, pour que le miroir puisse le remplir.
3. **Dernières exécutions de la source :** les collectes mensuelles du 1er et du 4 janvier et l'archive du
   prix de l'Ontario du 15 janvier doivent avoir réussi dans la source, sans problème ouvert sur la base.

## Le 25 janvier 2027

### Étape 1. Geler la source (accord requis)

Dans `MaxPr1me/canada-utility-rates`, ouvrir Actions et désactiver ces flux de travail :

- Monthly Scrape
- Ontario Price Archive
- Market Benchmarks
- Source Health
- Data Exports

Deploy Site reste actif pour l'instant. Noter ensuite le **point de coupure** :

- **`expected_sha256` :** l'empreinte SHA-256 que la page de la publication `data-history` affiche pour
  `rates.db`.
- **`cutoff_scrape_run` :** le numéro de la collecte la plus récente. Sur un ordinateur, lancer
  `python scripts/pull_history_db.py`, puis :

  ```
  python -c "import sqlite3; print(sqlite3.connect('data/db/rates.db').execute('select max(id) from scrape_runs').fetchone()[0])"
  ```

**Vérification :** aucun flux de données de la source n'est en cours ou en attente.

### Étape 2. Copier le code en miroir (accord requis)

```
git clone --bare https://github.com/MaxPr1me/canada-utility-rates.git
cd canada-utility-rates.git
git push --mirror https://github.com/canmet-energy/canada-utility-rates.git
```

On utilise un clone « bare » plutôt que `--mirror`, car GitHub refuse les références cachées `refs/pull/*`.

**Vérification :** `git ls-remote` montre le même commit `main` et les mêmes étiquettes (`data-history`,
`data-exports-*`) dans les deux dépôts.

### Étape 3. Configurer le nouveau dépôt (accord requis)

- **Settings, Pages :** source « GitHub Actions ».
- **Settings, Actions, General :** autoriser les actions.
- **Settings, Secrets and variables, Actions, Variables :** les valeurs du tableau ci-dessus.
- **Issues, Labels :** créer `scrape-issue` et `automated` (les problèmes d'échec et de surveillance les
  utilisent).

**Vérification :** l'onglet Actions affiche les flux de travail. Une exécution programmée peut démarrer à la
prochaine date, et c'est normal.

### Étape 4. Migrer la base et les paquets (accord requis)

Dans le nouveau dépôt, ouvrir Actions, puis **Monthly Scrape**, puis **Run workflow** :

- **migrate_from :** `MaxPr1me/canada-utility-rates`
- **expected_sha256 :** la valeur de l'étape 1
- **cutoff_scrape_run :** le numéro de l'étape 1
- **utility** et **province :** laisser vides

**Vérification :** l'exécution est verte.

- La publication `data-history` du nouveau dépôt contient `rates.db` avec la même empreinte que la source,
  les mêmes sauvegardes datées et `migration-manifest.json`.
- Chaque paquet `data-exports-*` figure dans Releases, sans être marqué « latest ».

Si l'exécution s'arrête, lire son erreur, corriger la cause et la relancer : elle saute ce qui est déjà copié.

### Étape 5. Exécutions d'essai (accord requis; décision 195)

1. **Deploy Site :** Run workflow.
   - **Vérification :** `https://canmet-energy.github.io/canada-utility-rates/` s'ouvre en anglais et en
     français.
   - L'en-tête nomme LEEP et CanmetÉNERGIE à Ottawa, chacun lié à sa page dans la langue de la page, et le pied
     de page montre le lien de contact.
   - L'onglet Téléchargements présente le paquet le plus récent.
2. **Monthly Scrape** avec l'entreprise `BC Hydro`.
   - **Vérification :** l'exécution est verte, et sa note « Database history » indique que l'historique a été
     vérifié par rapport à la base migrée.
   - Une nouvelle sauvegarde datée apparaît dans `data-history`, et Deploy Site et Data Exports suivent.
3. **Data Exports :** publie un nouveau paquet, ou indique que les données sont inchangées.

### Étape 6. Basculer (accord requis)

Le nouveau dépôt est désormais le seul à écrire : ses exécutions programmées reprennent à la prochaine date
(le 1er février pour la collecte mensuelle et l'archive du prix de l'Ontario). La SIERE conserve ses fichiers
de prix quotidiens environ 90 jours, si bien que l'intervalle depuis l'exécution du 15 janvier de la source ne
fait rien perdre.

### Étape 7. Fermer la source (accord requis; décision 199)

1. Ajouter un court avis en haut du README de la source : « Ce projet a déménagé vers
   github.com/canmet-energy/canada-utility-rates le 25 janvier 2027. » Deploy Site le publie une dernière fois.
2. Désactiver les flux de travail restants de la source (Deploy Site et le flux de surveillance).
3. Archiver le dépôt source (Settings, Archive this repository). Il reste lisible; ses publications
   `data-history` et `data-exports-*` demeurent les originaux historiques, et rien n'est supprimé.

L'ancien site reste en ligne tel quel. Demander à la personne responsable avant de le remplacer par une page qui renvoie
à la nouvelle adresse.

### Étape 8. Après le transfert

- Faire pointer les copies locales vers la nouvelle adresse :
  `git remote set-url origin https://github.com/canmet-energy/canada-utility-rates.git`
- Les problèmes (issues) ouverts ne suivent pas le miroir. La surveillance du nouveau dépôt ouvre les siens au
  besoin.

## Retour en arrière

Jusqu'à l'étape 7, réactiver les flux de travail de la source. La publication de la source n'a jamais été
modifiée, et le nouveau dépôt peut être supprimé puis recommencé. Après l'étape 7, la personne responsable peut
désarchiver la source.
