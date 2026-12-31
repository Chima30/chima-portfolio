'use client';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import CinemaShowcase from './CinemaShowcase';
import { DEFAULT_ENTRIES, FILTERS } from '@/lib/dev-entries';

const ext = { target: '_blank', rel: 'noopener noreferrer' };

const SENTENCE_FILTERS = [
  { id: 'All', label: 'everything' },
  { id: 'Live', label: 'what is live' },
  { id: 'Client', label: 'for a client' },
  { id: 'Private', label: 'just for me' },
  { id: 'Building', label: 'still building' },
];

function matchesFilter(entry, filter) {
  if (!filter || filter === 'All') return true;
  return entry.categories.includes(filter);
}

// Asymmetric desktop spans (12-column grid) so the Selected grid feels editorial, never templated.
function tileSpanClass(entry, index, total) {
  if (entry.playable) return 'sg-span-12 sg-xenon-tile';
  if (total === 1) return 'sg-span-12';
  if (entry.featured || index === 0) return 'sg-span-12';
  if (!entry.image && index === total - 1) return 'sg-span-12 sg-typo-tile';
  const pattern = ['sg-span-7', 'sg-span-5', 'sg-span-5', 'sg-span-7'];
  return pattern[(index - 1) % pattern.length];
}

function statusClass(status) {
  return `st-${(status || 'live').toLowerCase().split(',')[0].trim()}`;
}

