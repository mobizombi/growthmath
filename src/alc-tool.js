// Online Affiliate Link Checker (tool JS for /affiliate-link-checker/).
// Runs in the browser only: parses pasted URLs or page HTML, never fetches anything.
// Network rules are kept in step with extension-affiliate/scan.js.
(function () {
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var host = function (u) { return u.hostname.replace(/^www\./, '').toLowerCase(); };
  var on = function (u) { var ds = [].slice.call(arguments, 1), h = host(u); return ds.some(function (d) { return h === d || h.slice(-(d.length + 1)) === '.' + d; }); };
  var p = function (u) { var ks = [].slice.call(arguments, 1); for (var i = 0; i < ks.length; i++) { var v = u.searchParams.get(ks[i]); if (v) return v; } return ''; };
  var OWN = '';
  var NETWORKS = [
    ['Amazon Associates', function (u) { return (/(^|\.)amazon\.[a-z.]+$/.test(host(u)) || on(u, 'amzn.com')) && p(u, 'tag') ? { id: p(u, 'tag') } : null; }],
    ['Amazon (short link)', function (u) { return on(u, 'amzn.to', 'amzn.eu', 'amzn.asia') || host(u) === 'a.co' ? { id: '' } : null; }],
    ['eBay Partner Network', function (u) { return (/(^|\.)ebay\.[a-z.]+$/.test(host(u)) && p(u, 'campid')) || on(u, 'rover.ebay.com') ? { id: p(u, 'campid') } : null; }],
    ['AliExpress Portals', function (u) { return on(u, 's.click.aliexpress.com') ? { id: '' } : null; }],
    ['Awin', function (u) { return on(u, 'awin1.com', 'zenaps.com') ? { id: p(u, 'awinaffid') } : null; }],
    ['CJ Affiliate', function (u) { return on(u, 'anrdoezrs.net', 'dpbolvw.net', 'jdoqocy.com', 'kqzyfj.com', 'tkqlhce.com', 'emjcd.com', 'qksrv.net', 'ftjcfx.com', 'lduhtrp.net', 'afcyhf.com', 'apmebf.com', 'awltovhc.com', 'tqlkg.com', 'yceml.net') ? { id: (u.pathname.match(/click-(\d+)-/) || [])[1] || '' } : null; }],
    ['Impact', function (u) { return on(u, 'sjv.io', 'pxf.io', '7eer.net', 'ojrq.net', 'evyy.net', 'r.impact.com', 'impactradius-go.com', '8odi.net', '9nl.it') || (/^\/c\/\d+\/\d+\/\d+/.test(u.pathname) && host(u) !== OWN) ? { id: (u.pathname.match(/^\/c\/(\d+)\//) || [])[1] || '' } : null; }],
    ['Rakuten Advertising', function (u) { return on(u, 'linksynergy.com') ? { id: p(u, 'id') } : null; }],
    ['ShareASale', function (u) { return on(u, 'shareasale.com', 'shrsl.com') && (/r\.cfm/.test(u.pathname) || on(u, 'shrsl.com')) ? { id: p(u, 'u', 'userID') } : null; }],
    ['ClickBank', function (u) { return on(u, 'hop.clickbank.net') ? { id: p(u, 'affiliate') || (host(u).match(/^([^.]+)\.(?:[^.]+\.)?hop\.clickbank\.net$/) || [])[1] || '' } : null; }],
    ['Partnerize', function (u) { return on(u, 'prf.hn') ? { id: (u.pathname.match(/camref:(\w+)/) || [])[1] || '' } : null; }],
    ['Skimlinks', function (u) { return on(u, 'go.skimresources.com', 'go.redirectingat.com') ? { id: p(u, 'id') } : null; }],
    ['Sovrn Commerce', function (u) { return on(u, 'redirect.viglink.com', 'sovrn.co') ? { id: p(u, 'key') } : null; }],
    ['FlexOffers', function (u) { return on(u, 'track.flexlinks.com', 'track.flexlinkspro.com') ? { id: p(u, 'foid') } : null; }],
    ['Ascend (Pepperjam)', function (u) { return on(u, 'pntra.com', 'pntrs.com', 'pntrac.com', 'gopjn.com') ? { id: '' } : null; }],
    ['AvantLink', function (u) { return on(u, 'avantlink.com') && /click/.test(u.pathname) ? { id: p(u, 'pw') } : null; }],
    ['Admitad', function (u) { return on(u, 'ad.admitad.com', 'alitems.com', 'admitad.com') && /\/g\//.test(u.pathname) ? { id: '' } : null; }],
    ['Digistore24', function (u) { return on(u, 'digistore24.com') && /\/redir\//.test(u.pathname) ? { id: u.pathname.split('/')[3] || '' } : null; }],
    ['JVZoo', function (u) { return /^jvz\d+\.com$/.test(host(u)) && /^\/c\//.test(u.pathname) ? { id: u.pathname.split('/')[2] || '' } : null; }],
    ['WarriorPlus', function (u) { return on(u, 'warriorplus.com') && /^\/o2\/a\//.test(u.pathname) ? { id: '' } : null; }],
    ['Walmart (Impact)', function (u) { return on(u, 'goto.walmart.com') ? { id: '' } : null; }],
    ['Target (Impact)', function (u) { return on(u, 'goto.target.com') ? { id: '' } : null; }],
    ['Booking.com', function (u) { return /(^|\.)booking\.com$/.test(host(u)) && p(u, 'aid') ? { id: p(u, 'aid') } : null; }],
    ['Expedia Group', function (u) { return on(u, 'expedia.com') && /^\/affiliate\//.test(u.pathname) ? { id: '' } : null; }],
    ['Bluehost', function (u) { return on(u, 'bluehost.com') && /\/track\//.test(u.pathname) ? { id: u.pathname.split('/')[2] || '' } : null; }],
    ['SaaS referral (Rewardful/FirstPromoter/PartnerStack)', function (u) { return p(u, 'via', 'fpr', 'fp_ref', 'gr_pk', 'ps_partner_key', 'ps_xid') ? { id: p(u, 'via', 'fpr', 'fp_ref', 'gr_pk', 'ps_partner_key') } : null; }],
    ['Affiliate parameter', function (u) { return p(u, 'aff', 'affid', 'aff_id', 'affiliate', 'affiliate_id', 'affiliateid', 'a_aid', 'clickref', 'irgwc', 'ranmid', 'refid', 'ref_id') || (p(u, 'ref') && !/^(nav|menu|footer|header|home|sidebar)/i.test(p(u, 'ref'))) || p(u, 'utm_medium').toLowerCase() === 'affiliate' ? { id: p(u, 'aff', 'affid', 'aff_id', 'affiliate', 'affiliate_id', 'affiliateid', 'a_aid', 'refid', 'ref_id', 'ref', 'clickref') || (p(u, 'utm_source') ? 'utm_source=' + p(u, 'utm_source') : '') } : null; }],
  ];
  // Networks whose tracking ID is normally readable from the link itself.
  var READABLE = { 'Amazon Associates': 1, 'eBay Partner Network': 1, 'Awin': 1, 'CJ Affiliate': 1, 'Impact': 1, 'Rakuten Advertising': 1, 'ShareASale': 1, 'ClickBank': 1, 'Skimlinks': 1, 'Sovrn Commerce': 1, 'FlexOffers': 1, 'AvantLink': 1, 'Booking.com': 1, 'Bluehost': 1 };
  // Amazon product link with no tag: any amazon.* product path, or a 10-character ASIN/ISBN in the path.
  var AMZ_PRODUCT = /\/(dp|gp\/product|gp\/aw\/d|d|exec\/obidos\/ASIN|o\/ASIN)\/|\/[A-Z0-9]{10}(\/|$)/;
  // Pull one URL out of a pasted token: markdown [text](url), <url>, (url), trailing sentence punctuation.
  // A token that starts with [ and then the URL is kept whole so the shortcode warning still fires.
  function grab(t) {
    if (/^\[+(https?:\/\/|www\.)/i.test(t)) return t;
    var m = t.match(/(https?:\/\/|www\.)/i); if (!m) return null;
    var s = t.slice(m.index), c;
    for (;;) {
      c = s.slice(-1);
      if (/[.,;:!?'"<>*]/.test(c)) s = s.slice(0, -1);
      else if (c === ')' && s.split('(').length < s.split(')').length) s = s.slice(0, -1);
      else if (c === ']' && s.indexOf('[') < 0) s = s.slice(0, -1);
      else break;
    }
    return s;
  }
  var CLOAK = /^\/(go|recommends?|out|refer|visit|aff|affiliate|goto|link|links|outbound|deal|deals|get|try)\/[^/]+/i;
  var DISC = /(affiliate (link|commission|disclosure|partner)|as an amazon associate|we (may )?earn (a )?(small )?commission|earn(s)? (a )?commission|paid link|sponsored (post|content|link)|advertis(ing|er) disclosure|we (may )?(receive|get) (compensation|paid)|compensated|commission at no (extra )?cost)/i;

  var SAMPLE_LINKS = 'https://www.amazon.com/dp/B0CHX3QBCH?tag=mysite-20\nhttps://www.amazon.com/dp/B0D1XD1ZV3\nhttps://www.awin1.com/cread.php?awinmid=1234&awinaffid=98765&ued=https%3A%2F%2Fexample-shop.com\nhttps://example.sjv.io/c/1111111/222222/3333\nhttps://www.shareasale.com/r.cfm?b=1&u=55555&m=7&u=66666\n[https://bngprm.example/track?aff=abc]\nhttp://www.booking.com/hotel/fr/sample.html?aid=304142&amp;label=blog';
  var SAMPLE_HTML = '<article>\n<p>Our favourite budget printer is <a href="https://www.amazon.com/dp/B0CHX3QBCH?tag=mysite-20" rel="sponsored nofollow">on Amazon</a>.</p>\n<p>Or grab it from <a href="https://www.awin1.com/cread.php?awinmid=1234&awinaffid=98765">the maker\'s store</a>.</p>\n<p>Compare with <a href="https://www.amazon.com/dp/B0D1XD1ZV3?tag=oldsite-21">this one</a> and <a href="/go/filament-deal/">this filament deal</a>.</p>\n<p class="note">As an Amazon Associate we earn from qualifying purchases.</p>\n</article>';

  var rows = [];
  function analyze() {
    OWN = ($('own').value || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/[/?#].*$/, '');
    var src = $('src').value, html = /<a\s[^>]*href/i.test(src), items = [], disclosure = null, total = 0;
    var base = 'https://' + (OWN || 'your-site.invalid') + '/';
    if (html) {
      var doc = new DOMParser().parseFromString(src, 'text/html'), anchors = [].slice.call(doc.querySelectorAll('a[href]'));
      total = anchors.length;
      anchors.forEach(function (a) { items.push({ raw: a.getAttribute('href'), a: a, rel: (a.getAttribute('rel') || '').toLowerCase().split(/\s+/).filter(Boolean), text: (a.textContent || '').trim().replace(/\s+/g, ' ') }); });
      var tw = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT), n;
      while ((n = tw.nextNode())) { if (DISC.test(n.nodeValue)) { disclosure = { node: n, phrase: n.nodeValue.match(DISC)[0] }; break; } }
    } else {
      (src.match(/\S+/g) || []).forEach(function (t) { var g = grab(t); if (g) items.push({ raw: g, rel: null }); });
      total = items.length;
    }
    rows = [];
    items.forEach(function (it) {
      var raw = it.raw.trim(), issues = [], u = null;
      var clean = raw.replace(/^\[+|\]+$/g, '');
      if (clean !== raw) issues.push('Wrapped in [ ] - pasted from a shortcode or markdown? The browser treats it as a page on your own site');
      if (/^www\./i.test(clean)) clean = 'https://' + clean;
      try { u = new URL(clean, base); } catch (e) { rows.push({ net: 'Invalid URL', id: '', href: raw, issues: ['Not a valid URL'] }); return; }
      if (!/^https?:$/.test(u.protocol)) return;
      var net = '', id = '';
      for (var i = 0; i < NETWORKS.length; i++) { var r = NETWORKS[i][1](u); if (r) { net = NETWORKS[i][0]; id = r.id || ''; break; } }
      var internal = OWN ? host(u) === OWN : !/^https?:\/\//i.test(clean);
      if (!net && (/(^|\.)amazon\.[a-z.]+$/.test(host(u)) || on(u, 'amzn.com')) && AMZ_PRODUCT.test(u.pathname)) { net = 'Amazon (no tag)'; issues.push('Amazon product link with no tag= - it earns no commission'); }
      var check = '';
      if (!net && internal && CLOAK.test(u.pathname)) { net = 'Cloaked redirect'; check = 'Cloaked - open it in a private window and check the page it lands on still carries your ID (this tool does not follow redirects)'; }
      if (!net) { if (html) return; net = 'Not recognised'; }
      if (READABLE[net] && !id) issues.push('No tracking ID found in the link');
      else if (!check && !id && net !== 'Not recognised' && net !== 'Amazon (no tag)') check = net === 'Amazon (short link)' ? 'Short link - open it in a private window to confirm it lands with your tag' : 'ID not readable from the link - open it in a private window to confirm it credits you';
      if (u.protocol === 'http:') issues.push('Uses http:// - switch to https://');
      if (/&amp;/i.test(clean) && !html) issues.push('Contains "&amp;" - copied from HTML source; parameters after it may be lost');
      if (/\s|%20$/.test(clean)) issues.push('Contains a space');
      var seen = {}, dup = [];
      u.searchParams.forEach(function (v, k) { if (seen[k] && dup.indexOf(k) < 0) dup.push(k); seen[k] = 1; });
      dup.forEach(function (k) { issues.push('Parameter "' + k + '" appears twice - the network reads only one'); });
      if (html && it.rel.indexOf('sponsored') < 0 && it.rel.indexOf('nofollow') < 0 && net !== 'Not recognised') issues.push('No rel="sponsored" or rel="nofollow"');
      rows.push({ net: net, id: id, href: u.href, raw: raw, issues: issues, check: check, a: it.a, text: it.text, rel: it.rel });
    });
    // Same network, different IDs on one page = a stale or wrong tag somewhere.
    var ids = {};
    rows.forEach(function (r) { if (r.id && !/^utm_source=/.test(r.id)) (ids[r.net] = ids[r.net] || []).indexOf(r.id) < 0 && ids[r.net].push(r.id); });
    rows.forEach(function (r) { if (r.id && ids[r.net] && ids[r.net].length > 1) r.issues.push('Different ' + r.net + ' ID from other links here (' + ids[r.net].join(' vs ') + ')'); });
    var aff = rows.filter(function (r) { return r.net !== 'Not recognised' && r.net !== 'Invalid URL'; });
    var nets = {}; aff.forEach(function (r) { nets[r.net] = 1; });
    var bad = rows.filter(function (r) { return r.issues.length; }).length;
    var chk = rows.filter(function (r) { return r.check && !r.issues.length; }).length;
    var stray = 0;
    if (html) { var bodyText = doc.body ? doc.body.textContent : ''; stray = (bodyText.match(/https?:\/\/\S+/g) || []).filter(function (x) { return !anchors.some(function (a) { return (a.textContent || '').indexOf(x) >= 0; }); }).length; }
    var norel = html ? aff.filter(function (r) { return r.rel && r.rel.indexOf('sponsored') < 0 && r.rel.indexOf('nofollow') < 0; }).length : null;
    if (!src.trim()) { $('rows').innerHTML = ''; $('res').hidden = true; set('o_v', 'Paste links or page HTML above.'); return; }
    $('res').hidden = false;
    set('o_links', String(aff.length)); set('o_nets', String(Object.keys(nets).length)); set('o_issues', String(bad)); set('o_rel', html ? String(norel) : 'n/a');
    var dtext = '';
    if (html) {
      if (!disclosure) dtext = aff.length ? ' No affiliate disclosure wording found - add one above the first affiliate link.' : '';
      else {
        var first = aff.length && aff[0].a, before = !first || !!(disclosure.node.compareDocumentPosition(first) & Node.DOCUMENT_POSITION_FOLLOWING);
        dtext = before ? ' Disclosure found ("' + disclosure.phrase + '") before the first affiliate link - good.' : ' Disclosure found ("' + disclosure.phrase + '") but only after the first affiliate link - move it up.';
      }
    }
    var pl = function (n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); };
    var head = html ? 'Read as page HTML: scanned ' + pl(total, 'link') + ' inside <a href>.' + (stray ? ' ' + pl(stray, 'raw URL') + ' outside <a href> ' + (stray === 1 ? 'was' : 'were') + ' ignored.' : '') + ' ' : 'Checked ' + pl(total, 'link') + '. ';
    var body;
    if (!total) body = html ? 'No links found.' : 'No links found - paste full URLs starting with https:// or www.';
    else if (!aff.length) body = 'No affiliate links recognised.' + (bad ? ' ' + pl(bad, 'link') + ' still ' + (bad === 1 ? 'has' : 'have') + ' a problem - see the list below.' : '');
    else body = (bad ? pl(bad, 'link') + ' need' + (bad === 1 ? 's' : '') + ' attention - see the list below.' : 'No problems found in the link text.') + (chk ? ' ' + pl(chk, 'link') + ' cannot be confirmed from the text alone - open ' + (chk === 1 ? 'it' : 'them') + ' in a private window.' : '');
    set('o_v', head + body + dtext);
    $('rows').innerHTML = rows.map(function (r, i) {
      var st = r.issues.map(function (x) { return '<span class="pill">' + esc(x) + '</span>'; }).join(' ');
      if (r.check) st += (st ? ' ' : '') + '<span class="pill chk">' + esc(r.check) + '</span>';
      if (!st) st = r.net === 'Not recognised' || r.net === 'Invalid URL' ? '<span class="na">Not an affiliate link we recognise</span>' : '<span class="ok">OK</span>';
      return '<tr><td class="alc-n">' + (i + 1) + '</td><td class="alc-net">' + esc(r.net) + '</td><td class="alc-id"><code>' + esc(r.id || '-') + '</code></td><td class="alc-url">' + esc(r.raw || r.href) + '</td><td class="alc-iss">' + st + '</td></tr>';
    }).join('');
  }
  live(analyze);
  $('s_links').onclick = function (e) { e.preventDefault(); $('src').value = SAMPLE_LINKS; $('src').dispatchEvent(new Event('input', { bubbles: true })); };
  $('s_html').onclick = function (e) { e.preventDefault(); $('own').value = 'mysite.com'; $('src').value = SAMPLE_HTML; $('src').dispatchEvent(new Event('input', { bubbles: true })); };
  $('csv').onclick = function () {
    var q = function (s) { return '"' + String(s).replace(/"/g, '""') + '"'; };
    var out = 'n,network,tracking_id,link,issues,check_by_hand\n' + rows.map(function (r, i) { return [i + 1, q(r.net), q(r.id), q(r.raw || r.href), q(r.issues.join('; ')), q(r.check || '')].join(','); }).join('\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([out], { type: 'text/csv' })); a.download = 'affiliate-links.csv'; a.click();
    if (window.gtag) gtag('event', 'alc_csv', { links: rows.length });
  };
})();
