import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { readExecutionProfile } from "./execution-profile.mjs";

const [command, ...args] = process.argv.slice(2);
if (!["dev", "build"].includes(command)) throw new Error("Expected dev or build.");
// Ship the pinned browser runtimes with the Site so execution works without a CDN.
const {cpSync, mkdirSync} = await import('node:fs');
const resource = path => new URL(path, import.meta.url);
mkdirSync(resource('../public/engines/'), {recursive:true});
for (const file of ['skulpt.min.js','skulpt-stdlib.js']) {
  cpSync(resource('../node_modules/skulpt/dist/'+file), resource('../public/engines/'+file));
}
cpSync(resource('../node_modules/skulpt/LICENSE'), resource('../public/engines/skulpt-LICENSE'));
cpSync(resource('../node_modules/@live-codes/java-wasm/dist/'), resource('../public/engines/java/'), {recursive:true});
await import('./prepare-language-engines.mjs');
const managedLinux = readExecutionProfile() === "managed-linux";

if (managedLinux && command === "build") {
  const result = spawnSync("bash", [
    fileURLToPath(new URL("./build-verified.sh", import.meta.url)), ...args,
  ], { stdio: "inherit" });
  if (result.error) throw result.error;
  process.exit(result.status ?? 1);
}

// Import in this process so the preview owner retains its PID and signals.
const cli = new URL(managedLinux
  ? "../node_modules/vite/bin/vite.js"
  : "../node_modules/vinext/dist/cli.js", import.meta.url);
process.argv = [process.execPath, fileURLToPath(cli), command,
  ...(!managedLinux && command === "dev" ? ["--port", "5173"] : []), ...args];
await import(cli.href);
