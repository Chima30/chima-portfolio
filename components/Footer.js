'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

const ext = { target: '_blank', rel: 'noopener noreferrer' };

const SHIPPED_A = [
  ['Mandate', '/built?entry=mandate'],
  ['Aloy Projects', '/built?filter=Client&entry=aloy'],
  ['Verac', '/built?entry=verac'],
  ['AVEN', '/built?entry=aven'],
];

const SHIPPED_B = [
  ['Buffer', '/built?entry=buffer'],
  ['Clip Scout Bot', '/built?filter=Private&entry=clip-scout-bot'],
  ['SOVA', '/built?entry=sova'],
  ['XENON player', '/built#cinema'],
];

const LETTERS = ['C', 'H', 'I', 'M', 'A'];

function formatAbujaTime() {
  try {
    const t = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Africa/Lagos',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(new Date());
    return `${t} WAT`;
  } catch (_) {
    return 'WAT';
  }
}

export default function Footer({ s, nav, x }) {
  const [time, setTime] = useState('');
  const [inView, setInView] = useState(false);
  const wordRef = useRef(null);

  useEffect(() => {
    setTime(formatAbujaTime());
    const id = setInterval(() => setTime(formatAbujaTime()), 30000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const el = wordRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const scrollTop = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <div className="tf">
      {/* Top navigation band: 3 compact uppercase columns left + horizontal social links right */}
      <nav className="tf-top" aria-label="Footer">
        <div className="tf-cols">
          <div className="tf-col">
            <h4>Explore</h4>
            {nav.map(([href, label]) => (
              <Link key={href} href={href} className="tf-link">{label}</Link>
            ))}
          </div>

          <div className="tf-col">
            <h4>Shipped</h4>
            {SHIPPED_A.map(([label, href]) => (
              <Link key={href} href={href} className="tf-link">{label}</Link>
            ))}
          </div>

          <div className="tf-col">
            <h4>More built</h4>
            {SHIPPED_B.map(([label, href]) => (
              <Link key={href} href={href} className="tf-link">{label}</Link>
            ))}
          </div>
        </div>

        <div className="tf-social">
          <a href={x} {...ext} className="tf-link">X ↗</a>
          <a href="https://github.com/Chima30" {...ext} className="tf-link">GitHub ↗</a>
          <span className="tf-txt">Discord: {s.discord}</span>
          <button type="button" className="tf-btt" onClick={scrollTop} aria-label="Back to top">
            Top ↑
          </button>
        </div>
      </nav>

      {/* Open studio air + metadata bar directly above the edge-to-edge giant wordmark */}
      <div className="tf-meta">
        <span className="tf-copy">
          © 2026 Chima · Abuja, Nigeria · <time suppressHydrationWarning>{time || '\u00A0'}</time>
        </span>
        <div className="tf-meta-r">
          <span className="tf-sign">made by hand, shipped for real</span>
          <Link href="/contact" className="tf-cta">Get in touch →</Link>
        </div>
      </div>

      {/* Full-width giant CHIMA wordmark anchored flush at the bottom */}
      <div className={`tf-word ${inView ? 'in' : ''}`} ref={wordRef} aria-label="CHIMA">
        {LETTERS.map((ch, idx) => (
          <span key={`${ch}-${idx}`} className="tf-letter" style={{ '--i': idx }}>
            {ch}
          </span>
        ))}
      </div>
    </div>
  );
}
