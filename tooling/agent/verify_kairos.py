#!/usr/bin/env python3
"""
KAIROS — vérification obligatoire pour l'agent (UI + non-régression).

Usage:
  python3 tooling/agent/verify_kairos.py           # rapide (statique)
  python3 tooling/agent/verify_kairos.py --full    # build + E2E tunnel
  python3 tooling/agent/verify_kairos.py --json  # sortie machine

Code de sortie: 0 = OK, 1 = échec (l'agent doit corriger avant de conclure).
"""

from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from dataclasses import dataclass, field
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[2]
WEB_SRC = REPO_ROOT / "apps" / "web" / "src"
WEB_APP = REPO_ROOT / "apps" / "web"

FORBIDDEN_UI_PATTERNS: list[tuple[str, str]] = [
    (r"\bbg-black\b", "bg-black (zéro dark mode)"),
    (r"\bbg-black/", "bg-black/*"),
    (r"\bbg-zinc-", "bg-zinc-*"),
    (r"\bbg-slate-", "bg-slate-*"),
    (r"(?<!-)dark:", "dark: Tailwind (mode sombre interdit)"),
    (r"border-white/", "border-white/* (utiliser border-kairos-glass)"),
    (r"#0a0a0a", "noir pur #0a0a0a (utiliser --kairos-ink)"),
]

REQUIRED_PATHS = [
    "apps/web/src/components/MiraiMotif.tsx",
    "apps/web/src/components/SiteShell.tsx",
    "apps/web/src/app/globals.css",
    "apps/web/e2e/tunnel-v2.spec.ts",
]


@dataclass
class CheckResult:
    name: str
    ok: bool
    detail: str = ""

    def to_dict(self) -> dict:
        return {"name": self.name, "ok": self.ok, "detail": self.detail}


@dataclass
class Report:
    results: list[CheckResult] = field(default_factory=list)

    @property
    def passed(self) -> bool:
        return all(r.ok for r in self.results)

    def add(self, name: str, ok: bool, detail: str = "") -> None:
        self.results.append(CheckResult(name, ok, detail))

    def to_dict(self) -> dict:
        return {
            "passed": self.passed,
            "checks": [r.to_dict() for r in self.results],
        }


def _run(cmd: list[str], cwd: Path, timeout: int = 600) -> tuple[int, str]:
    proc = subprocess.run(
        cmd,
        cwd=cwd,
        capture_output=True,
        text=True,
        timeout=timeout,
    )
    out = (proc.stdout or "") + (proc.stderr or "")
    return proc.returncode, out.strip()


def check_repo_layout(report: Report) -> None:
    missing = [p for p in REQUIRED_PATHS if not (REPO_ROOT / p).is_file()]
    if missing:
        report.add("repo_layout", False, f"Fichiers manquants: {', '.join(missing)}")
    else:
        report.add("repo_layout", True, "Fichiers MIRAI / E2E présents")


def check_forbidden_ui(report: Report) -> None:
    if not WEB_SRC.is_dir():
        report.add("ui_forbidden_patterns", False, f"Dossier introuvable: {WEB_SRC}")
        return

    hits: list[str] = []
    extensions = {".tsx", ".ts", ".css"}
    for path in WEB_SRC.rglob("*"):
        if path.suffix not in extensions:
            continue
        try:
            text = path.read_text(encoding="utf-8")
        except OSError:
            continue
        rel = path.relative_to(REPO_ROOT)
        for pattern, label in FORBIDDEN_UI_PATTERNS:
            if re.search(pattern, text):
                hits.append(f"{rel} → {label}")

    if hits:
        report.add(
            "ui_forbidden_patterns",
            False,
            f"{len(hits)} violation(s): " + "; ".join(hits[:12])
            + (" …" if len(hits) > 12 else ""),
        )
    else:
        report.add("ui_forbidden_patterns", True, "Aucun motif UI interdit dans apps/web/src")


