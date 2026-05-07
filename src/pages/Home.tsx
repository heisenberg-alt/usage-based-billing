import { Link } from 'react-router-dom';
import {
  Button,
  Heading,
  Octicon,
  Text,
} from '@primer/react';
import {
  CodeIcon,
  CreditCardIcon,
  GraphIcon,
  InfoIcon,
  MeterIcon,
  RocketIcon,
  ZapIcon,
} from '@primer/octicons-react';

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-mascots" aria-hidden="true">
          <span className="hero-glow" />
          <span className="star star-1" />
          <span className="star star-2" />
          <span className="star star-3" />
          <span className="star star-4" />
          <span className="star star-5" />
          <span className="star star-6" />
          <span className="mascot mascot-mona" title="Mona the Octocat">
            <MonaSvg />
          </span>
          <span className="mascot mascot-copilot" title="Copilot">
            <CopilotSvg />
          </span>
          <span className="mascot mascot-ducky" title="Ducky">
            <DuckySvg />
          </span>
        </div>
        <div className="hero-content">
          <span className="pill">
            <ZapIcon size={12} /> Effective June 1, 2026
          </span>
          <Heading as="h1">
            GitHub Copilot is moving to usage-based billing.
          </Heading>
          <Text as="p" className="lead">
            Premium request units are being replaced by{' '}
            <strong>GitHub AI Credits</strong>. Every prompt is metered against
            the model&rsquo;s per-token rate &mdash;{' '}
            <code>1 credit = $0.01</code>. This tool helps you understand the
            change and estimate what your team will actually spend.
          </Text>
          <div className="cta-row">
            <Link to="/calculator" style={{ textDecoration: 'none' }}>
              <Button variant="primary" size="large" leadingVisual={MeterIcon}>
                Estimate your team cost
              </Button>
            </Link>
            <Link to="/plans" style={{ textDecoration: 'none' }}>
              <Button size="large" leadingVisual={CreditCardIcon}>
                Compare plans
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-title">
          <Heading as="h2">How the new model works</Heading>
        </div>
        <div className="card-grid">
          <article className="feature-card">
            <span className="icon">
              <Octicon icon={CodeIcon} size={20} />
            </span>
            <h3>Tokens become credits</h3>
            <p>
              Every interaction consumes input, output, and (sometimes) cached
              tokens. The dollar cost is converted to AI Credits at the fixed
              rate of 1&nbsp;credit = $0.01.
            </p>
          </article>
          <article className="feature-card">
            <span className="icon">
              <Octicon icon={CreditCardIcon} size={20} />
            </span>
            <h3>Each plan includes credits</h3>
            <p>
              Pro&nbsp;$10 includes 1,000 credits. Pro+&nbsp;$39 includes 3,900.
              Business and Enterprise include 1,900 / 3,900 per seat &mdash; pooled
              across the org.
            </p>
          </article>
          <article className="feature-card">
            <span className="icon">
              <Octicon icon={GraphIcon} size={20} />
            </span>
            <h3>Existing customers get a promo</h3>
            <p>
              Through Aug&nbsp;31,&nbsp;2026, existing Business / Enterprise
              customers receive 3,000 / 7,000 credits per seat to ease the
              transition.
            </p>
          </article>
          <article className="feature-card">
            <span className="icon">
              <Octicon icon={ZapIcon} size={20} />
            </span>
            <h3>Code completions stay free</h3>
            <p>
              Inline suggestions and next-edit suggestions remain unlimited on all
              paid plans &mdash; they don&rsquo;t consume AI Credits.
            </p>
          </article>
          <article className="feature-card">
            <span className="icon">
              <Octicon icon={InfoIcon} size={20} />
            </span>
            <h3>Model choice = cost lever</h3>
            <p>
              Lightweight models (GPT-5 mini, Grok Fast, Haiku) cost a fraction of
              frontier models (Opus 4.7, GPT-5.5). Match the model to the task.
            </p>
          </article>
          <article className="feature-card">
            <span className="icon">
              <Octicon icon={RocketIcon} size={20} />
            </span>
            <h3>Budgets, not surprises</h3>
            <p>
              Admins can cap spending at the enterprise, organization, cost
              center, or user level &mdash; and choose whether to allow overage
              when the pool is exhausted.
            </p>
          </article>
        </div>
      </section>

      <section className="section">
        <div className="callout info">
          <strong>Quick worked example.</strong> A &ldquo;refactor this React
          component&rdquo; chat using GPT-4.1 with 2,000 input tokens and 500
          output tokens costs <code>(2000/1M&times;$2)&nbsp;+&nbsp;(500/1M&times;$8) =
          $0.008 = 0.80&nbsp;credits</code>. Less than a penny.
        </div>
        <div className="callout">
          <strong>The biggest change vs. the old model:</strong> there&rsquo;s no
          automatic fallback. When credits run out, usage either continues at
          published per-credit rates (if your admin allows it) or stops &mdash;
          there&rsquo;s no longer a free lower-tier model that kicks in.
        </div>
      </section>

      <section className="section">
        <div className="section-title">
          <Heading as="h2">Where to next</Heading>
        </div>
        <div className="card-grid">
          <Link to="/calculator" className="feature-card" style={{ textDecoration: 'none' }}>
            <span className="icon">
              <Octicon icon={MeterIcon} size={20} />
            </span>
            <h3>Team cost calculator &rarr;</h3>
            <p>
              Pick a plan, set your headcount, and choose a Light/Medium/Heavy/Power mix to estimate monthly spend.
            </p>
          </Link>
          <Link to="/models" className="feature-card" style={{ textDecoration: 'none' }}>
            <span className="icon">
              <Octicon icon={CodeIcon} size={20} />
            </span>
            <h3>Per-model rates &rarr;</h3>
            <p>
              Search and filter the full price catalog &mdash; 22 models across 5
              providers.
            </p>
          </Link>
          <Link to="/tips" className="feature-card" style={{ textDecoration: 'none' }}>
            <span className="icon">
              <Octicon icon={ZapIcon} size={20} />
            </span>
            <h3>Save on credits &rarr;</h3>
            <p>
              Practical patterns that reduce token consumption without slowing
              your team down.
            </p>
          </Link>
        </div>
      </section>
    </>
  );
}

