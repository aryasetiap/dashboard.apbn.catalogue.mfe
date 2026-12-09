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
      description: 'Postur APBN summary and details widget.',
    },
    {
      elementTag: 'remote-dashboard-apbn-catalogue-partial-asumsi-apbn-element',
      description: 'Asumsi APBN table widget.',
    },

    {
      elementTag: 'remote-dashboard-apbn-catalogue-partial-inflasi-element',
      description: 'Inflasi Indonesia prototype; live data is not yet integrated.',
    },
    {
      elementTag: 'remote-dashboard-apbn-catalogue-partial-pertumbuhan-element',
      description: 'Pertumbuhan Ekonomi Indonesia prototype; live data is not yet integrated.',
    },
    {
      elementTag: 'remote-dashboard-apbn-catalogue-partial-moneter-kurs-element',
      description: 'Moneter dan Nilai Tukar prototype; live data is not yet integrated.',
    },
    {
      elementTag: 'remote-dashboard-apbn-catalogue-partial-perdagangan-indonesia-element',
      description: 'Perdagangan Indonesia prototype; live data is not yet integrated.',
    },
    {
      elementTag: 'remote-dashboard-apbn-catalogue-partial-komoditas-element',
      description: 'Harga Komoditas Strategis prototype; live data is not yet integrated.',
    },
    {
      elementTag: 'remote-dashboard-apbn-catalogue-partial-pasar-sbn-element',
      description: 'Pasar Keuangan dan SBN prototype; live data is not yet integrated.',
    },
    {
      elementTag: 'remote-dashboard-apbn-catalogue-partial-ringkasan-makroekonomi-element',
      description: 'Ringkasan Indikator Makroekonomi prototype; live data is not yet integrated.',
    },
    {
      elementTag: 'remote-dashboard-apbn-catalogue-partial-ketenagakerjaan-kemiskinan-element',
      description: 'Ketenagakerjaan dan Kemiskinan prototype; live data is not yet integrated.',
    },
    {
      elementTag: 'remote-dashboard-apbn-catalogue-partial-ekonomi-global-element',
      description: 'Ekonomi Global dan Outlook prototype; live data is not yet integrated.',
    },
    {
      elementTag: 'remote-dashboard-apbn-catalogue-partial-moneter-as-element',
      description: 'Moneter AS dan Pasar Global prototype; live data is not yet integrated.',
    },
    {
      elementTag: 'remote-dashboard-apbn-catalogue-partial-stabilitas-keuangan-element',
      description: 'Stabilitas Sektor Keuangan prototype; live data is not yet integrated.',
    },
    {
      elementTag: 'remote-dashboard-apbn-catalogue-partial-perdagangan-global-element',
      description: 'Perdagangan Global prototype; live data is not yet integrated.',
    },
  ],
});
