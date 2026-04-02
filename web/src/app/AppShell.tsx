import { useEffect, useState } from 'react';

import { createAppClient } from '../core/api/appClient';
import { AdminRole, type AdminSession } from '../core/session';
import { LoginPage } from '../features/login/LoginPage';
import { DashboardShell } from '../features/layout/DashboardShell';
import type { ConsoleNavKey } from '../features/shared-layout/consoleConfig';
import { AppClientContext } from './AppContext';

const appClient = createAppClient();
const previewSession = resolvePreviewSession();
const previewSection = resolvePreviewSection();
const previewBootstrap = resolvePreviewBootstrap();

export function AppShell() {
  const [session, setSession] = useState<AdminSession | null>(
    previewBootstrap ? null : previewSession,
  );
  const [bootstrappingPreview, setBootstrappingPreview] = useState(
    Boolean(previewBootstrap),
  );

  useEffect(() => {
    if (!previewBootstrap) {
      return;
    }

    let cancelled = false;

    void appClient.authApi
      .login({
        identifier: previewBootstrap.identifier,
        password: 'demo-pass',
      })
      .then((nextSession) => {
        if (cancelled) {
          return;
        }

        setSession(nextSession);
      })
      .finally(() => {
        if (cancelled) {
          return;
        }

        setBootstrappingPreview(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (bootstrappingPreview) {
    return (
      <AppClientContext.Provider value={appClient}>
        <div className="standalone-page">
          <p className="muted">Connecting to the local backend...</p>
        </div>
      </AppClientContext.Provider>
    );
  }

  return (
    <AppClientContext.Provider value={appClient}>
      {session ? (
        <DashboardShell
          session={session}
          initialActive={previewSection}
          onLogout={() => setSession(null)}
        />
      ) : (
        <LoginPage onLogin={setSession} />
      )}
    </AppClientContext.Provider>
  );
}

function resolvePreviewSession(): AdminSession | null {
  if (typeof window === 'undefined') {
    return null;
  }

  const preview = new URLSearchParams(window.location.search).get('preview');

  if (preview === 'admin') {
    return {
      userId: 'preview_admin',
      fullName: 'Lulit Mekonnen',
      role: AdminRole.HEAD_OFFICE_DIRECTOR,
      branchName: 'Head Office',
    };
  }

  if (preview === 'support') {
    return {
      userId: 'preview_support',
      fullName: 'Rahel Desta',
      role: AdminRole.SUPPORT_AGENT,
      branchName: 'Bahir Dar Branch',
    };
  }

  return null;
}

function resolvePreviewSection(): ConsoleNavKey | undefined {
  if (typeof window === 'undefined') {
    return undefined;
  }

  const section = new URLSearchParams(window.location.search).get('section');
  if (!section) {
    return undefined;
  }

  return section as ConsoleNavKey;
}

function resolvePreviewBootstrap() {
  if (typeof window === 'undefined') {
    return null;
  }

  const preview = new URLSearchParams(window.location.search).get('preview');

  if (preview === 'admin') {
    return { identifier: 'admin.head-office@tsedeybank.com' };
  }

  if (preview === 'support') {
    return { identifier: 'rahel.support' };
  }

  return null;
}
