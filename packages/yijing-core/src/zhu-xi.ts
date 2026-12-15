import { loadHexagram } from "./hex-cache.js";
import type { ZhuXiFocus } from "./types.js";

const RULE_SUMMARY_FR: Record<number, string> = {
  0: "Aucun étage en mouvement : le jugement global de la situation prime.",
  1: "Un seul étage bouge : c'est lui qui décide de tout.",
  2: "Deux étages bougent : l'étage le plus haut des deux porte la décision.",
  3: "Trois étages bougent : compare le cap actuel et la bascule.",
  4: "Quatre étages bougent : regarde les deux étages stables dans la bascule — le plus bas prime.",
  5: "Cinq étages bougent : l'unique étage stable dans la bascule porte le message.",
  6: "Tout bouge : la bascule globale (ou texte spécial pour l'hexagone 1 ou 2).",
};

export function selectZhuXiFocus(
  primaryNum: number,
  transformedNum: number | null,
  mutating: number[],
): ZhuXiFocus {
  const primData = loadHexagram(primaryNum);
  const transData = transformedNum ? loadHexagram(transformedNum) : null;
  const n = mutating.length;
  const nonMutating = [1, 2, 3, 4, 5, 6].filter((p) => !mutating.includes(p));

  const texts: Array<Record<string, string>> = [];
  let rule: string;

  if (n === 0) {
    rule =
      "0 trait mutant : lire uniquement le Jugement (Decision) et l'Image (Symbol) de l'hexagramme primaire.";
    texts.push({ source: `Hex ${primaryNum} Decision`, text: primData.decision });
    texts.push({
      source: `Hex ${primaryNum} Symbol`,
      text: primData.commentary_symbol,
    });
  } else if (n === 1) {
    const p = mutating[0];
    rule = `1 trait mutant (position ${p}) : lire ce trait exact dans l'hexagramme primaire.`;
    const y = primData.yao_texts[String(p)];
    texts.push({
      source: `Hex ${primaryNum} Line ${p} (${y.label})`,
      verse: y.verse,
      commentary: y.commentary,
    });
  } else if (n === 2) {
    const p1 = mutating[0];
    const p2 = mutating[1];
    rule = `2 traits mutants (${p1}, ${p2}) : lire les deux traits, le trait supérieur (${p2}) prime.`;
    for (const p of [p2, p1]) {
      const y = primData.yao_texts[String(p)];
      texts.push({
        source: `Hex ${primaryNum} Line ${p} (${y.label})`,
        verse: y.verse,
        commentary: y.commentary,
      });
    }
  } else if (n === 3) {
    rule = `3 traits mutants (${mutating}) : lire le Jugement du primaire (${primaryNum}) et du dérivé (${transformedNum}).`;
    texts.push({
      source: `Hex ${primaryNum} Decision (Primaire)`,
      text: primData.decision,
    });
    texts.push({
      source: `Hex ${transformedNum} Decision (Dérivé)`,
      text: transData!.decision,
    });
  } else if (n === 4) {
    const p1 = nonMutating[0];
    const p2 = nonMutating[1];
    rule = `4 traits mutants : lire les 2 traits NON mutants (${p1}, ${p2}) dans le dérivé (${transformedNum}), l'inférieur (${p1}) prime.`;
    for (const p of [p1, p2]) {
      const y = transData!.yao_texts[String(p)];
      texts.push({
        source: `Hex ${transformedNum} Line ${p} (${y.label})`,
        verse: y.verse,
        commentary: y.commentary,
      });
    }
  } else if (n === 5) {
    const p = nonMutating[0];
    rule = `5 traits mutants : lire l'unique trait NON mutant (${p}) dans l'hexagramme dérivé (${transformedNum}).`;
    const y = transData!.yao_texts[String(p)];
    texts.push({
      source: `Hex ${transformedNum} Line ${p} (${y.label})`,
      verse: y.verse,
      commentary: y.commentary,
    });
  } else {
    if ((primaryNum === 1 || primaryNum === 2) && primData.yao_texts["7"]) {
      rule = `6 traits mutants sur Hexagramme ${primaryNum} : lire le 7e texte (All Nines / All Sixes).`;
      const y = primData.yao_texts["7"];
      texts.push({
        source: `Hex ${primaryNum} Line 7 (${y.label})`,
        verse: y.verse,
        commentary: y.commentary,
      });
    } else {
      rule = `6 traits mutants : lire le Jugement de l'hexagramme dérivé (${transformedNum}).`;
      texts.push({
        source: `Hex ${transformedNum} Decision (Dérivé)`,
        text: transData!.decision,
      });
    }
  }

  return { rule, selected_texts: texts };
}

export function zhuXiPresentation(
  primaryNum: number,
  transformedNum: number | null,
  mutating: number[],
) {
  const focus = selectZhuXiFocus(primaryNum, transformedNum, mutating);
  const excerpts = truncateExcerpts(focus.selected_texts, 500);
  return {
    mutationCount: mutating.length,
    ruleId: `zhu_xi_${mutating.length}`,
    ruleSummaryFr: RULE_SUMMARY_FR[mutating.length] ?? focus.rule,
    focusPositions: mutating.length === 0 ? [] : [...mutating],
    excerpts,
    rule: focus.rule,
    selected_texts: focus.selected_texts,
  };
}

export function truncateExcerpts(
  texts: Array<Record<string, string>>,
  maxWords: number,
): Array<Record<string, string>> {
  const joined = texts
    .map((t) =>
      [t.source, t.text, t.verse, t.commentary].filter(Boolean).join("\n"),
    )
    .join("\n\n");
  const words = joined.split(/\s+/);
  if (words.length <= maxWords) return texts;
  const truncated = words.slice(0, maxWords).join(" ");
  return [{ source: "truncated_bundle", text: truncated }];
}