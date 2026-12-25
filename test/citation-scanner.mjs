// Build checks for the CiteReach citation scanner page.
// Run after `node build.mjs`: node test/citation-scanner.mjs
import { readFileSync, existsSync } from 'node:fs';

const fails = [];
const need = (cond, msg) => { if (!cond) fails.push(msg); };

need(existsSync('dist/ai-citation-scanner/index.html'), 'missing dist/ai-citation-scanner/index.html');
need(existsSync('dist/citation-scanner.js'), 'missing dist/citation-scanner.js');

const html = existsSync('dist/ai-citation-scanner/index.html') ? readFileSync('dist/ai-citation-scanner/index.html', 'utf8') : '';
const home = existsSync('dist/index.html') ? readFileSync('dist/index.html', 'utf8') : '';
const sitemap = existsSync('dist/sitemap.xml') ? readFileSync('dist/sitemap.xml', 'utf8') : '';
const privacy = existsSync('dist/privacy/index.html') ? readFileSync('dist/privacy/index.html', 'utf8') : '';
const js = existsSync('dist/citation-scanner.js') ? readFileSync('dist/citation-scanner.js', 'utf8') : '';

need(html.includes('CiteReach'), 'page missing CiteReach name');
need(html.includes('id="brand"') && html.includes('id="domain"') && html.includes('id="competitors"') && html.includes('id="query"'), 'scan form fields missing');
need(html.includes("Type a buyer search such as 'Surfer SEO alternatives', not your own domain."), 'buyer query hint missing');
need(html.includes('Frase / SEO tools') && html.includes('YouCanBookMe / Calendly alternatives'), 'example presets missing');
need(html.includes('data-sample="smartlead"') && html.includes('data-sample="tidio"') && html.includes('data-sample="fillout"'), 'sample tabs missing');
need(html.includes('The 8 best cold email software options in 2026'), 'Smartlead sample table missing');
need(html.includes('citation-scanner.js'), 'scanner script missing');
need(html.includes('https://growthmath.io/ai-citation-scanner/'), 'canonical missing');
need(html.includes('hello@growthmath.io'), 'GrowthMath contact email missing');
need(!html.includes('citereach.com'), 'page must not use citereach.com');
need(!html.includes('trafficgoat.com'), 'page must not link trafficgoat.com');
need(!html.includes('\u2014') && !html.includes('&mdash;') && !html.includes('\\u2014'), 'scanner page must not use em dashes');
need(html.includes('CiteReach: AI Citation Gap Scanner'), 'scanner H1 should use a colon, not an em dash');
need(html.includes('data-share="tool"') && html.includes('aria-label="Share this free tool"'), 'hero share control missing');
need(html.includes('data-share="scan"') && html.includes('Copy Link') && html.includes('WhatsApp'), 'results share options missing');
need(html.includes('Try live: Tidio vs Intercom') && html.includes('Try live: beehiiv vs Mailchimp') && html.includes('Try live: Frase vs Surfer'), 'live demo chips missing');
need(html.includes('id="scan-steps"') && html.includes('Searching live buyer comparison pages'), 'scan progress tracker missing');
need(html.includes('Gap Score'), 'gap score card missing from sample results');

need(home.includes('href="/ai-citation-scanner/"'), 'homepage missing scanner link');
need(home.includes('CiteReach AI Citation Gap Scanner'), 'homepage missing scanner card or promo');
need(home.includes('See where AI and Google recommend your competitors instead of you'), 'homepage mini scanner missing');
need(home.includes('id="home-scan"') && home.includes('Scan Free'), 'homepage scan form missing');
need(home.includes('autorun=1') && home.includes('tidio.com') && home.includes('beehiiv.com') && home.includes('frase.io'), 'homepage quick-try pills missing');
need(sitemap.includes('https://growthmath.io/ai-citation-scanner/'), 'sitemap missing scanner URL');
need(privacy.includes('AI citation scanner') || privacy.includes('CiteReach'), 'privacy missing scanner section');

need(js.includes('https://citereach.apps.grok.bot/api/scan'), 'scan API URL missing');
need(js.includes('https://citereach.apps.grok.bot/api/leads'), 'leads API URL missing');
need(js.includes('brandName') && js.includes('competitors'), 'scan request fields missing');
need(js.includes('Open CiteReach'), 'fallback button missing');
need(js.includes('Copy 3-sentence pitch'), 'pitch copy missing');
need(js.includes('navigator.share') && js.includes('twitter.com/intent/tweet') && js.includes('linkedin.com/sharing/share-offsite') && js.includes('wa.me'), 'share targets missing from scanner JS');
need(js.includes('Copied!'), 'copy confirmation missing');
need(js.includes('I just ran a free AI Citation Gap Scan'), 'scan share takeaway missing');
need(js.includes('autorun') && js.includes('applyQueryParams') && js.includes('Gap Score'), 'query param autorun or gap score missing from JS');
need(!js.includes('citereach.com') && !js.includes('trafficgoat.com'), 'scanner JS has a forbidden host or email');
need(!js.includes('\u2014') && !js.includes('&mdash;') && !js.includes('\\u2014'), 'scanner JS must not use em dashes');
need(!home.includes('\u2014') && !home.includes('&mdash;'), 'homepage scanner copy must not use em dashes');

if (fails.length) {
  console.error(fails.join('\n'));
  process.exit(1);
}
console.log('citation-scanner: page, samples, homepage, sitemap, privacy and API wiring look good');
