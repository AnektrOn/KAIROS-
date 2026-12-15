/** Houtian Bagua sectors: N Kan, NE Gen, E Zhen, SE Xun, S Li, SW Kun, W Dui, NW Qian */
export const HOUTIAN_SECTOR_TO_BITS: number[][] = [
  [0, 1, 0],
  [0, 0, 1],
  [1, 0, 0],
  [0, 1, 1],
  [1, 0, 1],
  [0, 0, 0],
  [1, 1, 0],
  [1, 1, 1],
];

/** Sud = 0 rad (Li). θ input: atan2 with y up → adjust. */
export function sectorFromAngle(theta: number): number {
  const southAligned = (theta + Math.PI / 2 + Math.PI / 8 + 2 * Math.PI) % (2 * Math.PI);
  return Math.floor(southAligned / (Math.PI / 4)) % 8;
}

export function bitsForSector(sector: number): number[] {
  return [...HOUTIAN_SECTOR_TO_BITS[sector % 8]!];
}

export function rotateBitsLower(bits: number[], steps: number): number[] {
  const names = [
    [1, 1, 1],
    [1, 1, 0],
    [1, 0, 0],
    [0, 1, 1],
    [1, 0, 1],
    [0, 0, 0],
    [0, 0, 1],
    [0, 1, 0],
  ];
  const key = bits.join(",");
  let idx = names.findIndex((n) => n.join(",") === key);
  if (idx < 0) idx = 5;
  return [...names[(idx + steps) % 8]!];
}