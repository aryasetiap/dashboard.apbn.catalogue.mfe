export const environment = {
  production: false,
  apiUrl:
    (window as any)?.env?.dashboardApbnCatalogueApiUrl ||
    (window.parent !== window ? (window.parent as any)?.env?.dashboardApbnCatalogueApiUrl : null) ||
    'http://localhost:5000',
};
