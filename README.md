# dashboard.apbn.catalogue.mfe — Remote Microfrontend

Template untuk membuat remote microfrontend baru yang kompatibel dengan shell **apbn.web**.

## ✨ Fitur

- ✅ **SilentLocationStrategy** - Remote router tidak mengganggu browser URL
- ✅ **Bi-directional routing** - Sinkronisasi otomatis shell ↔ remote
- ✅ **Flattened routes** - Routing sederhana tanpa nesting
- ✅ **Auto-detection** - Remote name dan routing path terdeteksi otomatis
- ✅ **Zero config** - Hanya edit `remote.config.json` dan `package.json`
- ✅ **Auth interceptor** - Automatic token injection & returnUrl support pada token expiration
- ✅ **Component Library Demo** - Demo 31+ komponen UI dari @danarakca/keu-ui

---

## 🎨 Component Library Demo

Template ini sudah include **demo page lengkap** untuk explore semua komponen UI dari `@danarakca/keu-ui`.

### Akses Demo

Jalankan project dan buka:
```
http://localhost:4203/component-library-demo
```

### Komponen yang Tersedia (31 Komponen)

Demo page menampilkan **live examples** dari:

**Form Controls:**
- Button (14 variants: primary, danger, success, outline, tinted, ghost, dll)
- Input, Textarea
- Checkbox, Radio, Toggle Switch
- Select Dropdown, Autocomplete, Tree Select
- Date Picker, Slider, Rating

**Data Display:**
- Table (sortable, striped, hoverable)
- Badge, Chip, Avatar, Avatar Group
- Progress Bar, Progress Circle
- Divider, Icon

**Navigation:**
- Breadcrumb, Tabs, Pagination
- Link, Button Group, Dropdown

**Feedback:**
- Alert (success, danger, warning, info)
- Modal/Dialog, Tooltip

> **Rich Text Editor (CKEditor)** tersedia di secondary entry `@danarakca/keu-ui/richtext`.
> Import terpisah diperlukan agar consumer yang tidak butuh CKEditor tidak membawa peer dependency-nya.

### Cara Menggunakan Komponen

1. **Install package** (sudah terinstall di template):
   ```bash
   pnpm add @danarakca/keu-ui
   ```

2. **Import di component**:
   ```typescript
   import { KeuButtonComponent, KeuInputComponent } from '@danarakca/keu-ui';
   
   @Component({
     standalone: true,
     imports: [KeuButtonComponent, KeuInputComponent],
     template: `
       <keu-input [(ngModel)]="value" label="Username"></keu-input>
       <keu-button variant="primary" (clicked)="onSubmit()">Submit</keu-button>
     `
   })
   export class MyComponent {
     value = '';
     onSubmit() { console.log(this.value); }
   }
   ```

3. **Import theme SCSS** (sudah di-setup di `styles.scss`):
   ```scss
   @use '@danarakca/keu-ui/src/lib/keu-ui.theme';
   ```

4. **Rich Text Editor** (optional, install CKEditor peer deps dulu):
   ```bash
   pnpm add ckeditor5 @ckeditor/ckeditor5-angular
   ```
   ```typescript
   import { KeuRichtextComponent } from '@danarakca/keu-ui/richtext';
   ```

### Dokumentasi Lengkap

