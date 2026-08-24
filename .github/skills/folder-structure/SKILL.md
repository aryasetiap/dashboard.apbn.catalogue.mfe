---
name: folder-structure
description: "Generate correct Angular MFE folder structure following Satu APBN conventions. Use for: membuat fitur baru, setup domain baru, menentukan di mana file harus diletakkan, membuat service/model/component baru, menanyakan struktur folder. Triggers: 'buat fitur', 'tambah domain', 'di mana saya taruh', 'struktur folder', 'folder mana', 'create feature', 'new feature', 'add service', 'add model'."
---

# Folder Structure Skill

Struktur folder standar untuk semua Angular MFE di Satu APBN platform.  
Ikuti panduan ini **setiap kali** membuat fitur, domain, atau file baru.

---

## Struktur Lengkap MFE

```
src/
├── app/
│   ├── app.component.ts           ← Root component (minimal — hanya <router-outlet>)
│   ├── app.config.ts              ← provideRouter, provideHttpClient, provideNzIcons, dll
│   ├── app.routes.ts              ← Semua route (flat, lazy loadComponent)
│   │
│   ├── core/                      ← Singleton, app-wide — JANGAN diimpor per fitur
│   │   ├── auth/
│   │   │   └── shell-auth-context.ts   ← Baca JWT/permissions dari window (dari shell)
│   │   ├── interceptors/
│   │   │   └── auth.interceptor.ts     ← Inject Authorization header ke setiap request
│   │   ├── models/                     ← Model yang DIPAKAI LEBIH DARI SATU domain
│   │   │   ├── api-response.model.ts   ← ApiResponse<T>, PagedResult<T>
│   │   │   └── {shared}.model.ts
│   │   ├── permissions/
│   │   │   ├── permission.service.ts
│   │   │   ├── permission.guard.ts
│   │   │   ├── permission.pipe.ts
│   │   │   ├── has-permission.directive.ts
│   │   │   ├── has-any-permission.directive.ts
│   │   │   └── index.ts
│   │   ├── remote-entry/               ← Jangan diubah — boilerplate federation
│   │   │   ├── remote-entry.component.ts
│   │   │   ├── remote-entry.element.ts
│   │   │   ├── silent-location-strategy.ts
│   │   │   └── index.ts
│   │   └── services/                   ← Service yang DIPAKAI LEBIH DARI SATU domain
│   │       └── {shared}-api.service.ts
│   │
│   └── features/                  ← Satu subfolder per domain bisnis
│       └── {domain}/
│           ├── {domain}-list/          ← Page: daftar entitas
│           │   ├── {domain}-list.component.ts
│           │   ├── {domain}-list.component.html
│           │   └── {domain}-list.component.scss
│           ├── {domain}-detail/        ← Page: detail entitas
│           │   ├── {domain}-detail.component.ts
│           │   ├── {domain}-detail.component.html
│           │   └── {domain}-detail.component.scss
│           ├── components/             ← Sub-komponen yang HANYA dipakai domain ini
│           │   └── {name}/
│           │       ├── {name}.component.ts
│           │       ├── {name}.component.html
│           │       └── {name}.component.scss
│           ├── models/                 ← Model KHUSUS domain ini
│           │   └── {domain}.model.ts
│           └── services/              ← Service KHUSUS domain ini
│               └── {domain}.service.ts
│
├── environments/
│   ├── environment.ts             ← { apiUrl: '', production: false }
│   └── environment.prod.ts        ← { apiUrl: 'https://...', production: true }
│
├── runtime/
│   └── load-runtime-env.ts        ← Load env.js dari shell (apiUrl runtime injection)
│
├── styles/
│   ├── _tokens.scss               ← Design tokens ($keu-navy, $spacing-md, dll)
│   ├── _mixins.scss               ← Reusable mixins
│   ├── _animations.scss           ← Keyframes & transitions
│   └── index.scss                 ← @forward semua → diimpor via @use 'index' as *
│
├── bootstrap.ts                   ← Bootstrap Angular app + define custom element
├── main.ts                        ← Load federation manifest, import bootstrap
├── polyfills.ts
├── styles.scss                    ← Global styles (hanya @use 'styles/index' as *)
└── index.html
```

