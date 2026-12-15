import { cpSync, existsSync, mkdirSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const src = join(root, "data");
const dest = join(root, "dist", "data");
if (!existsSync(src)) process.exit(0);
mkdirSync(dest, { recursive: true });
cpSync(src, dest, { recursive: true });