def check_app_member_shell(report: Report) -> None:
    kairos_app = REPO_ROOT / "apps/web/src/components/KairosApp.tsx"
    if not kairos_app.is_file():
        report.add("app_member_shell", False, "KairosApp.tsx absent")
        return
    text = kairos_app.read_text(encoding="utf-8")
    if "MemberShell" not in text:
        report.add(
            "app_member_shell",
            False,
            "/app doit utiliser MemberShell (vue desktop + navigation membre)",
        )
    elif "tunnel-shell" not in text or "TunnelRail" not in text:
        report.add(
            "app_member_shell",
            False,
            "KairosApp doit inclure tunnel-shell + TunnelRail",
        )
    else:
        report.add("app_member_shell", True, "MemberShell + tunnel grille /app OK")


def check_business_sanctuary(report: Report) -> None:
    """Détecte des imports suspects supprimés du flux (sanctuaire documenté)."""
    kairos_app = REPO_ROOT / "apps/web/src/components/KairosApp.tsx"
    if not kairos_app.is_file():
        report.add("business_sanctuary", False, "KairosApp.tsx absent")
        return
    text = kairos_app.read_text(encoding="utf-8")
    required = [
        "runReading",
        "computeNatalSignature",
        "saveAppState",
        "goTunnelStep",
    ]
    missing = [s for s in required if s not in text]
    if missing:
        report.add(
            "business_sanctuary",
            False,
            f"Symboles métier absents de KairosApp: {', '.join(missing)}",
        )
    else:
        report.add("business_sanctuary", True, "Symboles métier présents dans KairosApp")


def check_web_build(report: Report) -> None:
    code, out = _run(["pnpm", "--filter", "web", "build"], REPO_ROOT, timeout=900)
    if code != 0:
        report.add("web_build", False, out[-4000:] if len(out) > 4000 else out)
    else:
        report.add("web_build", True, "pnpm --filter web build OK")


def check_e2e_tunnel(report: Report) -> None:
    import os

    env = {**os.environ, "PORT": "3019", "CI": "1"}
    proc = subprocess.run(
        ["pnpm", "exec", "playwright", "test", "e2e/tunnel-v2.spec.ts"],
        cwd=WEB_APP,
        capture_output=True,
        text=True,
        timeout=300,
        env=env,
    )
    out = (proc.stdout or "") + (proc.stderr or "")
    if proc.returncode != 0:
        report.add("e2e_tunnel", False, out[-4000:] if len(out) > 4000 else out)
    else:
        report.add("e2e_tunnel", True, "tunnel-v2.spec.ts OK")


def print_report(report: Report, as_json: bool) -> None:
    if as_json:
        print(json.dumps(report.to_dict(), indent=2, ensure_ascii=False))
        return
    print("═" * 60)
    print("KAIROS verify_kairos — rapport agent")
    print("═" * 60)
    for r in report.results:
        mark = "✓" if r.ok else "✗"
        print(f"  [{mark}] {r.name}")
        if r.detail:
            for line in r.detail.splitlines()[:8]:
                print(f"      {line}")
    print("─" * 60)
    print("RÉSULTAT:", "PASS" if report.passed else "FAIL — corriger avant de conclure")
    print("═" * 60)


def main() -> int:
    parser = argparse.ArgumentParser(description="Vérification agent KAIROS")
    parser.add_argument(
        "--full",
        action="store_true",
        help="build web + E2E (plus lent, à utiliser avant livraison UI)",
    )
    parser.add_argument("--json", action="store_true", help="sortie JSON")
    args = parser.parse_args()

    report = Report()
    check_repo_layout(report)
    check_forbidden_ui(report)
    check_app_member_shell(report)
    check_business_sanctuary(report)

    if args.full:
        check_web_build(report)
        check_e2e_tunnel(report)

    print_report(report, args.json)
    return 0 if report.passed else 1


if __name__ == "__main__":
    sys.exit(main())