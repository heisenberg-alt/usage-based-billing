# GitHub Copilot UBB Cost Estimator

A static website that explains GitHub Copilot's move to usage-based billing
(effective **June 1, 2026**) and lets customers estimate their monthly cost
across Pro, Pro+, Business, and Enterprise plans.

Built with **Vite + React + TypeScript + Primer React**. Deploys to GitHub
Pages via GitHub Actions.

## Local development

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build into dist/
npm run preview  # preview the production build locally
npm test         # Vitest pricing-engine unit tests
```

## Deployment

Pushes to `main` trigger `.github/workflows/deploy.yml`, which builds the site
and publishes `dist/` to GitHub Pages. Make sure Pages is set to **Source:
GitHub Actions** in the repository settings.

The site is published under `/usage-based-billing/` by default. To use a custom
repo name or a custom domain, set `VITE_BASE` at build time:

```bash
VITE_BASE=/ npm run build              # custom domain at root
VITE_BASE=/my-repo-name/ npm run build # different repo name
```

## Sources

Pricing and plan data are sourced from:

- [GitHub Copilot plans](https://docs.github.com/en/copilot/get-started/plans)
- [Usage-based billing for individuals](https://docs.github.com/en/copilot/concepts/billing/usage-based-billing-for-individuals)
- [Usage-based billing for organizations and enterprises](https://docs.github.com/en/copilot/concepts/billing/usage-based-billing-for-organizations-and-enterprises)
- [GitHub Blog: Copilot is moving to usage-based billing (Apr 27, 2026)](https://github.blog/news-insights/company-news/github-copilot-is-moving-to-usage-based-billing/)

This estimator is a community tool for planning purposes. Always consult
official GitHub documentation for current pricing.
