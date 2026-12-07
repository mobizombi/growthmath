// Keeps the web tool (src/alc-tool.js) and the extension (extension-affiliate/scan.js) network lists in step.
// Run: node test/network-sync.mjs   (exit 1 on any mismatch)
// It pulls the NETWORKS array source out of each file, evaluates it with the same helpers,
// then checks (1) identical network names in identical order and (2) identical network + ID for every test URL.
import { readFileSync } from 'node:fs';

const root = new URL('..', import.meta.url);
const web = readFileSync(new URL('src/alc-tool.js', root), 'utf8');
const ext = readFileSync(new URL('extension-affiliate/scan.js', root), 'utf8');

const host = (u) => u.hostname.replace(/^www\./, '').toLowerCase();
const on = (u, ...ds) => ds.some((d) => host(u) === d || host(u).endsWith('.' + d));
const p = (u, ...ks) => { for (const k of ks) { const v = u.searchParams.get(k); if (v) return v; } return ''; };

function load(src, startRe, endRe) {
  const a = src.search(startRe), rest = src.slice(a), b = rest.search(endRe);
  if (a < 0 || b < 0) throw new Error('NETWORKS block not found');
  const body = rest.slice(rest.indexOf('['), b + rest.match(endRe)[0].length - 1);
  // eslint-disable-next-line no-new-func
  return new Function('host', 'on', 'p', 'OWN', 'location', 'return ' + body)(host, on, p, 'mysite.com', { hostname: 'mysite.com' });
}
const W = load(web, /var NETWORKS = \[/, /\n  \];/);
const E = load(ext, /const NETWORKS = \[/, /\n  \];/);

const fails = [];
const wn = W.map((x) => x[0]), en = E.map((x) => x[0]);
if (JSON.stringify(wn) !== JSON.stringify(en)) fails.push(`network names differ:\n  web: ${wn.join(' | ')}\n  ext: ${en.join(' | ')}`);

const classify = (L, href) => { const u = new URL(href); for (const [n, t] of L) { const r = t(u); if (r) return [n, r.id || '']; } return ['', '']; };

// [url, expected network, expected id]
const CASES = [
  ['https://www.amazon.com/dp/B0CHX3QBCH?tag=mysite-20', 'Amazon Associates', 'mysite-20'],
  ['https://www.amazon.co.uk/dp/B0CHX3QBCH?tag=uksite-21', 'Amazon Associates', 'uksite-21'],
  ['https://amzn.com/dp/B0CHX3QBCH?tag=old-20', 'Amazon Associates', 'old-20'],
  ['https://amzn.to/3abcXYZ', 'Amazon (short link)', ''],
  ['https://a.co/d/abc1234', 'Amazon (short link)', ''],
  ['https://evil-a.co/x', '', ''],
  ['https://nickname.hop.clickbank.net/', 'ClickBank', 'nickname'],
  ['https://nickname.vendor.hop.clickbank.net/', 'ClickBank', 'nickname'],
  ['https://hop.clickbank.net/?affiliate=nick2&vendor=product', 'ClickBank', 'nick2'],
  ['https://hop.clickbank.net/', 'ClickBank', ''],
  ['https://www.anrdoezrs.net/click-12345678-87654321', 'CJ Affiliate', '12345678'],
  ['https://example.sjv.io/c/1111111/222222/3333', 'Impact', '1111111'],
  ['https://brand.pxf.io/c/2222222/333333/4444', 'Impact', '2222222'],
  ['https://www.shareasale.com/r.cfm?b=1&u=55555&m=7', 'ShareASale', '55555'],
  ['https://www.awin1.com/cread.php?awinmid=1&awinaffid=98765', 'Awin', '98765'],
  ['https://www.awin1.com/cread.php?awinmid=1', 'Awin', ''],
  ['https://www.bluehost.com/track/mysite/', 'Bluehost', 'mysite'],
  ['https://prf.hn/click/camref:1101lxyz/destination:x', 'Partnerize', '1101lxyz'],
  ['http://www.booking.com/hotel/fr/sample.html?aid=304142', 'Booking.com', '304142'],
  ['https://example.com/?utm_medium=affiliate&utm_source=partnerx', 'Affiliate parameter', 'utm_source=partnerx'],
  ['https://example.com/?ref=nav-top', '', ''],
  ['https://example.com/?utm_source=x&utm_medium=email', '', ''],
  ['https://growthmath.io/this-page-does-not-exist', '', ''],
];
for (const [href, net, id] of CASES) {
  const w = classify(W, href), e = classify(E, href);
  if (w[0] !== net || w[1] !== id) fails.push(`web ${href}: expected [${net}, ${id}] got [${w}]`);
  if (e[0] !== w[0] || e[1] !== w[1]) fails.push(`ext differs on ${href}: web [${w}] ext [${e}]`);
}

if (fails.length) { console.error(fails.join('\n')); process.exit(1); }
console.log(`network-sync: ${wn.length} networks identical, ${CASES.length}/${CASES.length} URLs match in both files`);
