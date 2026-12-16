export type LineValue = 6 | 7 | 8 | 9;
export type ContextCategory = "decision" | "relational" | "energy" | "transition";

export type DrawMethod = "yarrow" | "coin" | "manual" | "meihua";

export type ReadingMethod =
  | "meihua_time"
  | "meihua_numbers"
  | "meihua_rhythm"
  | "meihua_phrase"
  | "tactile_sliders"
  | "tactile_pad"
  | "diagnostic"
  | "yarrow"
  | "yarrow_cuts"
  | "breath"
  | "constellation"
  | "coin"
  | "manual";

export interface WuXingRelation {
  code: string;
  label: string;
  valence: string;
}

export interface HexagramInfo {
  number: number;
  pinyin: string;
  title: string;
  lower_trigram: string;
  upper_trigram: string;
  bits: number[];
}

export interface YinYangBalance {
  yang_count: number;
  yin_count: number;
  yang_pct: number;
  yin_pct: number;
  perfect_alternation: boolean;
  gap_to_balance?: number;
}

export interface LineAlgebraRow {
  position: number;
  polarity: "Yang" | "Yin";
  mutating: boolean;
  correct_position: boolean;
  central: boolean;
  resonant_with: number | null;
  floor_label?: string;
}

export interface ZhuXiFocus {
  rule: string;
  selected_texts: Array<Record<string, string>>;
}

export interface CoreReading {
  timestamp: string;
  method: DrawMethod | string;
  question: string;
  line_notes: Record<string, string>;
  lines_bottom_to_top: LineValue[];
  mutating_positions: number[];
  yin_yang_balance: {
    primary: YinYangBalance;
    transformed: YinYangBalance | null;
  };
  ti_yong_meihua: Record<string, unknown> | null;
  primary: HexagramInfo;
  nuclear: HexagramInfo;
  transformed: HexagramInfo | null;
  opposite: HexagramInfo;
  inverse: HexagramInfo;
  line_algebra: LineAlgebraRow[];
  zhu_xi_focus: ZhuXiFocus;
  meihua_timeline?: Record<string, unknown> | null;
  meihua_meta?: Record<string, unknown>;
}