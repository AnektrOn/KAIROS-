#!/usr/bin/env python3
"""
AEGIS V3.2 — Moteur Déterministe Yi Jing (Alfred Huang — 64 Micro-JSON Atomiques).

Fonctionnalités :
1. Tirage par 3 pièces (1/8, 3/8, 3/8, 1/8) ou 50 tiges d'achillée (1/16, 5/16, 7/16, 3/16),
   ou saisie directe des 6 traits (--lines 6,7,7,7,8,7 de bas en haut).
2. Calcul exact : Hexagramme Primaire (Ben Gua), Nucléaire (Hu Gua), Dérivé (Zhi Gua),
   Opposé (Cuo Gua) et Renversé (Zong Gua).
3. Algèbre interne des 6 traits : Justesse (Dang Wei), Centralité (Zhong), Résonance (Ying).
4. Règle canonique de sélection de Zhu Xi (0 à 6 traits mutants).
5. Extraction chirurgicale du texte verbatim depuis HEXAGRAMS/hex_XX.json (~400 mots max pour LLM).
6. Enregistrement léger optionnel dans 02_CLINIQUES_USERS/{USER_SLUG}/01_RAW/Yi_Jing/
   avec garde-fou anti-re-tirage compulsif (Hexagramme 4 Meng, fenêtre 24h).
"""
import argparse
import datetime
import json
import os
import random
import re
import sys

# Trigrammes en binaire de bas en haut (0 = Yin, 1 = Yang)
TRIGRAMS = {
    (1, 1, 1): ("Qian", "Heaven / Ciel"),
    (1, 1, 0): ("Dui", "Lake / Lac"),
    (1, 0, 1): ("Li", "Fire / Feu"),
    (1, 0, 0): ("Zhen", "Thunder / Tonnerre"),
    (0, 1, 1): ("Xun", "Wind / Bois-Vent"),
    (0, 1, 0): ("Kan", "Water / Eau"),
    (0, 0, 1): ("Gen", "Mountain / Montagne"),
    (0, 0, 0): ("Kun", "Earth / Terre"),
}

# Numérotation Xiantian (1..8) et Éléments Wu Xing pour Meihua Yishu
XIANTIAN_TO_BITS = {
    1: [1, 1, 1],  # Qian
    2: [1, 1, 0],  # Dui
    3: [1, 0, 1],  # Li
    4: [1, 0, 0],  # Zhen
    5: [0, 1, 1],  # Xun
    6: [0, 1, 0],  # Kan
    7: [0, 0, 1],  # Gen
    8: [0, 0, 0],  # Kun
}

TRIGRAM_ELEMENT = {
    "Qian": "Metal",
    "Dui": "Metal",
    "Li": "Fire",
    "Zhen": "Wood",
    "Xun": "Wood",
    "Kan": "Water",
    "Gen": "Earth",
    "Kun": "Earth",
}

SHENG_NEXT = {"Wood": "Fire", "Fire": "Earth", "Earth": "Metal", "Metal": "Water", "Water": "Wood"}
KE_NEXT = {"Wood": "Earth", "Earth": "Water", "Water": "Fire", "Fire": "Metal", "Metal": "Wood"}

