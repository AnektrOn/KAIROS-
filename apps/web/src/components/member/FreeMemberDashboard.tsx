"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MemberShell } from "@/components/member/MemberShell";
import { BentoCard } from "@/components/member/BentoCard";
import { getAccount, normalizeEntitlements, updateAccountDisplayName } from "@/lib/account";
import {
  buildFreeMemberSnapshot,
  type FreeMemberSnapshot,
} from "@/lib/memberFreeProgress";
import { exportAllJson, loadAppState, listReadingHistory } from "@/lib/db";
import type { KairosAccountDto } from "@kairos/yijing-contracts";

const FEATURES = [
  { title: "Yi Jing local", icon: "☷", hint: "Hors ligne" },
  { title: "BaZi", icon: "☯", hint: "Ancrage" },
  { title: "Constellation", icon: "◈", hint: "3 pions" },
  { title: "Journal J+3", icon: "☰", hint: "Boucle" },
];

function resumeHref() {
  return "/app";
}

export function FreeMemberDashboard() {
  const [account, setAccount] = useState<KairosAccountDto | null>(null);
  const [snapshot, setSnapshot] = useState<FreeMemberSnapshot | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [profileSaved, setProfileSaved] = useState<string | null>(null);
  const [exportNotice, setExportNotice] = useState<string | null>(null);
  const [aiPremium, setAiPremium] = useState(false);

  const reload = async () => {
    const acc = await getAccount();
    setAccount(acc);
    setDisplayName(acc?.displayName ?? "");
    const st = await loadAppState();
    setAiPremium(normalizeEntitlements(st.entitlements).aiPremium);
    const readings = await listReadingHistory();
    setSnapshot(buildFreeMemberSnapshot(st, readings));
  };

  useEffect(() => {
    void reload().catch((err) => {
      console.error("member dashboard reload", err);
      setSnapshot(
        buildFreeMemberSnapshot(
          {
            id: "main",
            entitlements: { p2Unlocked: false, p3Subscribed: false, aiPremium: false },
          },
          [],
        ),
      );
    });
  }, []);

  const hasAccount = !!account;
  const displayTitle = account?.displayName || (hasAccount ? "Votre espace" : "Tableau de bord");

  const saveName = async () => {
    if (!hasAccount) return;
    try {
      const acc = await updateAccountDisplayName(displayName);
      setAccount(acc);
      setProfileSaved("Enregistré");
      setTimeout(() => setProfileSaved(null), 2000);
    } catch (err) {
      setProfileSaved(err instanceof Error ? err.message : "Erreur");
    }
  };

  const doneCount =
    snapshot?.milestones.filter((m) => m.status === "done").length ?? 0;
  const totalMilestones = snapshot?.milestones.length ?? 5;

  return (
    <MemberShell
      active="home"
      title={displayTitle}
      subtitle={
        snapshot
          ? `Étape ${snapshot.resumeStep} / 3 · ${doneCount}/${totalMilestones} jalons`
          : "Chargement…"
      }
      onRefresh={() => void reload()}
    >
      <div className="member-bento">
        {snapshot && (
          <BentoCard span="2x2" variant="accent" className="justify-between">
            <div>
              <p className="bento-kicker text-kairos-yang">Reprendre</p>
              <p className="calm-serif mt-2 text-2xl font-medium leading-tight text-kairos-text md:text-3xl">
                {snapshot.resumeLabel}
              </p>
              <p className="mt-2 max-w-sm text-xs leading-relaxed text-kairos-muted md:text-sm">
                Même logique qu&apos;avant, mais en un coup d&apos;œil : votre prochain geste
                dans le tunnel.
              </p>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Link
                href={resumeHref()}
                className="mirai-btn-primary mirai-touch-target inline-flex px-5 py-2.5 text-sm"
              >
                Continuer
              </Link>
              <Link href="/app" className="text-xs font-medium text-kairos-muted underline">
                Tirage direct
              </Link>
            </div>
          </BentoCard>
        )}

        {snapshot && (
          <BentoCard span="1x1" variant="muted" className="justify-center text-center">
            <p className="bento-kicker">Phase</p>
            <p className="calm-serif mt-1 text-3xl font-medium text-kairos-text">
              {snapshot.resumeStep}
              <span className="text-lg text-kairos-muted">/3</span>
            </p>
          </BentoCard>
        )}

        {snapshot && snapshot.checkInsDue > 0 && (
          <BentoCard span="1x1" variant="accent" className="justify-center">
            <p className="bento-kicker text-kairos-yang">J+3</p>
            <Link href="/history" className="calm-serif text-xl font-medium text-kairos-text">
              {snapshot.checkInsDue} en attente
            </Link>
          </BentoCard>
        )}

        {snapshot && snapshot.checkInsDue === 0 && (
          <BentoCard span="1x1" className="justify-center">
            <p className="bento-kicker">Lectures</p>
            <p className="calm-serif mt-1 text-2xl font-medium text-kairos-text">
              {snapshot.readingsCount}
            </p>
          </BentoCard>
        )}

        {snapshot && (
          <BentoCard span="2x3" className="md:col-span-2 lg:col-span-2">
            <div className="flex items-baseline justify-between gap-2">
              <p className="bento-kicker">Parcours</p>
              <span className="text-[10px] text-kairos-muted">
                {doneCount}/{totalMilestones}
              </span>
            </div>
            <ul className="mt-3 flex-1 space-y-1.5 overflow-auto">
              {snapshot.milestones.map((m) => (
                <li
                  key={m.id}
                  className={`flex items-start gap-2.5 rounded-xl px-2 py-2 text-xs md:text-sm ${
                    m.status === "current" ? "bg-white/60 ring-1 ring-kairos-yang/15" : ""
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] ${
                      m.status === "done"
                        ? "bg-kairos-yin/15 text-kairos-yin"
                        : m.status === "current"
                          ? "bg-kairos-yang text-[#FCFBF8]"
                          : "border border-black/10 text-kairos-muted"
                    }`}
                  >
                    {m.status === "done" ? "✓" : m.status === "current" ? "→" : "·"}
                  </span>
                  <span>
                    <span className="font-medium text-kairos-text">{m.title}</span>
                    <span className="mt-0.5 block text-[11px] text-kairos-muted">{m.detail}</span>
                  </span>
                </li>
              ))}
            </ul>
          </BentoCard>
        )}

        {snapshot && (
          <BentoCard span="2x2" variant="yin" className="md:col-span-2">
            <div className="flex items-center justify-between">
              <p className="bento-kicker">Journal</p>
              <Link href="/history" className="text-[11px] text-kairos-yang underline">
                Ouvrir
              </Link>
            </div>
            {snapshot.readingsCount === 0 ? (
              <p className="mt-3 flex-1 text-sm leading-relaxed text-kairos-muted">
                Aucune lecture pour l&apos;instant. Le cockpit propose achillée, souffle et
                constellation du jour.
              </p>
            ) : (
              <div className="mt-3 flex flex-1 flex-col justify-end">
                <p className="calm-serif text-lg font-medium text-kairos-text line-clamp-2">
                  {snapshot.lastReadingTitle}
                </p>
                <p className="mt-1 text-[11px] text-kairos-muted">
                  {snapshot.lastReadingAt
                    ? new Date(snapshot.lastReadingAt).toLocaleString("fr-FR", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })
                    : null}
                </p>
              </div>
            )}
          </BentoCard>
        )}

        {FEATURES.map((f) => (
          <BentoCard key={f.title} span="1x1" className="justify-between">
            <span className="text-lg opacity-80" aria-hidden>
              {f.icon}
            </span>
            <div>
              <p className="text-sm font-medium text-kairos-text">{f.title}</p>
              <p className="text-[10px] text-kairos-muted">{f.hint}</p>
            </div>
          </BentoCard>
        ))}

        <BentoCard span="2x2" id="compte" className="md:col-span-2 lg:col-span-2">
          <p className="bento-kicker">Profil</p>
          {!hasAccount ? (
            <div className="mt-2 flex flex-1 flex-col justify-between gap-4 text-sm text-kairos-muted">
              <p>
                Session dev optionnelle. L&apos;app reste ouverte ; la clé active{" "}
                <code className="text-[10px]">dev@local.kairos</code>.
              </p>
              <div className="flex flex-wrap gap-2">
                <Link href="/signup?next=/member" className="mirai-btn-primary mirai-touch-target px-4 py-2 text-xs">
                  Clé locale
                </Link>
                <Link href="/app" className="mirai-btn-ghost mirai-touch-target px-4 py-2 text-xs">
                  App
                </Link>
              </div>
            </div>
          ) : (
            <div className="mt-3 flex flex-1 flex-col gap-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-[10px] text-kairos-muted">Prénom</label>
                  <input
                    className="mirai-input mt-1 w-full px-3 py-2 text-sm"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-[10px] text-kairos-muted">E-mail</label>
                  <input
                    className="mirai-input mt-1 w-full cursor-not-allowed px-3 py-2 text-sm opacity-70"
                    value={account?.email ?? ""}
                    readOnly
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={() => void saveName()}
                className="mirai-btn-ghost mirai-touch-target w-fit px-4 py-2 text-xs"
              >
                {profileSaved ?? "Enregistrer"}
              </button>
            </div>
          )}
        </BentoCard>

        <BentoCard span="2x1" className="justify-center md:col-span-2">
          <p className="bento-kicker">Données</p>
          <button
            type="button"
            className="mt-2 text-left text-sm font-medium text-kairos-text underline underline-offset-2"
            onClick={() =>
              exportAllJson().then(async (j) => {
                await navigator.clipboard?.writeText(j);
                setExportNotice("JSON copié");
                setTimeout(() => setExportNotice(null), 2500);
              })
            }
          >
            {exportNotice ?? "Exporter JSON local"}
          </button>
        </BentoCard>

        {!aiPremium && (
          <BentoCard span="2x1" variant="muted" className="justify-center md:col-span-2">
            <p className="bento-kicker">Option</p>
            <Link href="/subscribe" className="mt-1 text-sm font-medium text-kairos-yang">
              Kairos+ · IA optionnelle →
            </Link>
          </BentoCard>
        )}

        {aiPremium && (
          <BentoCard span="2x1" variant="accent" className="justify-center md:col-span-2">
            <Link href="/member/plus" className="text-sm font-medium text-kairos-yang">
              Espace Kairos+ actif →
            </Link>
          </BentoCard>
        )}
      </div>
    </MemberShell>
  );
}