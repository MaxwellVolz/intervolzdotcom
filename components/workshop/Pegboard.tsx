import { useState } from 'react';
import {
  Bot,
  Box,
  Code2,
  Eye,
  Lightbulb,
  Magnet,
  PenTool,
  Printer,
  Ruler,
  Spool,
  type LucideIcon,
} from 'lucide-react';
import { TOOLS, type ToolIcon } from '@/lib/workshop.ts';

const ICONS: Record<ToolIcon, LucideIcon> = {
  printer: Printer,
  spool: Spool,
  magnet: Magnet,
  light: Lightbulb,
  ruler: Ruler,
  code: Code2,
  bot: Bot,
  eye: Eye,
  box: Box,
  pen: PenTool,
};

// Tools hang a little crooked, the way they do.
const TILT = [-3, 2, -1.5, 3, -2, 1.5, -2.5, 2, 3, -3];

export default function Pegboard() {
  const [at, setAt] = useState(0);
  const tool = TOOLS[at];
  return (
    <div>
      <div
        className="grid grid-cols-2 gap-3 rounded border border-zinc-800 p-4 sm:grid-cols-5"
        style={{
          backgroundImage:
            'radial-gradient(circle, #3f3f46 1.4px, transparent 1.6px)',
          backgroundSize: '18px 18px',
        }}
      >
        {TOOLS.map((t, i) => {
          const Icon = ICONS[t.icon];
          const on = i === at;
          return (
            <button
              key={t.name}
              type="button"
              aria-pressed={on}
              onClick={() => setAt(i)}
              onMouseEnter={() => setAt(i)}
              style={{ rotate: on ? '0deg' : `${TILT[i % TILT.length]}deg` }}
              className={`flex origin-top flex-col items-center gap-2 rounded border bg-zinc-900 px-2 py-3 text-center text-xs transition-all duration-200 focus:outline-none focus-visible:ring-1 focus-visible:ring-emerald-400 ${
                on
                  ? 'border-emerald-400 text-emerald-300'
                  : 'border-zinc-700 text-zinc-400'
              }`}
            >
              <Icon size={24} strokeWidth={1.5} aria-hidden />
              {t.name}
            </button>
          );
        })}
      </div>
      <div className="mt-4 min-h-[6.5rem] sm:min-h-[5rem]" aria-live="polite">
        <p className="text-emerald-300">
          {tool.name} <span className="text-zinc-500">· {tool.what}</span>
        </p>
        <p className="mt-1 text-zinc-300">{tool.why}</p>
      </div>
    </div>
  );
}
