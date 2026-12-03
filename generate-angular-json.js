/**
 * This script generates angular.json from remote.config.json.
 * Run: node generate-angular-json.js
 *
 * This avoids manually editing angular.json when creating a new remote.
 */
const fs = require('fs');
const naming = require('./remote-naming');

const projectName = naming.kebab;
const port = naming.port;

const angularJson = {
  "$schema": "./node_modules/@angular/cli/lib/config/schema.json",
  "version": 1,
  "cli": { "packageManager": "pnpm" },
  "newProjectRoot": "projects",
  "projects": {
    [projectName]: {
      "projectType": "application",
      "schematics": {},
      "root": "",
      "sourceRoot": "src",
      "prefix": "app",
      "architect": {
        "build": {
          "builder": "@angular-architects/native-federation:build",
          "options": {},
          "configurations": {
            "production": { "target": `${projectName}:esbuild:production` },
            "development": { "target": `${projectName}:esbuild:development`, "dev": true }
          },
          "defaultConfiguration": "production"
        },
        "serve": {
          "builder": "@angular-architects/native-federation:build",
          "options": {
            "target": `${projectName}:serve-original:development`,
            "rebuildDelay": 500,
            "dev": true,
            "buildNotifications": { "enable": false },
            "cacheExternalArtifacts": false,
            "port": 0
          }
        },
        "test": {
          "builder": "@angular/build:unit-test"
        },
        "esbuild": {
          "builder": "@angular/build:application",
          "options": {
            "browser": "src/main.ts",
            "tsConfig": "tsconfig.app.json",
            "assets": [{ "glob": "**/*", "input": "public" }],
            "styles": ["src/styles.scss"],
            "polyfills": ["src/polyfills.ts", "zone.js", "es-module-shims"],
            "stylePreprocessorOptions": {
              "includePaths": ["src/styles"]
            }
          },
          "configurations": {
            "production": {
              "budgets": [
                { "type": "initial", "maximumWarning": "500kB", "maximumError": "1MB" },
                { "type": "anyComponentStyle", "maximumWarning": "12kB", "maximumError": "24kB" }
              ],
              "outputHashing": "all",
              "fileReplacements": [
                {
                  "replace": "src/environments/environment.ts",
                  "with": "src/environments/environment.prod.ts"
                }
              ]
            },
            "development": {
              "optimization": false,
              "extractLicenses": false,
              "sourceMap": true
            }
          },
          "defaultConfiguration": "production"
        },
        "serve-original": {
          "builder": "@angular/build:dev-server",
          "configurations": {
            "production": { "buildTarget": `${projectName}:esbuild:production` },
            "development": { "buildTarget": `${projectName}:esbuild:development` }
          },
          "defaultConfiguration": "development",
          "options": { "port": port }
        }
      }
    }
  }
};

fs.writeFileSync('angular.json', JSON.stringify(angularJson, null, 2) + '\n');
console.log(`✅ angular.json generated for "${projectName}" on port ${port}`);
