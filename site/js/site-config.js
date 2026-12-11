/**
 * Deployment settings (fork portability, 2026-12-08; branding and contact slots, brief section 11, 2026-12-09).
 *
 * The Deploy Site workflow rewrites this file with the repository it publishes and, when its optional repository
 * variables are set, up to two approved organization signatures (name, English and French link, logo; owner decision
 * 196, 2026-12-11) and a contact address. This tracked copy names none of them, so a local or unconfigured copy shows
 * the footer without those links and the branding and contact slots stay empty instead of pointing at another
 * repository or showing unapproved marks. Only https addresses (mailto: for the contact, a site-relative image path
 * for a logo) are used (site/js/app.js, applySiteConfig).
 */
window.CUC_SITE_CONFIG = { repositoryUrl: null, licenceUrl: null, organizations: [], contact: null };
