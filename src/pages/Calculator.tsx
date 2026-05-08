import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button, Heading, Tooltip } from '@primer/react';
import {
  CopyIcon,
  InfoIcon,
  LinkIcon,
  PersonIcon,
  SyncIcon,
} from '@primer/octicons-react';
import {
  DEFAULT_MIX_PERCENT,
  PERSONAS,
  type PersonaId,
} from '../data/personas';
import { MODELS } from '../data/models';
import { PLANS, getPlan, type PlanId } from '../data/plans';
import { WORKDAYS_PER_MONTH_DEFAULT } from '../data/constants';
import {
  compareAcrossPlans,
  formatCredits,
  formatUsd,
  isPromoActive,
  teamMonthlyCost,
} from '../lib/pricing';
import { decodeState, encodeState, type ShareableState } from '../lib/shareUrl';
import MixSliders from '../components/MixSliders';

const SELECTABLE_PLANS = PLANS.filter((p) => p.selectableInCalculator);

const DEFAULT_STATE: ShareableState = {
  plan: 'business',
  headcount: 50,
  workdays: WORKDAYS_PER_MONTH_DEFAULT,
  applyPromo: isPromoActive(),
  mix: { ...DEFAULT_MIX_PERCENT },
};

export default function Calculator() {
  const [search, setSearch] = useSearchParams();
  const initial = useMemo(
    () => decodeState(search.toString(), DEFAULT_STATE),
    // run once on mount only
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const [planId, setPlanId] = useState<PlanId>(initial.plan);
  const [headcount, setHeadcount] = useState(initial.headcount);
  const [workdays, setWorkdays] = useState(initial.workdays);
  const [applyPromo, setApplyPromo] = useState(initial.applyPromo);
  const [mix, setMix] = useState<Record<PersonaId, number>>(initial.mix);

  // Force individual plans to headcount=1.
  useEffect(() => {
    const plan = getPlan(planId);
    if (plan.audience === 'individual' && headcount !== 1) {
      setHeadcount(1);
    }
  }, [planId, headcount]);

  const plan = getPlan(planId);

  const result = useMemo(
    () =>
      teamMonthlyCost({
        plan,
        headcount,
        workdaysPerMonth: workdays,
        mix: (Object.keys(mix) as PersonaId[]).map((id) => ({
          personaId: id,
          percent: mix[id],
        })),
        personas: PERSONAS,
        models: MODELS,
        applyPromo: applyPromo && plan.promoCreditsPerSeat !== null,
      }),
    [plan, headcount, workdays, mix, applyPromo],
  );

  const planComparison = useMemo(
    () =>
      compareAcrossPlans(
        {
          headcount: plan.audience === 'individual' ? headcount : Math.max(1, headcount),
          workdaysPerMonth: workdays,
          mix: (Object.keys(mix) as PersonaId[]).map((id) => ({
            personaId: id,
            percent: mix[id],
          })),
          personas: PERSONAS,
          models: MODELS,
          applyPromo,
        },
        SELECTABLE_PLANS,
      ),
    [headcount, workdays, mix, applyPromo, plan.audience],
  );

  // Keep URL in sync (replace, don't push, so back button isn't spammed).
  useEffect(() => {
    const next = encodeState({
      plan: planId,
      headcount,
      workdays,
      applyPromo,
      mix,
    });
    if (next !== search.toString()) setSearch(next, { replace: true });
  }, [planId, headcount, workdays, applyPromo, mix, search, setSearch]);

  const usagePct =
    result.includedCredits > 0
      ? Math.min(
          200,
          (result.totalCreditsUsed / result.includedCredits) * 100,
        )
      : 0;
  const overByPct = usagePct > 100;

  const cheapest = useMemo(() => {
    if (planComparison.length === 0) return null;
    const min = planComparison.reduce(
      (best, cur) => (cur.result.totalUsd < best.result.totalUsd ? cur : best),
      planComparison[0],
    );
    // Only highlight 'Cheapest' when it beats every other plan by > 0.5%.
    const margin = 0.005;
    const others = planComparison.filter((p) => p.plan.id !== min.plan.id);
    const beatsAll = others.every(
      (p) => p.result.totalUsd >= min.result.totalUsd * (1 + margin),
    );
    return beatsAll ? min : null;
  }, [planComparison]);

  const resetMix = () => setMix({ ...DEFAULT_MIX_PERCENT });
  const isIndividual = plan.audience === 'individual';

  const shareUrl = useMemo(() => {
    if (typeof window === 'undefined') return '';
    return window.location.href;
  }, [search]);

  const onCopyShare = async () => {
    try {
      if (navigator.clipboard && shareUrl) {
        await navigator.clipboard.writeText(shareUrl);
      }
    } catch {
      /* no-op */
    }
  };

  return (
    <>
      <Heading as="h1" sx={{ mb: 2 }}>
        Team cost calculator
      </Heading>
      <p className="lead" style={{ marginTop: 0 }}>
        Pick a plan, set your headcount, and adjust the developer mix. The
        estimator uses GitHub&rsquo;s published per-million-token rates and the
        included credit allowance for that plan.
      </p>

      <div className="calc-grid">
        {/* ---------- Inputs ---------- */}
        <div>
          {/* Plan & seats */}
          <div className="panel">
            <h3>Plan &amp; seats</h3>
            <div className="panel-row">
              <label htmlFor="plan-select">Plan</label>
              <select
                id="plan-select"
                className="input"
                value={planId}
                onChange={(e) => setPlanId(e.target.value as PlanId)}
              >
                {SELECTABLE_PLANS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {formatUsd(p.seatPriceUsd)}/{p.audience === 'individual' ? 'mo' : 'seat'}
                  </option>
                ))}
              </select>
              <span className="helper-text">{plan.notes}</span>
            </div>

            <div className="panel-row">
              <label htmlFor="headcount">
                {isIndividual ? 'Subscribers' : 'Number of seats'}
              </label>
              <input
                id="headcount"
                className="input"
                type="number"
                min={isIndividual ? 1 : 0}
                max={isIndividual ? 1 : 100000}
                value={headcount}
                disabled={isIndividual}
                onChange={(e) => setHeadcount(Math.max(0, Number(e.target.value) || 0))}
              />
              {isIndividual && (
                <span className="helper-text">
                  Pro / Pro+ are individual plans. To estimate org-wide cost, switch
                  to Business or Enterprise.
                </span>
              )}
            </div>

            <div className="panel-row">
              <label htmlFor="workdays">Workdays per month</label>
              <input
                id="workdays"
                className="input"
                type="number"
                min={1}
                max={31}
                value={workdays}
                onChange={(e) => setWorkdays(Math.max(1, Number(e.target.value) || 1))}
              />
            </div>

            {plan.promoCreditsPerSeat !== null && (
              <div className="panel-row">
                <label>
                  <input
                    type="checkbox"
                    checked={applyPromo}
                    onChange={(e) => setApplyPromo(e.target.checked)}
                    style={{ marginRight: 6 }}
                  />
                  Apply existing-customer promo (Jun&ndash;Aug&nbsp;2026)
                </label>
                <span className="helper-text">
                  Existing {plan.name} customers receive{' '}
                  {plan.promoCreditsPerSeat.toLocaleString()} credits per seat
                  during the transition window instead of{' '}
                  {plan.includedCreditsPerSeat.toLocaleString()}.
                </span>
              </div>
            )}
          </div>

          {/* Developer mix */}
          <div className="panel">
            <h3>
              Developer mix
              <Tooltip
                text="Hover each persona name to see its assumptions"
                direction="s"
              >
                <span style={{ marginLeft: 6, color: 'var(--fgColor-muted)' }}>
                  <InfoIcon size={12} />
                </span>
              </Tooltip>
            </h3>
            <MixSliders value={mix} onChange={setMix} headcount={headcount} />
            <div style={{ marginTop: 8, display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                size="small"
                variant="invisible"
                leadingVisual={SyncIcon}
                onClick={resetMix}
              >
                Reset to typical mix
              </Button>
            </div>
            <details style={{ marginTop: 12 }}>
              <summary style={{ fontSize: 13, cursor: 'pointer', color: 'var(--fgColor-muted)' }}>
                Show persona assumptions
              </summary>
              <div className="card-grid" style={{ marginTop: 12 }}>
                {PERSONAS.map((p) => (
                  <article key={p.id} className="feature-card">
                    <span className="icon">
                      <PersonIcon size={20} />
                    </span>
                    <h3>{p.name}</h3>
                    <p style={{ marginBottom: 8 }}>{p.blurb}</p>
                    <ul style={{ paddingLeft: 18, margin: 0, fontSize: 12, color: 'var(--fgColor-muted)' }}>
                      <li>{p.promptsPerWorkday} prompts/day · {p.agentRunsPerWorkday} agent runs/day</li>
                      <li>
                        Prompt: ~{p.tokensPerPrompt.input.toLocaleString()} in /{' '}
                        {p.tokensPerPrompt.output.toLocaleString()} out
                      </li>
                      {p.tokensPerAgentRun.input > 0 && (
                        <li>
                          Agent run: ~{p.tokensPerAgentRun.input.toLocaleString()} in /{' '}
                          {p.tokensPerAgentRun.output.toLocaleString()} out
                        </li>
                      )}
                    </ul>
                  </article>
                ))}
              </div>
            </details>
          </div>
        </div>

        {/* ---------- Results ---------- */}
        <div>
          <div className="panel">
            <h3>Monthly estimate</h3>
            <div className="kpi-grid">
              <div className="kpi accent">
                <div className="label">Total / month</div>
                <div className="value">{formatUsd(result.totalUsd)}</div>
                <div className="sub">
                  {formatUsd(result.seatUsd)} seats + {formatUsd(result.overageUsd)} overage
                </div>
              </div>
              <div className={`kpi ${overByPct ? 'warn' : 'success'}`}>
                <div className="label">Credits used</div>
                <div className="value">{formatCredits(result.totalCreditsUsed)}</div>
                <div className="sub">
                  of {formatCredits(result.includedCredits)} included
                  {result.usingPromo ? ' (promo)' : ''}
                </div>
              </div>
              <div className="kpi">
                <div className="label">Overage</div>
                <div className="value">
                  {result.overageCredits > 0
                    ? formatCredits(result.overageCredits)
                    : '0'}
                </div>
                <div className="sub">credits beyond pool</div>
              </div>
              <div className="kpi">
                <div className="label">Per developer</div>
                <div className="value">
                  {headcount > 0
                    ? formatUsd(result.totalUsd / headcount)
                    : '—'}
                </div>
                <div className="sub">average / month</div>
              </div>
            </div>

            <div style={{ marginTop: 6 }}>
              <div className="helper-text" style={{ marginBottom: 4 }}>
                Pool usage: {Math.round(usagePct)}% of included
                {overByPct && ' — paying overage'}
              </div>
              <div className={`progress${overByPct ? ' over' : ''}`}>
                <div style={{ width: `${Math.min(100, usagePct)}%` }} />
              </div>
            </div>

            {overByPct && (
              <div className="octerse-hint" role="note">
                <strong>Cut this overage.</strong> Teams using{' '}
                <a href="/usage-based-billing/#/tips#octerse">
                  Octerse
                </a>{' '}
                trim ~65% of output tokens by making Copilot answer code-first.
                Stack it with right-sized models and prompt discipline for
                ~70% lower spend.
              </div>
            )}

            <div className="toolbar" style={{ marginTop: 16 }}>
              <Button
                className="share-btn"
                size="small"
                leadingVisual={LinkIcon}
                onClick={onCopyShare}
              >
                Copy shareable URL
              </Button>
              <span className="helper-text">
                <CopyIcon size={12} /> The URL encodes every input you see here.
              </span>
            </div>
          </div>

          {/* Per-persona breakdown */}
          <div className="panel">
            <h3>Per-persona breakdown</h3>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Persona</th>
                  <th className="num">Seats</th>
                  <th className="num">Credits / mo</th>
                  <th className="num">$ / mo</th>
                  <th className="num">Avg / dev</th>
                </tr>
              </thead>
              <tbody>
                {PERSONAS.map((p) => {
                  const row = result.perPersona.find((r) => r.personaId === p.id);
                  if (!row || row.headcount <= 0) return null;
                  return (
                    <tr key={p.id}>
                      <td>{p.name}</td>
                      <td className="num">{formatHeadcount(row.headcount)}</td>
                      <td className="num">{formatCredits(row.credits)}</td>
                      <td className="num">{formatUsd(row.usd)}</td>
                      <td className="num">
                        {formatUsd(row.headcount > 0 ? row.usd / row.headcount : 0)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Per-model bar chart */}
          <div className="panel">
            <h3>Cost by model</h3>
            {result.perModel.length === 0 ? (
              <p className="helper-text">No usage modeled.</p>
            ) : (
              <BarChart data={result.perModel} />
            )}
          </div>
        </div>
      </div>

      {/* Plan comparison */}
      <section className="section" style={{ marginTop: 32 }}>
        <div className="section-title">
          <Heading as="h2" sx={{ fontSize: 4 }}>Compare across plans</Heading>
          <span className="meta">Same usage, every plan</span>
        </div>
        <div className="plan-comparison">
          {planComparison.map(({ plan: p, result: r }) => {
            const isCheapest = cheapest !== null && p.id === cheapest.plan.id;
            const isCurrent = p.id === planId;
            return (
              <article
                key={p.id}
                className={`plan-card${isCheapest ? ' cheapest' : ''}`}
              >
                <div className="header">
                  <div>
                    <div className="name">
                      {p.name.replace('Copilot ', '')}
                      {isCurrent && <span className="badge">Selected</span>}
                      {isCheapest && !isCurrent && (
                        <span className="badge">Cheapest</span>
                      )}
                    </div>
                    <div className="muted" style={{ fontSize: 11 }}>
                      {formatUsd(p.seatPriceUsd)}/
                      {p.audience === 'individual' ? 'mo' : 'seat'} · {' '}
                      {p.includedCreditsPerSeat.toLocaleString()} credits
                    </div>
                  </div>
                  <div className="total">{formatUsd(r.totalUsd)}</div>
                </div>
                <div className="row">
                  <span>Seat $</span>
                  <span>{formatUsd(r.seatUsd)}</span>
                </div>
                <div className="row">
                  <span>Overage</span>
                  <span>
                    {r.overageCredits > 0
                      ? `${formatCredits(r.overageCredits)} cr`
                      : 'none'}
                  </span>
                </div>
                <div className="row">
                  <span>Pool used</span>
                  <span>
                    {formatCredits(r.totalCreditsUsed)} / {formatCredits(r.includedCredits)}
                    {r.usingPromo ? ' (promo)' : ''}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
        <p className="helper-text" style={{ marginTop: 12 }}>
          The same usage profile is run through every plan. Pro / Pro+ totals
          assume each seat is its own individual subscription; Business /
          Enterprise pool included credits across the org.
        </p>
      </section>

      <p className="helper-text" style={{ marginTop: 16, textAlign: 'center' }}>
        Token assumptions are estimates. Adjust the developer-mix sliders or
        switch plans to model your own scenario, then share the URL.
      </p>
    </>
  );
}

function BarChart({ data }: { data: Array<{ modelId: string; usd: number; credits: number }> }) {
  const max = Math.max(...data.map((d) => d.credits), 1);
  return (
    <div>
      {data.map((d) => {
        const model = MODELS.find((m) => m.id === d.modelId);
        const label = model?.displayName ?? d.modelId;
        return (
          <div className="bar-row" key={d.modelId}>
            <span className="label" title={label}>{label}</span>
            <div
              className="bar"
              style={{ width: `${(d.credits / max) * 100}%` }}
              aria-hidden
            />
            <span className="num">
              {formatUsd(d.usd)} · {formatCredits(d.credits)} cr
            </span>
          </div>
        );
      })}
    </div>
  );
}

function formatHeadcount(n: number): string {
  if (n < 10) return n.toFixed(1).replace(/\.0$/, '');
  return Math.round(n).toLocaleString();
}
