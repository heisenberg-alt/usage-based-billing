import { Heading } from '@primer/react';

const TIPS = [
  {
    title: 'Match the model tier to the task',
    body:
      'GPT-5 mini and Grok Fast handle the vast majority of day-to-day chat questions at a fraction of the cost of frontier models. Reach for Opus or GPT-5.5 only when you actually need long-context reasoning across many files.',
  },
  {
    title: 'Prefer cached context for repeated work',
    body:
      'When the model can serve part of your prompt from its prompt cache, that portion is billed at a 5–10× discount. Long-running agent sessions on the same codebase benefit the most — keep your editing context stable.',
  },
  {
    title: 'Scope agent runs',
    body:
      'A single agent run can consume more tokens than dozens of chat questions. Tighten the task description and the file scope, and prefer multiple narrow runs over one sprawling one.',
  },
  {
    title: 'Pool first, then set guardrails',
    body:
      'For Business and Enterprise, the pooled allowance lets power users borrow from lighter teammates. Set user-level budgets only for outliers — broad caps strand capacity.',
  },
  {
    title: 'Use Free / included models for high-volume jobs',
    body:
      'Bulk operations like commit message generation or PR summaries can run on lightweight included models. The cost difference at scale is enormous.',
  },
  {
    title: 'Keep code completions on',
    body:
      'Inline suggestions and next-edit suggestions don’t consume AI Credits — they’re unlimited on every paid plan. Treat them as the default productivity multiplier.',
  },
  {
    title: 'Watch the preview bill',
    body:
      'GitHub is rolling out a preview bill experience in May 2026 so you can see projected costs before the June 1 cutover. Use it to validate your model mix before exposure.',
  },
  {
    title: 'Educate the team on overage policy',
    body:
      'There’s no automatic fallback to a cheaper model when credits run out. Either usage continues at published rates (if admins allow it) or it’s blocked. Make this explicit in onboarding.',
  },
];

export default function Tips() {
  return (
    <>
      <Heading as="h1" sx={{ mb: 2 }}>
        Save credits without slowing down
      </Heading>
      <p className="lead" style={{ marginTop: 0 }}>
        Token consumption is mostly a function of <em>which model</em> you use
        and <em>how much context</em> you send. These patterns keep your team
        productive while keeping spend predictable.
      </p>

      {TIPS.map((tip) => (
        <article className="tip" key={tip.title}>
          <h4>{tip.title}</h4>
          <p>{tip.body}</p>
        </article>
      ))}
    </>
  );
}
