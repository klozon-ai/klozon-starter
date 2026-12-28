import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const version = process.argv[2] || JSON.parse(readFileSync(join(root, "package.json"))).version;
const tmp = mkdtempSync(join(tmpdir(), "klz-starter-release-"));
try {
  const [pack] = JSON.parse(execFileSync("npm", ["pack","--json","--ignore-scripts","--pack-destination",tmp], { cwd: root }));
  assert.equal(pack.version, version);
  const paths = new Set(pack.files.map(f => f.path));
  assert(!paths.has("bin/cli.test.mjs"));
  assert(![...paths].some(path => /(^|\/)(node_modules|dist|\.env.*|\.tools|\.npmrc|\.astro)(\/|$)/.test(path)));
  const read = path => execFileSync("tar", ["-xOf",join(tmp, pack.filename),"package/"+path], {encoding:"utf8"});
  for (const name of ["base","blank"]) {
    const dir = "templates/"+name+"/";
    const yaml = read(dir+"template.yaml");
    assert(paths.has(dir+"astro/pnpm-lock.yaml"));
    const app = JSON.parse(read(dir+"astro/package.json"));
    assert.equal(app.packageManager, "pnpm@10.28.2");
    assert(app.engines.node && app.engines.pnpm === "10.28.2");
    assert.deepEqual([...yaml.matchAll(/^\s*version: (.+)$/gm)].map(m=>m[1]), [version,version]);
    assert(yaml.includes('engine: "='+version+'"'));
    for (const file of ["astro/package.json","template.manifest.json"])
      assert.equal(JSON.parse(read(dir+file)).version, version);
    for (const file of ["pages/sitemap.xml.ts","pages/sitemap-0.xml.ts","pages/llms.txt.ts","middleware.ts"])
      assert(paths.has(dir+"astro/src/"+file),file);
  }
  console.log("Verified packed base and blank for klz "+version);
} finally {
  rmSync(tmp,{recursive:true,force:true});
}
