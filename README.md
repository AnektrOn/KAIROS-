# KAIROS V2

PWA **100 % locale** — tunnel 3 parties (onboarding natale + constellation → quiz profil → cockpit quotidien). Zéro IA, zéro API d’inférence.

## Packages

| Package | Rôle |
|---------|------|
| `@kairos/yijing-core` | Moteur hexagrammes, Zhu Xi, achillée, souffle |
| `@kairos/bazi-profile` | Signature natale (4 piliers, 5 éléments) |
| `@kairos/constellation-geo` | 3 pions → trigrammes + mutant |
| `@kairos/quiz-matrix` | 24 questions → profil fondamental |
| `@kairos/temporal-collision` | Météo BaZi × instant |
| `@kairos/narrative-engine` | Diagnostics déterministes FR |

## Commandes

```bash
pnpm install
pnpm build
pnpm test
pnpm dev          # http://localhost:3000/ (pas /events)
pnpm --filter web test:e2e
```

Paywall V2 : **mock local** (IndexedDB). Stripe : jalon ultérieur.

Plan : `kairos_v2_tunnel_e973536a.plan.md` (Cursor plans).