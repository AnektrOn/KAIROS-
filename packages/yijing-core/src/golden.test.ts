import { readFileSync, readdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { describe, expect, it } from "vitest";
import { setHexagramDataDir } from "./hex-loader.js";
import { computeReading } from "./reading.js";

const pkgRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const repoRoot = dirname(dirname(pkgRoot));
setHexagramDataDir(join(pkgRoot, "data", "hex"));

const fixturesDir = join(repoRoot, "tooling", "golden", "fixtures");

function stripVolatile(obj: Record<string, unknown>): Record<string, unknown> {
  const copy = { ...obj };
  delete copy.timestamp;
  const bal = copy.yin_yang_balance as Record<string, unknown> | undefined;
  if (bal?.primary && typeof bal.primary === "object") {
    const p = { ...(bal.primary as object) } as Record<string, unknown>;
    delete p.gap_to_balance;
    bal.primary = p;
  }
  if (bal?.transformed && typeof bal.transformed === "object") {
    const t = { ...(bal.transformed as object) } as Record<string, unknown>;
    delete t.gap_to_balance;
    bal.transformed = t;
  }
  if (copy.ti_yong_meihua && typeof copy.ti_yong_meihua === "object") {
    const ty = { ...(copy.ti_yong_meihua as object) } as Record<string, unknown>;
    delete ty.ui_present;
    copy.ti_yong_meihua = ty;
  }
  return copy;
}

describe("golden parity with reference Python", () => {
  const files = readdirSync(fixturesDir).filter((f) => f.endsWith(".json"));

  for (const file of files) {
    it(`matches ${file}`, () => {
      const golden = JSON.parse(
        readFileSync(join(fixturesDir, file), "utf-8"),
      ) as Record<string, unknown>;
      const lines = golden.lines_bottom_to_top as number[] | undefined;
      if (!lines?.length) return;
      const method = (golden.method as string) ?? "manual";

      const month = 12;

      const result = computeReading(lines as [6, 7, 8, 9], {
        method,
        month,
      });

      const stripped = stripVolatile(result as unknown as Record<string, unknown>);
      const expected = stripVolatile(golden);
      expect(stripped.lines_bottom_to_top).toEqual(expected.lines_bottom_to_top);
      expect(stripped.mutating_positions).toEqual(expected.mutating_positions);
      expect(stripped.primary).toEqual(expected.primary);
      expect(stripped.nuclear).toEqual(expected.nuclear);
      expect(stripped.transformed).toEqual(expected.transformed);
      expect(stripped.yin_yang_balance).toEqual(expected.yin_yang_balance);
      const stripFloors = (rows: unknown) =>
        (rows as Array<Record<string, unknown>>).map(({ floor_label, ...r }) => r);
      expect(stripFloors(stripped.line_algebra)).toEqual(
        stripFloors(expected.line_algebra),
      );
      expect(stripped.zhu_xi_focus).toEqual(expected.zhu_xi_focus);
      if (expected.ti_yong_meihua) {
        expect(stripped.ti_yong_meihua).toEqual(expected.ti_yong_meihua);
      }
    });
  }
});