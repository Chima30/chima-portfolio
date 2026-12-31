export const FILTERS = ['All', 'Live', 'Building', 'Client', 'Private'];
export const STATUS_OPTIONS = ['Live', 'Building', 'Private, running'];

export const DEFAULT_ENTRIES = [
  {
    key: 'mandate',
    year: '2026',
    title: 'Mandate',
    category: 'Smart contracts, Stellar',
    summary: 'Pre-committed payouts, smart contracts on Stellar',
    status: 'Live',
    categories: ['Live'],
    featured: true,
    image: '/shipped/mandate.jpg',
    asks: 'Can a fooled or compromised operator still divert a payment that was already approved?',
    receipt: 'Six Soroban contracts, two isolated treasury cells, caps, whitelist, expiry, kill switch, settled and blocked proof on Stellar testnet.',
    links: [
      ['Live demo', 'https://mandate-payouts.vercel.app'],
      ['GitHub', 'https://github.com/Chima30/mandate'],
    ],
  },
  {
    key: 'aloy',
    year: '2026',
    title: 'Aloy Projects',
    category: 'Website, client',
    summary: 'Editorial website with a private studio, client work',
    status: 'Live',
    categories: ['Live', 'Client'],
    image: '/shipped/aloy.jpg',
    asks: 'Can an interior architecture studio manage its own portfolio, galleries and site copy from a private studio?',
    receipt: 'Built for a client on Cloudflare Workers, D1 and KV: an email-allowlisted Owner Studio with OTP login, draft previews, media library, consultation booking and JSON backups.',
    links: [['Live site', 'https://aloyprojects.com']],
  },
  {
    key: 'verac',
    year: '2026',
    title: 'Verac',
    category: 'Post-quantum AI agents',
    summary: 'Post-quantum AI agents for DAO treasuries',
    status: 'Live',
    categories: ['Live'],
    image: '/shipped/verac.jpg',
    asks: 'Can AI agents run a DAO’s payments and grants without being able to move its money?',
    receipt: 'Six agents check invoices and grant applications. People approve with post-quantum keys the server never sees, and the chain enforces the limits.',
    links: [
      ['Live site', 'https://verac-web.vercel.app'],
      ['GitHub', 'https://github.com/Chima30/Verac'],
    ],
  },
  {
    key: 'aven',
    year: '2026',
    title: 'AVEN',
    category: 'Finance and wellbeing app',
    summary: 'Personal finance and wellbeing app that remembers decisions',
    status: 'Live',
    categories: ['Live'],
    image: '/shipped/aven.jpg',
    asks: 'What did I already decide, and why is this suggestion different from the last one?',
    receipt: 'Each suggestion shows its working. With permission, the choices behind it are kept as encrypted memories on Walrus.',
    links: [
      ['Live site', 'https://aven-ashy.vercel.app'],
      ['GitHub', 'https://github.com/Chima30/Aven'],
    ],
  },
  {
    key: 'buffer',
    year: '2026',
    title: 'Buffer',
    category: 'Autonomous business, NEAR',
    summary: 'Autonomous business on NEAR, humans set the rules',
    status: 'Live',
    categories: ['Live'],
    image: '/shipped/buffer.jpg',
    asks: 'Can an AI agent run a business without ever holding the money?',
    receipt: 'A NEAR contract holds the funds and enforces the owner’s limits. Every order can be verified on-chain.',
    links: [
      ['Live site', 'https://buffer-zeta.vercel.app'],
      ['GitHub', 'https://github.com/Chima30/buffer'],
    ],
  },
  {
    key: 'clip-scout-bot',
    year: '2026',
    title: 'Clip Scout Bot',
    category: 'Automation, Telegram',
    summary: 'Clip-scouting system for @therichworth',
    description: 'My own clip-scouting system for @therichworth. It watches interview channels, ranks new uploads, finds the moment worth clipping, checks whether top clippers already posted it, and sends me a Telegram card with the hook, exact quote and buttons to clip it in 1080p, get quotes, approve, save for later or skip. Runs locally at $0 a month with Supabase dedupe memory.',
    status: 'Private, running',
    categories: ['Private'],
    image: '/shipped/clip-scout-bot.jpg',
    asks: 'How do I find the one moment worth clipping before everyone else posts it?',
    receipt: 'Watchlist monitoring, hype ranking, transcript moment-finding, saturation checks against top clippers, and Telegram lead cards I act on daily.',
    links: [],
  },
  {
    key: 'sova',
    year: '2026',
    title: 'SOVA',
    category: 'Desktop app',
    summary: 'Desktop app that notices your breathing',
    status: 'Live',
    categories: ['Live'],
    image: '/shipped/sova.jpg',
    asks: 'Have I been breathing faster, or going too long without a break, without noticing?',
    receipt: 'Your webcam measures breathing, pulse and HRV live. SOVA learns your baseline, offers a 60-second reset when a change lasts, then compares before and after.',
    links: [
      ['Download', 'https://github.com/Chima30/sova/releases/latest'],
      ['Demo', 'https://www.youtube.com/watch?v=zsqQYHev2NM'],
      ['GitHub', 'https://github.com/Chima30/sova'],
    ],
  },
  {
    key: 'xenon',
    year: '2026',
    title: 'XENON',
    category: 'Video player',
    summary: 'Cinematic video player',
    status: 'Live',
    categories: ['Live'],
    playable: true,
    image: '/shipped/xenon.jpg',
    asks: 'Can a video player do more than play and pause?',
    receipt: 'Lets you explore scenes, find your way back and save the moments you want to revisit. Running live below as its own catalogue entry.',
    links: [
      ['Live demo', 'https://xenon-ruddy.vercel.app'],
      ['GitHub', 'https://github.com/Chima30/Xenon'],
    ],
  },
  {
    key: 'axiom',
    year: 'In progress',
    title: 'AXIOM',
    category: 'Financial intelligence',
    summary: 'Autonomous financial intelligence',
    status: 'Building',
    categories: ['Building'],
    image: null,
    asks: 'Autonomous financial intelligence, currently in active development.',
    receipt: 'No external link or screenshot yet.',
    links: [],
  },
];

