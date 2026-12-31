import { permanentRedirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default function DevelopmentRedirect({ searchParams }) {
  const params = new URLSearchParams();
  if (searchParams) {
    for (const [k, v] of Object.entries(searchParams)) {
      if (Array.isArray(v)) v.forEach((item) => params.append(k, item));
      else if (typeof v === 'string') params.set(k, v);
    }
  }
  const qs = params.toString();
  permanentRedirect(qs ? `/built?${qs}` : '/built');
}
