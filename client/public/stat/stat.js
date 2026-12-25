// Tells the visit recorder (gregology/stat) that a page was opened, and how it was read.
import { measure } from './engagement.js';

const HOST = 'straittowar.com';
// The game fills the screen and nothing scrolls, so how far down it was read is unknown: an element
// that isn't on the page measures as unknown.
const content = document.createElement('main');
let stop;

function view(arrival) {
  stop?.();
  const id = crypto.randomUUID();
  const send = (type, data) => navigator.sendBeacon('https://stat.straittowar.com/', JSON.stringify({
    v: 1,
    type,
    id,
    ts: Date.now(),
    host: location.hostname,
    path: location.pathname,
    query: location.search,
    ref: document.referrer,
    title: document.title,
    data,
  }));
  send('pageview', {
    arrival,
    screen: `${screen.width}x${screen.height}`,
    viewport: `${innerWidth}x${innerHeight}`,
    dpr: devicePixelRatio,
    tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
    lang: navigator.language,
    langs: navigator.languages,
    webdriver: navigator.webdriver,
    visibility: document.visibilityState,
  });
  stop = measure(content, (data) => send('engagement', data));
}

if (location.hostname === HOST && navigator.sendBeacon) {
  // A page the browser prepared ahead of time counts once the reader opens it, and one it brings
  // back from memory is a new view.
  if (document.prerendering) {
    document.addEventListener('prerenderingchange', () => view('prerender'), { once: true });
  } else {
    view(performance.getEntriesByType('navigation')[0]?.type ?? null);
  }
  addEventListener('pageshow', (event) => { if (event.persisted) view('bfcache'); });
}
