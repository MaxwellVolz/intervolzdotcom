import { useEffect, useRef, useState } from 'react';
import { FITS, fitFor } from '@/lib/workshop.ts';

// A 10 mm peg over a hole, side on. The gap is drawn 40 times wider than it
// is, because 0.1 mm is less than a pixel.
const EXAGGERATE = 40;
const PEG = 60;
const TOP = 74;
const DEPTH = 56;

type Drop = { depth: number; ms: number; ease: string; anim?: string };

const DROPS: Record<string, Drop> = {
  press: { depth: 0.3, ms: 220, ease: 'ease-out' },
  tight: { depth: 1, ms: 2200, ease: 'cubic-bezier(.3,.1,.7,.9)' },
  snug: { depth: 1, ms: 1100, ease: 'ease-in-out' },
  slide: { depth: 1, ms: 650, ease: 'ease-in-out' },
  free: { depth: 1, ms: 300, ease: 'ease-in' },
  loose: { depth: 1, ms: 220, ease: 'ease-in', anim: 'workshop-rattle' },
};

export default function FitTester() {
  const [mm, setMm] = useState(0.1);
  const [dropped, setDropped] = useState(false);
  const [whacks, setWhacks] = useState(0);
  const [landed, setLanded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(timer.current), []);

  const fit = fitFor(mm);
  const drop = DROPS[fit.name];
  const stuck = fit.name === 'press';
  const depth = dropped ? Math.min(1, drop.depth + whacks * 0.24) : 0;
  const gap = mm * EXAGGERATE;

  const reset = () => {
    clearTimeout(timer.current);
    setDropped(false);
    setLanded(false);
    setWhacks(0);
  };

  const act = () => {
    if (dropped && stuck && depth < 1) return setWhacks((n) => n + 1);
    if (dropped) return reset();
    setDropped(true);
    timer.current = setTimeout(() => setLanded(true), drop.ms);
  };

  const label = !dropped
    ? 'drop the peg'
    : stuck && depth < 1
      ? 'whack it'
      : 'take it out';
  const says = !landed
    ? `${mm.toFixed(2)} mm of air on each side`
    : stuck && whacks > 0
      ? depth < 1
        ? 'It moved. Again.'
        : 'It is in. It is never coming out.'
      : fit.says;

  return (
    <div className="grid items-center gap-6 sm:grid-cols-[220px_1fr]">
      <svg
        viewBox="0 0 220 150"
        role="img"
        aria-label={`A peg and a hole with a ${fit.name} fit`}
        className="w-full max-w-[260px] justify-self-center"
      >
        <path
          d={`M10 ${TOP} H${110 - PEG / 2 - gap} V${TOP + DEPTH} H${110 + PEG / 2 + gap} V${TOP} H210 V142 H10 Z`}
          fill="#27272a"
          stroke="#52525b"
        />
        <g
          style={{
            transform: `translateY(${depth * DEPTH}px)`,
            transition: `transform ${dropped ? (whacks ? 90 : drop.ms) : 250}ms ${drop.ease}`,
          }}
        >
          <g
            className={landed && drop.anim ? drop.anim : undefined}
            style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}
          >
            <rect
              x={110 - PEG / 2}
              y={TOP - DEPTH}
              width={PEG}
              height={DEPTH}
              rx={2}
              fill="#34d399"
            />
            <rect
              x={110 - PEG / 2 - 8}
              y={TOP - DEPTH - 12}
              width={PEG + 16}
              height={12}
              rx={3}
              fill="#6ee7b7"
            />
          </g>
        </g>
      </svg>
      <div className="min-w-0 space-y-3">
        <label className="block">
          <span className="text-xs text-zinc-400">
            clearance per side:{' '}
            <span className="tabular-nums text-emerald-300">
              {mm.toFixed(2)} mm
            </span>{' '}
            · fit=&apos;{fit.name}&apos;
          </span>
          <input
            type="range"
            min={0}
            max={30}
            value={Math.round(mm * 100)}
            onChange={(e) => {
              reset();
              setMm(Number(e.target.value) / 100);
            }}
            className="mt-2 w-full accent-emerald-400"
          />
        </label>
        <div className="flex flex-wrap gap-1.5 text-xs">
          {FITS.map((f) => (
            <button
              key={f.name}
              type="button"
              aria-pressed={fit.name === f.name}
              onClick={() => {
                reset();
                setMm(f.mm);
              }}
              className={`rounded border px-2 py-0.5 transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-emerald-400 ${
                fit.name === f.name
                  ? 'border-emerald-400 text-emerald-300'
                  : 'border-zinc-700 text-zinc-400 hover:border-zinc-500'
              }`}
            >
              {f.name}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={act}
          className="rounded border border-zinc-700 px-2 py-1 text-xs text-emerald-300 transition-colors hover:border-emerald-400 hover:bg-emerald-500/10 focus:outline-none focus-visible:ring-1 focus-visible:ring-emerald-400"
        >
          $ {label}
        </button>
        <p className="min-h-[2.5rem] text-zinc-300" aria-live="polite">
          {says}
        </p>
      </div>
    </div>
  );
}
