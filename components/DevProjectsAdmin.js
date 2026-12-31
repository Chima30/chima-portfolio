'use client';
import { useEffect, useState } from 'react';
import { supabase, imgUrl } from '@/lib/supabase';
import {
  DEFAULT_ENTRIES,
  STATUS_OPTIONS,
  extractYear,
  isClientEntry,
  buildTech,
  resolveCover,
  entryToRow,
} from '@/lib/dev-entries';

const OK = ['image/jpeg', 'image/png', 'image/webp'];

export default function DevProjectsAdmin() {
  const [items, setItems] = useState([]);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const { data, error } = await supabase.from('projects').select('*').order('position');
    if (error) setMsg(error.message);
    else setItems(data || []);
  };

  useEffect(() => { load(); }, []);

  const save = async (id, patch) => {
    const { data, error } = await supabase.from('projects').update(patch).eq('id', id).select();
    if (error || !data?.length) setMsg(error?.message || 'Not saved: this account is not authorized.');
    else setMsg('Saved.');
    load();
  };

  const seedDefaults = async () => {
    if (busy) return;
    setBusy(true);
    setMsg('Importing default development entries…');
    const rows = DEFAULT_ENTRIES.map((e, idx) => entryToRow(e, idx + 1));
    const { error } = await supabase.from('projects').insert(rows);
    setBusy(false);
    setMsg(error ? error.message : `Imported all ${DEFAULT_ENTRIES.length} catalogue entries.`);
    load();
  };

  const addNew = async () => {
    const pos = items.reduce((m, i) => Math.max(m, i.position || 0), 0) + 1;
    const { error } = await supabase.from('projects').insert({
      name: 'New project',
      description: '',
      problem: '',
      solution: '',
      status: 'Building',
      tech: buildTech('2026', false),
      published: false,
      position: pos,
    });
    setMsg(error ? error.message : 'Added draft entry.');
    load();
  };

  const uploadCover = async (item, file) => {
    if (!file || !OK.includes(file.type)) return setMsg('Use a JPG, PNG or WebP image.');
    if (file.size > 15e6) return setMsg('Image is over 15 MB.');
    const path = `dev-${crypto.randomUUID()}.${file.name.split('.').pop().toLowerCase()}`;
    const up = await supabase.storage.from('art').upload(path, file, { contentType: file.type });
    if (up.error) return setMsg(up.error.message);
    const oldPath = item.cover_path;
    await save(item.id, { cover_path: path });
    if (oldPath && !oldPath.startsWith('/') && !oldPath.startsWith('http')) {
      await supabase.storage.from('art').remove([oldPath]);
    }
  };

  const clearCover = async (item) => {
    const oldPath = item.cover_path;
    await save(item.id, { cover_path: null });
    if (oldPath && !oldPath.startsWith('/') && !oldPath.startsWith('http')) {
      await supabase.storage.from('art').remove([oldPath]);
    }
  };

  const move = async (i, d) => {
    const a = items[i], b = items[i + d];
    if (!b) return;
    await Promise.all([
      supabase.from('projects').update({ position: b.position }).eq('id', a.id),
      supabase.from('projects').update({ position: a.position }).eq('id', b.id),
    ]);
    load();
  };

  const del = async (item) => {
    if (!confirm(`Delete "${item.name}"? This cannot be undone.`)) return;
    const { error } = await supabase.from('projects').delete().eq('id', item.id);
    if (error) return setMsg(error.message);
    if (item.cover_path && !item.cover_path.startsWith('/') && !item.cover_path.startsWith('http')) {
      await supabase.storage.from('art').remove([item.cover_path]);
    }
    setMsg('Deleted.');
    load();
  };

  const pub = items.filter((i) => i.published).length;

  return (
    <details className="drop">
      <summary>Built entries ({items.length ? `${items.length} in database · ${pub} published` : `using built-in ${DEFAULT_ENTRIES.length} entries`})</summary>
      <p className="meta">
        Manage the catalogue on /built without redeploying. When the database has published entries, /built renders them in order; otherwise it shows the built-in {DEFAULT_ENTRIES.length} entries.
      </p>
      <p>
        <button type="button" onClick={addNew} disabled={busy}>+ Add built entry</button>
        {items.length === 0 && (
          <button type="button" onClick={seedDefaults} disabled={busy}>Import current {DEFAULT_ENTRIES.length} entries</button>
        )}
      </p>
      <p role="status">{msg}</p>

      {items.map((p, i) => {
        const year = extractYear(p.tech);
        const client = isClientEntry(p.tech);
        const cover = resolveCover(p.cover_path, imgUrl);
        return (
          <div className="row" key={p.id}>
            <div>
              {cover ? <img src={cover} alt="" style={{ width: 160, borderRadius: 8 }} /> : <p className="meta">No preview image</p>}
            </div>
            <div>
              <input
                defaultValue={p.name}
                placeholder="Title"
                onBlur={(e) => e.target.value !== p.name && save(p.id, { name: e.target.value })}
              />
              <input
                defaultValue={year}
                placeholder="Year (e.g. 2026 or In progress)"
                size="14"
                onBlur={(e) => e.target.value !== year && save(p.id, { tech: buildTech(e.target.value, client) })}
              />
              <select
                value={STATUS_OPTIONS.includes(p.status) ? p.status : 'Live'}
                onChange={(e) => save(p.id, { status: e.target.value })}
                aria-label="Status"
              >
                {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <label style={{ display: 'inline-block', marginLeft: '.5rem' }}>
                <input
                  type="checkbox"
                  checked={client}
                  onChange={(e) => save(p.id, { tech: buildTech(year, e.target.checked) })}
                /> Client work
              </label>

              <input
                defaultValue={p.description || ''}
                placeholder="What it is (one-line summary)"
                style={{ width: '100%' }}
                onBlur={(e) => e.target.value !== (p.description || '') && save(p.id, { description: e.target.value })}
              />
              <textarea
                defaultValue={p.problem || ''}
                placeholder="Asks (preview line)"
                onBlur={(e) => e.target.value !== (p.problem || '') && save(p.id, { problem: e.target.value })}
              />
              <textarea
                defaultValue={p.solution || ''}
                placeholder="Receipt (preview line)"
                onBlur={(e) => e.target.value !== (p.solution || '') && save(p.id, { solution: e.target.value })}
              />
              <input
                defaultValue={p.demo_url || ''}
                placeholder="Live / Download URL"
                onBlur={(e) => e.target.value !== (p.demo_url || '') && save(p.id, { demo_url: e.target.value || null })}
              />
              <input
                defaultValue={p.github_url || ''}
                placeholder="GitHub URL (optional)"
                onBlur={(e) => e.target.value !== (p.github_url || '') && save(p.id, { github_url: e.target.value || null })}
              />
              <input
                defaultValue={p.docs_url || ''}
                placeholder="Extra link — Demo video / Docs (optional)"
                onBlur={(e) => e.target.value !== (p.docs_url || '') && save(p.id, { docs_url: e.target.value || null })}
              />

              <p>
                <button type="button" onClick={() => save(p.id, { published: !p.published })}>
                  {p.published ? 'Unpublish' : 'Publish'}
                </button>
                <button type="button" onClick={() => move(i, -1)} aria-label="Move up">Up</button>
                <button type="button" onClick={() => move(i, 1)} aria-label="Move down">Down</button>
                <label className="rep">
                  {cover ? 'Replace preview' : 'Upload preview'}
                  <input type="file" accept={OK.join(',')} onChange={(e) => { uploadCover(p, e.target.files[0]); e.target.value = ''; }} />
                </label>
                {cover && <button type="button" onClick={() => clearCover(p)}>Remove image</button>}
                <button type="button" className="danger" onClick={() => del(p)}>Delete</button>
              </p>
              <p className="meta">{p.published ? 'Published' : 'Draft, not public'}</p>
            </div>
          </div>
        );
      })}
    </details>
  );
}
