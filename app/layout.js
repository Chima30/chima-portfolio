import './globals.css';
import { Inter, Playfair_Display } from 'next/font/google';
import Link from 'next/link';
import Backdrop from '@/components/Backdrop';
import ThemeToggle from '@/components/ThemeToggle';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import Motion from '@/components/Motion';
import { getSettings } from '@/lib/supabase';
export const dynamic = 'force-dynamic';
export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://chima-studio.vercel.app'),
  title: { default: 'Chima — Digital Artist', template: '%s — Chima' },
  description: 'Chima is a digital artist and illustrator. Art first, with software and Web3 work on the side.',
  openGraph: {
    title: 'Chima — Digital Artist',
    description: 'Art, software, clips, true crime, music — one pair of hands.',
    type: 'website',
    images: [{ url: '/brand/og-chima.jpg', width: 1200, height: 630, alt: 'CHIMA' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Chima — Digital Artist',
    description: 'Art, software, clips, true crime, music — one pair of hands.',
    images: ['/brand/og-chima.jpg'],
  },
  icons: { icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='8' fill='%23090a0a'/><path d='M16 4l2 10 10 2-10 2-2 10-2-10-10-2 10-2z' fill='%23a3c19a'/></svg>" },
};
// Served from this site and preloaded, with size-matched fallbacks, so the text does not reflow when they arrive.
// (From Google Fonts directly they arrived seconds later, mid-way through the headline animation.)
const inter = Inter({ subsets: ['latin'], weight: ['300', '400', '500', '600', '700'], display: 'swap', variable: '--font-inter' });
const playfair = Playfair_Display({ subsets: ['latin'], weight: ['400', '500'], style: ['normal', 'italic'], display: 'swap', variable: '--font-playfair' });
const nav = [['/', 'Art'], ['/built', 'Built'], ['/about', 'About'], ['/contact', 'Contact']];
const X = 'https://x.com/therichworth';
export default async function Root({ children }) {
  const s = await getSettings();
  return (<html lang="en" className={`${inter.variable} ${playfair.variable}`} suppressHydrationWarning><head>
    <script dangerouslySetInnerHTML={{ __html: "try{var d=document.documentElement;d.dataset.theme=localStorage.getItem('theme')||'dark';d.classList.add('js')}catch(e){}" }} />
  </head><body><Backdrop /><Motion />
    <header className="top" id="top"><Link href="/" className="mark">chima</Link><Nav items={nav} />
      <div className="act"><ThemeToggle /><a className="cta" href={X} target="_blank" rel="noopener noreferrer">Get in touch</a></div></header>
    <main>{children}</main>
    <footer className="foot">
      <Footer s={s} nav={nav} x={X} />
    </footer></body></html>);
}
