import type { ContextCategory } from "./types.js";

export const CONTEXT_NARRATIVE_HINTS: Record<
  ContextCategory,
  { label: string; decision1: string; decision2: string; decision3: string }
> = {
  decision: {
    label: "Décision & projet",
    decision1:
      "Sur {floor}, écris une seule contrainte non négociable pour les 7 prochains jours.",
    decision2: "Refuse une tâche qui dilue cette contrainte.",
    decision3: "Note ce qui a réellement changé à J+3 — pas ce que tu espérais.",
  },
  relational: {
    label: "Relationnel",
    decision1:
      "Sur {floor}, nomme le besoin que tu n'as pas encore formulé clairement.",
    decision2: "Une conversation courte, factuelle, sans reproche.",
    decision3: "À J+3 : le lien a-t-il gagné en clarté, pas seulement en intensité ?",
  },
  energy: {
    label: "Énergie & équilibre",
    decision1:
      "Sur {floor}, choisis une pratique de 10 minutes qui restaure (sommeil, marche, respiration).",
    decision2: "Coupe une dépense d'énergie évitable cette semaine.",
    decision3: "À J+3 : ton ratio effort / récupération a-t-il bougé ?",
  },
  transition: {
    label: "Transition & cap",
    decision1:
      "Sur {floor}, définis ce que tu quittes explicitement (habitude, rôle, attente).",
    decision2: "Un premier pas de 20 minutes vers le nouveau cap.",
    decision3: "À J+3 : qu'est-ce qui est vraiment en train de se fermer ou de s'ouvrir ?",
  },
};