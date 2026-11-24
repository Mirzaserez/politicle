import Link from 'next/link';
import { site } from '@/config/site';

export function SiteHeader() {
  return (
    <header className="site-header">
      <Link href="/" className="brand" aria-label={`${site.name} home`}>
        <svg width="34" height="34" viewBox="0 0 40 40" aria-hidden>
          <circle cx="20" cy="20" r="18" fill="var(--navy-700)" stroke="var(--gold)" strokeWidth="3" />
          <path d="M11 27h18M13 25V17M18 25V17M22 25V17M27 25V17M10 16l10-6 10 6z" stroke="var(--gold)" strokeWidth="2" fill="none" strokeLinejoin="round" />
        </svg>
        <span>{site.name}</span>
      </Link>
      <nav>
        <Link href="/how-to-play">How to play</Link>
      </nav>
    </header>
  );
}
