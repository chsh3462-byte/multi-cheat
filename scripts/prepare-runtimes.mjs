// Ship the pinned browser runtimes with the Site so execution works without a CDN.
const {cpSync, mkdirSync} = await import('node:fs');
const resource = path => new URL(path, import.meta.url);
mkdirSync(resource('../public/engines/'), {recursive:true});
for (const file of ['skulpt.min.js','skulpt-stdlib.js']) {
  cpSync(resource('../node_modules/skulpt/dist/'+file), resource('../public/engines/'+file));
}
cpSync(resource('../node_modules/skulpt/LICENSE'), resource('../public/engines/skulpt-LICENSE'));
cpSync(resource('../node_modules/@live-codes/java-wasm/dist/'), resource('../public/engines/java/'), {recursive:true});
mkdirSync(resource('../public/engines/python/'),{recursive:true});
for(const file of ['pyodide.js','pyodide.asm.wasm','python_stdlib.zip','pyodide-lock.json'])cpSync(resource('../node_modules/pyodide/'+file),resource('../public/engines/python/'+file));
await import('./prepare-language-engines.mjs');
