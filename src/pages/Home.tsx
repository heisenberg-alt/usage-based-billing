import { lazy, Suspense } from 'react';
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

const HeroMascots = lazy(() => import('../components/HeroMascots'));

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-stage" aria-hidden="true">
          <span className="hero-glow" />
          <Suspense fallback={null}>
            <HeroMascots />
          </Suspense>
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