export function extractYear(tech) {
  const found = (tech || []).find((t) => typeof t === 'string' && t.startsWith('year:'));
  return found ? found.slice(5) : '2026';
}

export function isClientEntry(tech) {
  return (tech || []).some((t) => typeof t === 'string' && t.toLowerCase() === 'client');
}

export function buildTech(year, isClient) {
  const out = [];
  const y = (year || '').trim();
  if (y) out.push(`year:${y}`);
  if (isClient) out.push('Client');
  return out;
}

export function resolveCover(coverPath, imgUrl) {
  if (!coverPath) return null;
  if (coverPath.startsWith('/') || coverPath.startsWith('http://') || coverPath.startsWith('https://')) {
    return coverPath;
  }
  return imgUrl(coverPath);
}

export function rowToEntry(row, imgUrl) {
  const status = STATUS_OPTIONS.includes(row.status) ? row.status : (row.status || 'Live');
  const year = extractYear(row.tech);
  const client = isClientEntry(row.tech);
  const filterCat = status.toLowerCase().startsWith('private') ? 'Private' : status;
  const categories = [filterCat];
  if (client && !categories.includes('Client')) categories.push('Client');

  const links = [];
  if (row.demo_url) {
    const label = row.demo_url.includes('releases') ? 'Download' : (status === 'Submitted' ? 'Live demo' : 'Live site');
    links.push([label, row.demo_url]);
  }
  if (row.docs_url) {
    const label = row.docs_url.includes('youtube.com') || row.docs_url.includes('youtu.be') ? 'Demo' : 'More';
    links.push([label, row.docs_url]);
  }
  if (row.github_url) {
    links.push(['GitHub', row.github_url]);
  }

  const slug = (row.name || '').toLowerCase();

  return {
    key: String(row.id),
    year,
    title: row.name || 'Untitled',
    category: row.description || status,
    summary: row.description || '',
    status,
    categories,
    featured: row.position === 1,
    playable: slug.includes('xenon'),
    image: resolveCover(row.cover_path, imgUrl),
    asks: row.problem || '',
    receipt: row.solution || '',
    links,
  };
}

export function entryToRow(entry, position) {
  const liveLink = entry.links.find(([l]) => /live|download/i.test(l))?.[1] || null;
  const ghLink = entry.links.find(([l]) => /github|code/i.test(l))?.[1] || null;
  const extraLink = entry.links.find(([l, u]) => u !== liveLink && u !== ghLink)?.[1] || null;
  return {
    name: entry.title,
    description: entry.category || entry.summary,
    problem: entry.asks,
    solution: entry.receipt,
    status: entry.status,
    tech: buildTech(entry.year, entry.categories.includes('Client')),
    cover_path: entry.image || null,
    demo_url: liveLink,
    github_url: ghLink,
    docs_url: extraLink,
    published: true,
    position,
  };
}
