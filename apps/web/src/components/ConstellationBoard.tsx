"use client";

import { useMemo, useRef, useState } from "react";
import {
  computeConstellation,
  sectorFromAngle,
  type ConstellationInput,
  type PawnPolar,
} from "@kairos/constellation-geo";
import type { LineValue } from "@kairos/yijing-contracts";
import { LiveHexStrip } from "./LiveHexStrip";

type PawnKey = "MOI" | "ENJEU" | "TENSION";

interface SectorMeta {
  index: number;
  name: string;
  meaning: string;
  angle: number;
}

/** Aligné 1:1 avec sectorFromAngle() / HOUTIAN_SECTOR_TO_BITS */
const SECTORS: SectorMeta[] = [
  { index: 0, name: "Profondeur", meaning: "Flou, doute, passage délicat", angle: (3 * Math.PI) / 2 },
  { index: 1, name: "Pause", meaning: "Arrêt, limite, consolidation", angle: (7 * Math.PI) / 4 },
  { index: 2, name: "Impulsion", meaning: "Démarrage, secousse, action", angle: 0 },
  { index: 3, name: "Influence", meaning: "Souplesse, lien, diffusion", angle: Math.PI / 4 },
  { index: 4, name: "Clarté", meaning: "Lucidité, visibilité, mise à plat", angle: Math.PI / 2 },
  { index: 5, name: "Accueil", meaning: "Écoute, soutien, réceptivité", angle: (3 * Math.PI) / 4 },
  { index: 6, name: "Échange", meaning: "Dialogue, accord, ouverture", angle: Math.PI },
  { index: 7, name: "Cap", meaning: "Décision ferme, direction", angle: (5 * Math.PI) / 4 },
];

const SIZE = 340;
const CX = SIZE / 2;
const CY = SIZE / 2;
const RADIUS = 98;

const defaultPawn = (angle: number): PawnPolar => ({
  r: 0.6,
  theta: angle,
  weight: 1,
});

function pawnXY(p: PawnPolar) {
  return {
    x: CX + p.r * RADIUS * Math.cos(p.theta),
    y: CY - p.r * RADIUS * Math.sin(p.theta),
  };
}

function clientToPolar(
  clientX: number,
  clientY: number,
  rect: DOMRect,
): { r: number; theta: number } {
  const sx = ((clientX - rect.left) / rect.width) * SIZE;
  const sy = ((clientY - rect.top) / rect.height) * SIZE;
  const dx = sx - CX;
  const dy = CY - sy;
  const rawTheta = Math.atan2(dy, dx);
  const theta = rawTheta < 0 ? rawTheta + Math.PI * 2 : rawTheta;
  const r = Math.min(0.95, Math.max(0.08, Math.hypot(dx, dy) / RADIUS));
  return { r, theta };
}

function sectorForTheta(theta: number): SectorMeta {
  return SECTORS[sectorFromAngle(theta)] ?? SECTORS[0]!;
}