function MonaSvg() {
  return (
    <svg viewBox="0 0 64 64" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="mona-body" cx="50%" cy="40%" r="65%">
          <stop offset="0%" stopColor="#3fb950" />
          <stop offset="100%" stopColor="#1a7f37" />
        </radialGradient>
      </defs>
      <ellipse cx="32" cy="34" rx="22" ry="20" fill="url(#mona-body)" />
      <path d="M14 44c-4 4-8 4-10 2 0-4 4-8 8-8z" fill="#1a7f37" />
      <path d="M50 44c4 4 8 4 10 2 0-4-4-8-8-8z" fill="#1a7f37" />
      <path d="M16 50c-2 4-2 7 1 8 3 0 5-3 5-6z" fill="#1a7f37" />
      <path d="M28 52c-1 4 0 8 3 8 3 0 4-4 3-8z" fill="#1a7f37" />
      <path d="M40 52c-1 4 0 8 3 8 3 0 4-4 3-8z" fill="#1a7f37" />
      <path d="M48 50c2 4 2 7-1 8-3 0-5-3-5-6z" fill="#1a7f37" />
      <circle cx="24" cy="30" r="5" fill="#ffffff" />
      <circle cx="40" cy="30" r="5" fill="#ffffff" />
      <circle cx="25" cy="31" r="2.4" fill="#0d1117" />
      <circle cx="41" cy="31" r="2.4" fill="#0d1117" />
      <circle cx="25.7" cy="30.4" r="0.8" fill="#ffffff" />
      <circle cx="41.7" cy="30.4" r="0.8" fill="#ffffff" />
      <path d="M27 40 q5 4 10 0" stroke="#0d1117" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function CopilotSvg() {
  return (
    <svg viewBox="0 0 64 64" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="copilot-body" cx="50%" cy="40%" r="65%">
          <stop offset="0%" stopColor="#bc8cff" />
          <stop offset="100%" stopColor="#8250df" />
        </radialGradient>
      </defs>
      <path
        d="M16 22 q0-10 16-10 q16 0 16 10 v18 q0 8-16 8 q-16 0-16-8z"
        fill="url(#copilot-body)"
      />
      <rect x="20" y="26" width="24" height="10" rx="5" fill="#0d1117" />
      <circle cx="26" cy="31" r="2" fill="#ffffff" />
      <circle cx="38" cy="31" r="2" fill="#ffffff" />
      <path d="M20 22 l-4-6 m28 6 l4-6" stroke="#8250df" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="16" cy="16" r="2" fill="#bc8cff" />
      <circle cx="48" cy="16" r="2" fill="#bc8cff" />
      <path d="M28 42 q4 2 8 0" stroke="#0d1117" strokeWidth="1.4" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function DuckySvg() {
  return (
    <svg viewBox="0 0 64 64" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="ducky-body" cx="50%" cy="40%" r="70%">
          <stop offset="0%" stopColor="#ffe066" />
          <stop offset="100%" stopColor="#f5b700" />
        </radialGradient>
      </defs>
      <ellipse cx="30" cy="42" rx="20" ry="14" fill="url(#ducky-body)" />
      <circle cx="42" cy="26" r="13" fill="url(#ducky-body)" />
      <path d="M50 26 q8-1 10 2 q-2 4-9 4 z" fill="#ff8c42" />
      <circle cx="44" cy="24" r="2.2" fill="#0d1117" />
      <circle cx="44.6" cy="23.4" r="0.7" fill="#ffffff" />
      <path d="M16 44 q-6 2-8 6 q6 0 10-3 z" fill="#f5b700" />
      <path d="M22 54 q-2 4 1 5 q3 0 4-3 z" fill="#ff8c42" />
      <path d="M34 54 q-2 4 1 5 q3 0 4-3 z" fill="#ff8c42" />
    </svg>
  );
}
