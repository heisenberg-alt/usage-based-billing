import { Heading } from '@primer/react';

const FAQS = [
  {
    q: 'When does usage-based billing take effect?',
    a: 'June 1, 2026. Monthly Pro / Pro+ subscribers and all Business / Enterprise customers automatically transition. Annual subscribers stay on request-based billing until renewal.',
  },
  {
    q: 'What is a GitHub AI Credit?',
    a: 'It’s the new billing unit for Copilot. 1 AI Credit = $0.01 USD. Every interaction’s token cost is converted to credits at the published per-million-token rate for the model you used.',
  },
  {
    q: 'Are code completions still free?',
    a: 'Yes. Inline suggestions and next-edit suggestions remain unlimited on every paid plan and do not consume AI Credits.',
  },
  {
    q: 'How are credits pooled?',
    a: 'For Business and Enterprise, every seat’s included credits are added to a single billing-entity-wide pool. Heavy users can draw more, light users effectively offset them. Pro and Pro+ allowances apply per individual subscriber and don’t pool.',
  },
  {
    q: 'What happens if we run out of credits?',
    a: 'It depends on policy. If your admin allows additional usage, work continues at the published per-credit rates and the spend is billed back. If they don’t, usage is blocked until the next monthly cycle. There is no automatic fallback to a cheaper model.',
  },
  {
    q: 'Can we cap how much each user can spend?',
    a: 'Yes. Budgets can be set at four levels: enterprise, organization, cost center, and user. A $0 user-level budget effectively disables that user’s access; non-zero budgets work as alerts and hard stops.',
  },
  {
    q: 'What’s the promotional credit period?',
    a: 'For June, July, and August 2026, existing Copilot Business and Enterprise customers receive 3,000 and 7,000 credits per seat respectively (instead of the standard 1,900 / 3,900). After September 1, 2026, the standard amounts apply.',
  },
  {
    q: 'Do prices for the seats themselves change?',
    a: 'No. Pro stays at $10/mo, Pro+ at $39/mo, Business at $19/seat/mo, Enterprise at $39/seat/mo. Only the metering of usage on top of those seats changes.',
  },
  {
    q: 'What counts as a token?',
    a: 'Roughly 1 token ≈ 4 characters of English text or about ¾ of a word. The exact tokenization depends on each model’s tokenizer. The calculator uses the rates GitHub publishes per provider.',
  },
  {
    q: 'Why does Copilot code review consume Actions minutes?',
    a: 'Code review runs as a GitHub Actions workflow. Under usage-based billing it consumes both AI Credits (for the model calls) and standard Actions minutes (for the runner time).',
  },
  {
    q: 'How accurate is this estimator?',
    a: 'The math is exact for the inputs you provide. Persona token defaults are reasonable estimates, not measurements — adjust them in the Calculator’s advanced section to match your team’s actual telemetry, then share the URL with stakeholders.',
  },
];

export default function Faq() {
  return (
    <>
      <Heading as="h1" sx={{ mb: 2 }}>
        Frequently asked questions
      </Heading>
      <p className="lead" style={{ marginTop: 0 }}>
        Common questions customers are asking about the move to usage-based
        billing on June&nbsp;1,&nbsp;2026.
      </p>
      {FAQS.map(({ q, a }) => (
        <details className="faq-item" key={q}>
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
    </>
  );
}
