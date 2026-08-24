import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  KeuAlertComponent,
  KeuChipComponent,
  KeuDividerComponent,
} from '@danarakca/keu-ui';

@Component({
  selector: 'app-agent-guide',
  standalone: true,
  imports: [CommonModule, KeuAlertComponent, KeuChipComponent, KeuDividerComponent],
  templateUrl: './agent-guide.component.html',
  styleUrls: ['./agent-guide.component.scss'],
})
export class AgentGuideComponent {
  invokeAgentCode = `// Buka VS Code Chat (Ctrl+Shift+I / Cmd+Shift+I)
// Ketik @keu-ui lalu prompt-mu

@keu-ui buatkan halaman list users dengan fitur search dan delete

@keu-ui buatkan form page untuk create/edit role

@keu-ui migrate komponen ini dari nz-button ke keu-button`;

  setupCheckCode = `// 1. Install @danarakca/keu-ui
pnpm add @danarakca/keu-ui

// 2. angular.json → stylePreprocessorOptions
"includePaths": ["src/styles"]

// 3. styles.scss
@use 'index' as *;`;

  listPagePrompt = `@keu-ui buatkan halaman list "Daftar Pengguna" dengan:
- Breadcrumb: Home > Pengguna
- Page header dengan tombol "Tambah Pengguna"
- Stats row: total, aktif, nonaktif
- Filter card: search input + status dropdown
- Table dengan kolom: Nama, Email, Status, Aksi (edit, hapus)
- Modal konfirmasi hapus
- Pagination`;

  formPagePrompt = `@keu-ui buatkan form page "Tambah/Edit Pengguna" dengan:
- Breadcrumb: Home > Pengguna > Tambah
- Page header dengan judul dinamis (create vs edit mode)
- Form card dengan section "Informasi Dasar":
  - Input: nama (required), email (required, email format)
  - Select: role (required)
  - Toggle: status aktif
  - Textarea: catatan
- Form actions: tombol Batal + Simpan
- Loading state & error alert`;

  migratePrompt = `@keu-ui migrate komponen ini ke keu-ui:
[paste kode komponen yang ada]

Ubah:
- <button> → <keu-button>
- <nz-table> → <keu-table>
- hardcoded colors → SCSS tokens
- constructor DI → inject()
- BehaviorSubject → signal()`;

  decisionPrompt = `@keu-ui saya butuh [deskripsi UI yang diinginkan].
Komponen keu-ui apa yang harus saya pakai?`;

  scssTokenExample = `// Di component SCSS
@use 'tokens' as *;   // Hanya design tokens
@use 'mixins' as *;   // Tokens + mixins
@use 'index' as *;    // Semua (tokens, mixins, layout classes)

.my-card {
  background: $bg-card;
  border: 1px solid $color-border;
  border-radius: $radius-md;
  box-shadow: $shadow-card;

  h2 { color: $keu-navy; }

  .primary-action {
    background: $keu-blue;
    color: white;
  }
}`;

  listPageStructureCode = `// Signals (bukan BehaviorSubject)
items = signal<Item[]>([]);
loading = signal(false);
total = signal(0);
pageIndex = signal(1);
pageSize = signal(10);

// Filters
searchValue = '';
statusFilter = '';

// Modal
showDeleteModal = false;
selectedItem: Item | null = null;`;

  formPageCode = `form = new FormGroup({
  name: new FormControl('', [Validators.required]),
  email: new FormControl('', [Validators.required, Validators.email]),
  role: new FormControl('', [Validators.required]),
  active: new FormControl(true),
});

// Field state helper — otomatis dibuat agent
fieldState(name: string): 'default' | 'error' {
  const ctrl = this.form.get(name);
  return ctrl?.invalid && ctrl?.touched ? 'error' : 'default';
}

fieldError(name: string): string {
  const ctrl = this.form.get(name);
  if (ctrl?.hasError('required')) return 'Wajib diisi';
  if (ctrl?.hasError('email')) return 'Format email tidak valid';
  return '';
}`;

  prohibitedPatterns = [
    { wrong: '<button class="btn-primary">', correct: '<keu-button variant="primary">' },
    { wrong: '<nz-button nzType="primary">', correct: '<keu-button variant="primary">' },
    { wrong: '<nz-table>', correct: '<keu-table [columns]="..." [data]="...">' },
    { wrong: '<div class="modal">', correct: '<keu-modal [visible]="...">' },
    { wrong: 'color: #275EA8', correct: 'color: $keu-blue' },
    { wrong: 'border-radius: 8px', correct: 'border-radius: $radius-md' },
    { wrong: 'constructor(private svc: Svc)', correct: 'private readonly svc = inject(Svc)' },
    { wrong: 'new BehaviorSubject([])', correct: 'signal([])' },
  ];

  componentMatrix = [
    { need: 'Button (aksi apapun)', component: 'keu-button', import: 'KeuButtonComponent' },
    { need: 'Text link', component: 'keu-link', import: 'KeuLinkComponent' },
    { need: 'Text input', component: 'keu-input', import: 'KeuInputComponent' },
    { need: 'Textarea', component: 'keu-textarea', import: 'KeuTextareaComponent' },
    { need: 'Dropdown + search', component: 'keu-dropdown', import: 'KeuDropdownComponent' },
    { need: 'Native select', component: 'keu-select', import: 'KeuSelectComponent' },
    { need: 'Hierarchical select', component: 'keu-tree-select', import: 'KeuTreeSelectComponent' },
    { need: 'Tabel data', component: 'keu-table', import: 'KeuTableComponent' },
    { need: 'Modal/dialog', component: 'keu-modal', import: 'KeuModalComponent' },
    { need: 'Status label/tag', component: 'keu-chip', import: 'KeuChipComponent' },
    { need: 'Alert/notifikasi', component: 'keu-alert', import: 'KeuAlertComponent' },
    { need: 'Breadcrumb', component: 'keu-breadcrumb', import: 'KeuBreadcrumbComponent' },
    { need: 'Tab navigasi', component: 'keu-tabs', import: 'KeuTabsComponent' },
    { need: 'Pagination', component: 'keu-pagination', import: 'KeuPaginationComponent' },
    { need: 'Date picker', component: 'keu-datepicker', import: 'KeuDatepickerComponent' },
    { need: 'Toggle switch', component: 'keu-toggle', import: 'KeuToggleComponent' },
    { need: 'Checkbox', component: 'keu-checkbox', import: 'KeuCheckboxComponent' },
    { need: 'Radio button', component: 'keu-radio', import: 'KeuRadioComponent' },
    { need: 'Icon (Tabler Icons)', component: 'keu-icon', import: 'KeuIconComponent' },
    { need: 'Avatar user', component: 'keu-avatar', import: 'KeuAvatarComponent' },
    { need: 'Progress bar', component: 'keu-progress-bar', import: 'KeuProgressBarComponent' },
  ];

  scrollToSection(sectionId: string): void {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}
