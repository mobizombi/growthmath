// Static build for GrowthMath: node build.mjs  ->  dist/
// Config via env: SITE_URL (canonical origin), CONTACT_EMAIL, ADSENSE (ca-pub id, empty = no ads).
import { mkdirSync, writeFileSync, readFileSync, rmSync, copyFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tools, categories } from './src/tools.mjs';
import { extra } from './src/extra.mjs';
import { guides } from './src/guides.mjs';
import { sampleReports, scanPresets, liveDemos } from './src/citation-samples.mjs';

const SITE = (process.env.SITE_URL || 'https://growthmath.io').replace(/\/$/, '');
const HOST = new URL(SITE).hostname;
const BASE = new URL(SITE).pathname.replace(/\/$/, ''); // e.g. /growthmath on a temp github.io URL
const TEMP = HOST.endsWith('github.io'); // temp host: noindex, no CNAME, no ads.txt
const NAME = 'GrowthMath';
const EMAIL = process.env.CONTACT_EMAIL || `hello@${TEMP ? 'growthmath.io' : HOST}`;
const ADSENSE = process.env.ADSENSE ?? 'ca-pub-5619164579775107';
const GA4 = process.env.GA4 ?? 'G-NNNSG3D7ML'; // GA4 property growthmath.io (traffic-goat account)
// Consent Mode v2: deny storage by default for EEA/UK/CH until the AdSense (Google) CMP updates it.
const EEA = ['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IS','IE','IT','LV','LI','LT','LU','MT','NL','NO','PL','PT','RO','SK','SI','ES','SE','GB','CH'];
const AUDIT_URL = 'https://traffic-goat.com/?utm_source=growthmath&utm_medium=referral&utm_campaign=tool_cta';
const YEAR = new Date().getFullYear();
// Email signup ("new tools" updates). Static site, so FormSubmit relays each signup to this inbox.
// After FormSubmit activation, swap the address for the random alias it gives you to keep it out of page source.
const SIGNUP_TO = process.env.SIGNUP_TO || 'trafficgoathq@gmail.com';
const signup = (where) => SIGNUP_TO ? `<section class="signup"><div><strong>Get new calculators first</strong><p>One short email when we add a tool or guide. No spam, unsubscribe any time.</p></div>
<form class="signup-form" action="https://formsubmit.co/${SIGNUP_TO}" method="POST" data-ajax="https://formsubmit.co/ajax/${SIGNUP_TO}">
<input type="email" name="email" required placeholder="you@company.com" aria-label="Email address" autocomplete="email">
<input type="hidden" name="_subject" value="GrowthMath signup"><input type="hidden" name="source" value="${where}">
<input type="hidden" name="_template" value="table"><input type="hidden" name="_captcha" value="false"><input type="hidden" name="_next" value="${SITE}/?subscribed=1">
<input type="text" name="_honey" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">
<button class="btn" type="submit">Subscribe</button><span class="signup-msg" role="status"></span></form></section>` : '';
const OUT = 'dist';
const CSSV = createHash('md5').update(readFileSync('src/style.css')).digest('hex').slice(0, 8); // cache-buster for style.css

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const bySlug = Object.fromEntries(tools.map((t) => [t.slug, t]));

// Auto ads place themselves once the site is approved. Set AD_SLOT (a display unit id from AdSense)
// to also reserve fixed in-content slots under the tool and above the footer.
const AD_SLOT = process.env.AD_SLOT || '';
const adUnit = () => (ADSENSE && AD_SLOT
  ? `<div class="ad"><ins class="adsbygoogle" style="display:block;width:100%" data-ad-client="${ADSENSE}" data-ad-slot="${AD_SLOT}" data-ad-format="auto" data-full-width-responsive="true"></ins><script>(adsbygoogle=window.adsbygoogle||[]).push({});</script></div>`
  : '');

