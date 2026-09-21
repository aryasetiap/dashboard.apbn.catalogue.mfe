export const environment = {
  production: false,
  apiUrl:
    (window as any)?.env?.dashboardApbnCatalogueApiUrl ||
    (window.parent !== window ? (window.parent as any)?.env?.dashboardApbnCatalogueApiUrl : null) ||
    'https://demo-coreapbn.kemenkeu.go.id/api/dashboard-apbn-catalogue',
};
