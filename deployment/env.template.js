/**
 * Runtime Environment Configuration Template
 * 
 * This file is processed by docker-entrypoint.sh to inject environment variables
 * DO NOT modify this file directly - use Docker environment variables instead
 */
(function(window) {
  window.env = window.env || {};
  
  // API Configuration
  window.env.dashboardApbnCatalogueApiUrl = '${DASHBOARD_APBN_CATALOGUE_API_URL}';
  window.env.dashboardApbnPosturApiUrl = '${DASHBOARD_APBN_POSTUR_API_URL}';
  window.env.dashboardApbnMakroekonomiApiUrl = '${DASHBOARD_APBN_MAKROEKONOMI_API_URL}';
  
})(this);
