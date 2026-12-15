# Stripe + Kairos+

## Produits

- **Gratuit** : inscription locale (IndexedDB), tunnel Yi Jing déterministe.
- **Kairos+** (abonnement) : `entitlements.aiPremium`, `p2Unlocked`, `p3Subscribed` — interprétation IA via `POST /api/ai/interpret`.

## Intégration prévue

1. Checkout Stripe (mode subscription).
2. Webhook → met à jour les droits côté serveur (Supabase ou API propre).
3. L’app vérifie le jeton / sync des entitlements (hors scope démo actuelle).

## Démo locale

- `mockUnlockPaywall()` — profil fondamental seul.
- `mockActivateAiSubscription()` — Kairos+ complet sur l’appareil.

Variables optionnelles pour l’IA réelle :

```env
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o-mini
```