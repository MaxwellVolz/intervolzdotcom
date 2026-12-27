import Link from 'next/link';
import Seo from '@/components/Seo';
import { AUTHOR_GITHUB } from '@/lib/site';

const Section = ({
  heading,
  children,
}: {
  heading: string;
  children: React.ReactNode;
}) => (
  <section className="mb-8">
    <h2 className="text-emerald-400 mb-2">$ {heading}</h2>
    <div className="text-zinc-300 space-y-3 text-sm leading-relaxed">
      {children}
    </div>
  </section>
);

export default function Privacy() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-200 font-mono">
      <Seo
        title="privacy"
        description="What this site measures, what it does not, and how to avoid being counted. Google Analytics and Vercel Analytics only: no ads, no trackers, no data selling."
        path="/privacy/"
      />
      <main className="max-w-3xl mx-auto px-4 py-16">
        <h1 className="text-emerald-400 mb-8">$ cat ~/privacy</h1>

        <Section heading="how analytics work here">
          <p>
            I run Google Analytics 4 to see which pages get visited and
            understand traffic patterns. When you visit, it records which pages
            you view, the approximate region your IP is associated with, your
            browser and device type, your screen size, and the site or search
            engine that sent you here. It does not store your raw IP address.
          </p>
          <p>
            Repeat visits are told apart from new ones using first-party cookies
            named <code className="text-emerald-300">_ga</code> and{' '}
            <code className="text-emerald-300">_ga_</code> followed by a
            property identifier. They expire two years after they are last set.
          </p>
          <p>
            The site is hosted on Vercel, and I also run Vercel Web Analytics
            and Vercel Speed Insights. Web Analytics counts page views and
            visitors, with the page path, referrer, country, browser, operating
            system and device type. It sets no cookies: a visitor is told apart
            from another by a hash of the IP address and browser that is
            discarded after a day, so it cannot follow you between days or
            sites. Speed Insights records page load timings (Core Web Vitals)
            for the same pages, with no visitor identifier at all. Vercel also
            keeps ordinary server request logs for a short time, as any host
            does.
          </p>
          <p>
            The workshop page has a sign-in that only works for me.
            Google&apos;s sign-in script loads only if you click
            &ldquo;owner&rdquo; there.
          </p>
        </Section>

        <Section heading="what is tracked, and what is not">
          <p>
            When you click one of the project tiles on the front page, I log the
            project name and the destination, so I can see which projects
            actually get opened. That records the click, not the person. Links
            on the bookshelf are outbound too and are recorded the same way,
            with the article title in place of the project name.
          </p>
          <p>
            I collect nothing else. There are no advertising networks, no ad
            personalization, no A/B testing, no session recording, no heatmaps,
            and no embedded third-party trackers. Apart from my own sign-in, the
            site has no accounts, no comments, and no newsletter. What you type
            into a search box stays in your browser, so nothing you write is
            stored.
          </p>
        </Section>

        <Section heading="sharing and selling">
          <p>
            Analytics data is never sold, rented, or shared with advertisers.
          </p>
        </Section>

        <Section heading="linked projects">
          <p>
            Some projects listed here run at their own addresses. Once you
            follow one of those links you are on a different site, with its own
            privacy practices. This policy covers only this one.
          </p>
        </Section>

        <Section heading="how to avoid being counted">
          <p>
            Use a content blocker or a privacy-focused browser, most of which
            block Google Analytics and Vercel Analytics by default. You can also
            install Google&apos;s official Analytics opt-out browser add-on, or
            clear this site&apos;s cookies at any time through your browser
            settings. Vercel Analytics sets no cookies, so a blocker is the way
            to opt out of it.
          </p>
        </Section>

        <Section heading="contact">
          <p>
            Questions about any of this go to me through{' '}
            <a
              href={AUTHOR_GITHUB}
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-300 underline hover:bg-emerald-500/10"
            >
              GitHub
            </a>
            .
          </p>
        </Section>

        <Link
          href="/"
          className="text-emerald-300 underline hover:bg-emerald-500/10"
        >
          $ cd ~/
        </Link>
      </main>
    </div>
  );
}
