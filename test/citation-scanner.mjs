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
need(html.includes('Find the "Best Of" articles recommending your competitors instead of you.'), 'plain-English H1 missing');
need(html.includes('Not an SEO audit. Paste your website to see which comparison pages list your rivals'), 'plain-English subhead missing');
need(html.includes('1. Paste your site') && html.includes('3. Copy the editor'), 'step pills missing');
need(html.includes('Your website') && html.includes('Find Missing Pages'), 'one-field form missing');
need(html.includes('Customize competitors &amp; search query (optional)'), 'optional customize toggle missing');
need(html.includes('Try a live example:'), 'live example line missing');
need(html.includes('data-sample="smartlead"') && html.includes('data-sample="tidio"') && html.includes('data-sample="fillout"'), 'sample tabs missing');
need(html.includes('The 8 best cold email software options in 2026'), 'Smartlead sample table missing');
need(html.includes('citation-scanner.js'), 'scanner script missing');
need(html.includes('https://growthmath.io/ai-citation-scanner/'), 'canonical missing');
need(html.includes('hello@growthmath.io'), 'GrowthMath contact email missing');
need(!html.includes('citereach.com'), 'page must not use citereach.com');
need(!html.includes('trafficgoat.com'), 'page must not link trafficgoat.com');
need(!html.includes('\u2014') && !html.includes('&mdash;') && !html.includes('\\u2014'), 'scanner page must not use em dashes');
need(html.includes('CiteReach'), 'scanner page should still name CiteReach');
need(html.includes('data-share="tool"') && html.includes('aria-label="Share this free tool"'), 'hero share control missing');
need(html.includes('data-share="scan"') && html.includes('Copy Link') && html.includes('WhatsApp'), 'results share options missing');
need(html.includes('data-demo="tidio"') && html.includes('data-demo="beehiiv"') && html.includes('data-demo="frase"'), 'live demo chips missing');
need(html.includes('id="scan-steps"') && html.includes('Searching live buyer comparison pages'), 'scan progress tracker missing');
need(html.includes('Gap Score'), 'gap score card missing from sample results');

need(home.includes('href="/ai-citation-scanner/"'), 'homepage missing scanner link');
need(home.includes('CiteReach AI Citation Gap Scanner'), 'homepage missing scanner card or promo');
need(home.includes('Find the "Best Of" articles recommending your competitors instead of you.'), 'homepage mini scanner heading missing');
need(home.includes('Not an SEO audit. Paste your website to find missing comparison pages, editor contacts, and ready outreach emails.'), 'homepage mini scanner subhead missing');
need(home.includes('id="home-scan"') && home.includes('Find Missing Pages'), 'homepage scan form missing');
need(home.includes('Try live:') && home.includes('autorun=1') && home.includes('tidio.com') && home.includes('beehiiv.com') && home.includes('frase.io'), 'homepage quick-try pills missing');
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
need(js.includes('scanPayload') && js.includes('Find Missing Pages'), 'domain-first scan payload missing');
need(!js.includes('citereach.com') && !js.includes('trafficgoat.com'), 'scanner JS has a forbidden host or email');
need(!js.includes('\u2014') && !js.includes('&mdash;') && !js.includes('\\u2014'), 'scanner JS must not use em dashes');
need(!home.includes('\u2014') && !home.includes('&mdash;'), 'homepage scanner copy must not use em dashes');

if (fails.length) {
  console.error(fails.join('\n'));
  process.exit(1);
}
console.log('citation-scanner: page, samples, homepage, sitemap, privacy and API wiring look good');
