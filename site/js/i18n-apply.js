// Translates the marked static text of index.html once every French dictionary (js/i18n/fr-*.js) is loaded and
// before the view scripts run, so they start from the page language (see js/i18n.js).
window.CUC_I18N.applyStatic(document);
