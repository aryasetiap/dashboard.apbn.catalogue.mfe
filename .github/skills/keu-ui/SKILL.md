---
name: keu-ui
description: "Build Angular UI pages and components using @danarakca/keu-ui. Use for: creating list pages, form pages, detail pages, CRUD features, modal dialogs, data tables, dashboard layouts. Also use when migrating from raw HTML, ng-zorro, or PrimeNG to keu-ui components. Triggers: 'buat halaman', 'buat form', 'buat tabel', 'tambah modal', 'build page', 'create component', 'list page', 'form page', 'CRUD'."
---

# KEU UI Build Skill

Build Angular frontend features using **`@danarakca/keu-ui`** — the only component library in this project.

## When to Use

- Creating new pages (list, form, detail, dashboard)
- Adding a modal, table, or form to existing component
- Migrating raw HTML / ng-zorro / PrimeNG to keu-ui
- Building CRUD features end-to-end

## Procedure

### 1. Plan the Component

Identify required UI elements and map each to a `keu-ui` component using the **Component Decision Matrix** below.

### 2. Scaffold the Component

```typescript
import { Component, inject, signal, computed } from '@angular/core';
import { KeuButtonComponent, KeuTableComponent, KeuModalComponent } from '@danarakca/keu-ui';

@Component({
  selector: 'app-feature',
  standalone: true,
  imports: [
    KeuButtonComponent,
    // ... only what's used
  ],
  templateUrl: './feature.component.html',
  styleUrl: './feature.component.scss',
})
export class FeatureComponent {
  private readonly svc = inject(FeatureService);

  items = signal<Item[]>([]);
  loading = signal(false);
}
```

### 3. Build the Template

Map every UI element to a `keu-ui` component. **Zero** raw HTML buttons, tables, or modals.

### 4. Apply SCSS Tokens

```scss
@use 'index' as *;  // ← ALWAYS this, never @use 'tokens'

.my-section {
  padding: $spacing-lg;
  background: $keu-surface;
  border-radius: $radius-md;
  box-shadow: $shadow-sm;
}
```

### 5. Wire Data & Events

Use signals for all reactive state. Use `KeuToastService` for feedback.

---

## Component Decision Matrix

| UI Need | Component | Import |
|---------|-----------|--------|
| Button (any action) | `<keu-button>` | `KeuButtonComponent` |
| Text link | `<keu-link>` | `KeuLinkComponent` |
| Button group | `<keu-button-group>` | `KeuButtonGroupComponent` |
| Text input | `<keu-input>` | `KeuInputComponent` |
| Textarea | `<keu-textarea>` | `KeuTextareaComponent` |
| Native select | `<keu-select>` | `KeuSelectComponent` |
| Searchable dropdown | `<keu-dropdown>` | `KeuDropdownComponent` |
| Autocomplete | `<keu-autocomplete>` | `KeuAutocompleteComponent` |
| Rich text editor | `<keu-richtext>` | `KeuRichtextComponent` |
| Checkbox | `<keu-checkbox>` | `KeuCheckboxComponent` |
| Radio | `<keu-radio>` | `KeuRadioComponent` |
| Toggle | `<keu-toggle>` | `KeuToggleComponent` |
| Date picker | `<keu-datepicker>` | `KeuDatepickerComponent` |
| Data table | `<keu-table>` | `KeuTableComponent` |
| Tag / status label | `<keu-chip>` | `KeuChipComponent` |
| Alert | `<keu-alert>` | `KeuAlertComponent` |
| Badge (count) | `<keu-badge>` | `KeuBadgeComponent` |
| User avatar | `<keu-avatar>` | `KeuAvatarComponent` |
| Modal / dialog | `<keu-modal>` | `KeuModalComponent` |
| Sidebar panel | `<keu-sidebar>` | `KeuSidebarComponent` |
| Tabs navigation | `<keu-tabs>` | `KeuTabsComponent` |
| Breadcrumb | `<keu-breadcrumb>` | `KeuBreadcrumbComponent` |
| Pagination | `<keu-pagination>` | `KeuPaginationComponent` |
| Tooltip | `<keu-tooltip>` | `KeuTooltipComponent` |
| Progress bar | `<keu-progress-bar>` | `KeuProgressBarComponent` |
| Progress circle | `<keu-progress-circle>` | `KeuProgressCircleComponent` |
| Divider | `<keu-divider>` | `KeuDividerComponent` |
| SVG icon | `<keu-icon>` | `KeuIconComponent` |
| Card container | `<keu-card>` | `KeuCardComponent` |
| Grid container | `<div keuContainer>` | `KeuContainerDirective` |
| Grid row | `<div keuRow>` | `KeuRowDirective` |
| Grid col | `<div [keuCol]="6">` | `KeuColDirective` |

