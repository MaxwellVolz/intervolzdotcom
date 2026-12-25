import { useEffect, useRef, useState } from 'react';
import { trackEvent } from '@/lib/analytics';
import { bedScale, layerCount, type Model } from '@/lib/workshop.ts';
import type { WorkshopScene } from '@/lib/workshopScene.ts';

const FILAMENTS: { name: string; color: string | null }[] = [
  { name: 'as designed', color: null },
  { name: 'emerald', color: '#34d399' },
  { name: 'safety orange', color: '#ff7a2f' },
  { name: 'bubblegum', color: '#ff7eb6' },
  { name: 'sky', color: '#5fb4f0' },
  { name: 'bone', color: '#efe9da' },
  { name: 'galaxy black', color: '#34343d' },
];

const LIGHTS: { name: string; color: string }[] = [
  { name: 'warm white', color: '#ffb45e' },
  { name: 'cool white', color: '#cfe3ff' },
  { name: 'red', color: '#ff4a3d' },
  { name: 'green', color: '#3dff8b' },
  { name: 'party', color: 'party' },
];
const RAINBOW =
  'conic-gradient(#ff8f7a, #ffd166, #7fd1ae, #7db4f0, #c4a1f0, #ff8f7a)';

type Phase = 'loading' | 'idle' | 'printing' | 'failed' | 'broken';

const button =
  'rounded border border-zinc-700 px-2 py-1 text-emerald-300 transition-colors hover:border-emerald-400 hover:bg-emerald-500/10 focus:outline-none focus-visible:ring-1 focus-visible:ring-emerald-400 disabled:opacity-40 disabled:hover:border-zinc-700 disabled:hover:bg-transparent';

