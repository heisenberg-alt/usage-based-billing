import { Heading } from '@primer/react';
import { RocketIcon } from '@primer/octicons-react';

const OCTERSE_REPO_URL = 'https://github.com/heisenberg-alt/octerse';
const OCTERSE_INSTALL = 'curl -fsSL https://raw.githubusercontent.com/heisenberg-alt/octerse/main/install.sh | bash';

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

      <article className="octerse-callout" id="octerse">
        <div className="octerse-callout-header">
          <span className="octerse-mark" aria-hidden="true">
            <RocketIcon size={16} />
          </span>
          <div>
            <h3>Install the Octerse accelerator</h3>
            <p>
              A one-line installer that drops a tightly-scoped
              {' '}<code>.github/copilot-instructions.md</code>, VS&nbsp;Code Copilot
              Chat settings, and a <code>gh</code> CLI extension into any repo.
              Copilot starts answering code-first, no preamble&mdash;the same
              accuracy with roughly 65% fewer output tokens. Stack it with the
              prompt-discipline and right-sized-model habits below.
            </p>
          </div>
        </div>
        <div className="octerse-install">
          <code>{OCTERSE_INSTALL}</code>
        </div>
        <div className="octerse-actions">
          <a
            href={OCTERSE_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="octerse-link"
          >
            View on GitHub
          </a>
          <a
            href={`${OCTERSE_REPO_URL}/blob/main/docs/playbook.md`}
            target="_blank"
            rel="noopener noreferrer"
            className="octerse-link octerse-link-secondary"
          >
            Read the five-lever playbook
          </a>
        </div>
      </article>

      {TIPS.map((tip) => (
        <article className="tip" key={tip.title}>
          <h4>{tip.title}</h4>
          <p>{tip.body}</p>
        </article>
      ))}
    </>
  );
}
