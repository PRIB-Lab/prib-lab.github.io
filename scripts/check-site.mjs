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
assert.equal(config.assets.not_found_handling, "404-page");
for (const domain of ["priblabs.com", "www.priblabs.com"]) {
  assert(config.routes.some(route => route.pattern === domain && route.custom_domain === true), "Missing custom domain: " + domain);
}
assert(existsSync(config.main), "Missing Worker entry point");
const routes = ["", "thesis/", "science/", "partnerships/", "research/", "platform/", "lab/", "news/", "impressum/", "privacy/", "404.html"];
const scripts = new Set([config.main]);
const contents = new Map(routes.map(route => {
  const name = route.endsWith(".html") ? route : route + "index.html";
  const html = readFileSync(resolve(site, name), "utf8");
  const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map(match => match[1]);
  assert.equal(ids.length, new Set(ids).size, "Duplicate IDs in " + name);
  assert(html.includes('href="/impressum/"') && html.includes('href="/privacy/"'));
  assert(html.match(/<h1[ >]/g)?.length === 1, "Missing or duplicate heading " + name);
  assert(html.includes('id="main"') && html.includes('id="contact"'));
  return ["/" + route, { html, ids }];
}));
const sitemap = readFileSync(resolve(site,"sitemap.xml"),"utf8");
for (const [url, {html}] of contents) {
  if (url !== "/404.html") assert(sitemap.includes("https://priblabs.com" + url + "</loc>"), "Missing route: " + url);
  for (const match of html.matchAll(/\b(href|src)=["']([^"']+)["']/g)) {
    const value = match[2];
    if (value.startsWith("mailto:")) continue;
    const link = new URL(value, "https://priblabs.com" + url);
    if (link.origin !== "https://priblabs.com") {
      assert(match[1] === "href" && link.protocol === "https:", "Unexpected third-party resource " + value);
      continue;
    }
    const pathname = decodeURIComponent(link.pathname);
    if (link.hash) assert(contents.get(pathname)?.ids.includes(link.hash.slice(1)), "Broken anchor: " + value);
    const file = resolve(site, "." + pathname);
    const rel = relative(site, file);
    assert(rel !== ".." && !rel.startsWith(".." + sep), "Asset outside site: " + value);
    assert(existsSync(file), "Missing local asset: " + value);
    if (pathname.endsWith("/")) assert(contents.has(pathname), "Unknown route " + value);
    if (pathname.endsWith(".js")) scripts.add(file);
  }
  for(const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    if(match[1].includes("application/ld+json"))JSON.parse(match[2]);
    else assert(match[1].includes("src=") && !match[2].trim(),"No inline executable scripts");
  }
}
for(const file of ["1mbo","1ake","1ubq"]) {
  const s = JSON.parse(readFileSync(resolve(site,"assets",file+".json")));
  assert(s.ca.length === s.o.length && s.ss.length === s.ca.length);
}
assert.equal(JSON.parse(readFileSync(resolve(site,"assets/portfolio.json"))).length,100);
for(const value of ["inter.woff2","inter-OFL.txt","share.jpg"])assert(existsSync(resolve(site,"assets",value)));
for(const name of ["release.json","site.webmanifest"]) JSON.parse(readFileSync(resolve(site,name)));
for (const file of scripts) {
  assert(existsSync(file), "Missing script: " + file);
  const result = spawnSync(process.execPath, ["--check", file], { stdio: "inherit" });
  assert.equal(result.status, 0, "Invalid JavaScript: " + file);
}

const home = contents.get("/").html;
for (const id of ["mission","technology","discovery"])assert(contents.get("/").ids.includes(id));
assert.equal((home.match(/<details name="loop7"/g)||[]).length,3);
assert(!home.includes("data-answer") && !home.includes("P-018"));
const science=contents.get("/science/");
for(const id of ["technology","loop","profiles","comparison","screen"])assert(science.ids.includes(id));
assert.equal((science.html.match(/data-idx="/g)||[]).length,6);
assert.equal((science.html.match(/data-gap="/g)||[]).length,3);
assert(contents.get("/partnerships/").ids.includes("evidence"));
for(const name of ["serif-regular.ttf","serif-italic.ttf","InstrumentSerif-OFL.txt","horizon.webp"])assert(existsSync(resolve(site,"assets",name)));
assert(!home.includes("rcsb.org") && !home.includes("data-pdb="));
for (const {html} of contents.values()) assert(!/API credits/i.test(html));
console.log("PRIB deployment preflight passed.");
