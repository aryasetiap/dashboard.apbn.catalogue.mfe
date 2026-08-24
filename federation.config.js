const { withNativeFederation } = require('@angular-architects/native-federation/config');
const naming = require('./remote-naming');

const ckeditorPackages = [
  '@ckeditor/ckeditor5-adapter-ckfinder',
  '@ckeditor/ckeditor5-alignment',
  '@ckeditor/ckeditor5-autoformat',
  '@ckeditor/ckeditor5-autosave',
  '@ckeditor/ckeditor5-basic-styles',
  '@ckeditor/ckeditor5-block-quote',
  '@ckeditor/ckeditor5-bookmark',
  '@ckeditor/ckeditor5-ckbox',
  '@ckeditor/ckeditor5-ckfinder',
  '@ckeditor/ckeditor5-clipboard',
  '@ckeditor/ckeditor5-cloud-services',
  '@ckeditor/ckeditor5-code-block',
  '@ckeditor/ckeditor5-core',
  '@ckeditor/ckeditor5-easy-image',
  '@ckeditor/ckeditor5-editor-balloon',
  '@ckeditor/ckeditor5-editor-classic',
  '@ckeditor/ckeditor5-editor-decoupled',
  '@ckeditor/ckeditor5-editor-inline',
  '@ckeditor/ckeditor5-editor-multi-root',
  '@ckeditor/ckeditor5-emoji',
  '@ckeditor/ckeditor5-engine',
  '@ckeditor/ckeditor5-enter',
  '@ckeditor/ckeditor5-essentials',
  '@ckeditor/ckeditor5-find-and-replace',
  '@ckeditor/ckeditor5-font',
  '@ckeditor/ckeditor5-fullscreen',
  '@ckeditor/ckeditor5-heading',
  '@ckeditor/ckeditor5-highlight',
  '@ckeditor/ckeditor5-horizontal-line',
  '@ckeditor/ckeditor5-html-embed',
  '@ckeditor/ckeditor5-html-support',
  '@ckeditor/ckeditor5-icons',
  '@ckeditor/ckeditor5-image',
  '@ckeditor/ckeditor5-indent',
  '@ckeditor/ckeditor5-integrations-common',
  '@ckeditor/ckeditor5-language',
  '@ckeditor/ckeditor5-link',
  '@ckeditor/ckeditor5-list',
  '@ckeditor/ckeditor5-markdown-gfm',
  '@ckeditor/ckeditor5-media-embed',
  '@ckeditor/ckeditor5-mention',
  '@ckeditor/ckeditor5-minimap',
  '@ckeditor/ckeditor5-page-break',
  '@ckeditor/ckeditor5-paragraph',
  '@ckeditor/ckeditor5-paste-from-office',
  '@ckeditor/ckeditor5-remove-format',
  '@ckeditor/ckeditor5-restricted-editing',
  '@ckeditor/ckeditor5-select-all',
  '@ckeditor/ckeditor5-show-blocks',
  '@ckeditor/ckeditor5-source-editing',
  '@ckeditor/ckeditor5-special-characters',
  '@ckeditor/ckeditor5-style',
  '@ckeditor/ckeditor5-table',
  '@ckeditor/ckeditor5-typing',
  '@ckeditor/ckeditor5-ui',
  '@ckeditor/ckeditor5-undo',
  '@ckeditor/ckeditor5-upload',
  '@ckeditor/ckeditor5-utils',
  '@ckeditor/ckeditor5-watchdog',
  '@ckeditor/ckeditor5-widget',
  '@ckeditor/ckeditor5-word-count',
];

const ckeditorSkip = [
  '@ckeditor/ckeditor5-angular',
  'ckeditor5',
  ...ckeditorPackages,
  ...ckeditorPackages.map((pkg) => `${pkg}/dist/index.js`),
];

module.exports = withNativeFederation({
  name: naming.kebab,

  exposes: {
    './WebComponent': './src/app/core/remote-entry/remote-entry.element.ts',
  },

  // Remote is self-contained (bundles its own Angular/ng-zorro/rxjs).
  // Only share zone.js to avoid double-patching browser globals.
  shared: {
    'zone.js': { singleton: true, strictVersion: false, requiredVersion: 'auto' },
  },

  skip: [
    ...ckeditorSkip,
    '@softarc/native-federation-node',
    '@softarc/native-federation-runtime',
    'rxjs/ajax',
    'rxjs/fetch',
    'rxjs/testing',
    'rxjs/webSocket',
  ],

  features: {
    ignoreUnusedDeps: true,
  },
});