# Matrice King Wen : (lower_trigram_name, upper_trigram_name) -> hex_number (1..64)
KING_WEN_MATRIX = {
    ("Qian", "Qian"): 1,   ("Kun", "Kun"): 2,    ("Zhen", "Kan"): 3,   ("Kan", "Gen"): 4,
    ("Qian", "Kan"): 5,    ("Kan", "Qian"): 6,   ("Kan", "Kun"): 7,    ("Kun", "Kan"): 8,
    ("Qian", "Xun"): 9,    ("Dui", "Qian"): 10,  ("Qian", "Kun"): 11,  ("Kun", "Qian"): 12,
    ("Li", "Qian"): 13,    ("Qian", "Li"): 14,   ("Gen", "Kun"): 15,   ("Kun", "Zhen"): 16,
    ("Zhen", "Dui"): 17,   ("Xun", "Gen"): 18,   ("Dui", "Kun"): 19,   ("Kun", "Xun"): 20,
    ("Zhen", "Li"): 21,    ("Li", "Gen"): 22,   ("Kun", "Gen"): 23,   ("Zhen", "Kun"): 24,
    ("Zhen", "Qian"): 25,  ("Qian", "Gen"): 26,  ("Zhen", "Gen"): 27,  ("Xun", "Dui"): 28,
    ("Kan", "Kan"): 29,    ("Li", "Li"): 30,     ("Gen", "Dui"): 31,   ("Xun", "Zhen"): 32,
    ("Gen", "Qian"): 33,   ("Qian", "Zhen"): 34, ("Kun", "Li"): 35,    ("Li", "Kun"): 36,
    ("Li", "Xun"): 37,     ("Dui", "Li"): 38,    ("Gen", "Kan"): 39,   ("Kan", "Zhen"): 40,
    ("Dui", "Gen"): 41,    ("Zhen", "Xun"): 42,  ("Qian", "Dui"): 43,  ("Xun", "Qian"): 44,
    ("Kun", "Dui"): 45,    ("Xun", "Kun"): 46,   ("Kan", "Dui"): 47,   ("Xun", "Kan"): 48,
    ("Li", "Dui"): 49,     ("Xun", "Li"): 50,    ("Zhen", "Zhen"): 51, ("Gen", "Gen"): 52,
    ("Gen", "Xun"): 53,    ("Dui", "Zhen"): 54,  ("Li", "Zhen"): 55,   ("Gen", "Li"): 56,
    ("Xun", "Xun"): 57,    ("Dui", "Dui"): 58,   ("Kan", "Xun"): 59,   ("Dui", "Kan"): 60,
    ("Dui", "Xun"): 61,    ("Gen", "Zhen"): 62,  ("Li", "Kan"): 63,    ("Kan", "Li"): 64,
}


def vault_root_dir() -> str:
    return os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def hexagrams_dir() -> str:
    return os.path.join(
        vault_root_dir(),
        "01_CONNAISSANCE", "06_Fondations_Auteurs",
        "Yi_Jing", "Livre_Des_Transformations", "HEXAGRAMS",
    )


def load_hexagram(num: int) -> dict:
    p = os.path.join(hexagrams_dir(), f"hex_{num:02d}.json")
    with open(p, "r", encoding="utf-8") as f:
        return json.load(f)


def bits_to_hex_info(bits: list[int]) -> dict:
    """bits: 6 entiers (0=Yin, 1=Yang) de bas en haut (index 0 = trait 1)."""
    lower_t = TRIGRAMS[tuple(bits[0:3])]
    upper_t = TRIGRAMS[tuple(bits[3:6])]
    num = KING_WEN_MATRIX[(lower_t[0], upper_t[0])]
    data = load_hexagram(num)
    return {
        "number": num,
        "pinyin": data["pinyin"],
        "title": data["title"],
        "lower_trigram": f"{lower_t[0]} ({lower_t[1]})",
        "upper_trigram": f"{upper_t[0]} ({upper_t[1]})",
        "bits": bits,
    }


def draw_lines(method: str = "yarrow", seed: int | None = None) -> list[int]:
    rng = random.Random(seed)
    lines = []
    for _ in range(6):
        if method == "coin":
            # 3 pièces : 6 (1/8), 7 (3/8), 8 (3/8), 9 (1/8)
            r = rng.randint(1, 8)
            val = 6 if r == 1 else (7 if r <= 4 else (8 if r <= 7 else 9))
        else:
            # 50 tiges d'achillée : 6 (1/16), 7 (5/16), 8 (7/16), 9 (3/16)
            r = rng.randint(1, 16)
            val = 6 if r == 1 else (7 if r <= 6 else (8 if r <= 13 else 9))
        lines.append(val)
    return lines


