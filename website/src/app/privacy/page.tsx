import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { site } from '@/config/site';
import { DeviceIdNotice } from '@/ui/components/DeviceIdNotice';

export const metadata: Metadata = { title: 'Privacy policy' };

const LAST_UPDATED = '3 December 2026';
const RETENTION_MONTHS = 24;

function listNames(names: string[]): string {
  if (names.length <= 1) return names.join('');
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

export default function PrivacyPage() {
  const email = site.privacyEmail;
  const mail = <a href={`mailto:${email}`}>{email}</a>;
  return (
    <article className="card prose">
      <h1>Privacy policy</h1>
      <p className="muted">Last updated: {LAST_UPDATED}</p>

      <p>
        <strong>In short:</strong> no accounts, no cookies, no ads, and we never sell or share your data. To run the game we keep a random device ID
        and your guesses and scores, deleted after {RETENTION_MONTHS} months. This policy applies to every player, wherever you live, and the rights
        below are open to everyone.
      </p>

      <h2>Who we are</h2>
      <p>
        {site.name} ({site.url.replace(/^https?:\/\//, '')}) is a non-commercial project run by {listNames(site.team)}. We decide together how your
        data is used, so we are jointly responsible for it (joint controllers under the EU and UK General Data Protection Regulation, GDPR).
      </p>
      <p>
        We have agreed among ourselves that {mail} is the single contact point for every privacy question and request, and that we answer them
        together. You can still exercise your rights against any one of us.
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
          sites. It records the page, the referring site, and your country, browser, operating system and device type. Visitors are counted through
          a value that resets every day, so we cannot recognise you from one day to the next.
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
      <p>
        <strong>Your guesses are not political opinions.</strong> Every prompt is a factual question with checkable answers. We do not use your
        guesses to work out your political views, and we do not build a profile of you.
      </p>

      <h2>What we never do</h2>
      <ul>
        <li>We never sell your data or share it for advertising, and we show no ads.</li>
        <li>We never track you across other websites or apps.</li>
        <li>
          We never make automated decisions about you that have legal or similarly significant effects. The only automated step is scoring your
          game.
        </li>
        <li>We never knowingly collect sensitive data, such as health, religion or political views.</li>
      </ul>

      <h2>Legal basis</h2>
      <p>
        Our legitimate interests (GDPR Article 6(1)(f)): running a fair daily game, protecting the site from abuse, and understanding in aggregate how
        it is used. We have weighed these against your interests: the data is minimal, does not identify you by name, and is deleted on a fixed
        schedule. Storing the device ID on your device is strictly necessary to provide the game you asked to play, so it needs no consent.
      </p>

      <h2>Who processes it for us</h2>
      <ul>
        <li>
          <strong>Vercel Inc.</strong> hosts the site and provides the visit statistics. Our server code runs in Frankfurt, Germany.{' '}
          <ExternalLink href="https://vercel.com/legal/dpa">Data processing terms</ExternalLink>
        </li>
        <li>
          <strong>Supabase Inc.</strong> runs our database, stored in Zurich, Switzerland.{' '}
          <ExternalLink href="https://supabase.com/legal/dpa">Data processing terms</ExternalLink>
        </li>
      </ul>
      <p>Under those terms they may use the data only to provide their service to us, and must keep it secure.</p>

      <h2>International transfers</h2>
      <p>
        Our data is processed in Germany and Switzerland. Both providers are US companies, so data may also reach the US, for example for support or
        security. Where it does, their data processing terms use the European Commission&rsquo;s Standard Contractual Clauses, with the UK and Swiss
        additions for UK and Swiss data. Switzerland is recognised by the EU and the UK as giving adequate protection. If you play from another
        country, your data is sent to these countries so the game can work.
      </p>

      <h2>How long we keep it</h2>
      <ul>
        <li>Games and device IDs in our database: deleted automatically {RETENTION_MONTHS} months after the game started.</li>
        <li>IP addresses in server memory: about one minute.</li>
        <li>Hosting request logs: kept by Vercel for a short period under its own retention rules.</li>
        <li>Visit statistics: kept by Vercel in aggregate, without anything that identifies you.</li>
        <li>Data in your browser: until you clear this site&rsquo;s data.</li>
      </ul>

      <h2>How we protect it</h2>
      <p>
        All traffic is encrypted (HTTPS), and our providers encrypt stored data. Only our server can read or write the database, using a secret key
        kept in our hosting settings; the public part of the site has no database access. Access to our hosting and database accounts is limited to
        the three of us. If a breach put your data at risk, we would tell the relevant regulator where the law requires it (within 72 hours under
        the GDPR) and post a notice on this site, because we have no other way to reach you.
      </p>

      <h2>Your rights</h2>
      <p>Wherever you live, you can ask us to:</p>
      <ul>
        <li>tell you what data we hold about you and give you a copy, in a machine-readable form if you like;</li>
        <li>correct it, delete it, or restrict how we use it;</li>
        <li>stop using it (you can object to our use of it at any time).</li>
      </ul>
      <p>
        Email {mail} with your device ID, which is how we find your data and confirm it is yours. Requests are free, and we will reply within one
        month. If a request is complex we may need up to two more months, and we will tell you so within the first month. Using your rights never
        changes how the game works for you. If we cannot help, we will explain why, and you can ask us to look at it again.
      </p>
      <DeviceIdNotice />
      <p>Clearing this site&rsquo;s data in your browser removes the device ID and your local stats from your device straight away.</p>
      <p>
        You can also complain to the data protection authority where you live, where you work, or where you think your rights were breached.
        Please contact us first so we can try to fix it.
      </p>

      <h2>Children</h2>
      <p>
        Politicle is a general-audience quiz and is not aimed at children under 13. We do not ask for anyone&rsquo;s age, name or contact details.
        If you are a parent or guardian and want your child&rsquo;s game data deleted, email {mail} with the device ID from their browser, or clear
        this site&rsquo;s data in that browser.
      </p>

      <h2>Where you live</h2>
      <p>The rights above apply everywhere. These notes cover specific laws and where to complain.</p>

      <h3>European Union and European Economic Area</h3>
      <p>
        The GDPR applies. Find your authority on the{' '}
        <ExternalLink href="https://www.edpb.europa.eu/about-edpb/about-edpb/members_en">European Data Protection Board&rsquo;s list</ExternalLink>.
      </p>

      <h3>United Kingdom</h3>
      <p>
        The UK GDPR and the Data Protection Act 2018 apply. You can complain to the{' '}
        <ExternalLink href="https://ico.org.uk/make-a-complaint/">Information Commissioner&rsquo;s Office (ICO)</ExternalLink>.
      </p>

      <h3>Switzerland</h3>
      <p>
        The Federal Act on Data Protection (FADP) applies. You can contact the{' '}
        <ExternalLink href="https://www.edoeb.admin.ch/">Federal Data Protection and Information Commissioner (FDPIC)</ExternalLink>.
      </p>

      <h3>United States, including California</h3>
      <p>
        We give everyone in the US the rights under the California Consumer Privacy Act (CCPA) and other state privacy laws, even where they may
        not strictly apply to a small project like ours. In the last 12 months we collected:
      </p>
      <ul>
        <li>identifiers: the random device ID and IP address;</li>
        <li>internet activity: your games and the pages you viewed;</li>
        <li>general location: the country you visit from, in visit statistics.</li>
      </ul>
      <p>
        We collect them from your browser, for the purposes above, and disclose them only to Vercel and Supabase as service providers. We do not
        sell or share personal information (as the CCPA defines those words), we have no actual knowledge of selling or sharing data of anyone
        under 16, and we collect no sensitive personal information. You can ask to know, delete or correct your data, and use an authorised agent
        to ask for you. You will not be treated differently for doing so. We treat Global Privacy Control and Do Not Track signals as an opt-out of
        sale or sharing, though there is nothing to opt out of. If we turn down a request, you can appeal by replying to our answer; if you are
        still unhappy, you can contact your state attorney general.
      </p>

      <h3>Canada</h3>
      <p>
        The Personal Information Protection and Electronic Documents Act (PIPEDA) and provincial laws apply. You can contact the{' '}
        <ExternalLink href="https://www.priv.gc.ca/">Office of the Privacy Commissioner of Canada</ExternalLink>.
      </p>

      <h3>Brazil</h3>
      <p>
        The General Data Protection Law (LGPD) applies. Our legal basis is legitimate interest (Article 7, IX). You can ask us which entities we
        share data with (only Vercel and Supabase) and contact the{' '}
        <ExternalLink href="https://www.gov.br/anpd/">National Data Protection Authority (ANPD)</ExternalLink>.
      </p>

      <h3>Australia and New Zealand</h3>
      <p>
        We follow the Australian Privacy Principles and the New Zealand Privacy Act 2020. You can contact the{' '}
        <ExternalLink href="https://www.oaic.gov.au/">Office of the Australian Information Commissioner</ExternalLink> or the{' '}
        <ExternalLink href="https://www.privacy.org.nz/">New Zealand Privacy Commissioner</ExternalLink>.
      </p>

      <h3>Everywhere else</h3>
      <p>
        If the law where you live gives you more rights than this policy, we will honour them. Email {mail} and tell us which law you are relying
        on.
      </p>

      <h2>Changes</h2>
      <p>
        If we change what we collect or why, we will update this page and the date at the top before the change takes effect, and show a notice on
        the site for significant changes. We will not use data you have already given us for a new purpose without telling you first.
      </p>
    </article>
  );
}
