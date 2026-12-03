import {build} from 'esbuild';
import {readFileSync,writeFileSync} from 'node:fs';

for (const [library, globalName, filename] of [['JSCPP','JSCPP','cpp'],['sucrase','Sucrase','modules']]) {
  await build({entryPoints:[library],bundle:true,minify:true,platform:'browser',format:'iife',globalName,
    alias:{stream:'stream-browserify'},inject:['scripts/worker-globals.mjs'],
    outfile:'public/engines/'+filename+'.js',define:{'process.env.NODE_ENV':'"production"'}});
}
// The pinned JavaWasm adapter exposes one source file; its compiler supports multiple addSourceFile calls.
const worker='public/engines/java/worker-java.js';
const single='o.addSourceFile("Main.java",t)';
const original=readFileSync('node_modules/@live-codes/java-wasm/dist/worker-java.js','utf8');
if(!original.includes(single))throw Error('Check JavaWasm source registration before upgrading the compiler.');
writeFileSync(worker,original.replace(single,'Object.entries(t).forEach(([name,source])=>o.addSourceFile(name,source))'));