def analyze_lines(bits: list[int], mutating_positions: list[int]) -> list[dict]:
    """Calcule justesse (Dang Wei), centralité (Zhong) et résonance (Ying) pour les 6 traits."""
    ying_partner = {1: 4, 2: 5, 3: 6, 4: 1, 5: 2, 6: 3}
    out = []
    for i in range(6):
        pos = i + 1
        b = bits[i]
        is_yang = (b == 1)
        correct_pos = (is_yang and pos % 2 == 1) or ((not is_yang) and pos % 2 == 0)
        central = pos in (2, 5)
        partner_b = bits[ying_partner[pos] - 1]
        resonant = (b != partner_b)
        out.append({
            "position": pos,
            "polarity": "Yang" if is_yang else "Yin",
            "mutating": pos in mutating_positions,
            "correct_position": correct_pos,
            "central": central,
            "resonant_with": ying_partner[pos] if resonant else None,
        })
    return out


def select_zhu_xi_focus(primary_num: int, transformed_num: int | None, mutating: list[int]) -> dict:
    """Applique la règle canonique de Zhu Xi (0 à 6 traits mutants) et extrait les textes exacts."""
    prim_data = load_hexagram(primary_num)
    trans_data = load_hexagram(transformed_num) if transformed_num else None
    n = len(mutating)
    non_mutating = [p for p in range(1, 7) if p not in mutating]

    texts = []
    if n == 0:
        rule = "0 trait mutant : lire uniquement le Jugement (Decision) et l'Image (Symbol) de l'hexagramme primaire."
        texts.append({"source": f"Hex {primary_num} Decision", "text": prim_data["decision"]})
        texts.append({"source": f"Hex {primary_num} Symbol", "text": prim_data["commentary_symbol"]})
    elif n == 1:
        p = mutating[0]
        rule = f"1 trait mutant (position {p}) : lire ce trait exact dans l'hexagramme primaire."
        y = prim_data["yao_texts"][str(p)]
        texts.append({"source": f"Hex {primary_num} Line {p} ({y['label']})", "verse": y["verse"], "commentary": y["commentary"]})
    elif n == 2:
        p1, p2 = mutating[0], mutating[1]
        rule = f"2 traits mutants ({p1}, {p2}) : lire les deux traits, le trait supérieur ({p2}) prime."
        for p in (p2, p1):
            y = prim_data["yao_texts"][str(p)]
            texts.append({"source": f"Hex {primary_num} Line {p} ({y['label']})", "verse": y["verse"], "commentary": y["commentary"]})
    elif n == 3:
        rule = f"3 traits mutants ({mutating}) : lire le Jugement du primaire ({primary_num}) et du dérivé ({transformed_num})."
        texts.append({"source": f"Hex {primary_num} Decision (Primaire)", "text": prim_data["decision"]})
        texts.append({"source": f"Hex {transformed_num} Decision (Dérivé)", "text": trans_data["decision"]})
    elif n == 4:
        p1, p2 = non_mutating[0], non_mutating[1]
        rule = f"4 traits mutants : lire les 2 traits NON mutants ({p1}, {p2}) dans le dérivé ({transformed_num}), l'inférieur ({p1}) prime."
        for p in (p1, p2):
            y = trans_data["yao_texts"][str(p)]
            texts.append({"source": f"Hex {transformed_num} Line {p} ({y['label']})", "verse": y["verse"], "commentary": y["commentary"]})
    elif n == 5:
        p = non_mutating[0]
        rule = f"5 traits mutants : lire l'unique trait NON mutant ({p}) dans l'hexagramme dérivé ({transformed_num})."
        y = trans_data["yao_texts"][str(p)]
        texts.append({"source": f"Hex {transformed_num} Line {p} ({y['label']})", "verse": y["verse"], "commentary": y["commentary"]})
    else:  # n == 6
        if primary_num in (1, 2) and "7" in prim_data["yao_texts"]:
            rule = f"6 traits mutants sur Hexagramme {primary_num} : lire le 7e texte (All Nines / All Sixes)."
            y = prim_data["yao_texts"]["7"]
            texts.append({"source": f"Hex {primary_num} Line 7 ({y['label']})", "verse": y["verse"], "commentary": y["commentary"]})
        else:
            rule = f"6 traits mutants : lire le Jugement de l'hexagramme dérivé ({transformed_num})."
            texts.append({"source": f"Hex {transformed_num} Decision (Dérivé)", "text": trans_data["decision"]})

    return {"rule": rule, "selected_texts": texts}


