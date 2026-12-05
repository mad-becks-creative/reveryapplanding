// GET /join?token=<token> — the no-app fallback for an invite link minted
// before RW-367, when invites had their own path and named no one (RW-222).
//
// With revery installed, iOS opens the app on this path instead. The token is
// never looked up, so the page can't say who sent it; see
// functions/_invite-page.js.

import { cleanToken, htmlResponse, page } from './_invite-page.js';

export async function onRequestGet(context) {
  const token = cleanToken(new URL(context.request.url).searchParams.get('token'));
  if (!token) return context.next();
  return htmlResponse(page({ token }));
}
