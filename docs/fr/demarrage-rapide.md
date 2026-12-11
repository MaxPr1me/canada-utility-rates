# Démarrage rapide (Canada Utility Costs)

*Traduction française du « Quick Start » du [README](../../README.md#quick-start). Les deux pages décrivent les
mêmes étapes et les mêmes commandes; modifiez-les ensemble (`tests/test_docs_quick_start.py` vérifie que les
commandes sont identiques).*

**Consultez les tarifs d'électricité et de gaz naturel de toutes les provinces et de tous les territoires du
Canada.** Ce projet recueille les tarifs officiels des distributeurs, les enregistre dans une base de données
structurée et les présente dans un site Web statique publié avec GitHub Pages. Il porte sur les tarifs utiles pour
comprendre les coûts énergétiques des bâtiments. Le site s'affiche en français avec le lien « Français » en haut à
droite de la page, ou en ajoutant `?lang=fr` à son adresse.

Vous débutez avec Python ou la ligne de commande? Suivez ces étapes dans l'ordre. Tapez chaque commande dans un
terminal ouvert dans le dossier du projet (Windows : appuyez sur `Win + R`, tapez `cmd`, puis Entrée; Mac : ouvrez
**Terminal**), puis appuyez sur Entrée.

**Il vous faut :**

- **Python 3.10 ou plus récent**, à télécharger sur [python.org/downloads](https://www.python.org/downloads/). Sous
  Windows, cochez **« Add Python to PATH »** pendant l'installation. La commande `python --version` devrait ensuite
  afficher quelque chose comme `Python 3.12.1`.
- **Une copie du projet :** avec Git, exécutez
  `git clone https://github.com/MaxPr1me/canada-utility-rates.git`, puis `cd canada-utility-rates`. Sans Git,
  cliquez sur le bouton vert **Code** dans GitHub, choisissez **Download ZIP**, décompressez le fichier et ouvrez
  un terminal dans ce dossier.

**1. Installez les outils** (une seule fois; utilisez le même environnement Python 3.10+ à chaque étape, idéalement
un environnement virtuel) :

```bash
pip install -r requirements.txt
pip install -e .
python -m playwright install chromium
```

Les installations devraient se terminer sans erreur. Chromium est le navigateur invisible utilisé pour les pages
de tarifs qui ont besoin de JavaScript.

**2. Obtenez une copie en lecture seule de la base de données :**

```bash
python scripts/pull_history_db.py
```

La commande télécharge `data/db/rates.db` depuis la version (release) `data-history` du dépôt GitHub que vous avez
cloné (l'`origin` de votre copie), la compare à l'empreinte SHA-256 publiée par GitHub et affiche une ligne qui
commence par `Installed` (ou indique « already matches » si votre copie est à jour). Une copie plus ancienne est
déplacée dans `data/db/backups/`. Un téléchargement ZIP n'a pas d'`origin` : nommez alors le dépôt d'après son
adresse GitHub, par exemple `python scripts/pull_history_db.py --repository MaxPr1me/canada-utility-rates` (ou le
`PROPRIÉTAIRE/NOM` de votre copie).

**3. Essayez une collecte sans rien enregistrer :**

```bash
python -m pipeline.run_scrape --dry-run
```

La commande lit les sites Web officiels des distributeurs (une collecte complète prend plusieurs minutes) et se
termine par un encadré récapitulatif : le nombre d'enregistrements en direct et estimés, tout distributeur qui n'a
donné que des estimations, et `(dry run — nothing saved to database)`. Une collecte terminée ne prouve pas que
chaque tarif a été lu en direct : lisez ces nombres.

**4. Exportez les données du site Web :**

```bash
python -m pipeline.export_json
```

La commande écrit les fichiers JSON de `site/data/` (tarifs, distributeurs, sommaires, modèles représentatifs,
rapport de prix et coûts des archétypes de bâtiments) et affiche `JSON export complete`. L'historique des
modifications est consigné par les mises à jour automatiques, et non par cette exportation locale; les prix des
modèles fonctionnent même si le panneau d'historique, facultatif, n'est pas disponible.

**5. Affichez le site Web :**

```bash
python -m http.server --directory site 8000
```

Ouvrez http://localhost:8000/?lang=fr (choisissez un autre port libre si le 8000 est occupé) pour voir les huit
vues : Explorateur de tarifs, Historique des tarifs, Prix du marché, Modèles représentatifs, Archétypes de
bâtiments, Partout au Canada, Comparer et Téléchargements. Sans `?lang=fr`, le site s'affiche en anglais; le lien « Français » ou
« English » en haut à droite change de langue. Ouvrir directement le
fichier HTML (`file://`) ne charge pas les données de façon fiable. Appuyez sur `Ctrl + C` pour arrêter le serveur.

**Limites importantes :**

- **Seule la collecte mensuelle (Monthly Scrape) sur GitHub enregistre des données.** Votre base de données est
  une copie en lecture seule : n'enregistrez jamais de collecte localement et ne téléversez jamais de base de
  données (voir [How Monthly Updates Work](../../README.md#how-monthly-updates-work), en anglais).
- **Les valeurs estimées ne sont pas affichées.** Les valeurs de repli (seed) restent dans la base de données,
  indiquées comme des estimations, mais l'Explorateur de tarifs, ses détails et la comparaison n'affichent que des
  tarifs lus dans une source officielle. Chaque fiche de tarif et ses détails ont un bouton **Copier** qui copie
  tout le tarif en texte brut (chaque frais tel que publié; jamais un total de facture).
- Les modèles représentatifs, les coûts des archétypes de bâtiments et les graphiques du marché sont des aides à
  la comparaison, jamais des factures ni des prévisions.
- Les noms des tarifs et des frais, les conditions d'admissibilité et les autres textes officiels restent tels que
  publiés par les distributeurs, souvent en anglais.

Autres commandes : [Common Commands](../../README.md#common-commands) (en anglais). En cas de problème :
[Troubleshooting](../../README.md#troubleshooting) (en anglais).