def wu_xing_relation(ti_elem: str, yong_elem: str) -> dict:
    if ti_elem == yong_elem:
        return {"code": "BiHe", "label": "Harmonie (Même Élément)", "valence": "Favorable"}
    if SHENG_NEXT[yong_elem] == ti_elem:
        return {"code": "YongShengTi", "label": "Soutien Naturel (Usage nourrit Corps)", "valence": "Très Favorable"}
    if KE_NEXT[ti_elem] == yong_elem:
        return {"code": "TiKeYong", "label": "Maîtrise Active (Corps contrôle Usage)", "valence": "Favorable"}
    if SHENG_NEXT[ti_elem] == yong_elem:
        return {"code": "TiShengYong", "label": "Dépense d'Énergie (Corps nourrit Usage)", "valence": "Vigilance"}
    return {"code": "YongKeTi", "label": "Pression Extérieure (Usage contrôle Corps)", "valence": "Défavorable / Test"}


def seasonal_strength(ti_elem: str, month: int) -> dict:
    if month in (2, 3, 4):
        season, table = "Printemps", {"Wood": "Wang (Prospère)", "Fire": "Xiang (Soutenu)", "Water": "Xiu (Repos)", "Metal": "Qiu (Prisonnier)", "Earth": "Si (Éteint)"}
    elif month in (5, 6, 7):
        season, table = "Été", {"Fire": "Wang (Prospère)", "Earth": "Xiang (Soutenu)", "Wood": "Xiu (Repos)", "Water": "Qiu (Prisonnier)", "Metal": "Si (Éteint)"}
    elif month in (8, 9, 10):
        season, table = "Automne", {"Metal": "Wang (Prospère)", "Water": "Xiang (Soutenu)", "Earth": "Xiu (Repos)", "Fire": "Qiu (Prisonnier)", "Wood": "Si (Éteint)"}
    else:
        season, table = "Hiver", {"Water": "Wang (Prospère)", "Wood": "Xiang (Soutenu)", "Metal": "Xiu (Repos)", "Earth": "Qiu (Prisonnier)", "Fire": "Si (Éteint)"}
    return {"season": season, "ti_element": ti_elem, "state": table[ti_elem]}


