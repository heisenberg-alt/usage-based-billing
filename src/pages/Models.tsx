import { useMemo, useState } from 'react';
import { Heading } from '@primer/react';
import {
  MODELS,
  TIER_DESCRIPTION,
  TIER_LABEL,
  type ModelProvider,
  type ModelTier,
} from '../data/models';
import { PLANS } from '../data/plans';

type TierFilter = 'all' | ModelTier;
type ProviderFilter = 'all' | ModelProvider;

const PROVIDERS: ProviderFilter[] = ['all', 'OpenAI', 'Anthropic', 'Google', 'xAI', 'GitHub'];
const TIERS: TierFilter[] = ['all', 'lightweight', 'versatile', 'powerful'];

export default function Models() {
  const [tier, setTier] = useState<TierFilter>('all');
  const [provider, setProvider] = useState<ProviderFilter>('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return MODELS.filter((m) => {
      if (tier !== 'all' && m.tier !== tier) return false;
      if (provider !== 'all' && m.provider !== provider) return false;
      if (q && !m.displayName.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [tier, provider, search]);

  return (
    <>
      <Heading as="h1" sx={{ mb: 2 }}>
        Models &amp; per-token rates
      </Heading>
      <p className="lead" style={{ marginTop: 0 }}>
        Every model has its own rate per million tokens. Match the model to the
        task &mdash; the cheapest models cost up to <strong>25&times; less</strong> per
        prompt than the most powerful ones.
      </p>

      <div className="filter-row">
        <div>
          <strong style={{ marginRight: 8 }}>Tier:</strong>
          {TIERS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTier(t)}
              style={{
                padding: '4px 10px',
                marginRight: 4,
                fontSize: 13,
                borderRadius: 999,
                border: '1px solid var(--borderColor-default, #d1d9e0)',
                background:
                  tier === t
                    ? 'var(--bgColor-accent-muted, rgba(9,105,218,0.15))'
                    : 'transparent',
                cursor: 'pointer',
                textTransform: 'capitalize',
              }}
            >
              {t === 'all' ? 'All' : TIER_LABEL[t]}
            </button>
          ))}
        </div>
        <div>
          <strong style={{ marginRight: 8 }}>Provider:</strong>
          <select
            className="input"
            style={{ width: 'auto', display: 'inline-block' }}
            value={provider}
            onChange={(e) => setProvider(e.target.value as ProviderFilter)}
          >
            {PROVIDERS.map((p) => (
              <option key={p} value={p}>
                {p === 'all' ? 'All providers' : p}
              </option>
            ))}
          </select>
        </div>
        <div style={{ flex: 1, minWidth: 200 }}>
          <input
            className="input"
            placeholder="Search by model name…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search models"
          />
        </div>
      </div>

      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>Model</th>
              <th>Provider</th>
              <th>Tier</th>
              <th className="num">Input</th>
              <th className="num">Cached input</th>
              <th className="num">Cache write</th>
              <th className="num">Output</th>
              <th>Included in</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((m) => (
              <tr key={m.id}>
                <td>
                  <strong>{m.displayName}</strong>
                  {m.notes && (
                    <div className="muted" style={{ fontSize: 11 }}>{m.notes}</div>
                  )}
                </td>
                <td>{m.provider}</td>
                <td>
                  <span className={`chip ${m.tier}`}>{TIER_LABEL[m.tier]}</span>
                </td>
                <td className="num">${m.pricePerMillion.input.toFixed(2)}</td>
                <td className="num">${m.pricePerMillion.cachedInput.toFixed(3)}</td>
                <td className="num">
                  {m.pricePerMillion.cacheWrite !== null
                    ? `$${m.pricePerMillion.cacheWrite.toFixed(2)}`
                    : '—'}
                </td>
                <td className="num">${m.pricePerMillion.output.toFixed(2)}</td>
                <td>
                  {m.includedInPlans.length === PLANS.length ? (
                    <span className="chip included">All plans</span>
                  ) : (
                    m.includedInPlans.map((p) => {
                      const plan = PLANS.find((x) => x.id === p);
                      if (!plan) return null;
                      return (
                        <span key={p} className="chip">
                          {plan.name.replace('Copilot ', '')}
                        </span>
                      );
                    })
                  )}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="center muted" style={{ padding: 24 }}>
                  No models match those filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <p className="helper-text" style={{ marginTop: 12 }}>
        All rates are USD per 1,000,000 tokens. <strong>Cache write</strong>{' '}
        applies to Anthropic models only.
      </p>

      <section className="section" style={{ marginTop: 32 }}>
        <Heading as="h2" sx={{ mb: 2, fontSize: 4 }}>About the tiers</Heading>
        <div className="card-grid">
          {(['lightweight', 'versatile', 'powerful'] as ModelTier[]).map((t) => (
            <article key={t} className="feature-card">
              <span className={`chip ${t}`}>{TIER_LABEL[t]}</span>
              <p style={{ marginTop: 8 }}>{TIER_DESCRIPTION[t]}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