export function ConstellationBoard({
  onComplete,
}: {
  onComplete: (input: ConstellationInput) => void;
}) {
  const [moi, setMoi] = useState(defaultPawn(0));
  const [enjeu, setEnjeu] = useState(defaultPawn(Math.PI / 2));
  const [tension, setTension] = useState({
    ...defaultPawn(Math.PI),
    weight: 1.4,
  });
  const [active, setActive] = useState<PawnKey>("MOI");
  const [dragging, setDragging] = useState<PawnKey | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const preview = useMemo(() => {
    try {
      return computeConstellation({ moi, enjeu, tension });
    } catch {
      return null;
    }
  }, [moi, enjeu, tension]);

  const updatePawn = (key: PawnKey, polar: { r: number; theta: number }) => {
    if (key === "MOI") setMoi((s) => ({ ...s, ...polar }));
    else if (key === "ENJEU") setEnjeu((s) => ({ ...s, ...polar }));
    else setTension((s) => ({ ...s, ...polar }));
  };

  const dots = [
    {
      label: "MOI" as const,
      hint: "Où tu es",
      guide: "Place MOI (or) sur le mot qui décrit ton état actuel. Près du centre = flou/neutre, vers le bord = très marqué.",
      p: moi,
      color: "var(--kairos-yang)",
    },
    {
      label: "ENJEU" as const,
      hint: "Ce que tu vises",
      guide: "Place ENJEU (bleu) vers ce que tu cherches à obtenir ou clarifier. La flèche MOI → ENJEU trace ton mouvement.",
      p: enjeu,
      color: "var(--kairos-yin)",
    },
    {
      label: "TENSION" as const,
      hint: "Ce qui coince",
      guide: "Place TENSION (rouge) sur ce qui freine ou résiste. Plus le point est loin du milieu, plus il déclenche une bascule.",
      p: tension,
      color: "var(--kairos-mutant)",
    },
  ];

  const moiPos = pawnXY(moi);
  const enjeuPos = pawnXY(enjeu);
  const tensionPos = pawnXY(tension);
  const midPos = { x: (moiPos.x + enjeuPos.x) / 2, y: (moiPos.y + enjeuPos.y) / 2 };

  const activeDot = dots.find((d) => d.label === active)!;
  const activeSector = sectorForTheta(activeDot.p.theta);
  const moiSector = moi.r < 0.15 ? null : sectorForTheta(moi.theta);
  const vecAngle = Math.atan2(
    enjeu.r * Math.sin(enjeu.theta) - moi.r * Math.sin(moi.theta),
    enjeu.r * Math.cos(enjeu.theta) - moi.r * Math.cos(moi.theta),
  );
  const enjeuMoveSector = sectorForTheta(vecAngle);

  return (
    <div className="space-y-4">
      <details className="mirai-card group space-y-2 p-3.5 text-xs lg:open">
        <summary className="cursor-pointer list-none font-medium text-kairos-text marker:content-none [&::-webkit-details-marker]:hidden">
          Comment placer les 3 points
          <span className="ms-2 text-[10px] font-normal text-kairos-muted group-open:hidden">
            (afficher)
          </span>
        </summary>
        <div className="flex flex-wrap gap-2 pt-2">
          {dots.map((d, idx) => (
            <button
              key={d.label}
              type="button"
              onClick={() => setActive(d.label)}
              className={`min-h-11 rounded-full px-3 py-2 text-xs font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kairos-yang ${
                active === d.label
                  ? "bg-kairos-yang text-[#FCFBF8]"
                  : "bg-[#EFECE4] text-kairos-muted hover:text-kairos-text"
              }`}
            >
              {idx + 1}. {d.label} · {d.hint}
            </button>
          ))}
        </div>
        <p className="leading-relaxed text-kairos-muted">{activeDot.guide}</p>
      </details>

      <svg
        ref={svgRef}
        width={SIZE}
        height={SIZE}
        className="mx-auto block w-full max-w-[340px] touch-none select-none cursor-grab active:cursor-grabbing md:max-w-[380px] lg:max-w-[420px]"
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        role="img"
        aria-label="Plateau constellation"
        onPointerDown={(e) => {
          const svg = svgRef.current;
          if (!svg) return;
          const rect = svg.getBoundingClientRect();
          const sx = ((e.clientX - rect.left) / rect.width) * SIZE;
          const sy = ((e.clientY - rect.top) / rect.height) * SIZE;
          let chosen: PawnKey = active;
          let bestDist = 26;
          for (const d of dots) {
            const pos = pawnXY(d.p);
            const dist = Math.hypot(sx - pos.x, sy - pos.y);
            if (dist <= bestDist) {
              bestDist = dist;
              chosen = d.label;
            }
          }
          setActive(chosen);
          setDragging(chosen);
          svg.setPointerCapture?.(e.pointerId);
          updatePawn(chosen, clientToPolar(e.clientX, e.clientY, rect));
          if (typeof navigator !== "undefined") navigator.vibrate?.(6);
        }}
        onPointerMove={(e) => {
          if (!dragging || !svgRef.current) return;
          const rect = svgRef.current.getBoundingClientRect();
          updatePawn(dragging, clientToPolar(e.clientX, e.clientY, rect));
        }}
        onPointerUp={() => setDragging(null)}
        onPointerCancel={() => setDragging(null)}
      >
        <defs>
          <marker
            id="kairos-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--kairos-yin)" fillOpacity="0.85" />
          </marker>
        </defs>

        <circle
          cx={CX}
          cy={CY}
          r={RADIUS}
          fill="var(--kairos-panel)"
          stroke="var(--kairos-yin)"
          strokeOpacity={0.45}
        />
        <circle
          cx={CX}
          cy={CY}
          r={RADIUS * 0.55}
          fill="none"
          stroke="#ffffff"
          strokeOpacity={0.07}
          strokeDasharray="3 4"
        />
        <circle
          cx={CX}
          cy={CY}
          r={RADIUS * 0.15}
          fill="#ffffff"
          fillOpacity={0.03}
          stroke="#ffffff"
          strokeOpacity={0.14}
        />

        {/* Séparateurs des 8 secteurs (décalés de 22.5° pour centrer chaque mot) */}
        {SECTORS.map((s) => {
          const boundary = s.angle + Math.PI / 8;
          return (
            <line
              key={s.index}
              x1={CX}
              y1={CY}
              x2={CX + RADIUS * Math.cos(boundary)}
              y2={CY - RADIUS * Math.sin(boundary)}
              stroke="#ffffff"
              strokeOpacity={0.08}
            />
          );
        })}

        {/* Labels humains des 8 zones tout autour du cercle */}
        {SECTORS.map((s) => {
          const cos = Math.cos(s.angle);
          const sin = Math.sin(s.angle);
          const rLabel = RADIUS + 14;
          const lx = CX + rLabel * cos;
          const ly = CY - rLabel * sin;
          const textAnchor = cos > 0.35 ? "start" : cos < -0.35 ? "end" : "middle";
          const isHighlighted = activeSector.index === s.index && activeDot.p.r >= 0.15;
          return (
            <text
              key={s.index}
              x={lx}
              y={ly}
              textAnchor={textAnchor}
              dominantBaseline="central"
              fill={isHighlighted ? activeDot.color : "#9aa1af"}
              fontSize={isHighlighted ? 11.5 : 10.5}
              fontWeight={isHighlighted ? 600 : 400}
              className="pointer-events-none transition-all"
            >
              {s.name}
            </text>
          );
        })}

        {/* Mouvement MOI -> ENJEU + tiraillement TENSION */}
        <line
          x1={moiPos.x}
          y1={moiPos.y}
          x2={enjeuPos.x}
          y2={enjeuPos.y}
          stroke="var(--kairos-yin)"
          strokeOpacity={0.75}
          strokeWidth={1.75}
          markerEnd="url(#kairos-arrow)"
        />
        <line
          x1={midPos.x}
          y1={midPos.y}
          x2={tensionPos.x}
          y2={tensionPos.y}
          stroke="var(--kairos-mutant)"
          strokeOpacity={0.55}
          strokeWidth={1.25}
          strokeDasharray="4 3"
        />

        <circle cx={CX} cy={CY} r={2.5} fill="var(--kairos-muted)" />
        {dots.map((d) => {
          const { x, y } = pawnXY(d.p);
          const isActive = active === d.label;
          return (
            <g key={d.label}>
              <circle cx={x} cy={y} r={22} fill="transparent" />
              <circle
                cx={x}
                cy={y}
                r={isActive ? 14 : 10}
                fill={d.color}
                stroke={isActive ? "#fff" : "transparent"}
                strokeWidth={2}
                className={dragging ? "" : "transition-all duration-150"}
              />
              <text
                x={x}
                y={y + 3.5}
                textAnchor="middle"
                fill="#0b0c10"
                className="pointer-events-none text-[10px] font-bold"
              >
                {d.label[0]}
              </text>
            </g>
          );
        })}
      </svg>

      {preview && (
        <div className="mirai-card space-y-3 p-3.5 text-xs">
          <div className="flex items-center justify-between text-kairos-muted">
            <span>Figure en direct : Hex #{preview.hexNumber}</span>
            <span>Centre = neutre · Bord = intense</span>
          </div>
          <ul className="space-y-1 text-kairos-text/90">
            <li>
              <span className="text-kairos-yang font-medium">MOI :</span>{" "}
              {moiSector ? (
                <>
                  <strong>{moiSector.name}</strong> ({moiSector.meaning}) ·{" "}
                  {Math.round(moi.r * 100)} %
                </>
              ) : (
                "Au centre (état neutre / non tranché)"
              )}
            </li>
            <li>
              <span className="text-kairos-yin font-medium">Élan (MOI → ENJEU) :</span>{" "}
              direction <strong>{enjeuMoveSector.name}</strong> ({enjeuMoveSector.meaning})
            </li>
            <li>
              <span className="text-kairos-mutant font-medium">Tension :</span>{" "}
              {preview.mutatingPositions.length > 0
                ? `point de bascule actif sur l'étage ${preview.mutatingPositions.join(", ")}`
                : "faible — équilibre stable pour l'instant"}
            </li>
          </ul>
          <LiveHexStrip lines={preview.lines as LineValue[]} />
        </div>
      )}

      {active === "MOI" && (
        <PawnSliders
          label={`MOI — ${moiSector ? `${moiSector.name} (${moiSector.meaning})` : "Centre neutre"}`}
          theta={moi.theta}
          r={moi.r}
          onTheta={(theta) => setMoi((s) => ({ ...s, theta }))}
          onR={(r) => setMoi((s) => ({ ...s, r }))}
        />
      )}
      {active === "ENJEU" && (
        <PawnSliders
          label={`ENJEU — Zone ${sectorForTheta(enjeu.theta).name}`}
          theta={enjeu.theta}
          r={enjeu.r}
          onTheta={(theta) => setEnjeu((s) => ({ ...s, theta }))}
          onR={(r) => setEnjeu((s) => ({ ...s, r }))}
        />
      )}
      {active === "TENSION" && (
        <>
          <PawnSliders
            label={`TENSION — Zone ${sectorForTheta(tension.theta).name}`}
            theta={tension.theta}
            r={tension.r}
            onTheta={(theta) => setTension((s) => ({ ...s, theta }))}
            onR={(r) => setTension((s) => ({ ...s, r }))}
          />
          <label className="mirai-card block p-3 text-xs text-kairos-muted">
            <span className="flex justify-between">
              <span>Ampleur du frein (poids de la tension)</span>
              <span className="text-kairos-yang">{tension.weight.toFixed(1)}×</span>
            </span>
            <input
              type="range"
              className="kairos-range mt-2 w-full"
              min={50}
              max={200}
              value={Math.round(tension.weight * 100)}
              onChange={(e) =>
                setTension((s) => ({
                  ...s,
                  weight: Number(e.target.value) / 100,
                }))
              }
            />
          </label>
        </>
      )}

      <button
        type="button"
        className="mirai-btn-primary mirai-touch-target w-full py-3.5 text-sm transition-transform active:scale-[0.99]"
        onClick={() => {
          if (typeof navigator !== "undefined") navigator.vibrate?.(15);
          onComplete({ moi, enjeu, tension });
        }}
      >
        Fixer la constellation
      </button>
    </div>
  );
}

function PawnSliders({
  label,
  theta,
  r,
  onTheta,
  onR,
}: {
  label: string;
  theta: number;
  r: number;
  onTheta: (t: number) => void;
  onR: (r: number) => void;
}) {
  const sector = sectorForTheta(theta);
  const pct = Math.round(r * 100);
  return (
    <div className="mirai-card space-y-2 p-3">
      <p className="text-xs font-medium text-kairos-yang">{label}</p>
      <label className="block text-[11px] text-kairos-muted">
        <span className="flex justify-between">
          <span>Zone choisie</span>
          <span>{sector.name}</span>
        </span>
        <input
          type="range"
          className="kairos-range mt-1 w-full"
          min={0}
          max={628}
          value={Math.round(theta * 100)}
          onChange={(e) => onTheta(Number(e.target.value) / 100)}
        />
      </label>
      <label className="block text-[11px] text-kairos-muted">
        <span className="flex justify-between">
          <span>Intensité (centre → bord)</span>
          <span>{pct} %</span>
        </span>
        <input
          type="range"
          className="kairos-range mt-1 w-full"
          min={8}
          max={95}
          value={pct}
          onChange={(e) => onR(Number(e.target.value) / 100)}
        />
      </label>
    </div>
  );
}