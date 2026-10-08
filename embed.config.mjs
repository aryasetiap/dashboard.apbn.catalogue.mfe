/**
 * ng-weld embed configuration for dashboard.apbn.catalogue.mfe
 *
 * This file declares the contract for embedding Angular components from this remote.
 * Run `ng-weld emit` to generate public/embed-descriptor.json.
 *
 * Convention:
 *   Paging:  remote-dashboard-apbn-catalogue-paging-{name}-element
 *   Partial: remote-dashboard-apbn-catalogue-partial-{name}-element
 */
import { defineEmbed } from 'ng-weld';

export default defineEmbed({
  provider: 'ANGULAR_COMPONENT',
  exposedModule: './WebComponent',
  windowConfigKey: '__dashboardApbnCatalogueConfig',
  navigateEventName: 'remoteDashboardApbnCatalogue:navigate',
  name: 'Dashboard APBN Catalogue',
  description: 'Dashboard APBN Catalogue MFE — Potensi PKB, Kepatuhan PKB, Postur APBN, Asumsi APBN.',
  defaultWindowConfig: {
    basePath: '/dashboard-apbn-catalogue',
    mfeName: 'remoteDashboardApbnCatalogue',
  },
  elements: [
    // Paging elements (full pages) - from features/paging/
    {
      elementTag: 'remote-dashboard-apbn-catalogue-paging-potensi-pkb-element',
      description: 'Potensi PKB Dashboard page.',
    },
    {
      elementTag: 'remote-dashboard-apbn-catalogue-paging-kepatuhan-pkb-element',
      description: 'Tingkat Kepatuhan PKB Dashboard page.',
    },
    // Partial elements (widgets) - from features/partial/
    {
      elementTag: 'remote-dashboard-apbn-catalogue-partial-postur-apbn-element',
      description: 'Postur APBN table widget.',
    },
    {
      elementTag: 'remote-dashboard-apbn-catalogue-partial-asumsi-apbn-element',
      description: 'Asumsi APBN table widget.',
    },
  ],
});
