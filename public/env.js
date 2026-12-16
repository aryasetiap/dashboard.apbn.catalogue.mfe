// Runtime environment configuration
// This file is replaced by docker-entrypoint.sh when running in Docker
window['env'] = window['env'] || {};

// Development defaults - these will be overridden in production
window['env']['dashboardApbnCatalogueApiUrl'] = 'http://localhost:5000';
window['env']['dashboardApbnPosturApiUrl'] = '';
window['env']['dashboardApbnMakroekonomiApiUrl'] = '';
window['env']['production'] = false;