---

## Aturan Penempatan File

### Kapan Taruh di `core/`?

| Kondisi | Aksi |
|---------|------|
| Dipakai oleh **≥ 2 domain** | Taruh di `core/services/` atau `core/models/` |
| Hanya dipakai oleh **1 domain** | Taruh di `features/{domain}/services/` atau `models/` |
| Auth / interceptor / permission | Selalu di `core/` |

### Kapan Buat `components/` di dalam Feature?

Buat sub-folder `components/` jika ada komponen yang:
- **Reusable** dalam satu domain (misalnya modal form yang dipanggil dari list dan detail)
- **Terpisah** dari page utama (bukan inline di template)

Jika komponen hanya dipakai di satu page → cukup inline atau buat file di folder page yang sama.

### Dua Pola Feature (Flat vs Pages)

**Pola A — Flat** (domain sederhana, ≤ 3 pages):
```
features/
└── loan/
    ├── loan-list/
    ├── loan-detail/
    └── subloan-detail/
```

**Pola B — Pages + Components** (domain kompleks, ada sub-komponen):
```
features/
└── creditor-endpoint/
    ├── pages/
    │   ├── creditor-list/
    │   ├── endpoint-management/
    │   └── mapping-management/
    └── components/
        └── creditor-form-modal/
```

Pilih **Pola A** untuk domain baru. Migrasikan ke **Pola B** hanya jika ada komponen reusable.

---

## Naming Conventions

| Jenis File | Convention | Contoh |
|-----------|-----------|--------|
| Component | `{kebab-case}.component.ts` | `loan-list.component.ts` |
| Service | `{kebab-case}.service.ts` atau `{kebab-case}-api.service.ts` | `loan-api.service.ts` |
| Model | `{kebab-case}.model.ts` | `loan.model.ts` |
| Guard | `{kebab-case}.guard.ts` | `permission.guard.ts` |
| Pipe | `{kebab-case}.pipe.ts` | `permission.pipe.ts` |
| Directive | `{kebab-case}.directive.ts` | `has-permission.directive.ts` |
| Interceptor | `{kebab-case}.interceptor.ts` | `auth.interceptor.ts` |
| Selector | `app-{kebab-case}` | `app-loan-list` |
| Folder | `kebab-case` | `loan-detail/`, `creditor-endpoint/` |

---

## Routing Pattern (app.routes.ts)

**Selalu** gunakan `loadComponent` (lazy) dan **flat routes** (no nested children).

```typescript
// app.routes.ts
import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'loan', pathMatch: 'full' },

  // ✅ Flat — lazy loadComponent
  {
    path: 'loan',
    loadComponent: () =>
      import('./features/loan/loan-list/loan-list.component').then(
        (m) => m.LoanListComponent
      ),
  },
  {
    path: 'loan/:uuid',
    loadComponent: () =>
      import('./features/loan/loan-detail/loan-detail.component').then(
        (m) => m.LoanDetailComponent
      ),
  },
  {
    path: 'loan/:loanUuid/subloan/:subloanUuid',
    loadComponent: () =>
      import('./features/loan/subloan-detail/subloan-detail.component').then(
        (m) => m.SubloanDetailComponent
      ),
  },
];
```

**DILARANG:**
```typescript
// ❌ Nested children — JANGAN dilakukan di remote MFE
{
  path: 'loan',
  component: LoanShellComponent,
  children: [
    { path: 'list', component: LoanListComponent },
    { path: ':uuid', component: LoanDetailComponent },
  ]
}
```

---

## Model Pattern

### Shared model di `core/models/api-response.model.ts`

```typescript
// WAJIB ADA — template standar response backend
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors: unknown;
  timestamp: string;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
}
```

### Domain model di `features/{domain}/models/{domain}.model.ts`

```typescript
// features/loan/models/loan.model.ts
export interface Loan {
  uuid: string;
  loanNumber: string;
  debtorName: string;
  principalAmount: number;
  status: 'active' | 'expiring' | 'closed';
  startDate: string;   // ISO date string "YYYY-MM-DD"
  endDate: string;
}

export interface LoanQueryParams {
  pageNumber: number;
  pageSize: number;
  searchText?: string;
  status?: string;
  sortField?: string;
  sortDirection?: 'asc' | 'desc';
}
```

