# Dashboard APBN Catalogue MFE — Copilot Instructions

This is a **remote MFE** in the Satu APBN microfrontend platform (Native Federation, Angular 21+).

## UI Components — NON-NEGOTIABLE

**ALWAYS use `@danarakca/keu-ui`**. This is the ONE and ONLY component library for this project.

| ❌ DILARANG | ✅ WAJIB |
|-------------|---------|
| `<button>`, `<a>` raw | `<keu-button>`, `<keu-link>` |
| `<nz-table>`, raw table HTML | `<keu-table [columns]="..." [data]="...">` |
| `<nz-modal>`, custom modal | `<keu-modal [visible]="...">` |
| `<nz-icon>`, `<span nz-icon>` | `<keu-icon name="...">` |
| `<nz-tag>` | `<keu-chip>` |
| `NzMessageService` | `KeuToastService` |
| Hardcode warna: `color: #275EA8` | Token: `color: $keu-blue` |
| Hardcode spacing: `padding: 8px` | Token: `padding: $spacing-sm` |

All components imported from: `import { ... } from '@danarakca/keu-ui';`

For the full component catalog and API, use the `@keu-ui` agent or load the `/keu-ui` skill.

## Angular Patterns (Mandatory)

```typescript
// ✅ Standalone components only
@Component({ standalone: true, imports: [...] })

// ✅ inject() — not constructor DI
private readonly svc = inject(MyService);

// ✅ Signals for reactivity
items = signal<Item[]>([]);
count = computed(() => this.items().length);

// ✅ SCSS via index (not tokens directly)
// @use 'index' as *;
```

## SCSS

- Import: `@use 'index' as *;` (NOT `@use 'tokens' as *`)
- Never hardcode colors, radii, shadows, or spacing — use `$keu-*` / `$radius-*` / `$spacing-*` tokens
- `angular.json` must have `stylePreprocessorOptions.includePaths: ["src/styles"]`

## MFE-Specific Rules

- Routes: **flat**, **relative paths** only — no nested children, no absolute URLs
- Remote must expose `./web-components` module via federation config
- Use `pnpm` exclusively — never `npm` or `yarn`

## Reference Docs

- Component API: [`keu-ui.agent.md`](.github/agents/keu-ui.agent.md)
- Skill (on-demand): type `/keu-ui` in Copilot Chat
- Full architecture: [`README.md`](README.md)
