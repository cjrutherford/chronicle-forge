import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const output = path.join(root, "dist/release/Third-party.txt");
const bundled = [
  "@angular/common",
  "@angular/compiler",
  "@angular/core",
  "@angular/platform-browser",
  "phaser",
  "rxjs",
  "eventemitter3",
  "tslib",
];
const store = path.join(root, "node_modules/.pnpm");

async function packageDirectories() {
  const entries = await readdir(store, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => path.join(store, entry.name, "node_modules"));
}

async function findPackage(name, dirs) {
  for (const modules of dirs) {
    const candidate = path.join(modules, ...name.split("/"));
    try {
      const stat = await (await import("node:fs/promises")).stat(candidate);
      if (stat.isDirectory()) return candidate;
    } catch {}
  }
  return null;
}

async function findLicense(pkgDir) {
  const names = [
    "LICENSE",
    "LICENSE.txt",
    "LICENSE.md",
    "COPYING",
    "COPYING.txt",
  ];
  for (const name of names) {
    const file = path.join(pkgDir, name);
    try {
      await readFile(file);
      return file;
    } catch {}
  }
  return null;
}

const dirs = await packageDirectories();
const sections = [
  "Third-party notices for browser bundled dependencies",
  "Generated from package license texts installed in node_modules.",
];
for (const name of bundled) {
  const pkgDir = await findPackage(name, dirs);
  const license = pkgDir && (await findLicense(pkgDir));
  sections.push(`\n--- ${name} ---`);
  if (license) {
    sections.push(`License text source: ${path.relative(root, license)}`);
    sections.push(await readFile(license, "utf8"));
  } else {
    sections.push(
      "No local license text found; verify the package notice before distribution.",
    );
  }
}
await mkdir(path.dirname(output), { recursive: true });
await writeFile(output, `${sections.join("\n")}\n`);
console.log(`Wrote ${path.relative(root, output)}`);
