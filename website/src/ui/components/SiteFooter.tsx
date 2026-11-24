import Link from 'next/link';
import { features } from '@/config/features';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <nav>
        <Link href="/how-to-play">How to play</Link>
        <Link href="/privacy">Privacy</Link>
      </nav>
      <p className="credits">
        Map borders:{' '}
        <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">
          Natural Earth
        </a>{' '}
        (public domain).
        {features.eraMaps && (
          <>
            {' '}
            Historical maps: André Ourednik,{' '}
            <a href="https://github.com/aourednik/historical-basemaps" target="_blank" rel="noopener noreferrer">
              historical-basemaps
            </a>{' '}
            (GPL-3.0).
          </>
        )}
      </p>
    </footer>
  );
}
