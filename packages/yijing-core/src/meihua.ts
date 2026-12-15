import { XIANTIAN_TO_BITS } from "./constants.js";
import type { LineValue } from "./types.js";
import { getLunarMeihuaBasis } from "./meihua-calendar.js";

export interface MeihuaMeta {
  basis: string;
  month: number;
  moving_pos: number;
  shichen?: number;
  jieqi?: string;
  lunarYear?: number;
  lunarMonth?: number;
  lunarDay?: number;
  seasonElement?: string;
}

export function drawMeihuaLegacy(
  numbers: [number, number] | null,
  dt: Date = new Date(),
): { lines: LineValue[]; meta: MeihuaMeta } {
  const shichen = Math.floor((dt.getHours() + 1) / 2) % 12 || 12;
  const yearBranch = ((dt.getFullYear() - 4) % 12) + 1;
  let upperIdx: number;
  let lowerIdx: number;
  let movingPos: number;
  let basis: string;

  if (numbers && numbers.length >= 2) {
    upperIdx = numbers[0] % 8 || 8;
    lowerIdx = numbers[1] % 8 || 8;
    movingPos = ((numbers[0] + numbers[1] + shichen) % 6) || 6;
    basis = `numbers=${numbers[0]},${numbers[1]}, shichen=${shichen}`;
  } else {
    const sUpper = yearBranch + dt.getMonth() + 1 + dt.getDate();
    const sLower = sUpper + shichen;
    upperIdx = sUpper % 8 || 8;
    lowerIdx = sLower % 8 || 8;
    movingPos = (sLower % 6) || 6;
    basis = `year_branch=${yearBranch}, month=${dt.getMonth() + 1}, day=${dt.getDate()}, shichen=${shichen}`;
  }

  const bits = [...XIANTIAN_TO_BITS[lowerIdx], ...XIANTIAN_TO_BITS[upperIdx]];
  const lines = bits.map((b, i) => {
    const pos = i + 1;
    if (pos === movingPos) return (b === 1 ? 9 : 6) as LineValue;
    return (b === 1 ? 7 : 8) as LineValue;
  });

  return {
    lines,
    meta: {
      basis,
      month: dt.getMonth() + 1,
      moving_pos: movingPos,
      shichen,
    },
  };
}

export function drawMeihua(
  numbers: [number, number] | null,
  dt: Date = new Date(),
  useLunar = true,
): { lines: LineValue[]; meta: MeihuaMeta } {
  if (!useLunar && numbers) return drawMeihuaLegacy(numbers, dt);
  if (!useLunar && !numbers) return drawMeihuaLegacy(null, dt);

  const lunar = getLunarMeihuaBasis(dt, numbers);
  const bits = [
    ...XIANTIAN_TO_BITS[lunar.lowerIdx],
    ...XIANTIAN_TO_BITS[lunar.upperIdx],
  ];
  const lines = bits.map((b, i) => {
    const pos = i + 1;
    if (pos === lunar.movingPos) return (b === 1 ? 9 : 6) as LineValue;
    return (b === 1 ? 7 : 8) as LineValue;
  });
  return {
    lines,
    meta: {
      basis: lunar.basis,
      month: lunar.gregorianMonth,
      moving_pos: lunar.movingPos,
      shichen: lunar.shichen,
      jieqi: lunar.jieqi,
      lunarYear: lunar.lunarYear,
      lunarMonth: lunar.lunarMonth,
      lunarDay: lunar.lunarDay,
      seasonElement: lunar.seasonElement,
    },
  };
}