- **Live Demo (Storybook)**: [https://danarakca-keu-ui.pages.dev/](https://danarakca-keu-ui.pages.dev/)
- **NPM Package**: [https://www.npmjs.com/package/@danarakca/keu-ui](https://www.npmjs.com/package/@danarakca/keu-ui)
- **Local Demo**: `/component-library-demo` (di dalam template ini)

**Tip:** Explore demo page untuk lihat semua props, events, dan contoh kode setiap komponen!

---

## 🚀 Quick Start

Untuk langsung test template ini:

```bash
# Clone/navigate ke folder
cd starter.mfe

# Install dependencies & generate config
pnpm setup

# Start dev server
pnpm start
```

Template akan berjalan di **http://localhost:4203** dengan routes:
- `/` - Default overview page
- `/setup-guide` - Setup guide interaktif
- `/usage-guide-permission` - Demo permission system
- `/component-library-demo` - Demo 32+ UI components

**Explore demo pages** untuk lihat semua fitur yang tersedia!

---

## Cara Membuat Remote Baru

Gunakan script `clone.js` yang sudah tersedia — **satu command, nol manual edit**.

### 1. Jalankan `clone.js`

```bash
# Di dalam folder starter.mfe
node clone.js <remoteName> <port>

# Contoh:
node clone.js remoteUserManagement 4205
node clone.js remoteKeuanganDaerah 4206
```

**Argumen:**
- `remoteName` — camelCase dengan prefix `remote` (contoh: `remoteUserManagement`)
- `port` — Port unik (1024–65535, hindari 4200–4203 yang sudah dipakai)

Script otomatis mengerjakan:
- Copy `starter.mfe` → `../user-management.mfe/`
- Update `remote.config.json`, `package.json`, semua unique names
- Pastikan file AI guidance ikut tersalin: `.github/agents/keu-ui.agent.md`, `.github/skills/keu-ui/SKILL.md`, `.github/copilot-instructions.md`
- Reset `app.routes.ts` ke starting point bersih
- Hapus demo features dan file `clone.js` dari project baru
- Jalankan `pnpm run setup` (generate `angular.json` + install deps)

### 2. Start & Daftarkan di Shell

```bash
cd ../user-management.mfe
pnpm start    # Dev server ➜ http://localhost:4205
```

Edit `apbn.web/public/federation.manifest.json`:

```json
{
  "remoteUserManagement": "http://localhost:4205/remoteEntry.json"
}
```

**Selesai!** Shell tidak perlu rebuild — cukup refresh browser.

> Lihat `CLONE_GUIDE.md` untuk penjelasan lengkap termasuk registration IAM dan troubleshooting.

---

## ⚠️ PENTING: Routing Path Rules

### ✅ BENAR - Gunakan Path Relatif

Di dalam remote, **SELALU gunakan path relatif** tanpa prefix route shell:

```typescript
// ✅ CORRECT - Relative paths
routerLink="/users"
routerLink="/users/create"
[routerLink]="['/roles', role.id]"
this.router.navigate(['/policies']);

// Template
<a routerLink="/overview">Overview</a>
<button [routerLink]="['/detail', item.id]">Detail</button>
```

### ❌ SALAH - Jangan Gunakan Absolute Path dengan Prefix

```typescript
// ❌ WRONG - Absolute paths dengan prefix shell route
routerLink="/iam/users"              // ❌ Jangan!
routerLink="/user-management/roles"  // ❌ Jangan!
this.router.navigate(['/iam/policies']);  // ❌ Jangan!
```

**Mengapa?** Remote punya router sendiri yang hanya tahu tentang routes internal (`users`, `roles`, dll). Shell yang bertanggung jawab menambahkan prefix (`/iam`, `/dashboard`, dll) ke browser URL.

**Flow yang benar:**
1. User klik `routerLink="/users/create"` di dalam IAM remote
2. Remote router navigasi ke `/users/create` (internal)
3. `RemoteEntryComponent` deteksi navigation, emit event ke shell dengan path `/iam/users/create`
4. Shell update browser URL jadi `http://localhost:4200/iam/users/create`
5. Perfect sync! ✨

---

## � Authentication & HTTP Interceptor

Template ini sudah dilengkapi dengan **HTTP interceptor** untuk handle autentikasi dan token expiration.

### Fitur Auth Interceptor

- ✅ **Automatic token injection** - Menambahkan JWT Bearer token dari localStorage ke semua HTTP requests
- ✅ **Token expiration handling** - Redirect ke login dengan returnUrl saat token expired (401)
- ✅ **Cross-app coordination** - Token dikelola oleh shell, remote hanya baca dari localStorage

### Cara Kerja

1. **Shell** (`apbn.web`) menyimpan token di `localStorage` dengan key `authzData`:
   ```json
   {
     "accessToken": "eyJhbGc...",
     "permissions": [...],
     "roles": [...]
   }
   ```

2. **Remote** membaca token dari localStorage dan inject ke HTTP requests:
   ```typescript
   // auth.interceptor.ts sudah handle ini otomatis
   headers: { Authorization: `Bearer ${token}` }
   ```

3. **Saat token expired** (API return 401):
   ```typescript
   // Interceptor otomatis redirect dengan returnUrl
   window.location.href = '/login?returnUrl=/your-remote/current-path'
   ```

4. **Setelah login ulang**, shell redirect kembali ke `returnUrl` yang disimpan

### File yang Terlibat

- `src/app/core/interceptors/auth.interceptor.ts` - HTTP interceptor
- `src/app/app.config.ts` - Register interceptor via `provideHttpClient`

### Kapan Tidak Perlu

Jika remote Anda **tidak melakukan HTTP requests** (hanya static pages), interceptor tidak akan digunakan tapi tetap aman untuk dibiarkan.

---

## 🔐 Permission System

Template ini sudah include **permission directives, pipes, guards, dan service** untuk frontend authorization.

### Fitur Permission

- ✅ **Directives** - `*hasPermission` dan `*hasAnyPermission` untuk show/hide elements
- ✅ **Pipe** - `hasPermission` pipe untuk conditional rendering
- ✅ **Route Guard** - `permissionGuard()` untuk protect routes
- ✅ **Service** - `PermissionService` untuk programmatic checks

### Cara Menggunakan

#### 1. Show/Hide Element dengan Directive

```typescript
import { HasPermissionDirective, HasAnyPermissionDirective } from './core/permissions';

@Component({
  imports: [HasPermissionDirective, HasAnyPermissionDirective],
  template: `
    <!-- Single permission -->
    <button *hasPermission="'my-app:users:create'">Create User</button>
    
    <!-- Multiple permissions (OR logic) -->
    <button *hasAnyPermission="['my-app:users:edit', 'my-app:users:admin']">Edit</button>
    
    <!-- With else template -->
    <div *hasPermission="'my-app:view'; else noAccess">
      Protected content
    </div>
    <ng-template #noAccess>
      <span>You don't have access</span>
    </ng-template>
  `
})
```

#### 2. Conditional dengan Pipe

```typescript
import { HasPermissionPipe } from './core/permissions';

@Component({
  imports: [HasPermissionPipe],
  template: `
    <button [disabled]="!('my-app:delete' | hasPermission)">Delete</button>
  `
})
```

#### 3. Protect Routes dengan Guard

```typescript
import { permissionGuard } from './core/permissions/permission.guard';

export const routes: Routes = [
  {
    path: 'admin',
    component: AdminComponent,
    canActivate: [permissionGuard('my-app:admin')]
  },
  {
    path: 'manage',
    component: ManageComponent,
    canActivate: [permissionGuard(['my-app:edit', 'my-app:admin'])]  // OR logic
  }
];
```

#### 4. Programmatic Check dengan Service

```typescript
import { PermissionService } from './core/permissions';

export class MyComponent {
  private perms = inject(PermissionService);
  
  canEdit = computed(() => this.perms.hasPermission('my-app:users:edit'));
  canDelete = computed(() => this.perms.hasPermission('my-app:users:delete'));
  
  isAdmin = computed(() => 
    this.perms.hasAnyPermission(['my-app:admin', 'my-app:superadmin'])
  );
}
```

### Data Source

Permissions dibaca dari `localStorage.authzData.permissions` yang dikelola oleh shell:

```json
{
  "accessToken": "...",
  "permissions": [
    "my-app:users:view",
    "my-app:users:create",
    "my-app:users:edit"
  ]
}
```

### Permission Naming Convention

Format: `{app-key}:{resource}:{action}`

Contoh:
- `iam:users:view`
- `iam:users:create`
- `dashboard:reports:export`

### Live Demo

Lihat contoh lengkap di `/usage-guide-permission` route.

---

## �🗂️ Struktur Project

```
nama-remote-baru/
├── remote.config.json          ← ✏️ Edit: Port & remote name
├── package.json                ← ✏️ Edit: Project name
├── federation.config.js        ← ⛔ Jangan edit (auto-read remote.config.json)
├── generate-angular-json.js    ← ⛔ Jangan edit
├── public/
└── src/
    ├── main.ts                 ← ⛔ Jangan edit
    ├── bootstrap.ts            ← ⛔ Jangan edit
    └── app/
        ├── app.config.ts       ← ✏️ Edit: Add providers jika perlu
        ├── app.routes.ts       ← ✏️ Edit: Define routes (FLAT)
        ├── features/           ← ✏️ Buat fitur/halaman baru
        │   ├── component-library-demo/  ← 🎨 Demo UI components (31+ komponen)
        │   ├── setup-guide/             ← 📖 Panduan setup remote
        │   ├── usage-guide-permission/  ← 🔐 Contoh permission directives
        │   ├── sample-overview/
        │   └── sample-about/
        └── core/
            ├── interceptors/
            │   └── auth.interceptor.ts          ← 🔐 HTTP interceptor (sudah siap pakai)
            ├── permissions/
            │   ├── has-permission.directive.ts  ← 🔐 *hasPermission directive
            │   ├── has-any-permission.directive.ts  ← 🔐 *hasAnyPermission directive
            │   ├── permission.pipe.ts           ← 🔐 hasPermission pipe
            │   ├── permission.guard.ts          ← 🔐 Route guard
            │   ├── permission.service.ts        ← 🔐 Permission service
            │   └── index.ts
            └── remote-entry/
                ├── remote-entry.element.ts      ← ✏️ Edit: Update ELEMENT_NAME & function name
                ├── remote-entry.component.ts    ← ✏️ Edit: Update selector
                ├── silent-location-strategy.ts  ← ⛔ Jangan edit
                └── index.ts                     ← ✏️ Edit: Update export function name
```

**File yang HARUS diubah saat cloning:**
- ✏️ `remote.config.json` - Port dan remote name
- ✏️ `package.json` - Nama project
- ✏️ `src/app/core/remote-entry/remote-entry.element.ts` - ELEMENT_NAME, function name, style data-mfe
- ✏️ `src/app/core/remote-entry/remote-entry.component.ts` - Component selector
- ✏️ `src/app/core/remote-entry/index.ts` - Export function name
- ✏️ `app.routes.ts` - Tambah/edit routes sesuai fitur
- ✏️ `features/*` - Buat fitur/halaman baru

**Demo Features (Bisa dihapus jika tidak perlu):**
- 🎨 `features/component-library-demo/` - Demo 32+ UI components
- 📖 `features/setup-guide/` - Setup guide for remote
- 🔐 `features/usage-guide-permission/` - Permission usage examples

**File JANGAN diubah (kecuali tahu apa yang dilakukan):**
- ⛔ `federation.config.js` - Membaca remote.config.json otomatis
- ⛔ `main.ts` / `bootstrap.ts` - Bootstrap logic
- ⛔ `core/remote-entry/silent-location-strategy.ts` - Internal routing logic
- ⛔ `core/permissions/*` - Permission infrastructure
- ⛔ `generate-angular-json.js` - Build script

---

## 📋 Routing Pattern

Remote menggunakan **flattened routes** (tidak nested):

```typescript
// ✅ CORRECT - Flat routes
export const routes: Routes = [
  { path: '', redirectTo: 'overview', pathMatch: 'full' },
  { path: 'overview', loadComponent: () => import('./features/overview') },
  { path: 'detail', loadComponent: () => import('./features/detail') },
];

// ❌ WRONG - Nested routes (akan double render)
export const routes: Routes = [
  {
    path: '',
    component: RemoteEntryComponent,  // ❌ Jangan ini!
    children: [/* ... */]
  }
];
```

**RemoteEntryComponent sudah di-load sebagai web component oleh shell**, jadi tidak perlu dimasukkan ke routes.

---

## 🔄 Routing Behavior

### Default Route
Shell otomatis redirect ke route pertama jika remote punya `defaultRoute`:

```json
// federation.manifest.json
{
  "remoteDashboard": {
    "remoteEntry": "http://localhost:4201/remoteEntry.json",
    "defaultRoute": "overview"  // /dashboard → /dashboard/overview
  }
}
```

### Browser URL Sync
- User navigasi di remote → Browser URL update otomatis
- User back/forward browser → Remote router ikut update
- Shell navigasi ke sub-path → Remote router langsung ke path tersebut

Semuanya dihandle otomatis oleh `RemoteEntryComponent` + `SilentLocationStrategy`.

---

## 🎯 Naming Convention

Untuk konsistensi di seluruh project:

| Remote Name | Route Path | Display Name |
|---|---|---|
| `remoteDashboard` | `/dashboard` | Dashboard |
| `remoteIam` | `/iam` | IAM |
| `remoteUserManagement` | `/user-management` | User Management |

Route path diderivasi dari remote name:
- `remoteDashboard` → `/dashboard`
- `remoteUserManagement` → `/user-management` (camelCase → kebab-case)

---

## 🚀 Development

```bash
pnpm start      # Start dev server (default: localhost:4203)
pnpm build      # Build production
pnpm naming     # Show derived names from remote.config.json
```

---

## 📦 What's Included

Starter ini sudah include semua yang dibutuhkan untuk MFE:

**Core Infrastructure:**
1. **SilentLocationStrategy** - Remote router bekerja internal tanpa touch browser URL
2. **Bi-directional routing sync** - Shell dan remote selalu sinkron
3. **Auto base path detection** - Path detection dari window.location otomatis
4. **Event-based communication** - CustomEvent untuk shell↔remote sync
5. **Flattened route structure** - Routing sederhana tanpa nesting
6. **TypeScript strict mode** - Type safety maksimal

**Security & Auth:**
7. **HTTP Auth Interceptor** - Automatic JWT token injection & 401 handling
8. **Permission System** - Directives, pipes, guards, dan service untuk frontend authorization
9. **Cross-app auth** - Token management oleh shell, remote read-only

**UI Components:**
10. **danarakca-design-system** - 32+ pre-built UI components (button, form, table, modal, dll)
11. **Component Library Demo** - Live interactive demo semua komponen
12. **Theme SCSS** - Pre-configured design system theme

**Documentation & Examples:**
13. **Setup Guide** - Interactive panduan setup remote (`/setup-guide`)
14. **Permission Usage Guide** - Live examples permission directives (`/usage-guide-permission`)
15. **Component Demo** - Full catalog UI components (`/component-library-demo`)

**Tinggal clone, edit config, dan mulai coding!**
---

## ✅ Checklist Clone Remote Baru

Gunakan checklist ini untuk memastikan semua langkah sudah dilakukan:

### 1. File Configuration
- [ ] Copy folder `starter.mfe` ke `nama-remote-baru`
- [ ] Edit `remote.config.json`: Update `remoteName` dan `port`
- [ ] Edit `package.json`: Update `name`

### 2. Unique Names (Penting!)
- [ ] `remote-entry.element.ts`: Update `ELEMENT_NAME` (kebab-case)
- [ ] `remote-entry.element.ts`: Update function name (PascalCase)
- [ ] `remote-entry.element.ts`: Update `data-mfe` attribute di style loading
- [ ] `remote-entry.component.ts`: Update `selector`
- [ ] `index.ts`: Update export function name

### 3. Routes & Features
- [ ] Edit `app.routes.ts`: Define routes baru
- [ ] Buat feature components di `features/`
- [ ] **Pastikan semua navigation path RELATIF** (no prefix!)
- [ ] (Optional) Hapus demo pages jika tidak perlu:
  - `features/component-library-demo/`
  - `features/setup-guide/`
  - `features/usage-guide-permission/`
- [ ] (Optional) Update routes di `app.routes.ts` untuk remove demo routes

### 4. Shell Integration
- [ ] Tambahkan entry di `apbn.web/public/federation.manifest.json`
- [ ] Set `enableRouting: true` dan `routePath`

### 5. Testing
- [ ] `pnpm setup` berhasil
- [ ] `pnpm start` berjalan tanpa error
- [ ] Remote bisa diakses di browser standalone
- [ ] Remote bisa dimuat di shell (refresh browser)
- [ ] Navigasi internal berfungsi (klik link dalam remote)
- [ ] Browser URL sync dengan navigasi remote

---

## 🐛 Troubleshooting

### Error: "NG0912: Component ID generation collision detected"

**Penyebab:** Component selector sama dengan remote lain.

**Solusi:** Update selector di `remote-entry.component.ts`:
```typescript
selector: 'app-remote-YOUR-REMOTE-NAME-entry'
```

### Error: "NG04002: Cannot match any routes"

**Penyebab:** 
1. Path di routerLink/router.navigate masih pakai absolute path dengan prefix
2. `stripBase()` di SilentLocationStrategy tidak berfungsi

**Solusi:**
1. Cek semua `routerLink` dan `router.navigate()` di feature components
2. Pastikan path RELATIF: `/users` bukan `/iam/users`
3. Jangan edit `silent-location-strategy.ts` kecuali tahu yang dilakukan

### Remote tidak muncul di shell

**Penyebab:**
1. Port collision (port sudah dipakai remote lain)
2. Federation manifest tidak valid
3. Dev server belum running

**Solusi:**
1. Cek `lsof -ti:PORT` untuk memastikan port kosong
2. Validasi JSON di `federation.manifest.json`
3. Pastikan `pnpm start` running tanpa error

### Style/CSS tidak muncul di shell

**Penyebab:** Style loading di `remote-entry.element.ts` tidak berjalan.

**Solusi:**
1. Pastikan `data-mfe` attribute unique (tidak bentrok dengan remote lain)
2. Cek browser DevTools → Network → styles.css ter-load
3. Cek Console untuk error terkait style loading

### Navigation stuck atau loop

**Penyebab:** Feedback loop antara shell dan remote navigation events.

**Solusi:**
1. Jangan edit `remote-entry.component.ts` logic
2. Pastikan `isNavigatingFromShell` flag berfungsi
3. Cek Console untuk event loop warnings

---

## 🔧 Advanced: Naming Pattern Reference

Untuk remote dengan nama `remoteUserManagement`:

| Aspect | Convention | Example |
|--------|-----------|---------|
| `remoteName` | camelCase with `remote` prefix | `remoteUserManagement` |
| `ELEMENT_NAME` | kebab-case + `-element` | `remote-user-management-element` |
| Function name | PascalCase with `define` + `Element` | `defineRemoteUserManagementElement` |
| Component selector | kebab-case with `app-remote-` + `-entry` | `app-remote-user-management-entry` |
| Style data-mfe | kebab-case without `remote` + `-styles` | `user-management-styles` |
| Route path (shell) | kebab-case without `remote` | `/user-management` |
| Display name | Title Case without `remote` | `User Management` |

**Helper untuk derive names:**
```bash
pnpm naming  # Show all derived names dari remote.config.json
```