def draw_meihua(numbers: list[int] | None = None, dt: datetime.datetime | None = None) -> tuple[list[int], dict]:
    """Calcule les 6 traits par la méthode Meihua Yishu (instant t ou 2 nombres)."""
    now = dt or datetime.datetime.now()
    shichen = ((now.hour + 1) // 2) % 12 + 1  # 1..12 (Zi=1..Hai=12)
    year_branch = ((now.year - 4) % 12) + 1

    if numbers and len(numbers) >= 2:
        upper_idx = (numbers[0] % 8) or 8
        lower_idx = (numbers[1] % 8) or 8
        moving_pos = ((numbers[0] + numbers[1] + shichen) % 6) or 6
        basis = f"numbers={numbers[:2]}, shichen={shichen}"
    else:
        s_upper = year_branch + now.month + now.day
        s_lower = s_upper + shichen
        upper_idx = (s_upper % 8) or 8
        lower_idx = (s_lower % 8) or 8
        moving_pos = (s_lower % 6) or 6
        basis = f"year_branch={year_branch}, month={now.month}, day={now.day}, shichen={shichen}"

    bits = XIANTIAN_TO_BITS[lower_idx] + XIANTIAN_TO_BITS[upper_idx]
    lines = []
    for i, b in enumerate(bits):
        pos = i + 1
        if pos == moving_pos:
            lines.append(9 if b == 1 else 6)
        else:
            lines.append(7 if b == 1 else 8)
    return lines, {"basis": basis, "month": now.month, "moving_pos": moving_pos}


def compute_ti_yong(prim_bits: list[int], trans_bits: list[int] | None, mutating: list[int], month: int) -> dict | None:
    if len(mutating) != 1:
        return None
    m_pos = mutating[0]
    lower_name = TRIGRAMS[tuple(prim_bits[0:3])][0]
    upper_name = TRIGRAMS[tuple(prim_bits[3:6])][0]
    if m_pos <= 3:
        ti_name, yong_name, ti_pos = upper_name, lower_name, "upper"
    else:
        ti_name, yong_name, ti_pos = lower_name, upper_name, "lower"

    ti_elem = TRIGRAM_ELEMENT[ti_name]
    yong_elem = TRIGRAM_ELEMENT[yong_name]
    rel_now = wu_xing_relation(ti_elem, yong_elem)

    rel_outcome = None
    if trans_bits:
        t_yong_name = TRIGRAMS[tuple(trans_bits[0:3] if ti_pos == "upper" else trans_bits[3:6])][0]
        t_yong_elem = TRIGRAM_ELEMENT[t_yong_name]
        rel_outcome = {
            "transformed_yong_trigram": t_yong_name,
            "transformed_yong_element": t_yong_elem,
            **wu_xing_relation(ti_elem, t_yong_elem),
        }

    return {
        "ti_trigram": ti_name,
        "ti_element": ti_elem,
        "ti_position": ti_pos,
        "yong_trigram": yong_name,
        "yong_element": yong_elem,
        "present_relation": rel_now,
        "outcome_relation": rel_outcome,
        "seasonal_strength": seasonal_strength(ti_elem, month),
    }


def compute_yin_yang_balance(bits: list[int]) -> dict:
    yang = sum(bits)
    yin = 6 - yang
    return {
        "yang_count": yang,
        "yin_count": yin,
        "yang_pct": round(yang / 6 * 100),
        "yin_pct": round(yin / 6 * 100),
        "perfect_alternation": bits in ([1, 0, 1, 0, 1, 0], [0, 1, 0, 1, 0, 1]),
    }


def compute_reading(lines: list[int], method: str = "manual", question: str = "", line_notes: dict | None = None) -> dict:
    if len(lines) != 6 or any(v not in (6, 7, 8, 9) for v in lines):
        raise ValueError("lines doit contenir exactement 6 entiers parmi {6, 7, 8, 9}.")

    prim_bits = [1 if v in (7, 9) else 0 for v in lines]
    mutating = [i + 1 for i, v in enumerate(lines) if v in (6, 9)]
    trans_bits = [1 - b if (i + 1) in mutating else b for i, b in enumerate(prim_bits)]
    nuc_bits = prim_bits[1:4] + prim_bits[2:5]
    opp_bits = [1 - b for b in prim_bits]
    inv_bits = list(reversed(prim_bits))

    primary = bits_to_hex_info(prim_bits)
    nuclear = bits_to_hex_info(nuc_bits)
    transformed = bits_to_hex_info(trans_bits) if mutating else None
    opposite = bits_to_hex_info(opp_bits)
    inverse = bits_to_hex_info(inv_bits)

    zhu_xi = select_zhu_xi_focus(primary["number"], transformed["number"] if transformed else None, mutating)
    line_algebra = analyze_lines(prim_bits, mutating)
    ti_yong = compute_ti_yong(prim_bits, trans_bits if mutating else None, mutating, datetime.datetime.now().month)
    yin_yang_balance = {
        "primary": compute_yin_yang_balance(prim_bits),
        "transformed": compute_yin_yang_balance(trans_bits) if mutating else None,
    }

    return {
        "timestamp": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "method": method,
        "question": question,
        "line_notes": line_notes or {},
        "lines_bottom_to_top": lines,
        "mutating_positions": mutating,
        "yin_yang_balance": yin_yang_balance,
        "ti_yong_meihua": ti_yong,
        "primary": primary,
        "nuclear": nuclear,
        "transformed": transformed,
        "opposite": opposite,
        "inverse": inverse,
        "line_algebra": line_algebra,
        "zhu_xi_focus": zhu_xi,
    }


def check_and_save_user_event(user_slug: str, reading: dict) -> dict:
    users_dir = os.path.join(vault_root_dir(), "02_CLINIQUES_USERS", user_slug)
    if not os.path.isdir(users_dir):
        raise FileNotFoundError(f"Dossier utilisateur introuvable : {users_dir}")
    yj_dir = os.path.join(users_dir, "01_RAW", "Yi_Jing")
    os.makedirs(yj_dir, exist_ok=True)

    # Garde-fou anti-re-tirage compulsif (Hexagramme 4 Meng : même question < 24h)
    q_norm = re.sub(r"\s+", " ", (reading.get("question") or "").strip().lower())
    cooldown_warning = None
    if q_norm:
        now = datetime.datetime.now(datetime.timezone.utc)
        for fn in os.listdir(yj_dir):
            if not fn.endswith(".json"):
                continue
            try:
                prev = json.load(open(os.path.join(yj_dir, fn), encoding="utf-8"))
                prev_q = re.sub(r"\s+", " ", (prev.get("question") or "").strip().lower())
                prev_ts = datetime.datetime.fromisoformat(prev["timestamp"])
                if prev_q == q_norm and (now - prev_ts).total_seconds() < 86400:
                    cooldown_warning = (
                        f"AVERTISSEMENT HEXAGRAMME 4 (MENG) : Question identique déjà tirée le {prev['timestamp']} "
                        f"({fn}). Le Yi Jing déconseille de re-tirer pour la même question avant qu'un changement réel ait lieu."
                    )
                    break
            except Exception:
                pass

    ts_tag = datetime.datetime.now().strftime("%Y-%m-%d_%H%M%S")
    hex_num = reading["primary"]["number"]
    out_path = os.path.join(yj_dir, f"{ts_tag}_hex{hex_num:02d}.json")
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(reading, f, ensure_ascii=False, indent=2)

    return {"saved_path": out_path, "cooldown_warning": cooldown_warning}


def main():
    ap = argparse.ArgumentParser(description="Moteur déterministe Yi Jing (Alfred Huang + Meihua Yishu)")
    ap.add_argument("--lines", help="6 valeurs de bas en haut séparées par des virgules (ex: 6,7,7,7,8,7)")
    ap.add_argument("--method", choices=["yarrow", "coin", "meihua"], default="yarrow", help="Méthode de calcul ou tirage")
    ap.add_argument("--numbers", help="2 entiers pour Meihua Yishu (ex: 12,45)")
    ap.add_argument("--seed", type=int, help="Graine aléatoire optionnelle pour reproductibilité")
    ap.add_argument("--question", default="", help="Question formulée par l'utilisateur")
    ap.add_argument("--user", help="USER_SLUG optionnel pour sauvegarder dans 02_CLINIQUES_USERS/{USER_SLUG}/01_RAW/Yi_Jing/")
    args = ap.parse_args()

    meihua_meta = None
    if args.lines:
        lines = [int(x.strip()) for x in args.lines.split(",")]
        method = "manual"
    elif args.method == "meihua":
        nums = [int(x.strip()) for x in args.numbers.split(",")] if args.numbers else None
        lines, meihua_meta = draw_meihua(numbers=nums)
        method = "meihua"
    else:
        lines = draw_lines(method=args.method, seed=args.seed)
        method = args.method

    reading = compute_reading(lines, method=method, question=args.question)
    if meihua_meta:
        reading["meihua_meta"] = meihua_meta
    if args.user:
        save_info = check_and_save_user_event(args.user, reading)
        reading["storage"] = save_info

    print(json.dumps(reading, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
