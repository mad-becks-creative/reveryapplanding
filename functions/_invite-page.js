// The no-app page behind a circle link: /@<handle> (RW-358, RW-367) and the
// older /join?token= invite (RW-222). Shared by functions/[handle].js and
// functions/join.js. It exports no onRequest handler, so it is not a route.
//
// It never looks anything up. A page that answered "this handle exists", or
// showed the name and photo behind it, would let anyone on the web probe who
// is on revery. Everything it says comes from the URL.
//
// Getting the app copies the link first (RW-361). A link tapped before revery
// is installed goes to the App Store, and the new app opens with no URL, so
// the link would be lost; the app notices a link on the clipboard and offers
// to paste it on the home feed's Start a circle card.

// Flip at launch (L7). Until then the page offers the waitlist, as before,
// since an App Store link to an unreleased app goes nowhere.
export const APP_LIVE = false;

const APP_STORE_ID = '6808072019';
const APP_STORE_URL = `https://apps.apple.com/app/id${APP_STORE_ID}`;
const ORIGIN = 'https://revery.club';

// Invite tokens are base32; anything else is ignored rather than echoed.
const TOKEN_RE = /^[A-Za-z0-9]{8,64}$/;

export function cleanToken(raw) {
  return raw && TOKEN_RE.test(raw) ? raw : null;
}

export function htmlResponse(html) {
  return new Response(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
      'X-Content-Type-Options': 'nosniff'
    }
  });
}

// `handle` must already match the handle pattern ([a-z0-9_] only) and
// `token` must have passed cleanToken, so both are safe to interpolate.
// Exactly one of handle and token-only (an old /join link) applies.
export function page({ handle = null, token = null }) {
  const link = handle
    ? `${ORIGIN}/@${handle}${token ? `?t=${token}` : ''}`
    : `${ORIGIN}/join?token=${token}`;

  const title = handle
    ? (token ? `@${handle} invited you to revery` : `@${handle} on revery`)
    : 'You’re invited to revery';

  const lede = handle
    ? (token
        ? `@${handle} invited you to share memories with them on revery.`
        : `@${handle} shared their revery link with you.`)
    : 'Someone invited you to share memories with them on revery.';

  const how = token
    ? `The first person to open this link on an iPhone with revery connects with ${handle ? `@${handle}` : 'them'} straight away. After that, or after 7 days, it sends a request instead.`
    : 'Open this link on an iPhone with revery to ask to connect. Nothing changes until they accept.';

  const description = 'revery is a private journal you share with a few close people.';

  const getApp = APP_LIVE
    ? `<p class="invite-actions">
          <a class="btn" id="get-app" href="${APP_STORE_URL}">Get revery on the App Store</a>
          <a class="btn btn--quiet" href="${link}">Open in revery</a>
        </p>
        <p class="invite-note">We’ll copy this link as you go, so once you’ve signed up revery can open it for you.</p>`
    : `<p class="invite-actions">
          <a class="btn btn--quiet" href="${link}">Open in revery</a>
        </p>
        <p>Not on revery yet? It’s coming soon. <a href="/">Join the waitlist</a>.</p>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <meta name="robots" content="noindex">
  <meta name="color-scheme" content="light dark">
  <meta name="description" content="${description}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="revery">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:image" content="${ORIGIN}/img/invite-card.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="A revery code on a teal background">
  <meta name="twitter:card" content="summary_large_image">
  ${APP_LIVE ? `<meta name="apple-itunes-app" content="app-id=${APP_STORE_ID}, app-argument=${link}">` : ''}
  <link rel="preload" href="/fonts/SpaceGrotesk-SemiBold.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/legal.css">
</head>
<body>
  <header class="nav">
    <div class="container">
      <a class="wordmark" href="/" aria-label="revery, home">revery</a>
      ${APP_LIVE ? '' : '<p class="nav__note">Coming soon</p>'}
    </div>
  </header>

  <main id="main" class="doc">
    <div class="container">
      <header class="doc__head">
        <h1>${handle ? `@${handle}` : 'You’re invited'}</h1>
      </header>

      <div class="doc__body">
        <p class="lede">${lede}</p>
        <p>${description} ${how}</p>

        <div class="invite-ios">
        ${getApp}
        </div>

        <p class="invite-elsewhere" hidden>revery is on iPhone for now. Open this link
        on an iPhone to connect, or <a href="/">join the waitlist</a> to hear when
        it comes to other phones.</p>
      </div>
    </div>
  </main>

  <footer class="footer">
    <div class="container">
      <div class="footer__base">
        <p><a class="wordmark" href="/" aria-label="revery, home">revery</a>Mad Becks Creative</p>
        <ul class="footer-links">
          <li><a href="/privacy">Privacy</a></li>
          <li><a href="/terms">Terms</a></li>
          <li><a href="/help">Help</a></li>
          <li><a href="mailto:support@revery.club">Contact</a></li>
        </ul>
      </div>
    </div>
  </footer>

  <script>
    (function () {
      // iPadOS reports itself as a Mac; touch tells them apart.
      var ua = navigator.userAgent;
      var apple = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
      if (!apple) {
        document.querySelector('.invite-ios').hidden = true;
        document.querySelector('.invite-elsewhere').hidden = false;
      }

      var get = document.getElementById('get-app');
      if (!get) return;
      get.addEventListener('click', function (event) {
        if (!navigator.clipboard || !navigator.clipboard.writeText) return;
        event.preventDefault();
        var go = function () { location.href = get.href; };
        // Copy within the tap, then go whether or not the copy took.
        navigator.clipboard.writeText(${JSON.stringify(link)}).then(go, go);
      });
    })();
  </script>
</body>
</html>
`;
}
