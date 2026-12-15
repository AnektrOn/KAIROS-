#!/usr/bin/env python3
"""Generate golden JSON fixtures from reference/yi_jing_engine.py for TS parity tests."""
from __future__ import annotations

import json
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ENGINE = os.path.join(ROOT, "reference", "yi_jing_engine.py")
OUT_DIR = os.path.join(ROOT, "tooling", "golden", "fixtures")

FIXTURES = [
    (["--lines", "6,7,7,7,8,7"], "manual_one_mutant.json"),
    (["--lines", "7,7,7,7,7,7"], "manual_stable.json"),
    (["--lines", "9,9,9,9,9,9"], "manual_all_mutant.json"),
    (["--method", "meihua", "--numbers", "12,45"], "meihua_numbers.json"),
    (["--method", "yarrow", "--seed", "42"], "yarrow_seed42.json"),
    (["--method", "coin", "--seed", "42"], "coin_seed42.json"),
    (["--lines", "7,8,9,6,7,8"], "manual_two_mutants.json"),
    (["--lines", "9,7,8,6,7,8"], "manual_three_mutants.json"),
]


def strip_volatile(obj: dict) -> dict:
    out = dict(obj)
    out.pop("timestamp", None)
    return out


def main() -> int:
    os.makedirs(OUT_DIR, exist_ok=True)
    for args, filename in FIXTURES:
        cmd = [sys.executable, ENGINE, *args]
        proc = subprocess.run(cmd, capture_output=True, text=True, cwd=ROOT)
        if proc.returncode != 0:
            print(proc.stderr, file=sys.stderr)
            return proc.returncode
        data = json.loads(proc.stdout)
        data = strip_volatile(data)
        path = os.path.join(OUT_DIR, filename)
        with open(path, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
        print("wrote", path)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())