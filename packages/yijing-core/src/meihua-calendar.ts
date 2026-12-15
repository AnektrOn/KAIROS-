// lunar-javascript has no ESM types; default import at runtime
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-expect-error lunar module
import { Solar } from "lunar-javascript";

const JIEQI_SEASON_ELEMENT: Record<string, string> = {
  立春: "Wood",
  雨水: "Wood",
  惊蛰: "Wood",
  春分: "Wood",
  清明: "Wood",
  谷雨: "Wood",
  立夏: "Fire",
  小满: "Fire",
  芒种: "Fire",
  夏至: "Fire",
  小暑: "Fire",
  大暑: "Fire",
  立秋: "Metal",
  处暑: "Metal",
  白露: "Metal",
  秋分: "Metal",
  寒露: "Metal",
  霜降: "Metal",
  立冬: "Water",
  小雪: "Water",
  大雪: "Water",
  冬至: "Water",
  小寒: "Water",
  大寒: "Water",
};

export function shichenFromDate(dt: Date): number {
  return Math.floor((dt.getHours() + 1) / 2) % 12 || 12;
}

export function seasonElementFromJieqi(name: string): string {
  return JIEQI_SEASON_ELEMENT[name] ?? "Earth";
}

export interface LunarMeihuaBasis {
  upperIdx: number;
  lowerIdx: number;
  movingPos: number;
  shichen: number;
  basis: string;
  jieqi: string;
  lunarYear: number;
  lunarMonth: number;
  lunarDay: number;
  gregorianMonth: number;
  seasonElement: string;
  yearBranch: number;
}

export function getLunarMeihuaBasis(
  dt: Date,
  numbers: [number, number] | null,
): LunarMeihuaBasis {
  const solar = Solar.fromYmdHms(
    dt.getFullYear(),
    dt.getMonth() + 1,
    dt.getDate(),
    dt.getHours(),
    dt.getMinutes(),
    dt.getSeconds(),
  );
  const lunar = solar.getLunar();
  const jieqi = lunar.getJieQi() || lunar.getPrevJieQi()?.getName() || "冬至";
  const seasonElement = seasonElementFromJieqi(jieqi);

  const lunarYear = lunar.getYear();
  const lunarMonth = Math.abs(lunar.getMonth());
  const lunarDay = lunar.getDay();
  const shichen = shichenFromDate(dt);

  const yearZhi = lunar.getYearZhiIndex() + 1;
  const yearBranch = yearZhi;

  let upperIdx: number;
  let lowerIdx: number;
  let movingPos: number;
  let basis: string;

  if (numbers && numbers.length >= 2) {
    upperIdx = numbers[0] % 8 || 8;
    lowerIdx = numbers[1] % 8 || 8;
    movingPos = ((numbers[0] + numbers[1] + shichen) % 6) || 6;
    basis = `lunar_numbers n1=${numbers[0]} n2=${numbers[1]} shichen=${shichen} jieqi=${jieqi}`;
  } else {
    const sUpper = yearBranch + lunarMonth + lunarDay;
    const sLower = sUpper + shichen;
    upperIdx = sUpper % 8 || 8;
    lowerIdx = sLower % 8 || 8;
    movingPos = (sLower % 6) || 6;
    basis = `lunar_time yearBranch=${yearBranch} lunarMonth=${lunarMonth} lunarDay=${lunarDay} shichen=${shichen} jieqi=${jieqi}`;
  }

  return {
    upperIdx,
    lowerIdx,
    movingPos,
    shichen,
    basis,
    jieqi,
    lunarYear,
    lunarMonth,
    lunarDay,
    gregorianMonth: dt.getMonth() + 1,
    seasonElement,
    yearBranch,
  };
}