function layout({ title, desc, path, body, schema = [], scripts = '', image = '' }) {
  const url = SITE + path;
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="${NAME}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}">
${image ? `<meta property="og:image" content="${SITE + image}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${SITE + image}">` : '<meta name="twitter:card" content="summary">'}
<meta name="theme-color" content="#0b6e4f">
${TEMP ? '<meta name="robots" content="noindex">' : ''}
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/style.css?v=${CSSV}">
${GA4 && !TEMP ? `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',region:${JSON.stringify(EEA)},wait_for_update:500});
gtag('js',new Date());gtag('config','${GA4}');</script>
<script async src="https://www.googletagmanager.com/gtag/js?id=${GA4}"></script>
<script src="/aff-track.js?v=1" defer></script>` : ''}
${ADSENSE ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE}" crossorigin="anonymous"></script>` : ''}
${schema.map((s) => `<script type="application/ld+json">${JSON.stringify(s)}</script>`).join('\n')}
</head><body>
<header class="site-head"><div class="wrap"><a class="logo" href="/"><span class="logo-mark">g/m</span>${NAME}</a>
<nav><a href="/#tools">All tools</a><a class="nav-scan" href="/ai-citation-scanner/">Citation scanner</a><a href="/guides/">Guides</a><a class="nav-ext" href="/affiliate-link-checker-extension/">Extension</a><a href="/about/">About</a></nav></div></header>
<main class="wrap">${body}</main>
<footer class="site-foot"><div class="wrap"><div><b>${NAME}</b> - free calculators for marketers, affiliates and store owners. &copy; ${YEAR}</div>
<div><a href="/about/">About</a><a href="/contact/">Contact</a><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a><a href="/ai-citation-scanner/">Citation scanner</a><a href="https://www.youtube.com/@growthmath-io" rel="noopener">GrowthMath on YouTube</a><a href="/embed/">Embed our calculators</a><a href="/affiliate-link-checker-extension/">Chrome extension</a></div></div></footer>
${scripts}
${SIGNUP_TO ? `<script>document.querySelectorAll('.signup-form').forEach(function(f){var m=f.querySelector('.signup-msg'),b=f.querySelector('button');
if(/[?&]subscribed=1/.test(location.search))m.textContent='Thanks - you are on the list.';
f.addEventListener('submit',function(e){e.preventDefault();if(f._honey.value)return;b.disabled=true;m.textContent='Sending...';
fetch(f.dataset.ajax,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({email:f.email.value,source:f.source.value,_subject:f._subject.value,_template:'table',_captcha:'false'})})
.then(function(r){return r.json().then(function(j){if(!r.ok||String(j.success)==='false')throw 0;})}).then(function(){f.email.value='';m.textContent='Thanks - you are on the list.';if(window.gtag)gtag('event','sign_up',{method:'newsletter',source:f.source.value});})
.catch(function(){m.textContent='Something went wrong - please try again.';}).finally(function(){b.disabled=false;});});});</script>` : ''}
</body></html>`;
}

function card(t) {
  return `<a class="card" href="/${t.slug}/"><span class="tag">${categories[t.cat]}</span><b>${esc(t.name)}</b><span>${esc(t.short)}</span></a>`;
}

const guideCard = (g) => `<a class="card" href="/guides/${g.slug}/"><span class="tag">Guide</span><b>${esc(g.name)}</b><span>${esc(g.desc)}</span></a>`;

// Click-to-play YouTube facade under the result box (no autoplay, no YouTube request until the click).
const videoBlock = (t) => t.video ? `<section class="video-block" aria-label="Video walkthrough">
<div class="yt-facade" data-yt="${t.video.id}"><button type="button" class="yt-play" aria-label="Play video: ${esc(t.video.title)} (${t.video.label})">
<img src="/img/video/${t.slug}.jpg" alt="${esc(t.video.title)}" width="1280" height="720" loading="lazy" decoding="async"><span class="yt-btn" aria-hidden="true"></span></button></div>
<p class="yt-cap">Video (${t.video.label}): ${esc(t.video.title)} <a href="https://www.youtube.com/watch?v=${t.video.id}" rel="noopener" target="_blank">Watch on YouTube</a></p></section>` : '';
const VIDEO_JS = `<script>document.querySelectorAll('.yt-facade').forEach(function(f){f.querySelector('.yt-play').addEventListener('click',function(){var i=document.createElement('iframe');i.src='https://www.youtube-nocookie.com/embed/'+f.dataset.yt+'?autoplay=1&rel=0';i.title=this.getAttribute('aria-label');i.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';i.allowFullscreen=true;f.innerHTML='';f.appendChild(i);if(window.gtag)gtag('event','video_play',{video_id:f.dataset.yt});});});</script>`;

function toolPage(t0) {
  const x = extra[t0.slug] || {};
  const t = { ...t0, content: t0.content + (x.html || ''), faq: [...t0.faq, ...(x.faq || [])] };
  const path = `/${t.slug}/`;
  const tGuides = guides.filter((g) => g.tools.includes(t.slug));
  const faqHtml = t.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');
  const related = t.related.map((s) => bySlug[s]).filter(Boolean).map(card).join('');
  const cta = t.cta
    ? `<div class="cta"><div><strong>Run an affiliate program that is not growing?</strong><p>Traffic Goat audits affiliate programs and shows exactly where partners and revenue are leaking - with a fix plan.</p></div><a class="btn" href="${AUDIT_URL}" rel="noopener">See the audit</a></div>`
    : '';
  const body = `
<div class="crumbs"><a href="/">Home</a> / <a href="/#${t.cat}">${categories[t.cat]}</a> / ${esc(t.name)}</div>
<h1>${esc(t.h1)}</h1>
<p class="lede">${esc(t.lede)}</p>
<section class="tool${t.single ? ' single' : ''}">${t.tool}</section>
${videoBlock(t)}${adUnit()}
<article class="content narrow">${t.content}
<h2>Frequently asked questions</h2><div class="faq">${faqHtml}</div>
${embedBox(t)}</article>
${t.ctaLead || ''}${cta}
${signup(t.slug)}
<h2>Related tools</h2><div class="grid">${related}</div>
${tGuides.length ? `<h2>Related guides</h2><div class="grid">${tGuides.map(guideCard).join('')}</div>` : ''}
${adUnit()}`;
  const schema = [
    { '@context': 'https://schema.org', '@type': 'WebApplication', name: t.name, url: SITE + path, description: t.desc, applicationCategory: 'BusinessApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: t.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE + '/' },
      { '@type': 'ListItem', position: 2, name: t.name, item: SITE + path } ] },
  ];
  if (t.video) schema.push({ '@context': 'https://schema.org', '@type': 'VideoObject', name: t.video.title, description: t.video.desc,
    thumbnailUrl: [SITE + `/img/video/${t.slug}.jpg`], uploadDate: t.video.uploaded, duration: t.video.duration,
    embedUrl: `https://www.youtube.com/embed/${t.video.id}`, url: `https://www.youtube.com/watch?v=${t.video.id}`,
    publisher: { '@type': 'Organization', name: NAME, logo: { '@type': 'ImageObject', url: SITE + '/img/logo-400.png' } } });
  return layout({ title: t.title, desc: t.desc, path, body, schema, image: t.ogImage || '', scripts: `<script src="/app.js"></script>\n<script>${t.js}</script>${t.video ? '\n' + VIDEO_JS : ''}` });
}

// ---- embeddable widgets: /embed/<slug>/ is the bare tool (noindex, canonical -> tool page).
// The snippet keeps the credit link OUTSIDE the iframe so it counts as a backlink on the host page.
const embedSnippet = (t) => `<iframe src="${SITE}/embed/${t.slug}/" title="${esc(t.name)}" data-gm="${t.slug}" width="100%" height="620" style="border:0;max-width:820px" loading="lazy" allow="clipboard-write"></iframe>
<p style="font-size:13px;margin:4px 0 0"><a href="${SITE}/${t.slug}/">${esc(t.name)}</a> by GrowthMath</p>
<script>window.addEventListener('message',function(e){var d=e.data;if(e.origin==='${new URL(SITE).origin}'&&d&&d.gm==='h')document.querySelectorAll('iframe[data-gm="'+d.slug+'"]').forEach(function(f){f.style.height=d.h+'px'})});</script>`;

const embedBox = (t, open = false) => `<details class="embed-box"${open ? ' open' : ''}><summary>Embed this calculator on your site</summary>
<p>Free for blogs, newsletters and client sites. Paste this HTML where you want the calculator - it resizes itself and works on any device. Please keep the credit line.</p>
<textarea class="embed-code" readonly rows="6" aria-label="Embed code for the ${esc(t.name)}">${esc(embedSnippet(t))}</textarea>
<button class="btn ghost" type="button" onclick="copyText(this.previousElementSibling.value,this)">Copy embed code</button></details>`;

function embedPage(t) {
  const back = `${SITE}/${t.slug}/`;
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(t.name)} - ${NAME}</title>
<meta name="robots" content="noindex,follow"><link rel="canonical" href="${back}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/style.css?v=${CSSV}">
${GA4 && !TEMP ? `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',region:${JSON.stringify(EEA)},wait_for_update:500});
gtag('js',new Date());gtag('config','${GA4}',{embed_host:document.referrer?new URL(document.referrer).hostname:'direct'});</script>
<script async src="https://www.googletagmanager.com/gtag/js?id=${GA4}"></script>` : ''}
</head><body class="embed">
<section class="tool${t.single ? ' single' : ''}">${t.tool}</section>
<div class="embed-foot"><a href="${back}" target="_blank" rel="noopener"><span class="logo-mark">g/m</span> ${esc(t.name)}</a><a href="${back}" target="_blank" rel="noopener">Formula and guide</a></div>
<script src="/app.js"></script>
<script>new URLSearchParams(location.search).forEach(function(v,k){var el=document.getElementById(k);if(el&&/^(INPUT|SELECT)$/.test(el.tagName)&&el.type!=='file')el.value=String(v).slice(0,40);});</script>
<script>${t.js}</script>
<script>(function(){var last=0;function post(){var h=Math.ceil(document.documentElement.getBoundingClientRect().height);if(h!==last&&window.parent!==window){last=h;parent.postMessage({gm:'h',slug:${JSON.stringify(t.slug)},h:h},'*');}}
if(window.ResizeObserver)new ResizeObserver(post).observe(document.body);window.addEventListener('load',post);post();})();</script>
</body></html>`;
}

function embedHub() {
  const rows = tools.filter((t) => !t.noEmbedHub).map((t) => `<div class="embed-item"><h3><a href="/${t.slug}/">${esc(t.name)}</a></h3><p>${esc(t.short)}</p>${embedBox(t)}</div>`).join('');
  const body = `
<div class="crumbs"><a href="/">Home</a> / Embed</div>
<h1>Free calculator widgets for your website</h1>
<p class="lede">Add any GrowthMath calculator to your blog, course, newsletter landing page or client site - free, no signup, no ads inside the widget. Copy the code, paste it into an HTML block, done.</p>
<section class="tool single embed-demo"><iframe src="/embed/roas-calculator/" title="ROAS Calculator demo" data-gm="roas-calculator" width="100%" height="620" style="border:0"></iframe></section>
<script>window.addEventListener('message',function(e){var d=e.data;if(e.origin===location.origin&&d&&d.gm==='h')document.querySelectorAll('iframe[data-gm="'+d.slug+'"]').forEach(function(f){f.style.height=d.h+'px'})});</script>
<article class="content narrow">
<h2>How to embed a calculator</h2>
<ol><li>Pick a calculator below and click <b>Embed this calculator</b>.</li><li>Copy the code.</li><li>In WordPress, add a <b>Custom HTML</b> block and paste it. In Webflow, Ghost, Squarespace or Wix, use the "Embed" or "HTML" element.</li></ol>
<p>The widget resizes itself to fit, works on mobile, and runs entirely in your visitor's browser - nothing they type is sent anywhere. If your platform strips scripts, the iframe still works; it just keeps a fixed height, so raise the <code>height</code> value if it gets cut off.</p>
<h2>Terms</h2>
<p>Widgets are free for any site, commercial or not. Please keep the credit line under the calculator and do not frame the widget inside a page that misrepresents what it does.</p>
</article>
<h2>All embeddable calculators</h2>
<div class="embed-list">${rows}</div>`;
  return layout({ title: `Free Embeddable Marketing Calculator Widgets - ${NAME}`, desc: 'Free calculator widgets you can embed on any website: ROAS, CPA, affiliate EPC, LTV, CAC, churn, profit margin, A/B test and more. Copy, paste, done.', path: '/embed/', body, scripts: '<script src="/app.js"></script>' });
}

// Year-end lead magnet (Q-171, Adam 24 Dec 2026 "end of year sale"): free 2027 Link Leak Check through 31 Dec 2026.
// Homepage only and self-contained (own inline CSS + JS), so no other page, style.css or the /embed/ hub changes.
// Same FormSubmit inbox as the site signup, source=link-leak-check, optional site field, same sign_up GA4 event (no new events).
// Not rendered when built after the deadline, and removed client-side after it (Israel time), so a stale build never shows it.
const LEAK_CHECK_UNTIL = '2026-12-31';
function leakCheck() {
  if (!SIGNUP_TO || new Date().toISOString().slice(0, 10) > LEAK_CHECK_UNTIL) return '';
  return `<section class="signup leak-check" id="link-leak-check" data-until="${LEAK_CHECK_UNTIL}">
<style>.leak-check{background:var(--paper);border:2px solid var(--accent)}.leak-check .leak-tag{display:inline-block;font-size:13px;font-weight:700;color:var(--accent);margin-bottom:6px}.leak-check strong{display:block}.leak-form{display:flex;gap:8px;flex-wrap:wrap;align-items:center;flex:1 1 320px;max-width:460px}.leak-form .btn{border:0;cursor:pointer;font:inherit;font-weight:700}.leak-form input[type=email],.leak-form input[name=site]{flex:1 1 200px;min-width:0;padding:11px 12px;border:1px solid var(--line);border-radius:10px;font:inherit;background:var(--paper);color:var(--ink)}</style>
<div><span class="leak-tag">Year-end offer - free through Dec 31</span><strong>Free 2027 Link Leak Check</strong><p>Start 2027 without losing commissions. Tell us your site and we will check your top money pages for affiliate links that lost their tracking ID, send clicks to the wrong program, or miss rel="sponsored" - then reply with a short list of what to fix.</p></div>
<form class="signup-form leak-form" action="https://formsubmit.co/${SIGNUP_TO}" method="POST" data-ajax="https://formsubmit.co/ajax/${SIGNUP_TO}">
<input type="email" name="email" required placeholder="you@company.com" aria-label="Email address" autocomplete="email">
<input type="text" name="site" inputmode="url" placeholder="yoursite.com (optional)" aria-label="Your website (optional)" autocomplete="url">
<input type="hidden" name="_subject" value="GrowthMath - free 2027 link leak check request"><input type="hidden" name="source" value="link-leak-check">
<input type="hidden" name="_template" value="table"><input type="hidden" name="_captcha" value="false"><input type="hidden" name="_next" value="${SITE}/?subscribed=1#link-leak-check">
<input type="text" name="_honey" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">
<button class="btn" type="submit">Request my free check</button><span class="leak-msg signup-msg" role="status"></span></form>
<script>(function(){var s=document.getElementById('link-leak-check');if(!s)return;if(new Date()>new Date(s.dataset.until+'T23:59:59+02:00')){s.remove();return;}
var f=s.querySelector('form'),m=s.querySelector('.leak-msg'),b=f.querySelector('button');f.classList.remove('signup-form');
if(/[?&]subscribed=1/.test(location.search)&&location.hash==='#link-leak-check')m.textContent='Thanks - we got your request.';
f.addEventListener('submit',function(e){e.preventDefault();if(f._honey.value)return;b.disabled=true;m.textContent='Sending...';
fetch(f.dataset.ajax,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({email:f.email.value,site:f.site.value,source:'link-leak-check',_subject:f._subject.value,_template:'table',_captcha:'false'})})
.then(function(r){return r.json().then(function(j){if(!r.ok||String(j.success)==='false')throw 0;})}).then(function(){f.email.value='';f.site.value='';m.textContent='Thanks - we got your request and will reply with what we find.';if(window.gtag)gtag('event','sign_up',{method:'newsletter',source:'link-leak-check'});})
.catch(function(){m.textContent='Something went wrong - please try again.';}).finally(function(){b.disabled=false;});});})();</script></section>`;
}

function home() {
  const citationCard = `<a class="card" href="/ai-citation-scanner/"><span class="tag">${categories.seo}</span><b>CiteReach AI Citation Gap Scanner</b><span>Find comparison pages that cite competitors and leave your brand out.</span></a>`;
  const planner = bySlug['revenue-goal-planner'];
  const latest = tools.filter((t) => t.added).sort((a, b) => b.added.localeCompare(a.added)).slice(0, 4); // auto-updating: give each new tool an added date
  const sections = Object.entries(categories).map(([k, label]) => {
    const list = tools.filter((t) => t.cat === k);
    const extraCards = k === 'seo' ? citationCard : '';
    return list.length || extraCards ? `<h3 class="cat-h" id="${k}">${label}</h3><div class="grid">${list.map(card).join('')}${extraCards}</div>` : '';
  }).join('');
  const miniHref = (d) => `/ai-citation-scanner/?domain=${encodeURIComponent(d.domain)}&competitors=${encodeURIComponent(d.competitors)}&query=${encodeURIComponent(d.query)}&brand=${encodeURIComponent(d.brandName)}&autorun=1`;
  const body = `
<section class="hero"><h1>The numbers behind your marketing, calculated in seconds.</h1>
<p class="lede">Free, no-signup calculators for ROAS, CPA, affiliate earnings, LTV, CAC, churn, store profit, YouTube earnings, UTM links and A/B tests. Calculator inputs stay in your browser. The citation scanner sends only the scan fields you enter.</p>
<form class="home-scan" id="home-scan" action="/ai-citation-scanner/" method="get">
<p class="home-scan-kicker">CiteReach</p>
<h2>Find the "Best Of" articles recommending your competitors instead of you.</h2>
<p class="home-scan-sub">Not an SEO audit. Paste your website to find missing comparison pages, editor contacts, and ready outreach emails.</p>
<div class="home-scan-row">
<label class="sr-only" for="home-domain">Your website</label>
<input id="home-domain" name="domain" type="text" placeholder="e.g. yourcompany.com" autocomplete="url" required>
<input type="hidden" name="autorun" value="1">
<button class="btn" type="submit">Find Missing Pages</button>
</div>
<p class="home-scan-try">Try live: ${liveDemos.map((d) => `<a href="${miniHref(d)}">${esc(d.brandName)}</a>`).join(' · ')}</p>
</form></section>
${planner ? `<a class="cta ext-promo" href="/${planner.slug}/"><div><strong>New: the 2027 Revenue Goal Planner</strong><p>Turn your 2027 revenue goal into monthly and weekly targets for traffic, conversion and order value.</p></div><span class="btn">Plan 2027</span></a>` : ''}
${leakCheck()}
<a class="cta ext-promo" href="/ai-citation-scanner/"><div><strong>New: CiteReach AI Citation Gap Scanner</strong><p>Find comparison pages that recommend your competitors and leave your brand out - with contacts and a 3-sentence pitch.</p></div><span class="btn">Scan citation gaps</span></a>
<a class="cta ext-promo" href="/affiliate-link-checker-extension/"><div><strong>Free Affiliate Link Checker for Chrome</strong><p>See every affiliate link on a page - network, tracking ID, rel="sponsored" and disclosure - in one click.</p></div><span class="btn">Get the extension</span></a>
${latest.length ? `<h3 class="cat-h" id="new">New on GrowthMath</h3><div class="grid">${latest.map(card).join('')}</div>` : ''}
<div id="tools">${sections}</div>
${signup('home')}
<h3 class="cat-h" id="guides">Guides</h3><div class="grid">${guides.map(guideCard).join('')}</div>
${adUnit()}
<article class="content narrow">
<h2>Why GrowthMath?</h2>
<p>Most marketing decisions come down to a handful of formulas: what a click is worth, what a customer is worth, and how much you can afford to pay for either. These tools put those formulas in one place, explain the math behind each one, and tell you what the result means - not just the number.</p>
<ul><li><b>Free and no signup.</b> Open a tool and use it.</li><li><b>Private calculators.</b> Calculations run locally in your browser. Uploaded files are never sent to a server. A live citation scan sends only the brand, domain, competitors and buyer query you enter.</li><li><b>Explained.</b> Every tool shows its formula, benchmarks and common mistakes.</li></ul>
</article>`;
  const schema = [{ '@context': 'https://schema.org', '@type': 'WebSite', name: NAME, url: SITE + '/' }];
  return layout({ title: `${NAME} - Free Marketing, Ads & Affiliate Calculators`, desc: 'Free calculators for marketers: ROAS, CPA, affiliate EPC, LTV, CAC, churn, Shopify profit, YouTube earnings, UTM builder, A/B tests and an AI citation gap scanner.', path: '/', body, schema, scripts: `<script>document.getElementById('home-scan')&&document.getElementById('home-scan').addEventListener('submit',function(){var d=document.getElementById('home-domain');if(d)d.value=d.value.trim();});</script>` });
}

function guidePage(g) {
  const path = `/guides/${g.slug}/`;
  const faqHtml = g.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');
  const toolCards = g.tools.map((s) => bySlug[s]).filter(Boolean).map(card).join('');
  const more = guides.filter((o) => o.slug !== g.slug).map(guideCard).join('');
  const body = `
<div class="crumbs"><a href="/">Home</a> / <a href="/guides/">Guides</a> / ${esc(g.name)}</div>
<h1>${esc(g.title.split(':')[0].split(' (')[0])}</h1>
<p class="lede">${esc(g.lede)}</p>
<h2>Calculators for this guide</h2><div class="grid">${toolCards}</div>
${adUnit()}
<article class="content narrow">${g.html}
<h2>Frequently asked questions</h2><div class="faq">${faqHtml}</div></article>
${signup("guide-" + g.slug)}
<h2>More guides</h2><div class="grid">${more}</div>
${adUnit()}`;
  const schema = [
    { '@context': 'https://schema.org', '@type': 'Article', headline: g.title, description: g.desc, url: SITE + path, datePublished: g.date || '2026-10-06', dateModified: new Date().toISOString().slice(0, 10), author: { '@type': 'Organization', name: NAME }, publisher: { '@type': 'Organization', name: NAME } },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: g.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE + '/' },
      { '@type': 'ListItem', position: 2, name: 'Guides', item: SITE + '/guides/' },
      { '@type': 'ListItem', position: 3, name: g.name, item: SITE + path } ] },
  ];
  return layout({ title: g.title, desc: g.desc, path, body, schema });
}

function guidesIndex() {
  const body = `
<div class="crumbs"><a href="/">Home</a> / Guides</div>
<h1>Marketing math guides</h1>
<p class="lede">Plain-English explanations of the formulas behind ads, affiliate and growth decisions - each one paired with a free calculator.</p>
<div class="grid">${guides.map(guideCard).join('')}</div>`;
  return layout({ title: `Marketing Math Guides - ROAS, EPC, LTV:CAC, A/B Tests - ${NAME}`, desc: 'Guides to the formulas that drive marketing decisions: good ROAS, break-even ROAS, EPC, LTV:CAC ratio and A/B test sample size.', path: '/guides/', body });
}

const staticPage = (path, title, desc, html) => layout({ title: `${title} - ${NAME}`, desc, path, body: `<article class="content narrow"><h1>${title}</h1>${html}</article>` });

const EXT_VERSION = JSON.parse(readFileSync('extension-affiliate/manifest.json', 'utf8')).version;
const EXT_FAQ = [
  ['Is the Affiliate Link Checker free?', 'Yes. It is free, needs no account, and has no paid tier.'],
  ['Do affiliate links need rel="sponsored"?', 'Google asks that links you are paid for, including affiliate links, are marked rel="sponsored" or rel="nofollow". Unmarked paid links can be treated as a link scheme.'],
  ['Does it detect every affiliate link?', 'It detects links by network domain, URL pattern and common affiliate parameters, which covers most programs. Links that hide behind an unrelated redirect domain cannot be identified without following them, so treat the count as a minimum.'],
  ['Does the extension send my data anywhere?', 'No. It runs only when you click it, reads the current page locally, makes no network requests and stores nothing.'],
];
const table = (head, rows) => `<div class="tscroll"><table class="t"><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>`;
const pages = {
  '/about/': staticPage('/about/', 'About GrowthMath', 'About GrowthMath, a collection of free calculators for marketers, affiliates and online store owners.', `
<p>GrowthMath is a small collection of free calculators for people who buy traffic, run affiliate programs or sell online. It is built by people who work hands-on in affiliate marketing, paid acquisition and conversion optimisation.</p>
<p>Every calculator follows three rules: it is free with no signup, it runs entirely in your browser, and it explains the formula and what the result means for your business. The <a href="/ai-citation-scanner/">CiteReach AI Citation Gap Scanner</a> is the exception: a live scan sends the brand, domain, competitors and buyer query you enter to the CiteReach checker.</p>
<p>The site is supported by display advertising. We also run <a href="${AUDIT_URL}">Traffic Goat</a>, an affiliate program audit service - some tools link to it where it is relevant.</p>
<p>Spotted a bug or want a tool we do not have? <a href="/contact/">Get in touch</a>.</p>`),
  '/contact/': staticPage('/contact/', 'Contact', 'Contact the GrowthMath team with questions, bug reports, tool requests or partnership ideas. We read every message and usually reply within two business days.', `
<p>Questions, bug reports, tool requests or partnership ideas - email us at <a href="mailto:${EMAIL}">${EMAIL}</a>. We read everything and usually reply within two business days.</p>`),
  '/privacy/': staticPage('/privacy/', 'Privacy Policy', 'GrowthMath privacy policy: what data is collected, cookies, Google AdSense advertising and our use of YouTube API Services.', `
<p><i>Last updated: ${new Date().toISOString().slice(0, 10)}</i></p>
<h2>Calculations and uploaded files</h2>
<p>All calculators run locally in your browser. The numbers you type and any files you upload (for example a CSV in the Dormant Affiliate Finder) are processed on your device and are never sent to or stored on our servers.</p>
<h2>AI citation scanner</h2>
<p>The <a href="/ai-citation-scanner/">CiteReach AI Citation Gap Scanner</a> is different from the calculators. When you run a live scan, the brand name, website domain, competitor names and buyer query you enter are sent to the CiteReach service so it can search public comparison pages and check them. Sample reports on that page stay in your browser. If you request a full report or the $299 pilot, we collect the name, work email, domain and notes you submit so we can follow up. Questions: <a href="mailto:${EMAIL}">${EMAIL}</a>.</p>
<h2>Advertising and cookies</h2>
<p>We use Google AdSense to show ads. Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this website or other websites. Google's use of advertising cookies enables it and its partners to serve ads to you based on your visit to this site and/or other sites on the Internet.</p>
<p>You can opt out of personalised advertising by visiting <a href="https://www.google.com/settings/ads" rel="nofollow noopener">Google Ads Settings</a>, or opt out of some third-party vendors' use of cookies at <a href="https://www.aboutads.info/choices/" rel="nofollow noopener">aboutads.info</a>. Learn more about <a href="https://policies.google.com/technologies/partner-sites" rel="nofollow noopener">how Google uses information from sites that use its services</a>.</p>
<p>Where the law requires it (for example in the EEA, UK and Switzerland), we ask for your consent before personalised ads or non-essential cookies are used. Until you choose, Google's Consent Mode keeps advertising and analytics storage switched off.</p>
<h2>Analytics</h2>
<p>We use Google Analytics 4 to understand which tools are used and how visitors find the site (pages viewed, approximate location, device and browser). It does not receive the numbers you type or the files you upload. You can opt out with the <a href="https://tools.google.com/dlpage/gaoptout" rel="nofollow noopener">Google Analytics opt-out browser add-on</a>.</p>
<h2>Email updates</h2>
<p>If you subscribe to updates, we collect only your email address and the page you subscribed from. We use it solely to tell you about new tools and guides, and you can unsubscribe at any time by replying to any email or writing to us. If you request a free link leak check, we also collect the website address you give us and use it only to run that check and reply to you. Signups are delivered to us through FormSubmit (formsubmit.co), a form-forwarding service. We never sell or share your address.</p>
<h2>Server logs</h2>
<p>Our hosting provider may record standard technical logs (IP address, browser type, pages requested) for security and reliability. We do not use these to identify individuals.</p>
<h2>Browser extensions</h2>
<p>GrowthMath publishes two browser extensions: <b>Affiliate Link Checker by GrowthMath</b> and <b>GrowthMath</b> (UTM builder, SEO check and ads math). Both run only when you click their toolbar icon.</p>
<p><b>Affiliate Link Checker</b> reads the HTML of the page you are viewing, in your browser, to list the affiliate links on it (network, tracking ID when it is visible in the URL, rel attributes and whether the page has an affiliate disclosure). It does not follow redirects or open the linked pages. It does not collect, store or transmit any data: it makes no network requests, uses no storage, and has no analytics, advertising or account. The CSV export is created in your browser and saved only where you choose.</p>
<p><b>GrowthMath (UTM builder, SEO check and ads math)</b> also makes no network requests and has no analytics, advertising or account. It saves your last UTM values, recent links and calculator inputs in your browser's local extension storage on your device only, so they are there next time you open it. That data never leaves your device, and removing the extension deletes it.</p>
<p>Links in the extensions' footers open growthmath.io or our Ko-fi page in a new tab only when you click them. Those websites then apply their own privacy policies, including this one for growthmath.io.</p>
<h2>YouTube API Services</h2>
<p>We publish videos to our own YouTube channel (<a href="https://www.youtube.com/@growthmath-io" rel="noopener">GrowthMath on YouTube</a>) with an internal tool called <b>MoneyMath uploader</b>, which uses the <b>YouTube API Services</b>. By using any part of GrowthMath that relates to YouTube you are agreeing to be bound by the <a href="https://www.youtube.com/t/terms" rel="noopener">YouTube Terms of Service</a>, and Google's handling of data is described in the <a href="https://policies.google.com/privacy" rel="noopener">Google Privacy Policy</a>.</p>
<p><b>What the tool accesses:</b> only our own channel, with the permission to upload videos and set their thumbnails. It does not access, collect, store or share any data about other YouTube users or viewers, and nothing on this website uses YouTube API data about you.</p>
<p><b>What is stored:</b> a single OAuth refresh token for our own channel, kept encrypted as a secret in our build system. No YouTube user data is stored, sold or shared with anyone.</p>
<p><b>Revoking access and deletion:</b> the channel owner can revoke the tool's access at any time from the <a href="https://myaccount.google.com/connections" rel="noopener">Google security settings page</a> (Third-party connections). When access is revoked, or on request to <a href="mailto:${EMAIL}">${EMAIL}</a>, the stored token is deleted within 7 days.</p>
<h2>Contact</h2>
<p>Privacy questions: <a href="mailto:${EMAIL}">${EMAIL}</a>.</p>`),
  '/affiliate-link-checker-extension/': layout({ title: 'Affiliate Link Checker - Free Chrome Extension', desc: 'Free Chrome extension that finds every affiliate link on a page, names the network and tracking ID, flags missing rel="sponsored" and checks the disclosure.', path: '/affiliate-link-checker-extension/', schema: [
    { '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'Affiliate Link Checker by GrowthMath', applicationCategory: 'BrowserApplication', operatingSystem: 'Chrome, Microsoft Edge', url: SITE + '/affiliate-link-checker-extension/', sameAs: ['https://microsoftedge.microsoft.com/addons/detail/bdlaafcgjfohnccmbdlgkeagohmoinjl'], offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: EXT_FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }],
    body: `
<div class="crumbs"><a href="/">Home</a> / Chrome extension</div>
<h1>Affiliate Link Checker for Chrome</h1>
<p class="lede">Click once on any page to see every affiliate link on it: which network, which tracking ID, whether it carries rel="sponsored", and whether the page has a disclosure. Free, no account, nothing leaves your browser.</p>
<div class="ext-hero"><img src="/img/affiliate-link-checker.jpg" width="800" height="512" alt="Affiliate Link Checker popup listing 13 affiliate links by network, with links missing rel=sponsored outlined in red on the page" loading="eager">
<div class="ext-cta"><a class="btn" href="/downloads/affiliate-link-checker-${EXT_VERSION}.zip" download>Download for Chrome (v${EXT_VERSION})</a> <a class="btn ghost" href="https://microsoftedge.microsoft.com/addons/detail/bdlaafcgjfohnccmbdlgkeagohmoinjl" rel="noopener" target="_blank" data-track="ext-edge-store">Get it for Microsoft Edge</a><p class="small muted">On Edge? Install it in one click from Microsoft Edge Add-ons. Chrome Web Store listing coming soon - until then, install the zip in 30 seconds with the steps below (works in Chrome, Brave and Arc).</p><p class="small">No install? Paste links or page HTML into the <a href="/affiliate-link-checker/">online affiliate link checker</a> instead.</p></div></div>
<article class="content narrow">
<h2>What it checks</h2>
<ul><li><b>Every affiliate link, by network.</b> Amazon Associates, Impact, CJ, Awin, Rakuten, ShareASale, ClickBank, eBay Partner Network, Partnerize, Skimlinks, Sovrn, AvantLink, FlexOffers, Digistore24, Booking.com, SaaS referral programs (Rewardful, FirstPromoter, PartnerStack) and more - plus cloaked links like <code>/go/</code> and <code>/recommends/</code>.</li>
<li><b>Tracking IDs.</b> See the Amazon tag, Impact or CJ publisher ID, Awin affiliate ID and others on every link. Catch a missing or wrong tag before it costs you commissions.</li>
<li><b>rel="sponsored".</b> Google asks for paid and affiliate links to carry <code>rel="sponsored"</code> (or <code>nofollow</code>). Links without it are counted and outlined in red on the page.</li>
<li><b>Disclosure.</b> Finds wording like "As an Amazon Associate" or "we may earn a commission", and warns you if it only appears after the first affiliate link.</li>
<li><b>Export to CSV</b> for audits, client reports or competitor research.</li></ul>
<h2>Who it is for</h2>
<ul><li><b>Affiliate publishers and bloggers:</b> audit your own pages for broken tags, missing rel attributes and disclosure placement.</li>
<li><b>Affiliate managers:</b> check how partners link to you, and spot which networks and competitors a publisher already works with before you pitch them.</li>
<li><b>SEO agencies:</b> run a link-attribute compliance check on a client's money pages in seconds.</li></ul>
<h2>How to install in Chrome, Brave or Arc (while the Chrome Web Store listing is in review)</h2>
<p>Using Microsoft Edge? Skip these steps and <a href="https://microsoftedge.microsoft.com/addons/detail/bdlaafcgjfohnccmbdlgkeagohmoinjl" rel="noopener" target="_blank">install it from Edge Add-ons</a>.</p>
<ol><li>Download the zip above and unzip it.</li><li>Open <code>chrome://extensions</code> and switch on <b>Developer mode</b> (top right).</li><li>Click <b>Load unpacked</b> and choose the unzipped folder.</li><li>Pin the extension from the puzzle-piece menu, open any page and click the icon.</li></ol>
<h2>How to read the results</h2>
${table(['You see', 'What it means', 'What to do'], [['Red "no rel" tag', 'The link has neither rel="sponsored" nor rel="nofollow"', 'Add rel="sponsored" (most affiliate plugins have a setting for it)'], ['"hidden" tag', 'The link exists in the page code but is not visible', 'Check it is intentional - hidden affiliate links can look like cookie stuffing'], ['Disclosure "only after the first link"', 'Readers can click before they see the disclosure', 'Move a short disclosure above the first affiliate link'], ['Cloaked redirect', 'A link on your own domain like /go/product that likely redirects to an affiliate URL', 'Make sure the redirect target carries your tracking ID'], ['Amazon (short link)', 'An amzn.to link - the tag is inside the redirect', 'Open it once to confirm your tag is applied']])}
<h2>Privacy</h2>
<p>The extension only reads a page when you click its icon, uses Chrome's <code>activeTab</code> permission (no access to your browsing otherwise), makes no network requests, stores nothing and contains no analytics. The source is a few small, readable files.</p>
<p>Want to know what those links are worth? Use the <a href="/affiliate-commission-calculator/">affiliate EPC calculator</a>, or find inactive partners with the <a href="/dormant-affiliate-finder/">dormant affiliate finder</a>.</p>
<h2>Frequently asked questions</h2><div class="faq">${EXT_FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
</article>
${signup('extension')}` }),
  '/terms/': staticPage('/terms/', 'Terms of Use', 'GrowthMath terms of use: free calculators provided as-is, results are estimates and not financial, legal or tax advice, plus fair-use rules for the site.', `
<p>The tools on GrowthMath are provided free of charge, as-is, for general information and planning. Results are estimates based on the numbers you enter and standard formulas; they are not financial, legal or tax advice. Always verify important decisions with your own data and, where appropriate, a qualified professional.</p>
<p>We may change or remove tools at any time. By using the site you agree not to misuse it, attempt to disrupt it, or scrape it at scale.</p>
<h2>Videos and YouTube</h2>
<p>Our videos are published on YouTube using the YouTube API Services. By watching or interacting with them you agree to the <a href="https://www.youtube.com/t/terms" rel="noopener">YouTube Terms of Service</a>, and Google's processing of data is covered by the <a href="https://policies.google.com/privacy" rel="noopener">Google Privacy Policy</a>. How we use the YouTube API is explained in our <a href="/privacy/">Privacy Policy</a>.</p>
<p>Video content is math education based on stated assumptions. It is not financial advice, and returns are never guaranteed.</p>
<h2>Contact</h2>
<p>Questions about these terms: <a href="mailto:${EMAIL}">${EMAIL}</a>.</p>`),
};

const CITE_FAQ = [
  ['What is an AI citation gap?', 'A verified gap is a live comparison or alternatives page that names at least one of your competitors and mentions your brand zero times. Those pages are the ones buyers, Google and AI answers already use.'],
  ['What should I type as the buyer query?', "Type a buyer search such as 'Surfer SEO alternatives' or 'best cold email software', not your own domain or brand name. The scanner looks for pages that rank for that buying decision."],
  ['Is the scanner free?', 'Yes. A free live scan shows the first 5 verified gap pages, with CSV and Markdown export. If more gaps are found, the rest stay behind the full-report or $299 pilot request.'],
  ['Does a live scan stay in my browser?', 'No. Unlike the calculators, a live scan sends the brand, domain, competitors and buyer query to CiteReach so it can fetch public pages. Sample reports on this page do not need a live scan.'],
  ['What if the live scan cannot run?', 'If the CiteReach backend is private or the request fails, this page shows a clear message, a button to open the CiteReach app, and the verified Smartlead, Tidio and Fillout sample reports.'],
];

function citeContact(gap) {
  const c = gap.contact || {};
  const bits = [];
  if (c.email) bits.push(`<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>`);
  if (c.contactUrl) bits.push(`<a href="${esc(c.contactUrl)}" rel="noopener noreferrer" target="_blank">${esc(c.label || 'Editorial contact')}</a>`);
  if (!bits.length) bits.push(`<span class="muted">${esc(c.label || 'No public contact found')}</span>`);
  return bits.join('<br>');
}

function citeShareBar(kind) {
  const scan = kind === 'scan';
  return `<div class="cite-share" data-share="${scan ? 'scan' : 'tool'}">
<button class="btn ghost cite-share-btn" type="button" aria-expanded="false" aria-haspopup="true" aria-label="${scan ? 'Share this scan' : 'Share this free tool'}">Share</button>
<button class="btn ghost cite-share-native" type="button" hidden aria-label="Share with your device">Share via device</button>
<div class="cite-share-menu" hidden role="menu">
<button type="button" role="menuitem" data-share-act="copy" aria-label="Copy link">Copy Link</button>
<a role="menuitem" data-share-act="email" href="mailto:?subject=CiteReach%3A%20AI%20Citation%20Gap%20Scanner&amp;body=https%3A%2F%2Fgrowthmath.io%2Fai-citation-scanner%2F" aria-label="Share by email">Email</a>
<a role="menuitem" data-share-act="x" href="https://twitter.com/intent/tweet?url=https%3A%2F%2Fgrowthmath.io%2Fai-citation-scanner%2F" target="_blank" rel="noopener noreferrer" aria-label="Share on X">X / Twitter</a>
<a role="menuitem" data-share-act="linkedin" href="https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fgrowthmath.io%2Fai-citation-scanner%2F" target="_blank" rel="noopener noreferrer" aria-label="Share on LinkedIn">LinkedIn</a>
<a role="menuitem" data-share-act="whatsapp" href="https://wa.me/?text=https%3A%2F%2Fgrowthmath.io%2Fai-citation-scanner%2F" target="_blank" rel="noopener noreferrer" aria-label="Share on WhatsApp">WhatsApp</a>
</div>
<span class="cite-share-msg" role="status" aria-live="polite"></span>
</div>`;
}

function citeSampleTable(report) {
  const rows = report.gaps.map((gap, i) => `<tr>
<td class="cite-page"><a href="${esc(gap.url)}" rel="noopener noreferrer" target="_blank">${esc(gap.title)}</a><div class="cite-url">${esc(gap.publisher)}</div></td>
<td>${esc(gap.competitorsFound.join(', '))}</td>
<td class="cite-contact">${citeContact(gap)}</td>
<td><button class="btn ghost cite-copy" type="button" data-pitch="${i}">Copy 3-sentence pitch</button></td>
</tr>`).join('');
  const gapPct = report.pagesChecked ? Math.round((report.verifiedGapCount / report.pagesChecked) * 100) : 0;
  return `<div class="cite-score"><div><span class="cite-score-badge">Gap Score ${gapPct}</span><p>${report.verifiedGapCount} gap pages found vs ${report.pagesChecked} checked. Your brand mentions on gap pages: 0.</p></div><div class="cite-meter" aria-hidden="true"><i style="width:${gapPct}%"></i></div></div>
<div class="cite-report-head"><div><h3>${esc(report.brandName)} · ${report.verifiedGapCount} verified gaps</h3>
<p class="small muted">Query “${esc(report.query)}” · ${report.pagesChecked} pages checked · ${esc(report.searchSource)}</p></div>
<div class="cite-actions">${citeShareBar('scan')}<button class="btn ghost" type="button" data-export="csv">Export CSV</button> <button class="btn ghost" type="button" data-export="md">Export Markdown</button></div></div>
<p class="small muted">${esc(report.sampleNote)}</p>
<div class="tscroll"><table class="res-table cite-table"><thead><tr><th>Page title + link</th><th>Competitors cited</th><th>Public contact / editorial link</th><th>Pitch</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

function citationScannerPage() {
  const path = '/ai-citation-scanner/';
  const sample = sampleReports[0];
  const related = ['serp-snippet-preview', 'utm-builder', 'affiliate-link-checker'].map((s) => bySlug[s]).filter(Boolean).map(card).join('');
  const body = `
<div class="crumbs"><a href="/">Home</a> / <a href="/#seo">${categories.seo}</a> / CiteReach</div>
<h1>Find the "Best Of" articles recommending your competitors instead of you.</h1>
<p class="lede">Not an SEO audit. Paste your website to see which comparison pages list your rivals (and feed AI answers), who owns each page, and a ready email to get yourself added.</p>
<div class="cite-how" aria-label="How it works">
<span>1. Paste your site</span>
<span>2. See "Best Of" pages listing your rivals</span>
<span>3. Copy the editor's email and pitch</span>
</div>
${citeShareBar('tool')}
<section class="tool single cite-tool" id="scanner">
<form id="scan-form">
<div class="cite-one">
<div class="field"><label for="domain">Your website</label><input id="domain" type="text" value="" placeholder="e.g. yourcompany.com" autocomplete="url"></div>
<button class="btn" id="scan-btn" type="submit">Find Missing Pages</button>
</div>
<p class="cite-try">Try a live example: ${liveDemos.map((d) => `<button class="cite-try-link" type="button" data-demo="${esc(d.id)}">${esc(d.brandName)}</button>`).join(' · ')}</p>
<details class="cite-more" id="scan-more">
<summary>Customize competitors &amp; search query (optional)</summary>
<div class="field"><label for="brand">Brand name</label><input id="brand" type="text" value="" placeholder="Your brand" autocomplete="organization"><div class="hint">Leave blank to use the name from your website.</div></div>
<div class="field"><label for="competitors">Competitors (comma-separated)</label><input id="competitors" type="text" value="" placeholder="Rival one, Rival two"><div class="hint">Optional. Add 2 or 3 names if you want to choose who we check.</div></div>
<div class="field"><label for="query">Buyer search query</label><input id="query" type="text" value="" placeholder="best software for your category"><div class="hint">Optional. Type a buyer search such as 'Surfer SEO alternatives', not your own domain.</div><div class="hint" id="query-live-hint" hidden></div></div>
</details>
</form>
<div class="cite-steps" id="scan-steps" hidden>
<ol>
<li data-step="1"><span>1</span> Searching live buyer comparison pages</li>
<li data-step="2"><span>2</span> Checking competitor citations vs your brand</li>
<li data-step="3"><span>3</span> Extracting editorial contacts and outreach pitches</li>
</ol>
<p class="cite-step-msg" id="scan-step-msg"></p>
</div>
<div class="cite-progress" id="scan-progress" hidden></div>
<p class="cite-note" id="scan-error" hidden></p>
<div class="cite-fallback" id="scan-fallback" hidden></div>
<div class="cite-report" id="live-report" hidden></div>
</section>
<section class="cite-lead" id="lead-box" hidden>
<h2 id="lead-title">Get the full report</h2>
<p class="small muted">Free scans show the first 5 verified gaps. Leave your details and we will follow up about the full report or the $299 one-time pilot. Questions: <a href="mailto:${EMAIL}">${EMAIL}</a>.</p>
<form id="lead-form">
<div class="row2"><div class="field"><label for="lead-name">Name</label><input id="lead-name" type="text" required autocomplete="name"></div>
<div class="field"><label for="lead-email">Work email</label><input id="lead-email" type="email" required autocomplete="email"></div></div>
<div class="field"><label for="lead-domain">Company domain</label><input id="lead-domain" type="text" required placeholder="company.com"></div>
<div class="field"><label for="lead-notes">Notes</label><textarea id="lead-notes" rows="3" placeholder="Category, competitors, or timing"></textarea></div>
<input type="hidden" id="lead-intent" value="report">
<button class="btn" id="lead-send" type="submit">Send request</button>
<p class="small" id="lead-msg" role="status"></p>
</form>
</section>
${adUnit()}
<section id="samples">
<h2>Verified sample reports</h2>
<p class="lede">These are real pages, checked against live HTML on 24 Dec 2026. Open a sample immediately, copy a pitch, or export it. They are samples, not a live scan of your brand.</p>
<div class="cite-tabs">${sampleReports.map((r, i) => `<button class="btn ghost cite-tab${i === 0 ? ' on' : ''}" type="button" data-sample="${esc(r.id)}">${esc(r.brandName)}</button>`).join('')}</div>
<div class="cite-report" id="sample-report">${citeSampleTable(sample)}</div>
</section>
<article class="content narrow">
<h2>How the citation gap scan works</h2>
<p>Buyers ask Google and AI tools what to buy. Those answers often cite "best X" and "Y alternatives" articles. If a page lists your competitors and never names you, that is a citation gap: a page you can pitch, update, or ask to be added to.</p>
<ol><li>Enter your brand, domain, 2 or 3 competitors, and a buyer query.</li><li>CiteReach searches public comparison pages and reads the live HTML.</li><li>A page counts as a verified gap only when a named competitor is present and your brand appears zero times.</li><li>Copy the 3-sentence pitch, export the list, or request the full report.</li></ol>
<p>The free scan is capped at 5 verified gaps. The breakdown under a live report shows pages that already mention your brand, pages with no named competitors or that are off-topic, and pages that were blocked or unreachable. If a query finds nothing useful, use the alternate query buttons.</p>
<h2>Frequently asked questions</h2><div class="faq">${CITE_FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
<p>Need a person to follow up? Email <a href="mailto:${EMAIL}">${EMAIL}</a>.</p>
</article>
${signup('ai-citation-scanner')}
<h2>Related tools</h2><div class="grid">${related}</div>
${adUnit()}`;
  const schema = [
    { '@context': 'https://schema.org', '@type': 'WebApplication', name: 'CiteReach: AI Citation Gap Scanner', url: SITE + path, description: 'Find comparison pages that cite competitors and leave your brand out, with contacts and a 3-sentence pitch.', applicationCategory: 'BusinessApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, publisher: { '@type': 'Organization', name: NAME, url: SITE + '/' } },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: CITE_FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE + '/' },
      { '@type': 'ListItem', position: 2, name: 'AI Citation Gap Scanner', item: SITE + path } ] },
  ];
  const boot = `<script>window.GM_CITATION_SAMPLES=${JSON.stringify(sampleReports)};window.GM_CITATION_PRESETS=${JSON.stringify(scanPresets)};window.GM_CITATION_DEMOS=${JSON.stringify(liveDemos)};</script>`;
  return layout({
    title: 'Find Best Of articles listing your competitors - CiteReach',
    desc: 'Not an SEO audit. Paste your website to see Best Of pages that list your rivals, who owns each page, and a ready email to get added.',
    path, body, schema,
    scripts: `<script src="/app.js"></script>\n${boot}\n<script src="/citation-scanner.js"></script>`,
  });
}

// ---- write
rmSync(OUT, { recursive: true, force: true });
const rebase = (s) => (BASE ? s.replace(/(href|src)="\/(?!\/)/g, `$1="${BASE}/`) : s);
const write = (p, s) => { s = rebase(s); const file = OUT + (p.endsWith('/') ? p + 'index.html' : p); mkdirSync(file.replace(/\/[^/]*$/, ''), { recursive: true }); writeFileSync(file, s); };

write('/', home());
write('/ai-citation-scanner/', citationScannerPage());
for (const t of tools) write(`/${t.slug}/`, toolPage(t));
for (const t of tools) write(`/embed/${t.slug}/`, embedPage(t));
write('/embed/', embedHub());
write('/guides/', guidesIndex());
for (const g of guides) write(`/guides/${g.slug}/`, guidePage(g));
for (const [p, html] of Object.entries(pages)) write(p, html);
write('/404.html', staticPage('/404.html', 'Page not found', 'Page not found.', `<p>That page does not exist. <a href="/">Browse all tools</a>.</p>`));

copyFileSync('src/style.css', OUT + '/style.css');
copyFileSync('src/app.js', OUT + '/app.js');
copyFileSync('src/citation-scanner.js', OUT + '/citation-scanner.js');
copyFileSync('src/aff-track.gm.js', OUT + '/aff-track.js'); // GrowthMath-only tracker (no adult/gambling networks)
mkdirSync(OUT + '/img', { recursive: true }); mkdirSync(OUT + '/img/video', { recursive: true }); for (const t of tools) if (t.video) copyFileSync(`src/img/video/${t.slug}.jpg`, OUT + `/img/video/${t.slug}.jpg`); copyFileSync('src/img/affiliate-link-checker.jpg', OUT + '/img/affiliate-link-checker.jpg');
// Logo + screenshots at stable public URLs, for directory listings that upload images by URL.
copyFileSync('brand/logo-400.png', OUT + '/img/logo-400.png');
for (const s of ['home', 'roas', 'ltv', 'ab', 'dormant']) copyFileSync(`brand/ph/${s}.png`, OUT + `/img/screen-${s}.png`);
mkdirSync(OUT + '/downloads', { recursive: true }); copyFileSync(`brand/extension/affiliate-link-checker-${EXT_VERSION}.zip`, OUT + `/downloads/affiliate-link-checker-${EXT_VERSION}.zip`);
{ const z = readFileSync(`brand/extension/affiliate-link-checker-${EXT_VERSION}.zip`); if (z.includes('REPLACE_ME') || !z.includes('popup.js')) throw new Error('extension zip is stale or holds REPLACE_ME - rebuild brand/extension/affiliate-link-checker-' + EXT_VERSION + '.zip from extension-affiliate/'); }
writeFileSync(OUT + '/favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#15171a"/><text x="32" y="42" font-family="monospace" font-size="26" font-weight="700" fill="#fff" text-anchor="middle">g/m</text></svg>`);
if (ADSENSE && !TEMP) writeFileSync(OUT + '/ads.txt', `google.com, ${ADSENSE.replace('ca-', '')}, DIRECT, f08c47fec0942fa0\n`);
writeFileSync(OUT + '/robots.txt', TEMP ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
const today = new Date().toISOString().slice(0, 10);
const urls = ['/', '/ai-citation-scanner/', ...tools.map((t) => `/${t.slug}/`), '/guides/', ...guides.map((g) => `/guides/${g.slug}/`), '/embed/', ...Object.keys(pages)];
writeFileSync(OUT + '/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${SITE}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
if (!TEMP) writeFileSync(OUT + '/CNAME', HOST + '\n');
// IndexNow key (Bing/Yandex instant crawl). Submit with: node indexnow.mjs
export const INDEXNOW_KEY = '533f7889d5ad743ef1f4e3731f054279';
if (!TEMP) writeFileSync(OUT + `/${INDEXNOW_KEY}.txt`, INDEXNOW_KEY);
writeFileSync(OUT + '/.nojekyll', '');
console.log(`Built ${urls.length} pages for ${SITE} -> ${OUT}/ (ads: ${ADSENSE || 'off'})`);
