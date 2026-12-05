// GET /@<handle> — the no-app fallback for a profile link (RW-358), with
// ?t=<token> when it carries an invite (RW-367).
//
// With revery installed, iOS opens the app on this path instead (see
// .well-known/apple-app-site-association), and the app looks the handle up.
// This page is for everyone else; see functions/_invite-page.js for what it
// shows and why it never looks anything up.
//
// _routes.json sends only /@* and /join here; any other single segment that
// slips through is passed on to the static site.

import { cleanToken, htmlResponse, page } from './_invite-page.js';

// Mirrors Handle.validate in the app and validHandle in the Firestore rules.
const HANDLE_RE = /^[a-z][a-z0-9_]{1,18}[a-z0-9]$/;
const RESERVED = new Set([
  'about', 'admin', 'api', 'help', 'me', 'moderator', 'official',
  'revery', 'root', 'settings', 'staff', 'support', 'system',
  'team', 'www'
]);

export async function onRequestGet(context) {
  const segment = String(context.params.handle || '');
  if (!segment.startsWith('@')) return context.next();

  const handle = segment.slice(1).toLowerCase();
  if (!HANDLE_RE.test(handle) || handle.includes('__') || RESERVED.has(handle)) {
    return context.next();
  }

  const token = cleanToken(new URL(context.request.url).searchParams.get('t'));
  return htmlResponse(page({ handle, token }));
}
