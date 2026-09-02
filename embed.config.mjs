/**
 * ng-weld embed configuration for dashboard.apbn.catalogue.mfe
 *
 * This file declares the contract for embedding Angular components from this remote.
 * Run `ng-weld emit` to generate public/embed-descriptor.json.
 *
 * NOTE: Keep elementTag names in sync with partial-elements.ts exports.
 * defineExport is auto-generated from elementTag:
 *   remote-dashboard-catalogue-kepatuhan-element → defineRemoteDashboardCatalogueKepatuhanElement
 */
import { defineEmbed } from 'ng-weld';

export default defineEmbed({
  provider: 'ANGULAR_COMPONENT',
  exposedModule: './WebComponent',
  windowConfigKey: '__dashboardCatalogueConfig',
  navigateEventName: 'remoteDashboardCatalogue:navigate',
  name: 'Dashboard Catalogue',
  description: 'Dashboard Catalogue MFE — Kepatuhan PKB, Potensi PKB dashboards.',
  defaultWindowConfig: {
    basePath: '/dashboard-catalogue',
    mfeName: 'remoteDashboardCatalogue',
  },
  elements: [
    {
      elementTag: 'remote-dashboard-apbn-catalogue-element',
      description: 'Full Dashboard Catalogue remote (whole page, routed).',
    },
    {
      elementTag: 'remote-dashboard-catalogue-kepatuhan-element',
      description: 'Tingkat Kepatuhan PKB Dashboard (partial, no routing).',
    },
    {
      elementTag: 'remote-dashboard-catalogue-potensi-element',
      description: 'Potensi PKB Dashboard (partial, no routing).',
    },
  ],
});
