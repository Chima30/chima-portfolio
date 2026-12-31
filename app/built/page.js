import Link from 'next/link';
import CinemaShowcase from '@/components/CinemaShowcase';
import StudioIndex from '@/components/StudioIndex';
import { published, imgUrl } from '@/lib/supabase';
import { DEFAULT_ENTRIES, rowToEntry } from '@/lib/dev-entries';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Built' };

export default async function Built({ searchParams }) {
  const initialFilter = typeof searchParams?.filter === 'string' ? searchParams.filter : 'All';
  const initialEntry = typeof searchParams?.entry === 'string' ? searchParams.entry : '';
  const rows = await published('projects');
  const entries = rows.length > 0 ? rows.map((r) => rowToEntry(r, imgUrl)) : DEFAULT_ENTRIES;

  return (
    <section className="page dev-page">
      <header className="si-intro">
        <p className="si-eyebrow">Built</p>
        <h1 className="si-h1">
          <span className="si-mask">
            <span className="si-line" style={{ '--ld': '0.06s' }}>Things I built</span>
          </span>
          <span className="si-mask">
            <span className="si-line" style={{ '--ld': '0.2s' }}>
              and{' '}
              <span className="si-em-mask">
                <em className="si-em">shipped.</em>
              </span>
            </span>
          </span>
        </h1>
        <p className="si-lead">
          Alongside the art, I build software of my own, including Web3 projects. Open any of them, they are real.
        </p>
        <p className="si-latest">
          <time dateTime="2026-12-31">31 Dec 2026</time> — Mandate submitted to Stellar Hacks.
        </p>
      </header>

      <StudioIndex entries={entries} initialFilter={initialFilter} initialEntry={initialEntry} />

      <div className="cinema si-cinema" id="cinema" role="region" aria-labelledby="cinema-h" data-reveal>
        <p className="meta">Entry: XENON · Video player skin · Video.js v10</p>
        <h2 id="cinema-h">Entry: <em>XENON</em></h2>
        <p className="cinema-p">
          I built XENON because I wanted video players to do more than play and pause. It lets you explore scenes, find your way back and save the moments you want to revisit. This is the player itself, running here on my portfolio.
        </p>
        <CinemaShowcase />
        <p className="meta cinema-credit">
          <i>Sintel</i> (2010) by the Blender Foundation,{' '}
          <a href="https://durian.blender.org/" target="_blank" rel="noopener noreferrer">durian.blender.org</a>, licensed{' '}
          <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener noreferrer">CC BY 3.0</a>. Streamed from Mux.
        </p>
        <p className="links">
          <a href="https://xenon-ruddy.vercel.app" target="_blank" rel="noopener noreferrer">Full XENON demo ↗</a>
          <a href="https://github.com/Chima30/Xenon" target="_blank" rel="noopener noreferrer">Source on GitHub ↗</a>
        </p>
      </div>

      <p className="si-close" data-reveal>
        Want something built like one of these? <Link href="/contact">Get in touch.</Link>
      </p>
    </section>
  );
}
