'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

const ext = { target: '_blank', rel: 'noopener noreferrer' };

const SHIPPED_LINKS = [
  ['Mandate', '/built?entry=mandate'],
  ['Aloy Projects', '/built?filter=Client&entry=aloy'],
  ['Verac', '/built?entry=verac'],
  ['AVEN', '/built?entry=aven'],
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
  const pillRef = useRef(null);

  // Live Abuja, Nigeria (WAT) clock, updating every minute
  useEffect(() => {
    setTime(formatAbujaTime());
    const id = setInterval(() => setTime(formatAbujaTime()), 30000);
    return () => clearInterval(id);
  }, []);

  // Scroll-into-view trigger for staggered giant CHIMA letters (and touch wave)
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

  // Magnetic "Get in touch" pill on desktop (pointer fine, not reduced motion)
  useEffect(() => {
    const wrap = wordRef.current;
    const pill = pillRef.current;
    if (!wrap || !pill) return;
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      window.matchMedia('(hover: none)').matches
    ) {
      return;
    }
    let raf = 0;
    let tx = 0;
    let ty = 0;
    const apply = () => {
      raf = 0;
      pill.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
    };
    const onMove = (e) => {
      const r = pill.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);
      const radius = 110;
      if (dist < radius) {
        const pull = (1 - dist / radius) * 0.32;
        tx = Math.round(dx * pull * 10) / 10;
        ty = Math.round(dy * pull * 10) / 10;
      } else {
        tx = 0;
        ty = 0;
      }
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const onLeave = () => {
      tx = 0;
      ty = 0;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    wrap.addEventListener('pointermove', onMove, { passive: true });
    wrap.addEventListener('pointerleave', onLeave, { passive: true });
    return () => {
      wrap.removeEventListener('pointermove', onMove);
      wrap.removeEventListener('pointerleave', onLeave);
      cancelAnimationFrame(raf);
      pill.style.transform = '';
    };
  }, []);

  const scrollTop = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <div className="gnf">
      {/* 1. Top row */}
      <div className="gnf-top">
        <div className="gnf-lead">
          <p className="gnf-ask">want something built?</p>
          <p className="gnf-sub">Art, software, clips, true crime, music — one pair of hands.</p>
          <p className="gnf-loc">
            <span>Abuja, Nigeria</span>
            <span className="gnf-dot" aria-hidden="true"> · </span>
            <time className="gnf-time" suppressHydrationWarning>{time || '\u00A0'}</time>
          </p>
        </div>

        <button
          type="button"
          className="gnf-btt"
          onClick={scrollTop}
          aria-label="Back to top"
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 19V5" />
            <path d="M5 12l7-7 7 7" />
          </svg>
        </button>
      </div>

      {/* 2. Three link columns */}
      <nav className="gnf-cols" aria-label="Footer">
        <div className="gnf-col">
          <h4>Explore</h4>
          {nav.map(([href, label]) => (
            <Link key={href} href={href} className="gnf-link">
              <span>{label}</span>
            </Link>
          ))}
        </div>

        <div className="gnf-col">
          <h4>Shipped</h4>
          {SHIPPED_LINKS.map(([label, href]) => (
            <Link key={href} href={href} className="gnf-link">
              <span>{label}</span>
            </Link>
          ))}
        </div>

        <div className="gnf-col">
          <h4>Elsewhere</h4>
          <a href={x} {...ext} className="gnf-link">
            <span>X <span className="gnf-arr" aria-hidden="true">↗</span></span>
          </a>
          <a href="https://github.com/Chima30" {...ext} className="gnf-link">
            <span>GitHub <span className="gnf-arr" aria-hidden="true">↗</span></span>
          </a>
          <span className="gnf-txt">Discord: {s.discord}</span>
        </div>
      </nav>

      {/* 3. Giant cropped CHIMA + overlapping magnetic "Get in touch" pill */}
      <div className={`gnf-stage ${inView ? 'in' : ''}`} ref={wordRef}>
        <div className="gnf-pill-wrap">
          <Link href="/contact" className="gnf-pill" ref={pillRef}>
            Get in touch <span aria-hidden="true">→</span>
          </Link>
        </div>

        <div className="gnf-word" aria-label="CHIMA">
          {LETTERS.map((ch, idx) => (
            <span
              key={`${ch}-${idx}`}
              className="gnf-letter"
              style={{ '--i': idx }}
            >
              {ch}
            </span>
          ))}
        </div>
      </div>

      {/* 4. Bottom strip */}
      <div className="gnf-bar">
        <small>© 2026 Chima</small>
        <p className="gnf-sign">made by hand, shipped for real</p>
      </div>
    </div>
  );
}
