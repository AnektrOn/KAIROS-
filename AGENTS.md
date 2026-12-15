# Instructions primordiales — Agent KAIROS

Ces règles s’appliquent à **toute** conversation dans ce dépôt, avant de conclure une tâche (surtout UI, `/app`, `apps/web`).

## 1. Vérification obligatoire (ne pas sauter)

Après toute modification touchant l’interface, le tunnel, ou le shell :

```bash
pnpm verify
```

Avant de dire qu’une livraison est **terminée**, **validée**, ou **prête** :

```bash
pnpm verify:full
```

Le script `tooling/agent/verify_kairos.py` doit terminer avec **PASS** (code de sortie `0`). En cas de **FAIL**, corriger puis relancer jusqu’au PASS.

## 2. Ce que le script impose

| Mode | Contrôles |
|------|-----------|
| `pnpm verify` | Fichiers MIRAI requis, motifs UI interdits (dark mode), shell immersif `/app`, sanctuaire métier |
| `pnpm verify:full` | + `pnpm --filter web build` + `e2e/tunnel-v2.spec.ts` |

## 3. Sanctuaire logique (jamais casser)

Ne pas modifier la logique métier sans demande explicite : `runReading`, `computeNatalSignature`, `computeConstellation`, `scoreQuiz`, `computeStrategicWeather`, `@/lib/db`, machine à états `phase` / `goTunnelStep`.

## 4. Revue utilisateur (honnêteté)

Les tests automatisés **ne remplacent pas** le jugement visuel. Après une refonte UI, indiquer clairement si le rendu n’a **pas** été validé à l’écran, et proposer `pnpm verify:full` + test manuel sur `/app` (navigation privée ou reset ↺).

## 5. Référence design

Grammaire MIRAI : `apps/web/src/app/globals.css`, `MiraiMotif.tsx`, `/app` dans `MemberShell` (sidebar desktop + `tunnel-shell` grille).