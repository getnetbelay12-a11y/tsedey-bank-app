import { useState } from 'react';

import { useAppClient } from '../../app/AppContext';
import type { AdminSession } from '../../core/session';
import { Panel } from '../../shared/components/Panel';

type LoginPageProps = {
  onLogin: (session: AdminSession) => void;
};

function getGreeting(name: string) {
  const hour = new Date().getHours();
  const salutation =
    hour < 12 ? 'Good Morning' : hour < 18 ? 'Good Afternoon' : 'Good Evening';

  return `${salutation}, ${name}. :)`;
}

export function LoginPage({ onLogin }: LoginPageProps) {
  const { authApi } = useAppClient();
  const [identifier, setIdentifier] = useState('admin.head-office@tsedeybank.com');
  const [password, setPassword] = useState('demo-pass');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const greeting = getGreeting('Zelalem');

  return (
    <div className="standalone-page">
      <div className="login-layout">
        <section className="login-hero">
          <div className="login-hero-mark">
            <img src="/tsedey-bank-logo.png?v=20260316" alt="Tsedey Bank logo" className="brand-logo" />
          </div>
          <p className="eyebrow">Tsedey Bank Head Office</p>
          <div className="login-brand-ribbon">TSEDEY BANK</div>
          <h1>Head Office Console</h1>
          <p className="login-hero-copy">
            Monitor branches, district operations, KYC queues, support traffic, and loan
            performance from one branded control surface.
          </p>
          <div className="login-hero-metrics">
            <div className="login-metric">
              <strong>Branch</strong>
              <span>Operational visibility</span>
            </div>
            <div className="login-metric">
              <strong>District</strong>
              <span>Risk and staffing signals</span>
            </div>
            <div className="login-metric">
              <strong>Head Office</strong>
              <span>Enterprise oversight</span>
            </div>
          </div>
        </section>

        <Panel
          title="Secure Staff Login"
          description="Use the seeded head office login by default to enter as Head Office Director locally, or enter another staff identifier to preview role-aware manager access."
        >
          <div className="form-stack">
            <input
              placeholder="Identifier"
              value={identifier}
              onChange={(event) => setIdentifier(event.target.value)}
            />
            <input
              placeholder="Password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            <button
              type="button"
              onClick={async () => {
                setSubmitting(true);
                setErrorMessage('');

                try {
                  const session = await authApi.login({
                    identifier,
                    password,
                  });

                  window.sessionStorage.setItem('tsedey_demo_role', session.role);
                  onLogin(session);
                } catch (error) {
                  setErrorMessage(
                    error instanceof Error
                      ? error.message
                      : 'Sign-in failed. Check backend seed data and credentials.',
                  );
                } finally {
                  setSubmitting(false);
                }
              }}
            >
              {submitting ? 'Signing In...' : 'Sign In'}
            </button>
            {errorMessage ? (
              <div className="login-hint" role="alert" style={{ borderColor: '#f0b7b7', background: '#fff4f4' }}>
                <strong style={{ color: '#b42318' }}>Sign-in failed</strong>
                <span>{errorMessage}</span>
              </div>
            ) : null}
            <div className="login-hint">
              <strong>Seeded local account</strong>
              <span>`admin.head-office@tsedeybank.com` / `demo-pass`</span>
            </div>
            <p className="login-greeting">{greeting}</p>
          </div>
        </Panel>
      </div>
    </div>
  );
}
