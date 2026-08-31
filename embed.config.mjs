/**
 * ng-weld embed configuration for dashboard.apbn.catalogue.mfe
 *
 * This file declares the contract for embedding Angular components from this remote.
 * Run `ng-weld emit` to generate public/embed-descriptor.json.
 *
 * NOTE: Keep elementTag names in sync with partial-elements.ts exports.
 * defineExport is auto-generated from elementTag:
 *   remote-dashboard-apbn-catalogue-pkb-element → defineRemoteDashboardApbnCataloguePkbElement
 */
import { defineEmbed } from 'ng-weld';

export default defineEmbed({
  provider: 'ANGULAR_COMPONENT',
  exposedModule: './WebComponent',
  windowConfigKey: '__dashboardApbnCatalogueConfig',
  navigateEventName: 'remoteDashboardApbnCatalogue:navigate',
  name: 'Dashboard APBN Catalogue',
  description: 'Dashboard APBN Catalogue MFE — PKB Dashboard, Component Library Demo, and more.',
  defaultWindowConfig: {
    basePath: '/dashboard-apbn-catalogue',
    mfeName: 'remoteDashboardApbnCatalogue',
  },
  elements: [
    {
      elementTag: 'remote-dashboard-apbn-catalogue-element',
      description: 'Full Dashboard APBN Catalogue remote (whole page, routed).',
    },
    {
      elementTag: 'remote-dashboard-apbn-catalogue-pkb-element',
      description: 'PKB (Pajak Kendaraan Bermotor) Dashboard only (partial, no routing).',
    },
  ],
});