export default function StudioIndex({ entries = DEFAULT_ENTRIES, initialFilter = 'All', initialEntry = '' }) {
  const list = entries && entries.length ? entries : DEFAULT_ENTRIES;
  const validInitial = FILTERS.includes(initialFilter) ? initialFilter : 'All';

  const [filter, setFilter] = useState(validInitial);
  const [phase, setPhase] = useState('in');
  const [selectedKey, setSelectedKey] = useState(() => {
    if (!initialEntry) return null;
    const match = list.find(
      (e) => e.key.toLowerCase() === initialEntry.toLowerCase() || e.title.toLowerCase() === initialEntry.toLowerCase()
    );
    return match ? match.key : null;
  });
  const [prevImage, setPrevImage] = useState(null);
  const [inView, setInView] = useState(false);

  const gridRef = useRef(null);
  const detailRef = useRef(null);
  const timerRef = useRef(null);

  const visible = list.filter((e) => matchesFilter(e, filter));
  const detailEntries = visible.filter((e) => !e.playable);
  const selectedIndex = detailEntries.findIndex((e) => e.key === selectedKey);
  const selected = selectedIndex >= 0 ? detailEntries[selectedIndex] : null;

  // Dynamic, reconciling counts
  const counts = {
    All: list.length,
    Live: list.filter((e) => e.categories.includes('Live')).length,
    Client: list.filter((e) => e.categories.includes('Client')).length,
    Private: list.filter((e) => e.categories.includes('Private')).length,
    Building: list.filter((e) => e.categories.includes('Building')).length,
  };
  const activePhrase = (SENTENCE_FILTERS.find((f) => f.id === filter) || SENTENCE_FILTERS[0]).label;

  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (obs) => {
        if (obs.some((o) => o.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.04 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

  // Keyboard navigation when a detail panel is open: Esc closes, Left/Right steps entries
  useEffect(() => {
    if (!selected) return;
    const onKey = (e) => {
      if (e.target?.closest?.('input,textarea,select,[contenteditable="true"]')) return;
      if (e.key === 'Escape') {
        setSelectedKey(null);
        syncUrl(filter, null);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepEntry(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepEntry(1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const syncUrl = (nextFilter, nextEntryKey) => {
    try {
      const params = new URLSearchParams();
      if (nextFilter && nextFilter !== 'All') params.set('filter', nextFilter);
      if (nextEntryKey) params.set('entry', nextEntryKey);
      const q = params.toString();
      window.history.replaceState(null, '', q ? `/built?${q}` : '/built');
    } catch (_) {}
  };

  const handleFilter = (e, next) => {
    e.preventDefault();
    if (next === filter) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const apply = () => {
      setFilter(next);
      const nextVisible = list.filter((item) => matchesFilter(item, next));
      const keepKey = nextVisible.some((item) => item.key === selectedKey) ? selectedKey : null;
      setSelectedKey(keepKey);
      setPhase('in');
      syncUrl(next, keepKey);
    };
    if (reduced) {
      apply();
      return;
    }
    if (timerRef.current) clearTimeout(timerRef.current);
    setPhase('out');
    timerRef.current = setTimeout(apply, 150);
  };

  const handleSelect = (entry) => {
    if (selectedKey === entry.key) {
      setSelectedKey(null);
      syncUrl(filter, null);
      return;
    }
    if (selected?.image && selected.image !== entry.image) {
      setPrevImage(selected.image);
    }
    setSelectedKey(entry.key);
    syncUrl(filter, entry.key);

    if (entry.playable) {
      // Allow the detail panel to open, or scroll to player if user clicked play affordance directly
    }
    requestAnimationFrame(() => {
      const panel = detailRef.current;
      if (!panel) return;
      const rect = panel.getBoundingClientRect();
      if (rect.top > window.innerHeight - 140 || rect.bottom > window.innerHeight) {
        panel.scrollIntoView({
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
          block: 'nearest',
        });
      }
    });
  };

  const stepEntry = (delta) => {
    if (!detailEntries.length || selectedIndex < 0) return;
    const nextIdx = (selectedIndex + delta + detailEntries.length) % detailEntries.length;
    const nextEntry = detailEntries[nextIdx];
    if (selected?.image && selected.image !== nextEntry.image) {
      setPrevImage(selected.image);
    }
    setSelectedKey(nextEntry.key);
    syncUrl(filter, nextEntry.key);
  };

  return (
    <div className="sg-wrap">
      <div className="sf-head">
        <p className="sf-sentence" aria-live="polite">
          Show me{' '}
          <span className="sf-active-wrap" key={filter}>
            <span className="sf-word-mask">
              <em className="sf-active-word">{activePhrase}</em>
            </span>
            <svg className="sf-stroke" viewBox="0 0 220 14" preserveAspectRatio="none" aria-hidden="true">
              <path d="M3 10.5 C 52 3.5, 118 12.5, 217 6.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
          </span>{' '}
          I built.
        </p>

        <nav className="sf-choices" aria-label="Filter projects">
          {SENTENCE_FILTERS.map(({ id, label }) => {
            const isActive = id === filter;
            const href = id === 'All' ? '/built' : `/built?filter=${encodeURIComponent(id)}`;
            return (
              <a
                key={id}
                href={href}
                className={isActive ? 'sf-choice on' : 'sf-choice'}
                aria-current={isActive ? 'true' : undefined}
                onClick={(e) => handleFilter(e, id)}
              >
                <span className="sf-c-word">{label}</span>
                <sup className="sf-c-num">{counts[id]}</sup>
              </a>
            );
          })}
        </nav>
      </div>

      <div
        ref={gridRef}
        className={`sg-grid ${inView ? 'in' : ''} ${phase === 'out' ? 'out' : ''}`}
      >
        {visible.map((entry, idx) => {
          const isSelected = selectedKey === entry.key;
          const spanCls = tileSpanClass(entry, idx, visible.length);
          const isWide = spanCls.includes('sg-span-12');

          if (entry.playable) {
            return (
              <article
                key={`${filter}-${entry.key}`}
                id="cinema"
                className={`sg-tile ${spanCls}`}
                style={{ '--i': idx }}
                aria-labelledby="cinema-h"
              >
                <div className="sg-xenon-player">
                  <CinemaShowcase />
                </div>
                <div className="sg-cap">
                  <h2 id="cinema-h" className="sg-title">{entry.title}</h2>
                  <p className="sg-meta">
                    <span>{entry.category || entry.summary}</span>
                    <span aria-hidden="true"> · </span>
                    <span className={`sg-status ${statusClass(entry.status)}`}>{entry.status}</span>
                  </p>
                  <p className="meta cinema-credit sg-xenon-credit">
                    <i>Sintel</i> (2010) by the Blender Foundation,{' '}
                    <a href="https://durian.blender.org/" {...ext}>durian.blender.org</a>, licensed{' '}
                    <a href="https://creativecommons.org/licenses/by/3.0/" {...ext}>CC BY 3.0</a>. Streamed from Mux.
                  </p>
                  {entry.links.length > 0 && (
                    <p className="sg-xenon-links">
                      {entry.links.map(([label, href]) => (
                        <a key={label} href={href} {...ext}>
                          {label} <span aria-hidden="true">↗</span>
                        </a>
                      ))}
                    </p>
                  )}
                </div>
              </article>
            );
          }

          return (
            <article
              key={`${filter}-${entry.key}`}
              className={`sg-tile ${spanCls} ${isSelected ? 'sel' : ''}`}
              style={{ '--i': idx }}
            >
              <button
                type="button"
                className="sg-tile-btn"
                aria-pressed={isSelected}
                aria-controls="sg-detail-panel"
                onClick={() => handleSelect(entry)}
              >
                <div className={`sg-frame ${entry.image ? '' : 'sg-frame-typo'} ${isWide && entry.image ? 'sg-frame-wide' : ''}`}>
                  {entry.image ? (
                    <Image
                      src={entry.image}
                      alt={`${entry.title} preview`}
                      width={1440}
                      height={900}
                      sizes={isWide ? '(max-width: 820px) 100vw, 1080px' : '(max-width: 820px) 100vw, 620px'}
                      className="sg-img"
                      priority={idx === 0}
                    />
                  ) : (
                    <div className="sg-typo-inner">
                      <span className="sg-typo-year">{entry.year}</span>
                      <span className="sg-typo-word">{entry.title}</span>
                      <span className="sg-typo-sub">{entry.summary}</span>
                    </div>
                  )}

                  <div className="sg-hover" aria-hidden="true">
                    <p className="sg-hover-asks">{entry.asks}</p>
                    <span className="sg-hover-open">
                      {isSelected ? 'Selected · Close ×' : 'Open →'}
                    </span>
                  </div>
                </div>

                <div className="sg-cap">
                  <h2 className="sg-title">{entry.title}</h2>
                  <p className="sg-meta">
                    <span>{entry.category || entry.summary}</span>
                    <span aria-hidden="true"> · </span>
                    <span className={`sg-status ${statusClass(entry.status)}`}>{entry.status}</span>
                  </p>
                </div>
              </button>
            </article>
          );
        })}
      </div>

      {/* Deliberate expanding detail panel under the grid — height animated, fits cleanly in short viewports */}
      <div
        id="sg-detail-panel"
        ref={detailRef}
        className={`sg-detail-shell ${selected ? 'open' : ''}`}
        aria-live="polite"
      >
        <div className="sg-detail-inner">
          {selected && (
            <div className="sg-detail" key={`detail-${selected.key}`}>
              <div className="sg-d-bar">
                <span className="sg-d-pos">
                  {String(selectedIndex + 1).padStart(2, '0')} / {String(detailEntries.length).padStart(2, '0')}
                  <span aria-hidden="true"> · </span>
                  {selected.year}
                  <span aria-hidden="true"> · </span>
                  <span className={`sg-status ${statusClass(selected.status)}`}>{selected.status}</span>
                </span>
                <div className="sg-d-nav">
                  <button type="button" onClick={() => stepEntry(-1)} aria-label="Previous project">← Prev</button>
                  <button type="button" onClick={() => stepEntry(1)} aria-label="Next project">Next →</button>
                  <button
                    type="button"
                    className="sg-d-close"
                    onClick={() => { setSelectedKey(null); syncUrl(filter, null); }}
                    aria-label="Close detail panel"
                  >
                    Close ×
                  </button>
                </div>
              </div>

              <div className={`sg-d-grid ${selected.image ? '' : 'sg-d-textonly'}`}>
                {selected.image && (
                  <div className="sg-d-media">
                    {prevImage && prevImage !== selected.image && (
                      <Image
                        src={prevImage}
                        alt=""
                        aria-hidden="true"
                        width={1440}
                        height={900}
                        sizes="(max-width: 820px) 100vw, 480px"
                        className="sg-d-prev"
                      />
                    )}
                    <Image
                      key={selected.key}
                      src={selected.image}
                      alt={`${selected.title} screenshot`}
                      width={1440}
                      height={900}
                      sizes="(max-width: 820px) 100vw, 480px"
                      className="sg-d-img"
                    />
                  </div>
                )}

                <div className="sg-d-body">
                  <h3 className="sg-d-title">{selected.title}</h3>
                  <p className="sg-d-cat">{selected.category || selected.summary}</p>
                  {selected.description && <p className="sg-d-desc">{selected.description}</p>}
                  <dl className="sg-dl">
                    <div>
                      <dt>Asks</dt>
                      <dd>{selected.asks}</dd>
                    </div>
                    <div>
                      <dt>Receipt</dt>
                      <dd>{selected.receipt}</dd>
                    </div>
                  </dl>
                  <div className="sg-d-links">
                    {selected.links.map(([label, href]) => (
                      <a key={label} href={href} {...ext}>
                        {label} <span aria-hidden="true">↗</span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
