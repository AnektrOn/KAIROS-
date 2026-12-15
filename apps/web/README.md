# KAIROS — app web

Front Next.js de **KAIROS** : une PWA **100 % locale** qui aide à clarifier une décision via BaZi + Yi Jing, sans API d’inférence.

## Ce que fait l’app

KAIROS guide l’utilisateur dans un **tunnel en 3 parties** (`/app`), dans un shell immersif (`MemberShell` + grille MIRAI) :

| Étape | Contenu |
|-------|---------|
| **1 — Clarté intérieure** | Signature natale (BaZi), constellation géo, première lecture Yi Jing |
| **2 — Équilibre & axe** | Quiz 24 questions → profil fondamental (paywall mock local) |
| **3 — Présence attentive** | Cockpit quotidien : météo stratégique, achillée, souffle, constellation |

Les lectures, l’état du tunnel et les entitlements (paywall / Kairos+) sont stockés en **IndexedDB** (Dexie). Pas de backend métier pour le calcul : les moteurs vivent dans les packages monorepo.

### Routes principales

| Route | Rôle |
|-------|------|
| `/` | Landing marketing |
| `/app` | Tunnel immersif (cœur produit) |
| `/member` | Espace membre (progression gratuite) |
| `/history` | Historique des lectures |
| `/signup`, `/subscribe`, `/member/plus` | Inscription / abonnement (UI) |

## Stack

- **Next.js 15** (App Router) + React 19 + Tailwind 4
- **Dexie** — persistance locale
- Packages workspace : `@kairos/yijing-core`, `bazi-profile`, `constellation-geo`, `quiz-matrix`, `temporal-collision`, `narrative-engine`, etc.
- Design **MIRAI** : `src/app/globals.css`, `MiraiMotif.tsx`
- E2E : Playwright (`e2e/tunnel-v2.spec.ts`)

## Développement

Depuis la **racine** du monorepo :

```bash
pnpm install
pnpm dev          # → http://localhost:3000/
```

Ou depuis ce dossier :

```bash
pnpm --filter web dev
pnpm --filter web build
pnpm --filter web test:e2e
```

### Vérification agent (obligatoire après UI / tunnel)

```bash
pnpm verify       # contrôles MIRAI + shell /app
pnpm verify:full  # + build + e2e tunnel
```

## Sanctuaire métier

Ne pas modifier sans demande explicite : `runReading`, `computeNatalSignature`, `computeConstellation`, `scoreQuiz`, `computeStrategicWeather`, `@/lib/db`, machine à états `phase` / `goTunnelStep`.

Voir aussi le [README racine](../../README.md) et [`AGENTS.md`](../../AGENTS.md).