---

## Key Component Snippets

### List Page Pattern (Table + Toolbar)

```html
<div class="page-header">
  <keu-breadcrumb [items]="breadcrumbs" separator="chevron"></keu-breadcrumb>
  <h2>Page Title</h2>
</div>

<keu-card>
  <div class="toolbar">
    <keu-input [(ngModel)]="search" leadingIcon="search" placeholder="Cari..."></keu-input>
    <keu-button variant="primary" leadingIcon="plus" (clicked)="openCreate()">Tambah</keu-button>
  </div>

  <keu-table
    [columns]="columns"
    [data]="items()"
    [loading]="loading()"
    [paginated]="true"
    [pageSize]="10"
    [currentPage]="page()"
    (pageChange)="onPageChange($event)"
  >
    <ng-template *keuCell="'status'" let-row>
      <keu-chip [variant]="row.active ? 'success' : 'danger'" size="sm">
        {{ row.active ? 'Aktif' : 'Nonaktif' }}
      </keu-chip>
    </ng-template>
    <ng-template *keuCell="'actions'" let-row>
      <keu-button variant="ghost" size="xs" iconOnly leadingIcon="edit" (clicked)="edit(row)"></keu-button>
      <keu-button variant="ghost" size="xs" iconOnly leadingIcon="trash" (clicked)="delete(row)"></keu-button>
    </ng-template>
  </keu-table>
</keu-card>
```

### Form Page Pattern

```html
<keu-card>
  <form (ngSubmit)="onSubmit()">
    <keu-input [(ngModel)]="form.name" name="name" label="Nama" [required]="true"></keu-input>
    <keu-select [(ngModel)]="form.status" name="status" label="Status" [options]="statusOptions"></keu-select>
    <keu-datepicker [(ngModel)]="form.date" name="date" label="Tanggal"></keu-datepicker>

    <div class="form-actions">
      <keu-button variant="neutral-outline" type="button" (clicked)="cancel()">Batal</keu-button>
      <keu-button variant="primary" type="submit" [loading]="saving()">Simpan</keu-button>
    </div>
  </form>
</keu-card>
```

### Confirm Delete Modal

```html
<keu-modal
  [visible]="showDeleteModal()"
  variant="dialog"
  icon="warning"
  title="Hapus Data"
  description="Tindakan ini tidak dapat dibatalkan."
  confirmText="Hapus"
  cancelText="Batal"
  (visibleChange)="showDeleteModal.set($event)"
  (confirm)="confirmDelete()"
  (cancel)="showDeleteModal.set(false)"
></keu-modal>
```

### Toast Feedback

```typescript
private readonly toast = inject(KeuToastService);

onSuccess() { this.toast.success('Data berhasil disimpan'); }
onError(err: unknown) { this.toast.error('Gagal menyimpan data'); }
```

---

## Prohibited Patterns — NEVER Do These

| ❌ | ✅ |
|---|---|
| `<button class="btn">` | `<keu-button variant="primary">` |
| `<table>`, `<nz-table>` | `<keu-table>` |
| `<div class="modal">`, `<nz-modal>` | `<keu-modal>` |
| `<nz-icon>`, `<i class="icon">` | `<keu-icon name="...">` |
| `<nz-tag>` | `<keu-chip>` |
| `NzMessageService.success(...)` | `KeuToastService.success(...)` |
| `color: #275EA8` | `color: $keu-blue` |
| `padding: 16px` | `padding: $spacing-md` |
| `constructor(private svc: Svc)` | `svc = inject(Svc)` |
| `BehaviorSubject<T>` for UI state | `signal<T>()` |
| `@use 'tokens' as *` | `@use 'index' as *` |

---

## Full API Reference

See [`keu-ui.agent.md`](.github/agents/keu-ui.agent.md) for the complete component API reference (all inputs, outputs, variants, sizes).