---

## Service Pattern

### Singleton API service di `core/services/`

```typescript
// core/services/loan-api.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { ApiResponse, PagedResult } from '../models/api-response.model';
import { Loan, LoanQueryParams } from '../../features/loan/models/loan.model';

@Injectable({ providedIn: 'root' })
export class LoanApiService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  getAll(params: LoanQueryParams): Observable<PagedResult<Loan>> {
    let qp = new HttpParams()
      .set('pageNumber', params.pageNumber)
      .set('pageSize', params.pageSize);
    if (params.searchText?.trim()) qp = qp.set('searchText', params.searchText.trim());
    if (params.status) qp = qp.set('status', params.status);

    return this.http
      .get<ApiResponse<PagedResult<Loan>>>(`${this.base}/api/Loan`, { params: qp })
      .pipe(map((r) => r.data));
  }

  getByUuid(uuid: string): Observable<Loan> {
    return this.http
      .get<ApiResponse<Loan>>(`${this.base}/api/Loan/${uuid}`)
      .pipe(map((r) => r.data));
  }
}
```

### Feature-local service di `features/{domain}/services/`

Gunakan jika service **tidak** dipakai domain lain:
```typescript
// features/wilker/services/wilker.service.ts
@Injectable({ providedIn: 'root' })
export class WilkerService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  getAll(page: number, size: number): Observable<PagedResult<Wilker>> { ... }
  create(body: CreateWilkerDto): Observable<Wilker> { ... }
  update(id: string, body: UpdateWilkerDto): Observable<Wilker> { ... }
  delete(id: string): Observable<void> { ... }
}
```

---

## Styles Pattern

### Import di setiap component `.scss`

```scss
// ✅ WAJIB — selalu ini, bukan @use '_tokens' atau @import
@use 'index' as *;

.page-header {
  padding: $spacing-xl $spacing-lg;
  background: $keu-navy;
  color: white;
}

.card {
  background: $bg-surface;
  border-radius: $radius-xl;
  box-shadow: $shadow-card;
  padding: $spacing-lg;
}
```

### `angular.json` wajib punya:

```json
"stylePreprocessorOptions": {
  "includePaths": ["src/styles"]
}
```

---

## Checklist — Fitur Baru

Setiap kali membuat domain/fitur baru, pastikan:

- [ ] Folder `features/{domain}/` dibuat dengan subfolder yang sesuai
- [ ] Model domain ada di `features/{domain}/models/{domain}.model.ts`
- [ ] Service: di `core/services/` jika shared, di `features/{domain}/services/` jika lokal
- [ ] Route ditambahkan di `app.routes.ts` dengan `loadComponent` (lazy)
- [ ] Route path menggunakan **kebab-case** dan **relatif** (tanpa leading slash)
- [ ] Semua SCSS menggunakan `@use 'index' as *` — zero hardcoded colors
- [ ] Component standalone, `imports` hanya yang dipakai
- [ ] State menggunakan `signal()` — tidak ada `BehaviorSubject` atau `@Input`/`@Output` untuk state management

---

## Anti-Patterns — JANGAN Dilakukan

| ❌ Anti-Pattern | ✅ Pola Benar |
|----------------|--------------|
| `SharedModule` yang mengimpor semua | Import individual per component |
| `BehaviorSubject` untuk state | `signal()` + `computed()` |
| `@Input()` / `@Output()` untuk state global | `inject(Service)` + signals |
| Satu folder `pages/` di root app | Satu folder per domain di `features/` |
| Model dalam folder terpisah di root | Model di `core/models/` atau `features/{domain}/models/` |
| Route dengan children/nested | Flat routes di `app.routes.ts` |
| `environment.apiUrl` hardcoded string | Gunakan `environment.ts` + runtime injection |
| Konstruktor DI: `constructor(private svc: Svc)` | `private readonly svc = inject(Svc)` |
