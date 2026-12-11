// French interface text for js/downloads.js and the Downloads view of index.html (owner decision 176, 2026-12-11;
// agent-drafted translations, owner-accepted for this release). Each key is the English text exactly as written in the
// code or index.html, {placeholders} included; the value keeps the same placeholders. Type ordinary spaces:
// site/js/i18n.js makes the French ones non-breaking. Unit symbols follow the Translation Bureau (octet: o, ko, Mo, Go).
// The object is strict JSON (double quotes, no comments, no trailing comma) so tests/test_site_i18n.py can read it.
window.CUC_I18N.addFrench({
"Downloads": "Téléchargements",
"Download the Data": "Télécharger les données",
"Versioned packages of the stored rates for spreadsheets, analysis tools and AI assistants.": "Paquets versionnés des tarifs enregistrés, pour les tableurs, les outils d'analyse et les assistants d'IA.",
"Each package holds the current live tariffs and every stored live version of them with all their charges, in JSON Lines and CSV (compressed with gzip), the same-date corrections and a separate package of the representative models. Estimates are never included, and the models are comparison aids, not bills.": "Chaque paquet contient les tarifs en vigueur lus à la source et toutes leurs versions enregistrées, avec tous leurs frais, en JSON Lines et en CSV (compressés avec gzip), les corrections à la même date et un paquet distinct des modèles représentatifs. Les estimations n'y figurent jamais, et les modèles sont des outils de comparaison, non des factures.",
"A new package is published after each data update that changes the data, and every earlier package stays available.": "Un nouveau paquet est publié après chaque mise à jour qui modifie les données, et tous les paquets précédents restent disponibles.",
"{value} GB": "{value} Go",
"{value} MB": "{value} Mo",
"{value} kB": "{value} ko",
"{n} byte": "{n} octet",
"{n} bytes": "{n} octets",
"The newest download package is listed here once the site is published from GitHub, after the first package has been released.": "Le paquet le plus récent s'affiche ici une fois le site publié depuis GitHub, après la publication du premier paquet.",
"See every published download package": "Voir tous les paquets de téléchargement publiés",
"Reason given when the site was published:": "Raison indiquée lors de la publication du site :",
"Files of the package": "Fichiers du paquet",
"Files of package {tag}": "Fichiers du paquet {tag}",
"File": "Fichier",
"What it holds": "Contenu",
"Format": "Format",
"Size": "Taille",
"Records": "Enregistrements",
"SHA-256": "SHA-256",
"How to check a downloaded file": "Vérifier un fichier téléchargé",
"Compute the file's SHA-256 and compare it with the table: they must be identical.": "Calculez l'empreinte SHA-256 du fichier et comparez-la avec celle du tableau : elles doivent être identiques.",
"Windows (Command Prompt or PowerShell):": "Windows (invite de commandes ou PowerShell) :",
"macOS:": "macOS :",
"Linux:": "Linux :",
"Newest package": "Paquet le plus récent",
"Package": "Paquet",
"(data as of {date}, published {published}).": "(données au {date}, publié le {published}).",
"It holds {tariffs} current live tariffs with {components} charges, {versions} stored live versions, {corrections} same-date corrections and {models} representative models.": "Il contient {tariffs} tarifs en vigueur lus à la source avec {components} frais, {versions} versions enregistrées, {corrections} corrections à la même date et {models} modèles représentatifs.",
"Package description (manifest.json): every file with its SHA-256, record count and source": "Description du paquet (manifest.json) : chaque fichier avec son empreinte SHA-256, son nombre d'enregistrements et sa source",
"Release page of this package": "Page de publication de ce paquet",
"Every published package ({n})": "Tous les paquets publiés ({n})"
});
