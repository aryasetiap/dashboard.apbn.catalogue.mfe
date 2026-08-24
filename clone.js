#!/usr/bin/env node
/**
 * Clone starter.mfe into a new remote MFE — one command, zero manual edits.
 *
 * Usage:
 *   node clone.js <remoteName> <port>
 *
 * Example:
 *   node clone.js remoteMyFeature 4205
 *   → Creates ../my-feature.mfe/ with all names updated
 *
 * What it does:
 *   1. Copy starter.mfe → {feature}.mfe
 *   2. Update remote.config.json + package.json
 *   3. Replace all unique names in 3 remote-entry files
 *   4. Clean up starter-specific files (clone.js, demo features)
 *   5. Run pnpm setup (generate angular.json + install deps)
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// ─── Parse arguments ────────────────────────────────────────

const [, , remoteName, portStr] = process.argv;

if (!remoteName || !portStr) {
  console.log(`
  Usage:  node clone.js <remoteName> <port>

  Example:
    node clone.js remoteMyFeature 4205
    node clone.js remoteKeuanganDaerah 4206

  Arguments:
    remoteName   camelCase with 'remote' prefix (e.g., remoteMyFeature)
    port         Unique port number (avoid: 4200-4203 already used)
  `);
  process.exit(1);
}

if (!/^remote[A-Z]/.test(remoteName)) {
  console.error(
    `\n  ❌ remoteName must start with 'remote' + uppercase letter.` +
    `\n     Example: remoteMyFeature, remoteKeuanganDaerah\n`,
  );
  process.exit(1);
}

const port = parseInt(portStr, 10);
if (isNaN(port) || port < 1024 || port > 65535) {
  console.error(`\n  ❌ Port must be between 1024 and 65535.\n`);
  process.exit(1);
}

// ─── Derive ALL names from remoteName ───────────────────────

function toKebab(str) {
  return str
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .replace(/([a-zA-Z])(\d)/g, '$1-$2')
    .toLowerCase();
}

const feature = toKebab(remoteName).replace(/^remote-/, ''); // my-feature
const featurePascal = remoteName.replace(/^remote/, '');      // MyFeature
const folderName = `${feature}.mfe`;                          // my-feature.mfe
// camelCase for JS/TS variables (e.g., "myFeature")
const camelFeature = remoteName.charAt(6).toLowerCase() + remoteName.slice(7);
// SCREAMING_SNAKE_CASE for shell env vars (e.g., "MY_FEATURE")
const snakeFeature = feature.replace(/-/g, '_').toUpperCase();

// ─── Validate ───────────────────────────────────────────────

const starterDir = __dirname;
const parentDir = path.dirname(starterDir);
const targetDir = path.join(parentDir, folderName);

if (fs.existsSync(targetDir)) {
  console.error(`\n  ❌ Folder already exists: ${folderName}/\n`);
  process.exit(1);
}

// ─── Show plan ──────────────────────────────────────────────

const elementName = `remote-${feature}-element`;
const defineFunction = `define${remoteName.charAt(0).toUpperCase() + remoteName.slice(1)}Element`;
const selector = `app-remote-${feature}-entry`;
const dataMfe = `${feature}-styles`;

console.log(`
  ┌──────────────────────────────────────────────────────┐
  │  🚀  Clone Starter MFE                              │
  ├──────────────────────────────────────────────────────┤
  │  remoteName       ${remoteName.padEnd(35)}│
  │  port             ${String(port).padEnd(35)}│
  │  folder           ${folderName.padEnd(35)}│
  │  elementName      ${elementName.padEnd(35)}│
  │  defineFunction   ${defineFunction.padEnd(35)}│
  │  selector         ${selector.padEnd(35)}│
  │  data-mfe         ${dataMfe.padEnd(35)}│
  │  routePath        ${feature.padEnd(35)}│
  └──────────────────────────────────────────────────────┘
`);

// ─── Step 1: Copy folder ────────────────────────────────────

function copyDirSync(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (entry.isDirectory() && ['node_modules', 'dist', '.angular', '.git'].includes(entry.name)) {
      continue;
    }
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirSync(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

console.log(`  📁 Copying starter.mfe → ${folderName}...`);
copyDirSync(starterDir, targetDir);

// Ensure AI guidance assets are always present in cloned project.
// Some environments may skip hidden folders during copy operations.
const aiRequiredFiles = [
  '.github/agents/keu-ui.agent.md',
  '.github/skills/keu-ui/SKILL.md',
  '.github/copilot-instructions.md',
];

for (const rel of aiRequiredFiles) {
  const srcPath = path.join(starterDir, rel);
  const destPath = path.join(targetDir, rel);
  if (!fs.existsSync(srcPath)) {
    console.warn(`     ⚠️  Missing in starter template: ${rel}`);
    continue;
  }
  if (!fs.existsSync(destPath)) {
    fs.mkdirSync(path.dirname(destPath), { recursive: true });
    fs.copyFileSync(srcPath, destPath);
    console.log(`     ✅ Restored AI file: ${rel}`);
  }
}

// ─── Step 2: Update remote.config.json ──────────────────────

console.log('  📝 Writing remote.config.json...');
fs.writeFileSync(
  path.join(targetDir, 'remote.config.json'),
  JSON.stringify({ remoteName, port }, null, 2) + '\n',
);

// ─── Step 3: Update package.json ────────────────────────────

console.log('  📝 Updating package.json...');
const pkgPath = path.join(targetDir, 'package.json');
const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
pkg.name = folderName;
// Remove clone script from new project's package.json
delete pkg.scripts.clone;
fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');

// ─── Step 4: Replace unique names in remote-entry files ─────

console.log('  🔄 Replacing unique names...');

const filesToPatch = [
  'src/app/core/remote-entry/remote-entry.element.ts',
  'src/app/core/remote-entry/remote-entry.component.ts',
  'src/app/core/remote-entry/index.ts',
];

for (const rel of filesToPatch) {
  const filePath = path.join(targetDir, rel);
  if (!fs.existsSync(filePath)) {
    console.warn(`     ⚠️  Not found: ${rel}`);
    continue;
  }
  const original = fs.readFileSync(filePath, 'utf8');
  // Two case-sensitive replacements handle ALL hardcoded values:
  //   "Starter" → featurePascal  (function names, display text)
  //   "starter" → feature        (element names, selectors, data-mfe)
  const patched = original
    .replaceAll('Starter', featurePascal)
    .replaceAll('starter', feature);

  if (patched !== original) {
    fs.writeFileSync(filePath, patched);
    console.log(`     ✅ ${rel}`);
  }
}

// ─── Step 4b: Patch deployment & environment files ──────────

console.log('  🔄 Patching deployment & environment files...');

const deployFilesToPatch = [
  'src/environments/environment.ts',
  'src/environments/environment.prod.ts',
  'deployment/env.template.js',
  'deployment/docker-entrypoint.sh',
  'Dockerfile',
];

for (const rel of deployFilesToPatch) {
  const filePath = path.join(targetDir, rel);
  if (!fs.existsSync(filePath)) {
    console.warn(`     ⚠️  Not found: ${rel}`);
    continue;
  }
  const original = fs.readFileSync(filePath, 'utf8');
  // Order matters: replace compound tokens before simple ones
  const patched = original
    .replaceAll('starterApiUrl', `${camelFeature}ApiUrl`)      // JS/TS vars
    .replaceAll('STARTER_API_URL', `${snakeFeature}_API_URL`)  // shell vars
    .replaceAll('Starter', featurePascal)                      // display text
    .replaceAll('remote-starter', `remote-${feature}`);        // Dockerfile path

  if (patched !== original) {
    fs.writeFileSync(filePath, patched);
    console.log(`     ✅ ${rel}`);
  }
}

// ─── Step 5: Clean up starter-specific files ────────────────

console.log('  🧹 Removing starter-specific files...');

for (const file of ['clone.js', 'CLONE_GUIDE.md']) {
  const p = path.join(targetDir, file);
  if (fs.existsSync(p)) {
    fs.unlinkSync(p);
    console.log(`     🗑️  Removed ${file}`);
  }
}

console.log('  🤖 Verifying AI guidance files...');
for (const rel of aiRequiredFiles) {
  const p = path.join(targetDir, rel);
  if (fs.existsSync(p)) {
    console.log(`     ✅ ${rel}`);
  } else {
    console.warn(`     ⚠️  Missing after clone: ${rel}`);
  }
}

// Remove all demo features
const featuresDir = path.join(targetDir, 'src/app/features');
for (const demo of ['setup-guide', 'usage-guide-permission', 'component-library-demo', 'agent-guide']) {
  const p = path.join(featuresDir, demo);
  if (fs.existsSync(p)) {
    fs.rmSync(p, { recursive: true });
    console.log(`     🗑️  Removed features/${demo}/`);
  }
}

// Reset app.routes.ts to clean starting point
const routesPath = path.join(targetDir, 'src/app/app.routes.ts');
if (fs.existsSync(routesPath)) {
  fs.writeFileSync(
    routesPath,
    `import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'overview', pathMatch: 'full' },
  // Add your feature routes here:
  // {
  //   path: 'overview',
  //   loadComponent: () =>
  //     import('./features/overview/overview.component').then(m => m.OverviewComponent),
  // },
];
`,
  );
  console.log('     ✅ Reset app.routes.ts');
}

// ─── Step 6: Run pnpm run setup ─────────────────────────────
// Note: must use "pnpm run setup" (not "pnpm setup") because
// "pnpm setup" is a built-in pnpm command for corepack.

console.log(`\n  📦 Running pnpm run setup in ${folderName}...\n`);
try {
  execSync('pnpm run setup', { cwd: targetDir, stdio: 'inherit' });
} catch {
  console.warn(
    `\n  ⚠️  pnpm setup failed. Run manually:\n` +
    `      cd ../${folderName} && pnpm setup\n`,
  );
}

// ─── Done ───────────────────────────────────────────────────

console.log(`
  ─────────────────────────────────────────
  ✅ Done! Created: ${folderName}/

  Next steps:
    1.  cd ../${folderName} && pnpm start
    2.  Register di IAM Database (via IAM Admin UI atau SQL):
          Key:           ${feature}
          Remote Name:   ${remoteName}
          Remote Entry:  http://localhost:${port}/remoteEntry.json
    3.  Hard refresh shell (Cmd+Shift+R)
    4.  Open http://localhost:4200/${feature}
`);
