// Maintainer-only. All public starter declarations use the same engine version.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
const root = fileURLToPath(new URL("../",import.meta.url));
const [version, flag] = process.argv.slice(2);
if (!/^\d+\.\d+\.\d+$/.test(version) || (flag && flag !== "--write")) {
  throw new Error("Use node scripts/sync-version.mjs X.Y.Z [--write]");
}
const edits = new Map();
function prepare(file) {
  const path = join(root,file);
  const source = readFileSync(path,"utf8");
  let text;
  if (file.endsWith(".yaml")) {
    const declarations = [...source.matchAll(/^(\s*)version: .+$/gm)];
    if (declarations.length !== 2 || !/^    engine: /m.test(source)) throw new Error(file);
    text = source.replace(/^(\s*)version: .+$/gm, (_,pad)=>pad+"version: "+version)
      .replace(/^    engine: .*$/m, '    engine: "='+version+'"');
  } else {
    const object = JSON.parse(source);
    if (!object.version) throw new Error(file);
    text = source.replace(/"version"\s*:\s*"[^"]+"/, '"version": "'+version+'"');
    if (JSON.parse(text).version !== version) throw new Error(file);
  }
  if (source !== text) edits.set(path,text);
}
prepare("package.json");
for(const variant of ["base","blank"]) {
  for (const file of ["template.yaml","template.manifest.json","astro/package.json"])
    prepare("templates/"+variant+"/"+file);
}
for (const [path,text] of edits) {
  console.log(path.slice(root.length));
  if (flag === "--write") writeFileSync(path,text);
}
console.log(version, edits.size, flag ? "updated" : "proposed");
