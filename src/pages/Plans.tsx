import { Heading } from '@primer/react';
import { PLANS } from '../data/plans';
import { formatUsd } from '../lib/pricing';

export default function Plans() {
  return (
    <>
      <Heading as="h1" sx={{ mb: 2 }}>
        Plans &amp; included AI Credits
      </Heading>
      <p className="lead" style={{ marginTop: 0 }}>
        Seat prices stay the same on June 1, 2026. What changes is what each seat
        includes: a monthly allowance of GitHub AI Credits instead of premium
        request units.
      </p>

      <div className="callout info">
        <strong>Promotional period.</strong> Existing Copilot Business and
        Enterprise customers automatically receive a higher allowance for{' '}
        <strong>June, July, and August&nbsp;2026</strong> &mdash; 3,000 and
        7,000 credits per seat respectively &mdash; to help with the transition.
      </div>

      <div className="table-scroll section">
        <table className="data-table">
          <thead>
            <tr>
              <th>Plan</th>
              <th>Audience</th>
              <th className="num">Seat&nbsp;$ / mo</th>
              <th className="num">Included credits / seat</th>
              <th className="num">Promo (Jun&ndash;Aug 2026)</th>
              <th className="center">Pooled?</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            {PLANS.map((plan) => (
              <tr key={plan.id}>
                <td>
                  <strong>{plan.name}</strong>
                  <div className="muted" style={{ fontSize: 12 }}>{plan.tagline}</div>
                </td>
                <td className="muted" style={{ textTransform: 'capitalize' }}>
                  {plan.audience}
                </td>
                <td className="num">
                  {plan.seatPriceUsd === 0 ? '—' : formatUsd(plan.seatPriceUsd)}
                </td>
                <td className="num">
                  {plan.includedCreditsPerSeat.toLocaleString()}
                </td>
                <td className="num">
                  {plan.promoCreditsPerSeat
                    ? plan.promoCreditsPerSeat.toLocaleString()
                    : '—'}
                </td>
                <td className="center">{plan.pooled ? 'Yes' : 'No'}</td>
                <td className="muted">{plan.notes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="section">
        <Heading as="h2" sx={{ mb: 2, fontSize: 4 }}>
          Why pooling matters
        </Heading>
        <p>
          On Copilot Business and Enterprise, every seat&rsquo;s included credits
          are added to a single shared pool. An enterprise with 100 Business
          seats has 190,000&nbsp;credits available across the org &mdash; not 100
          separate buckets. Power users can draw from the pool while lighter
          users effectively offset them.
        </p>
        <p>
          Adding seats mid-cycle increases the pool immediately. Removing seats
          mid-cycle doesn&rsquo;t shrink it &mdash; the smaller pool kicks in at the
          next billing cycle.
        </p>
      </section>
    </>
  );
}
