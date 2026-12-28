import assert from "node:assert/strict";
import { mkdtempSync,rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { parseStarterRegistry } from "./contract.mjs";
import { loadStarterRegistry, packStarter, readTarEntries } from "./fixtures.mjs";

test("one portable npm artifact supplies both official template variants", t => {
  const tmp=mkdtempSync(join(tmpdir(),"klz-npm-"));
  t.after(()=>rmSync(tmp,{recursive:true,force:true}));
  const packed=packStarter(tmp);
  const files=new Map(readTarEntries(packed.data).map(entry=>[entry.name,entry]));
  const pkg=JSON.parse(files.get("package/package.json").content);
  assert.equal(pkg.name,"@klozon-ai/starter");
  assert(files.has("package/bin/cli.mjs"));
  assert(!files.has("package/bin/cli.test.mjs"));
  for(const path of files.keys()){
    assert(!path.split("/").some(part=>[".env",".git","node_modules","dist",".astro",".tools"].includes(part)));
    assert(!path.includes("../") && !path.startsWith("/"));
  }
  const {starters}=parseStarterRegistry(loadStarterRegistry().raw);
  assert.deepEqual(starters.map(s=>s.id),["base","blank"]);
  for(const entry of starters){
    const root="package/templates/"+entry.id+"/";
    const yaml=files.get(root+"template.yaml").content.toString();
    assert.equal(entry.engine,"="+pkg.version);
    assert.equal(entry.version,pkg.version);
    assert(yaml.includes('engine: "='+pkg.version+'"'));
    const manifest=JSON.parse(files.get(root+"template.manifest.json").content);
    assert.equal(manifest.version,pkg.version);
    assert(manifest.requires.site_config && manifest.requires.page);
    const astro=JSON.parse(files.get(root+"astro/package.json").content);
    assert.equal(astro.version,pkg.version);
    for(const dep of ["@klozon-ai/core","@klozon-ai/astro"]) assert.equal(astro.dependencies[dep],entry.sdk);
    for(const file of ["pnpm-lock.yaml","src/middleware.ts","src/pages/sitemap.xml.ts","src/pages/llms.txt.ts"])
      assert(files.has(root+"astro/"+file),file);
  }
});
