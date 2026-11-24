import type { Metadata } from 'next';
import { site } from '@/config/site';

export const metadata: Metadata = { title: 'Privacy policy' };

// TEMPLATE: review with both partners before launch and fill in the controller and contact details.
export default function PrivacyPage() {
  return (
    <article className="card prose">
      <h1>Privacy policy</h1>
      <p className="muted">Last updated: [date before launch]</p>

      <h2>Who we are</h2>
      <p>
        {site.name} ({site.url}) is run by [names of the controller(s)]. Contact: [contact email]. This policy follows the EU General Data Protection
        Regulation (GDPR).
      </p>

      <h2>What we collect and why</h2>
      <ul>
        <li>
          <strong>Device ID.</strong> Your browser creates a random ID and stores it in local storage. It contains nothing about you. We use it to
          count one play per device per day and to resume a game you left. Legal basis: legitimate interest in running a fair game.
        </li>
        <li>
          <strong>Game play.</strong> Your guesses, lives, hint use and score for each puzzle, linked to the device ID. Used to run the game and to
          show anonymous score distributions.
        </li>
        <li>
          <strong>IP address.</strong> Used briefly in server memory to limit request rates against abuse. Not stored in our database.
        </li>
        <li>
          <strong>Analytics.</strong> Cookieless, aggregate page analytics (Vercel Analytics). No cookies, no cross-site tracking, so there is no
          cookie banner.
        </li>
        <li>
          <strong>Your stats.</strong> Your guest stats are kept in your own browser’s local storage, not on our servers.
        </li>
      </ul>

      <h2>Where data is stored</h2>
      <p>
        Hosting: Vercel. Database: Supabase. [Add regions and links to each processor’s data processing terms.] Game play records are kept for [retention
        period].
      </p>

      <h2>Your rights</h2>
      <p>
        You can ask to access or delete the data linked to your device ID, object to processing, or complain to your data protection authority. Clearing
        your browser’s site data removes the device ID and your local stats.
      </p>
    </article>
  );
}
