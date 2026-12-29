/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { LoginView, type AuthSession } from './components/LoginView';
import { GlintWorkspace } from './components/GlintWorkspace';
import { playGlassType } from './utils/glassAudio';

const SESSION_KEY = 'glinthr_active_session';

const NON_TYPING_INPUT_TYPES = new Set([
  'checkbox',
  'radio',
  'file',
  'submit',
  'button',
  'reset',
  'date',
  'time',
  'color',
  'range',
]);

export default function App() {
  const [session, setSession] = useState<AuthSession | null>(() => {
    try {
      const raw = window.sessionStorage.getItem(SESSION_KEY);
      return raw ? (JSON.parse(raw) as AuthSession) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    document.title = session ? 'GlintHR — Workspace' : 'GlintHR — Sign In';
  }, [session]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;

      const target = event.target;
      if (!(target instanceof HTMLElement)) return;

      const isTextArea = target instanceof HTMLTextAreaElement;
      const isTextInput =
        target instanceof HTMLInputElement &&
        !NON_TYPING_INPUT_TYPES.has(target.type.toLowerCase());

      if (!isTextArea && !isTextInput) return;

      if (event.key === 'Backspace' || event.key === 'Delete') {
        playGlassType('erase');
      } else if (event.key === ' ' || event.key === 'Enter') {
        playGlassType('space');
      } else if (event.key.length === 1) {
        playGlassType('char');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSignIn = (nextSession: AuthSession) => {
    setSession(nextSession);
    try {
      window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
    } catch {
      // Ignore sessionStorage failures
    }
  };

  const handleSignOut = () => {
    setSession(null);
    try {
      window.sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore sessionStorage failures
    }
  };

  if (session) {
    return <GlintWorkspace session={session} onSignOut={handleSignOut} />;
  }

  return <LoginView onSignIn={handleSignIn} />;
}
