import type { Metadata } from 'next';
import { site } from '@/config/site';
import { DeviceIdNotice } from '@/ui/components/DeviceIdNotice';

export const metadata: Metadata = { title: 'Privacy policy' };

const LAST_UPDATED = '2 December 2026';
const RETENTION_MONTHS = 24;

function listNames(names: string[]): string {
  if (names.length <= 1) return names.join('');
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

export default function PrivacyPage() {
  const email = site.privacyEmail;
  return (
    <article className="card prose">
      <h1>Privacy policy</h1>
      <p className="muted">Last updated: {LAST_UPDATED}</p>

      <p>
        <strong>In short:</strong> no accounts, no cookies, no ads, and we never sell or share your data. To run the game we keep a random device ID
        and your guesses and scores, deleted after {RETENTION_MONTHS} months.
      </p>

      <h2>Who we are</h2>
      <p>
        {site.name} ({site.url.replace(/^https?:\/\//, '')}) is a non-commercial project run by {listNames(site.team)}. We are jointly responsible
        for your data (joint controllers under the EU General Data Protection Regulation, GDPR). For anything about your data, email{' '}
        <a href={`mailto:${email}`}>{email}</a>.
      </p>

      <h2>What we collect and why</h2>
      <ul>
        <li>
          <strong>A random device ID.</strong> The first time you play, your browser makes a random ID and keeps it in its local storage. It says
          nothing about who you are. We use it to count one scored play per device per day and to let you resume a game.
        </li>
        <li>
          <strong>Your games.</strong> For each puzzle: your guesses, lives, hints used, score and timestamps, linked to the device ID. We use them to
          run the game, to stop replays counting twice, and to show anonymous score curves (how your score compares with everyone else&rsquo;s).
        </li>
        <li>
          <strong>Your IP address.</strong> Our server holds it in memory for about a minute to limit how fast one address can send requests, which
          stops abuse. It is never written to our database. Our hosting provider also keeps short-lived request logs that include it, for security
          and operations.
        </li>
        <li>
          <strong>Visit statistics.</strong> We use Vercel Web Analytics, which counts page views without cookies and without following you to other
          sites. Visitors are counted through a value that resets every day, so we cannot recognise you from one day to the next.
        </li>
        <li>
          <strong>Your stats and streak.</strong> These stay in your own browser&rsquo;s local storage. We never receive them.
        </li>
      </ul>
      <p>
        We do not collect your name, email address, account details or precise location, and we use no cookies, so there is no cookie banner.
        Sharing your result uses your device&rsquo;s share menu or clipboard; nothing is sent to us. Our fonts are served from our own site, so your
        browser does not contact Google.
      </p>

      <h2>Legal basis</h2>
      <p>
        Our legitimate interests (GDPR Article 6(1)(f)): running a fair daily game, protecting the site from abuse, and understanding in aggregate how
        it is used. Storing the device ID on your device is strictly necessary to provide the game you asked to play.
      </p>

      <h2>Who processes it for us</h2>
      <ul>
        <li>
          <strong>Vercel Inc.</strong> hosts the site and provides the visit statistics. Our server code runs in Frankfurt, Germany.{' '}
          <a href="https://vercel.com/legal/dpa" target="_blank" rel="noopener noreferrer">
            Data processing terms
          </a>
        </li>
        <li>
          <strong>Supabase Inc.</strong> runs our database, stored in Zurich, Switzerland.{' '}
          <a href="https://supabase.com/legal/dpa" target="_blank" rel="noopener noreferrer">
            Data processing terms
          </a>
        </li>
      </ul>
      <p>
        Both are US companies. Where data may reach the US, their data processing terms apply the European Commission&rsquo;s Standard Contractual
        Clauses. Switzerland is recognised by the EU as giving adequate protection.
      </p>

      <h2>How long we keep it</h2>
      <ul>
        <li>Games and device IDs in our database: deleted automatically {RETENTION_MONTHS} months after the game started.</li>
        <li>IP addresses in server memory: about one minute.</li>
        <li>Hosting request logs: kept by Vercel for a short period under its own retention rules.</li>
        <li>Data in your browser: until you clear this site&rsquo;s data.</li>
      </ul>

      <h2>Your rights</h2>
      <p>
        You can ask us to show you, correct or delete the data linked to your device ID, to restrict how we use it, or to send it to you in a
        machine-readable form, and you can object to our use of it. Email <a href={`mailto:${email}`}>{email}</a> with your device ID. We will reply
        within one month. You can also complain to the data protection authority where you live.
      </p>
      <DeviceIdNotice />
      <p>Clearing this site&rsquo;s data in your browser removes the device ID and your local stats from your device straight away.</p>

      <h2>Changes</h2>
      <p>If we change what we collect, we will update this page and the date at the top before the change takes effect.</p>
    </article>
  );
}
