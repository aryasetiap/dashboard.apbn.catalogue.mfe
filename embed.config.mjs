/**
 * ng-weld embed configuration for dashboard.apbn.catalogue.mfe
 *
 * This file declares the contract for embedding Angular components from this remote.
 * Run `ng-weld emit` to generate public/embed-descriptor.json.
 *
 * NOTE: Keep elementTag names in sync with paging-elements.ts and partial-elements.ts exports.
 * defineExport is auto-generated from elementTag:
 *   remote-dashboard-apbn-catalogue-potensi-pkb-element → defineRemoteDashboardApbnCataloguePotensiPkbElement
 */
import { defineEmbed } from 'ng-weld';

export default defineEmbed({
  provider: 'ANGULAR_COMPONENT',
  exposedModule: './WebComponent',
  windowConfigKey: '__dashboardApbnCatalogueConfig',
  navigateEventName: 'remoteDashboardApbnCatalogue:navigate',
  name: 'Dashboard APBN Catalogue',
  description: 'Dashboard APBN Catalogue MFE — Potensi PKB, Kepatuhan PKB dashboards.',
  defaultWindowConfig: {
    basePath: '/dashboard-apbn-catalogue',
    mfeName: 'remoteDashboardApbnCatalogue',
  },
  elements: [
    // Paging elements (full pages)
    {
      elementTag: 'remote-dashboard-apbn-catalogue-potensi-pkb-element',
      description: 'Potensi PKB Dashboard page.',
    },
    {
      elementTag: 'remote-dashboard-apbn-catalogue-kepatuhan-pkb-element',
      description: 'Tingkat Kepatuhan PKB Dashboard page.',
    },
    // Partial elements (embeddable widgets)
    {
      elementTag: 'remote-dashboard-apbn-catalogue-potensi-pkb-partial-element',
      description: 'Potensi PKB Dashboard widget (partial, no routing).',
    },
    {
      elementTag: 'remote-dashboard-apbn-catalogue-kepatuhan-pkb-partial-element',
      description: 'Tingkat Kepatuhan PKB Dashboard widget (partial, no routing).',
    },
  ],
});
