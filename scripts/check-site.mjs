import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve, relative, sep } from "node:path";
import { spawnSync } from "node:child_process";

const root = process.cwd();
const site = resolve(root, "site");
const config = JSON.parse(readFileSync("wrangler.jsonc", "utf8"));
assert.equal(config.name, "prib-labs", "Unexpected production Worker");
assert.equal(config.assets.directory, "./site", "Unexpected assets directory");
assert.equal(config.assets.binding, "ASSETS");
assert.equal(config.assets.run_worker_first, true);
for (const domain of ["priblabs.com", "www.priblabs.com"]) {
  assert(config.routes.some(route => route.pattern === domain && route.custom_domain === true), "Missing custom domain: " + domain);
}
assert(existsSync(config.main), "Missing Worker entry point");
const html = readFileSync(resolve(site, "index.html"), "utf8");
const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map(match => match[1]);
assert.equal(ids.length, new Set(ids).size, "Duplicate HTML IDs");
for (const match of html.matchAll(/\b(?:href|src)=["']([^"']+)["']/g)) {
  const value = match[1];
  if (value.startsWith("#")) {
    if (value.length > 1) assert(ids.includes(value.slice(1)), "Broken internal anchor: " + value);
    continue;
  }
  if (!value.startsWith("/") || value.startsWith("//")) continue;
  const pathname = new URL(value, "https://priblabs.com").pathname;
  if (pathname === "/") continue;
  const file = resolve(site, "." + decodeURIComponent(pathname));
  const rel = relative(site, file);
  assert(rel !== ".." && !rel.startsWith(".." + sep), "Asset outside site: " + value);
  assert(existsSync(file), "Missing local asset: " + value);
}
const linkedScripts = [...html.matchAll(/<script\b[^>]*\bsrc=["\'](\/[^"\']+)["\']/g)]
  .map(match => resolve(site, "." + new URL(match[1], "https://priblabs.com").pathname));
for (const file of [config.main, ...new Set(linkedScripts)]) {
  assert(existsSync(file), "Missing script: " + file);
  const result = spawnSync(process.execPath, ["--check", file], { stdio: "inherit" });
  assert.equal(result.status, 0, "Invalid JavaScript: " + file);
}
console.log("PRIB deployment preflight passed.");
