export const PAIN_POINTS = [
  {
    title: "Vous devez trancher",
    body: "Un contrat, une relation, un départ, un « oui » qui coûte cher — et personne ne peut décider à votre place.",
  },
  {
    title: "La tête ne s’arrête pas",
    body: "Même scénarios, mêmes peurs la nuit. Plus vous réfléchissez, moins la voie se dessine.",
  },
  {
    title: "Agir trop tôt ou trop tard",
    body: "La précipitation rassure une heure ; l’attente érode l’énergie. Les deux laissent le doute.",
  },
] as const;

export const LANDING_FAQ = [
  {
    q: "KAIROS est-il une application de voyance ?",
    a: "Non. KAIROS est un miroir stratégique : il traduit une situation en carte Yi Jing et signature BaZi calculées sur votre appareil. Ce n'est pas une prédiction magique.",
  },
  {
    q: "Mes données quittent-elles mon téléphone ?",
    a: "Le moteur de tirage (BaZi, constellation, hexagrammes) tourne entièrement en local dans votre navigateur (IndexedDB). Seule la couche Kairos+ IA envoie un résumé de contexte à l'API si vous l'activez.",
  },
  {
    q: "Quelle différence entre gratuit et Kairos+ ?",
    a: "Le compte gratuit inclut l'ancrage natal, la constellation et la synthèse déterministe. Kairos+ ajoute l'interprétation IA quotidienne, les réponses court terme (7–30 j) et long terme (3–12 mois), plus le profil fondamental complet.",
  },
  {
    q: "Puis-je utiliser KAIROS sans connexion internet ?",
    a: "Oui pour les tirages une fois le corpus chargé (PWA). L'interprétation IA nécessite une connexion et un abonnement Kairos+ actif.",
  },
  {
    q: "Comment fonctionne l'abonnement ?",
    a: "Kairos+ est facturé mensuellement. En développement, l'activation passe par la page Abonnement ; le paiement Stripe sera branché sur les droits de votre compte.",
  },
] as const;

export const FEATURES = [
  {
    title: "Ancrage BaZi",
    body: "Quand tout bouge, un repère fixe : votre signature temporelle, calculée localement.",
    badge: "01",
    pain: "Vous perdez vos repères",
  },
  {
    title: "Constellation 3 pions",
    body: "Matérialisez ce que vous ressentez, l’enjeu et la tension — sans bonne réponse imposée.",
    badge: "02",
    pain: "Vous n’arrivez pas à nommer le blocage",
  },
  {
    title: "Synthèse déterministe",
    body: "Six étages, équilibre Yin/Yang : où vous êtes, le levier, ce qui s’ouvre — sans chatbot sur le tirage.",
    badge: "03",
    pain: "Vous noyez le signal dans le bruit",
  },
  {
    title: "Kairos+ IA",
    body: "Chaque jour et sur vos questions : court terme (7–30 j) et long terme (3–12 mois).",
    badge: "+",
    pain: "Vous voulez un fil à suivre, pas un verdict",
    highlight: true,
  },
] as const;

export const PRICING = [
  {
    id: "free",
    name: "Gratuit",
    price: "0 €",
    period: "pour toujours",
    description: "Pour sortir de la boucle quand une décision bloque — sans engagement.",
    features: [
      "Compte et stockage local",
      "BaZi + constellation",
      "Synthèse narrative déterministe",
      "Historique des lectures",
    ],
    cta: "Créer un compte",
    href: "/signup",
    highlighted: false,
  },
  {
    id: "plus",
    name: "Kairos+",
    price: "14 €",
    period: "/ mois",
    description: "Quand la décision revient chaque semaine et vous voulez un langage quotidien.",
    features: [
      "Interprétation IA quotidienne",
      "Questions court terme (7–30 j)",
      "Lecture long terme (3–12 mois)",
      "Profil fondamental + cockpit complet",
    ],
    cta: "S'abonner",
    href: "/subscribe",
    highlighted: true,
  },
] as const;