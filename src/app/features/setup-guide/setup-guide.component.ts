import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { KeuAlertComponent, KeuChipComponent, KeuDividerComponent } from '@danarakca/keu-ui';

@Component({
  selector: 'app-setup-guide',
  standalone: true,
  imports: [CommonModule, KeuAlertComponent, KeuChipComponent, KeuDividerComponent],
  templateUrl: './setup-guide.component.html',
  styleUrls: ['./setup-guide.component.scss']
})
export class SetupGuideComponent {

  // ── Quick Start (clone.js) ────────────────────────────────────
  cloneScriptCode = `# Di folder starter.mfe — satu perintah saja!
cd starter.mfe
node clone.js remoteMyFeature 4205

# Script otomatis:
# ✅ Copy folder → my-feature.mfe
# ✅ Update remote.config.json, package.json
# ✅ Replace semua unique names di 3 file TS
# ✅ Hapus demo features (setup-guide, usage-guide)
# ✅ Reset routes ke template kosong
# ✅ Jalankan pnpm install`;

  cloneScriptOutputCode = `📦 Cloning starter.mfe → ../my-feature.mfe ...
✅ Folder copied
✅ remote.config.json updated
✅ package.json updated
✅ remote-entry.element.ts ✅
✅ remote-entry.component.ts ✅
✅ index.ts ✅
🧹 Cleaned up demo features
📝 Routes reset to clean template
📦 Running pnpm install...
🎉 Done! cd ../my-feature.mfe && pnpm start`;

  // ── Step 1 (manual) ───────────────────────────────────────────
  cloneCode = `# Di root project
cp -r starter.mfe my-feature.mfe
cd my-feature.mfe`;

  // ── Step 2 ────────────────────────────────────────────────────
  remoteConfigCode = `{
  "remoteName": "remoteMyFeature",  // ← camelCase, prefix 'remote'
  "port": 4205                       // ← Port unik (4201-4299)
}`;

  packageJsonCode = `{
  "name": "my-feature.mfe",  // ← Sesuai folder name (gunakan suffix .mfe)
  "version": "0.0.0"
}`;

  // ── Step 3 ────────────────────────────────────────────────────
  elementTsCode = `// src/app/core/remote-entry/remote-entry.element.ts

// Line ~26
const ELEMENT_NAME = 'remote-my-feature-element';  // ← remote-starter → remote-my-feature

// Line ~50
export async function defineRemoteMyFeatureElement() {  // ← Starter → MyFeature

// Line ~56
if (!document.querySelector('style[data-mfe="my-feature-styles"]')) {
  // ...
  style.setAttribute('data-mfe', 'my-feature-styles');  // ← starter → my-feature
}`;

  entryComponentCode = `// src/app/core/remote-entry/remote-entry.component.ts
@Component({
  selector: 'app-remote-my-feature-entry',  // ← starter → my-feature
  // ...
})`;

  entryIndexCode = `// src/app/core/remote-entry/index.ts
export { defineRemoteMyFeatureElement } from './remote-entry.element';  // ← Starter → MyFeature`;

  // ── Step 5 ────────────────────────────────────────────────────
  setupRunCode = `pnpm run setup    # Generate angular.json + install deps
pnpm start        # Dev server ➜ http://localhost:4205`;

  // ── Step 6 ────────────────────────────────────────────────────
  iamUiPath = 'http://localhost:4200/iam/apps';

  iamRegisterSqlCode = `-- Jalankan di database keu_iam (PostgreSQL)
INSERT INTO apps (
  id, key, name, type, status,
  remote_entry_url, remote_name, enable_routing,
  requires_auth, preload, created_date, modified_date, is_deleted
) VALUES (
  gen_random_uuid(),
  'my-feature',                              -- key = routePath (kebab-case)
  'My Feature',                              -- Display name di loading screen
  'Frontend', 'Active',
  'http://localhost:4205/remoteEntry.json',  -- URL remoteEntry remote Anda
  'remoteMyFeature',                         -- WAJIB: harus cocok dengan remote.config.json
  true, true, false,
  now(), now(), false
);`;

  // ── Common Issues ─────────────────────────────────────────────
  loadingForeverNote = `❌ App.key = "my-app"  (tidak cocok)
   → IAM turunkan elementName: "remote-my-app-element"
   → customElements.whenDefined("remote-my-app-element") → tidak pernah resolve
   → Loading screen stuck selamanya

✅ App.key = "my-feature"  (cocok dengan remoteName: "remoteMyFeature")
   → IAM turunkan elementName: "remote-my-feature-element"
   → Cocok dengan ELEMENT_NAME di remote-entry.element.ts → OK`;

  routerLinkBadCode = `routerLink="/my-feature/users"  // ❌ Jangan pakai prefix!`;
  routerLinkGoodCode = `routerLink="/users"  // ✅ Relatif path`;
  killPortCode = `lsof -ti:4205          # check if port busy
kill -9 $(lsof -ti:4205)  # kill if needed`;

  // ── Tables / lists ────────────────────────────────────────────
  namingTable = [
    { what: 'App.key (IAM DB)', pattern: 'kebab-case', example: 'my-feature' },
    { what: 'remoteName (remote.config.json)', pattern: 'camelCase + remote prefix', example: 'remoteMyFeature' },
    { what: 'ELEMENT_NAME', pattern: 'kebab-case + -element', example: 'remote-my-feature-element' },
    { what: 'Function', pattern: "PascalCase 'define...Element'", example: 'defineRemoteMyFeatureElement' },
    { what: 'Selector', pattern: "kebab 'app-remote-...-entry'", example: 'app-remote-my-feature-entry' },
    { what: 'data-mfe', pattern: "kebab (tanpa 'remote') + -styles", example: 'my-feature-styles' },
  ];

  verificationChecklist = [
    'pnpm start running tanpa error',
    'Browser Console tidak ada error NG0912 (component collision)',
    'Browser Console tidak ada error NG04002 (route not found)',
    'remoteEntry.json dapat diakses: curl http://localhost:4205/remoteEntry.json',
    'remoteEntry.json berisi field "exposes" (bukan 404)',
    'Remote berhasil dimuat di shell: http://localhost:4200/my-feature',
    'Navigation internal berfungsi (klik link dalam remote)',
    'Browser URL sync dengan navigation',
  ];

  nextSteps = [
    "Edit routes di src/app/app.routes.ts",
    "Buat features di src/app/features/",
    "Add navigation dengan path RELATIF: routerLink='/my-page'",
    "Terapkan permission ke komponen dan route",
    "Test di standalone & shell",
    "Deploy! 🚀",
  ];

  scrollToSection(sectionId: string): void {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }


}
