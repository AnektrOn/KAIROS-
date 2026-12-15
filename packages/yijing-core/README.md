# @kairos/yijing-core

Moteur déterministe Yi Jing (Alfred Huang) + Meihua Yishu — aucun LLM, aucun calcul côté modèle.

## Usage (Node)

```typescript
import { setHexagramDataDir, buildEngineReading } from "@kairos/yijing-core";
import { join } from "path";

setHexagramDataDir(join(process.cwd(), "data/hex"));

const reading = buildEngineReading({
  context: "decision",
  method: "meihua_time",
});
```

## PWA (navigateur)

```typescript
import { initBrowserHexagrams, buildEngineReading, buildDeterministicNarrative } from "@kairos/yijing-core/browser";

await initBrowserHexagrams("/hex");
const reading = buildEngineReading({ context: "decision", method: "meihua_time" });
const narrative = buildDeterministicNarrative(reading);
```

## AEGIS (ultérieur)

Importer le package Node ; la narrative V1 standalone est **100 % déterministe** — toute couche LLM/voix reste hors de ce repo.