export default function PrintBed({
  slug,
  title,
  model,
}: {
  slug: string;
  title: string;
  model: Model;
}) {
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<WorkshopScene | null>(null);
  const [ready, setReady] = useState(false);
  const [phase, setPhase] = useState<Phase>('loading');
  const [progress, setProgress] = useState(1);
  const [filament, setFilament] = useState<string | null>(null);
  const [spread, setSpread] = useState(0);
  const [lightOn, setLightOn] = useState(true);
  const [lightColor, setLightColor] = useState(LIGHTS[0].color);

  // three.js arrives after the page does, so the words are readable first.
  useEffect(() => {
    let gone = false;
    import('@/lib/workshopScene.ts')
      .then(({ createScene }) => {
        if (gone || !host.current) return;
        scene.current = createScene(host.current, {
          onProgress: setProgress,
          onDone: () => setPhase('idle'),
          onFailed: () => setPhase('failed'),
        });
        setReady(true);
      })
      // No WebGL, or the chunk did not load: the thumbnail stays up instead.
      .catch(() => !gone && setPhase('broken'));
    return () => {
      gone = true;
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const stop = new AbortController();
    setPhase('loading');
    fetch(`/workshop/${slug}.bin`, { signal: stop.signal })
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.arrayBuffer();
      })
      .then((bin) => {
        if (stop.signal.aborted || !scene.current) return;
        setSpread(0);
        scene.current.setSpread(0);
        scene.current.show(model, bin);
        // A lit model opens finished, with the lamp coming on. The rest print.
        const still =
          !!model.light ||
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        setProgress(still ? 1 : 0);
        setPhase(still ? 'idle' : 'printing');
        if (!still) scene.current.print();
      })
      .catch(() => !stop.signal.aborted && setPhase('broken'));
    return () => stop.abort();
  }, [ready, slug, model]);

  useEffect(() => {
    if (ready) scene.current?.setLight(lightOn, lightColor);
  }, [ready, lightOn, lightColor]);

  const layers = layerCount(model.size[2]);
  const layer = Math.round(progress * layers);
  const scale = bedScale(model.size);
  const canExplode = model.parts.some((p) => p.explode);
  const live = phase !== 'loading' && phase !== 'broken';

  const print = (fail: boolean) => {
    trackEvent('workshop_print', { project: slug, fail });
    setSpread(0);
    setProgress(0);
    setPhase('printing');
    scene.current?.print(fail);
  };

  const status = {
    loading: 'heating bed...',
    broken: 'printer offline. here is a photo instead.',
    failed: `print failed at layer ${layer}. That was plastic. Now it is modern art.`,
    printing: `printing ${slug}`,
    idle:
      progress < 1
        ? 'paused'
        : model.light && lightOn
          ? 'lights on.'
          : 'done. mind the bed, it is hot.',
  }[phase];

  return (
    <div>
      <div className="relative h-[340px] overflow-hidden rounded border border-zinc-800 bg-gradient-to-b from-zinc-900 to-zinc-950 sm:h-[460px]">
        <div
          ref={host}
          role="img"
          aria-label={`3D model of ${title}. Drag to turn it.`}
          className={`absolute inset-0 cursor-grab transition-opacity active:cursor-grabbing ${
            live ? 'opacity-100' : 'opacity-0'
          }`}
        />
        {!live && (
          <img
            src={`/workshop/${slug}.webp`}
            alt={title}
            className={`absolute inset-0 m-auto h-4/5 object-contain ${
              phase === 'loading' ? 'animate-pulse opacity-40' : ''
            }`}
          />
        )}
        <p
          className="pointer-events-none absolute left-3 top-2 text-xs text-zinc-400"
          aria-live="polite"
        >
          <span
            className={phase === 'failed' ? 'text-red-400' : 'text-emerald-400'}
          >
            ▸
          </span>{' '}
          {status}
        </p>
        {live && (
          <p className="pointer-events-none absolute bottom-2 right-3 text-right text-xs text-zinc-500">
            {model.size.map((x) => Math.round(x)).join(' × ')} mm
            {scale < 1 && ` · shown at ${Math.round(scale * 100)}%`}
          </p>
        )}
      </div>

      <div className="mt-3 space-y-3 text-xs">
        <label className="flex items-center gap-3">
          <span className="w-32 shrink-0 tabular-nums text-zinc-400">
            layer {layer}/{layers}
          </span>
          <input
            type="range"
            min={0}
            max={1000}
            value={Math.round(progress * 1000)}
            disabled={!live}
            onChange={(e) => {
              const p = Number(e.target.value) / 1000;
              setProgress(p);
              setPhase('idle');
              setSpread(0);
              scene.current?.setSpread(0);
              scene.current?.scrub(p);
            }}
            className="w-full accent-emerald-400"
          />
        </label>
        {canExplode && (
          <label className="flex items-center gap-3">
            <span className="w-32 shrink-0 text-zinc-400">pull it apart</span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(spread * 100)}
              disabled={!live || phase === 'printing'}
              onChange={(e) => {
                const t = Number(e.target.value) / 100;
                if (progress < 1 || phase === 'failed') {
                  setProgress(1);
                  setPhase('idle');
                  scene.current?.scrub(1);
                }
                setSpread(t);
                scene.current?.setSpread(t);
              }}
              className="w-full accent-emerald-400"
            />
          </label>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className={button}
            disabled={!live}
            onClick={() => print(false)}
          >
            $ print {phase === 'failed' ? '--again' : ''}
          </button>
          <button
            type="button"
            className={`${button} text-zinc-400`}
            disabled={!live}
            onClick={() => print(true)}
            title="What could go wrong?"
          >
            $ print --skip-leveling
          </button>
          <span
            className="ml-auto flex items-center gap-1.5"
            role="group"
            aria-label="Filament colour"
          >
            {FILAMENTS.map((f) => (
              <button
                key={f.name}
                type="button"
                title={f.name}
                aria-label={f.name}
                aria-pressed={filament === f.color}
                disabled={!live}
                onClick={() => {
                  setFilament(f.color);
                  scene.current?.setFilament(f.color);
                }}
                style={{
                  background: f.color ?? RAINBOW,
                }}
                className={`h-6 w-6 rounded-full border-2 transition-transform hover:scale-110 focus:outline-none focus-visible:ring-1 focus-visible:ring-emerald-400 ${
                  filament === f.color ? 'border-white' : 'border-zinc-700'
                }`}
              />
            ))}
          </span>
        </div>
        {model.light && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className={button}
              disabled={!live}
              aria-pressed={lightOn}
              onClick={() => {
                trackEvent('workshop_light', { project: slug, on: !lightOn });
                setLightOn(!lightOn);
              }}
            >
              $ light --{lightOn ? 'off' : 'on'}
            </button>
            <span
              className="ml-auto flex items-center gap-1.5"
              role="group"
              aria-label="Light colour"
            >
              {LIGHTS.map((l) => (
                <button
                  key={l.name}
                  type="button"
                  title={l.name}
                  aria-label={l.name}
                  aria-pressed={lightOn && lightColor === l.color}
                  disabled={!live}
                  onClick={() => {
                    setLightColor(l.color);
                    setLightOn(true);
                  }}
                  style={{
                    background: l.color === 'party' ? RAINBOW : l.color,
                    boxShadow:
                      lightOn && lightColor === l.color
                        ? `0 0 12px ${l.color === 'party' ? '#ffd166' : l.color}`
                        : undefined,
                  }}
                  className={`h-6 w-6 rounded-full border-2 transition-transform hover:scale-110 focus:outline-none focus-visible:ring-1 focus-visible:ring-emerald-400 ${
                    lightOn && lightColor === l.color
                      ? 'border-white'
                      : 'border-zinc-700'
                  }`}
                />
              ))}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
