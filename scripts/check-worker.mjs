import assert from "node:assert/strict";
import worker from "../src/index.js";
const env = { ASSETS: { fetch: async () => new Response("<!doctype html>", {headers: {"Content-Type":"text/html"}}) }};
for(const domain of ["http://priblabs.com","http://www.priblabs.com","https://www.priblabs.com"]){
  const res = await worker.fetch(new Request(domain + "/research/?ref=test"),env);
  assert.equal(res.status,301);
  assert.equal(res.headers.get("location"),"https://priblabs.com/research/?ref=test");
}
const res = await worker.fetch(new Request("https://priblabs.com/"),env);
assert.equal(res.status,200);
assert.match(res.headers.get("Content-Security-Policy"),/script-src 'self'/);
assert.equal(res.headers.get("X-Frame-Options"),"DENY");
assert.equal(res.headers.get("X-Content-Type-Options"),"nosniff");
console.log("Worker redirects and headers passed.");
