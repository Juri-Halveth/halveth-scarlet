import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const expectedVersions = new Map([
  ['@electron/packager', '20.3.0'],
  ['@electron/universal', '3.0.6'],
  ['@electron/osx-sign', '2.7.1'],
  ['plist', '5.0.1'],
]);

for (const [name, expected] of expectedVersions) {
  const packageFile = resolve(root, 'node_modules', name, 'package.json');
  const actual = JSON.parse(await readFile(packageFile, 'utf8')).version;
  if (actual !== expected) {
    throw new Error(`${name}: expected ${expected}, found ${actual}`);
  }
}

const paths = [
  '@electron/packager/dist/icon-composer.js',
  '@electron/packager/dist/mac.js',
  '@electron/universal/dist/index.js',
  '@electron/osx-sign/dist/sign.js',
  '@electron/osx-sign/dist/util-entitlements.js',
  '@electron/osx-sign/dist/util-provisioning-profiles.js',
  '@electron/osx-sign/dist/pkg-utils/pkg.js',
];

const oldImport = "import plist from 'plist';";
const newImport = "import * as plist from 'plist';";

// Electron's current packages expect plist 3's default export. plist 5 has
// the same parse/build entry points as named exports, and fixes the parser
// advisory. Stop on any upstream change so a new package version is reviewed.
for (const path of paths) {
  const file = resolve(root, 'node_modules', path);
  const source = await readFile(file, 'utf8');
  if (source.includes(newImport) && !source.includes(oldImport)) continue;
  if (source.split(oldImport).length !== 2) {
    throw new Error(`${path}: unexpected plist import`);
  }
  await writeFile(file, source.replace(oldImport, newImport));
}

console.log(`Patched ${paths.length} Electron plist imports for plist 5.0.1.`);
