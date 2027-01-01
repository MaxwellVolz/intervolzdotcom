import { SKILL } from '@/lib/workshop.ts';

export default function SkillGuide() {
  return (
    <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
      {SKILL.map((part) => (
        <section key={part.title} className="min-w-0">
          <h3 className="text-emerald-300">{part.title}</h3>
          <p className="mb-3 text-xs text-zinc-500">{part.note}</p>
          <dl className="space-y-3">
            {part.rows.map((row) => (
              <div key={row.run}>
                <dt>
                  <code className="block break-words rounded border border-zinc-800 bg-zinc-900 px-2 py-1 text-xs text-zinc-200">
                    {row.run}
                  </code>
                </dt>
                <dd className="mt-1 text-zinc-400">{row.what}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}
