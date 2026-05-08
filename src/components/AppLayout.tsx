import { ReactNode } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  MarkGithubIcon,
  MoonIcon,
  SunIcon,
  DeviceDesktopIcon,
} from '@primer/octicons-react';
import { IconButton, Tooltip } from '@primer/react';
import { useColorMode } from '../hooks/useColorMode';
import { PRICING_LAST_UPDATED } from '../data/constants';

const NAV_LINKS = [
  { to: '/', label: 'Overview', end: true },
  { to: '/calculator', label: 'Calculator' },
  { to: '/plans', label: 'Plans' },
  { to: '/models', label: 'Models' },
  { to: '/tips', label: 'Tips' },
  { to: '/faq', label: 'FAQ' },
];

interface Props {
  children: ReactNode;
}

export default function AppLayout({ children }: Props) {
  const { preference, cycle } = useColorMode();

  const ThemeIcon =
    preference === 'light' ? SunIcon : preference === 'dark' ? MoonIcon : DeviceDesktopIcon;
  const themeLabel =
    preference === 'light'
      ? 'Light theme (click for dark)'
      : preference === 'dark'
        ? 'Dark theme (click for system)'
        : 'System theme (click for light)';

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-inner">
          <Link to="/" className="app-header-brand">
            <MarkGithubIcon size={24} />
            <span>Copilot UBB Estimator</span>
          </Link>
          <nav className="app-header-nav" aria-label="Primary">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) => (isActive ? 'active' : undefined)}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div className="app-header-actions">
            <Tooltip text={themeLabel} direction="s">
              <IconButton
                aria-label={themeLabel}
                icon={ThemeIcon}
                onClick={cycle}
                variant="invisible"
              />
            </Tooltip>
            <Tooltip text="View source on GitHub" direction="s">
              <IconButton
                aria-label="View source on GitHub"
                icon={MarkGithubIcon}
                as="a"
                /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
                {...({ href: 'https://github.com/', target: '_blank', rel: 'noreferrer' } as any)}
                variant="invisible"
              />
            </Tooltip>
          </div>
        </div>
      </header>

      <main className="app-main">{children}</main>

      <footer className="app-footer">
        <div>
          Pricing data last updated {PRICING_LAST_UPDATED}. Unofficial community
          tool — for the latest official rates see{' '}
          <a
            href="https://docs.github.com/en/copilot/concepts/billing/usage-based-billing-for-organizations-and-enterprises"
            target="_blank"
            rel="noreferrer"
          >
            docs.github.com/copilot
          </a>
          .
        </div>
        <div className="app-footer-tools">
          Tools:{' '}
          <Link to="/calculator">Estimator</Link>
          {' · '}
          <a
            href="https://github.com/heisenberg-alt/octerse"
            target="_blank"
            rel="noopener noreferrer"
          >
            Octerse → cut credit usage
          </a>
        </div>
      </footer>
    </div>
  );
}
