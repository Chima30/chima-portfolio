'use client';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { DEFAULT_ENTRIES, FILTERS } from '@/lib/dev-entries';

const ext = { target: '_blank', rel: 'noopener noreferrer' };

function matchesFilter(entry, filter) {
  if (!filter || filter === 'All') return true;
  return entry.categories.includes(filter);
}

export default function StudioIndex({ entries = DEFAULT_ENTRIES, initialFilter = 'All' }) {
  const list = entries && entries.length ? entries : DEFAULT_ENTRIES;
  const validInitial = FILTERS.includes(initialFilter) ? initialFilter : 'All';
  const [filter, setFilter] = useState(validInitial);
  const [phase, setPhase] = useState('in'); // 'in' | 'out'
  const [activeKey, setActiveKey] = useState(() => {
    const first = list.find((e) => matchesFilter(e, validInitial));
    return first ? first.key : list[0].key;
  });
  const [prevImage, setPrevImage] = useState(null);
  const [mobileOpenKey, setMobileOpenKey] = useState(null);
  const [inView, setInView] = useState(false);
  const listRef = useRef(null);
  const timerRef = useRef(null);

  const visible = list.filter((e) => matchesFilter(e, filter));
  const selected = visible.find((e) => e.key === activeKey) || visible[0] || list[0];

  useEffect(() => {
    const el = listRef.current;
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
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

  const selectEntry = (entry) => {
    if (entry.key === selected.key) return;
    if (selected.image && selected.image !== entry.image) {
      setPrevImage(selected.image);
    }
    setActiveKey(entry.key);
  };

  const handleFilter = (e, next) => {
    e.preventDefault();
    if (next === filter) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const apply = () => {
      setFilter(next);
      const nextList = list.filter((item) => matchesFilter(item, next));
      if (nextList.length && !nextList.some((item) => item.key === activeKey)) {
        if (selected.image) setPrevImage(selected.image);
        setActiveKey(nextList[0].key);
      }
      setMobileOpenKey(null);
      setPhase('in');
      try {
        const url = next === 'All' ? '/development' : `/development?filter=${encodeURIComponent(next)}`;
        window.history.replaceState(null, '', url);
      } catch (_) {}
    };
    if (reduced) {
      apply();
      return;
    }
    if (timerRef.current) clearTimeout(timerRef.current);
    setPhase('out');
    timerRef.current = setTimeout(apply, 150);
  };

  const toggleMobile = (entry) => {
    selectEntry(entry);
    setMobileOpenKey((cur) => (cur === entry.key ? null : entry.key));
  };

  return (
    <div className="si-wrap">
      <nav className="si-filters" aria-label="Filter projects">
        {FILTERS.map((f) => {
          const isActive = f === filter;
          const href = f === 'All' ? '/development' : `/development?filter=${encodeURIComponent(f)}`;
          return (
            <a
              key={f}
              href={href}
              className={isActive ? 'si-f on' : 'si-f'}
              aria-current={isActive ? 'true' : undefined}
              onClick={(e) => handleFilter(e, f)}
            >
              {f}
            </a>
          );
        })}
      </nav>

      <div className="si-layout">
        <div className="si-table-wrap" ref={listRef}>
          <div className="si-head" aria-hidden="true">
            <span>Year</span>
            <span>Project</span>
            <span>What it is</span>
            <span className="si-h-stat">Status</span>
          </div>

          <ul className={`si-list ${inView ? 'in' : ''} ${phase === 'out' ? 'out' : ''}`}>
            {visible.map((entry, idx) => {
              const isSelected = selected && selected.key === entry.key;
              const isMobileOpen = mobileOpenKey === entry.key;
              return (
                <li
                  key={`${filter}-${entry.key}`}
                  className={`si-row ${isSelected ? 'sel' : ''} ${isMobileOpen ? 'open' : ''}`}
                  style={{ '--i': idx }}
                  onMouseEnter={() => selectEntry(entry)}
                >
                  <button
                    type="button"
                    className="si-btn"
                    aria-expanded={isMobileOpen}
                    aria-controls={`si-mob-${entry.key}`}
                    onFocus={() => selectEntry(entry)}
                    onClick={() => toggleMobile(entry)}
                  >
                    <span className="si-yr">{entry.year}</span>
                    <span className="si-title">{entry.title}</span>
                    <span className="si-what">{entry.summary}</span>
                    <span className={`si-stat st-${entry.status.toLowerCase()}`}>{entry.status}</span>
                  </button>

                  {/* Mobile inline accordion preview (height-animated via grid-template-rows, never a jump) */}
                  <div id={`si-mob-${entry.key}`} className="si-mob" aria-hidden={!isMobileOpen}>
                    <div className="si-mob-in">
                      {entry.image && (
                        <div className="si-mob-shot">
                          <Image
                            src={entry.image}
                            alt={`${entry.title} preview`}
                            width={1440}
                            height={900}
                            sizes="(max-width: 900px) 100vw, 1px"
                          />
                        </div>
                      )}
                      <dl className="si-dl">
                        <div>
                          <dt>Asks</dt>
                          <dd>{entry.asks}</dd>
                        </div>
                        <div>
                          <dt>Receipt</dt>
                          <dd>{entry.receipt}</dd>
                        </div>
                      </dl>
                      {entry.links.length > 0 && (
                        <p className="si-links">
                          {entry.links.map(([label, href]) => (
                            <a key={label} href={href} {...ext}>
                              {label} <span aria-hidden="true">↗</span>
                            </a>
                          ))}
                        </p>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Desktop sticky preview pane */}
        <aside className="si-preview" aria-live="polite" aria-label="Selected project preview">
          {selected && (
            <div className="si-pv-card">
              {selected.image ? (
                <div className="si-pv-media">
                  {prevImage && prevImage !== selected.image && (
                    <Image
                      src={prevImage}
                      alt=""
                      aria-hidden="true"
                      width={1440}
                      height={900}
                      sizes="(max-width: 900px) 1px, 460px"
                      className="si-pv-prev"
                    />
                  )}
                  <Image
                    key={selected.key}
                    src={selected.image}
                    alt={`${selected.title} screenshot`}
                    width={1440}
                    height={900}
                    sizes="(max-width: 900px) 1px, 460px"
                    className="si-pv-img"
                    priority={selected.key === 'mandate'}
                  />
                </div>
              ) : null}

              <div className="si-pv-body" key={`body-${selected.key}`}>
                <div className="si-pv-meta">
                  <span>{selected.year}</span>
                  <span className={`si-stat st-${selected.status.toLowerCase()}`}>{selected.status}</span>
                </div>
                <h2 className="si-pv-title">{selected.title}</h2>
                <p className="si-pv-sum">{selected.summary}</p>
                <dl className="si-dl">
                  <div>
                    <dt>Asks</dt>
                    <dd>{selected.asks}</dd>
                  </div>
                  <div>
                    <dt>Receipt</dt>
                    <dd>{selected.receipt}</dd>
                  </div>
                </dl>
                {selected.links.length > 0 && (
                  <p className="si-links">
                    {selected.links.map(([label, href]) => (
                      <a key={label} href={href} {...ext}>
                        {label} <span aria-hidden="true">↗</span>
                      </a>
                    ))}
                  </p>
                )}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
