// DealHound entrypoint: copies app/ and screenshots/ to the output
// directory and writes dossier.json with the kit's buildDossier.
// Node 22, standard library only. Deterministic: two runs on the same
// repository write byte-identical output.
import { buildDossier } from "./vendor/makefun-frontend.ts";
import { cpSync, existsSync, mkdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
  app_path_max_bytes: 1000,
};

function copyTree(name: string): void {
  const from = join(repoRoot, name);
  const to = join(outDir, name);
  if (!existsSync(from)) {
    throw new Error("DealHound: missing directory in repository: " + name);
  }
  cpSync(from, to, { recursive: true });
}

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });
copyTree("app");
copyTree("screenshots");
writeFileSync(join(outDir, "dossier.json"), buildDossier(outDir, caps));
console.log("DealHound: wrote " + outDir + " (dossier " + statSync(join(outDir, "dossier.json")).size + " bytes)");
