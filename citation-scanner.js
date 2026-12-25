// CiteReach AI Citation Gap Scanner for /ai-citation-scanner/.
// Live scans POST to the CiteReach API. Sample reports stay in the page so visitors
// can browse verified output even when the backend is private or unreachable.
(function () {
  var SCAN_URL = 'https://citereach.apps.grok.bot/api/scan';
  var LEADS_URL = 'https://citereach.apps.grok.bot/api/leads';
  var APP_URL = 'https://citereach.apps.grok.bot';
  var FREE_CAP = 5;
  var samples = window.GM_CITATION_SAMPLES || [];
  var presets = window.GM_CITATION_PRESETS || [];
  var demos = window.GM_CITATION_DEMOS || [];
  var current = samples[0] || null;
  var scanning = false;
  var used = false;

  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var track = function () {
    if (used) return;
    used = true;
    if (window.gtag) gtag('event', 'tool_use', { tool: 'ai-citation-scanner' });
  };
  var PAGE_URL = 'https://growthmath.io/ai-citation-scanner/';
  var canNativeShare = typeof navigator.share === 'function';

  function shareCopy(kind, report) {
    if (kind === 'scan') {
      var brand = report && report.brandName ? ' for ' + report.brandName : '';
      return 'I just ran a free AI Citation Gap Scan' + brand + ' on CiteReach (growthmath.io/ai-citation-scanner/)';
    }
    return 'Free AI Citation Gap Scanner from CiteReach by GrowthMath';
  }
  function shareBarHtml(kind) {
    var scan = kind === 'scan';
    return '<div class="cite-share" data-share="' + (scan ? 'scan' : 'tool') + '">' +
      '<button class="btn ghost cite-share-btn" type="button" aria-expanded="false" aria-haspopup="true" aria-label="' + (scan ? 'Share this scan' : 'Share this free tool') + '">Share</button>' +
      '<button class="btn ghost cite-share-native" type="button"' + (canNativeShare ? '' : ' hidden') + ' aria-label="Share with your device">Share via device</button>' +
      '<div class="cite-share-menu" hidden role="menu">' +
      '<button type="button" role="menuitem" data-share-act="copy" aria-label="Copy link">Copy Link</button>' +
      '<a role="menuitem" data-share-act="email" href="mailto:?subject=CiteReach%3A%20AI%20Citation%20Gap%20Scanner&amp;body=https%3A%2F%2Fgrowthmath.io%2Fai-citation-scanner%2F" aria-label="Share by email">Email</a>' +
      '<a role="menuitem" data-share-act="x" href="https://twitter.com/intent/tweet?url=https%3A%2F%2Fgrowthmath.io%2Fai-citation-scanner%2F" target="_blank" rel="noopener noreferrer" aria-label="Share on X">X / Twitter</a>' +
      '<a role="menuitem" data-share-act="linkedin" href="https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fgrowthmath.io%2Fai-citation-scanner%2F" target="_blank" rel="noopener noreferrer" aria-label="Share on LinkedIn">LinkedIn</a>' +
      '<a role="menuitem" data-share-act="whatsapp" href="https://wa.me/?text=https%3A%2F%2Fgrowthmath.io%2Fai-citation-scanner%2F" target="_blank" rel="noopener noreferrer" aria-label="Share on WhatsApp">WhatsApp</a>' +
      '</div><span class="cite-share-msg" role="status" aria-live="polite"></span></div>';
  }
  function closeShareMenus(except) {
    document.querySelectorAll('.cite-share').forEach(function (box) {
      if (except && box === except) return;
      var menu = box.querySelector('.cite-share-menu');
      var btn = box.querySelector('.cite-share-btn');
      if (menu) menu.hidden = true;
      if (btn) btn.setAttribute('aria-expanded', 'false');
    });
  }
  function fillShareLinks(box, report) {
    var kind = box.getAttribute('data-share') || 'tool';
    var text = shareCopy(kind, report);
    var email = box.querySelector('[data-share-act="email"]');
    var x = box.querySelector('[data-share-act="x"]');
    var li = box.querySelector('[data-share-act="linkedin"]');
    var wa = box.querySelector('[data-share-act="whatsapp"]');
    if (email) email.href = 'mailto:?subject=' + encodeURIComponent('CiteReach: AI Citation Gap Scanner') + '&body=' + encodeURIComponent(text + '\n\n' + PAGE_URL);
    if (x) x.href = 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(text) + '&url=' + encodeURIComponent(PAGE_URL);
    if (li) li.href = 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(PAGE_URL);
    if (wa) wa.href = 'https://wa.me/?text=' + encodeURIComponent(text + ' ' + PAGE_URL);
  }
  function bindShare(box, report) {
    if (!box || box._bound) {
      if (box) fillShareLinks(box, report);
      return;
    }
    box._bound = true;
    fillShareLinks(box, report);
    var nativeBtn = box.querySelector('.cite-share-native');
    if (nativeBtn) nativeBtn.hidden = !canNativeShare;
    var toggle = box.querySelector('.cite-share-btn');
    var menu = box.querySelector('.cite-share-menu');
    var msg = box.querySelector('.cite-share-msg');
    toggle.onclick = function (e) {
      e.stopPropagation();
      var open = menu.hidden;
      closeShareMenus(box);
      menu.hidden = !open;
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      fillShareLinks(box, report || current);
    };
    box.querySelector('[data-share-act="copy"]').onclick = function () {
      var done = function () {
        msg.textContent = 'Copied!';
        setTimeout(function () { if (msg.textContent === 'Copied!') msg.textContent = ''; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(PAGE_URL).then(done).catch(done);
      else done();
      closeShareMenus();
    };
    if (nativeBtn) nativeBtn.onclick = function () {
      var kind = box.getAttribute('data-share') || 'tool';
      navigator.share({ title: 'CiteReach: AI Citation Gap Scanner', text: shareCopy(kind, report || current), url: PAGE_URL }).catch(function () {});
    };
    menu.addEventListener('click', function (e) { e.stopPropagation(); });
  }
  function bindAllShares(report) {
    document.querySelectorAll('.cite-share').forEach(function (box) { bindShare(box, report); });
  }

  function csvCell(value) { return '"' + String(value == null ? '' : value).replace(/"/g, '""') + '"'; }
  function reportToCsv(report) {
    var header = ['title', 'url', 'publisher', 'competitors_found', 'brand_mentions', 'contact_email', 'contact_url', 'pitch'];
    var rows = (report.gaps || []).map(function (gap) {
      return [gap.title, gap.url, gap.publisher, (gap.competitorsFound || []).join('; '), String(gap.brandMentions || 0), (gap.contact && gap.contact.email) || '', (gap.contact && gap.contact.contactUrl) || '', gap.pitch || ''].map(csvCell).join(',');
    });
    return [header.join(','), rows.join('\n')].filter(Boolean).join('\n');
  }
  function reportToMarkdown(report) {
    var b = report.breakdown || {};
    var lines = [
      '# ' + report.brandName + ' citation gap report', '',
      '- Domain: ' + report.domain,
      '- Buyer query: ' + report.query,
      '- Competitors: ' + (report.competitors || []).join(', '),
      '- Verified gaps: ' + report.verifiedGapCount,
      '- Pages checked: ' + report.pagesChecked,
      '- Already mention brand: ' + ((b.alreadyMentioned || []).length),
      '- No named competitors or off-topic: ' + ((b.noCompetitors || []).length),
      '- Blocked or unreachable: ' + ((b.blocked || []).length),
      '- Checked at: ' + report.checkedAt, '',
    ];
    if ((b.alreadyMentioned || []).length) {
      lines.push('## Already mentions your brand', '');
      b.alreadyMentioned.forEach(function (page) { lines.push('- ' + page.publisher + ': ' + page.title + ' (' + page.url + ')'); });
      lines.push('');
    }
    (report.gaps || []).forEach(function (gap) {
      lines.push('## ' + gap.title, '', '- URL: ' + gap.url, '- Competitors cited: ' + (gap.competitorsFound || []).join(', '), '- Brand mentions: ' + gap.brandMentions, '- Contact: ' + ((gap.contact && (gap.contact.email || gap.contact.contactUrl)) || 'None found'), '', gap.pitch || '', '');
    });
    return lines.join('\n');
  }
  function downloadText(filename, contents, type) {
    var blob = new Blob([contents], { type: type });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  }

  function contactHtml(gap) {
    var c = gap.contact || {};
    var bits = [];
    if (c.email) bits.push('<a href="mailto:' + esc(c.email) + '">' + esc(c.email) + '</a>');
    if (c.contactUrl) bits.push('<a href="' + esc(c.contactUrl) + '" rel="noopener noreferrer" target="_blank">' + esc(c.label || 'Editorial contact') + '</a>');
    if (!bits.length) bits.push('<span class="muted">' + esc(c.label || 'No public contact found') + '</span>');
    return bits.join('<br>');
  }

  function gapRows(gaps) {
    return (gaps || []).map(function (gap, i) {
      return '<tr>' +
        '<td class="cite-page"><a href="' + esc(gap.url) + '" rel="noopener noreferrer" target="_blank">' + esc(gap.title) + '</a><div class="cite-url">' + esc(gap.publisher || gap.url) + '</div></td>' +
        '<td>' + esc((gap.competitorsFound || []).join(', ')) + '</td>' +
        '<td class="cite-contact">' + contactHtml(gap) + '</td>' +
        '<td><button class="btn ghost cite-copy" type="button" data-pitch="' + i + '">Copy 3-sentence pitch</button></td>' +
        '</tr>';
    }).join('');
  }

  function breakdownList(title, pages) {
    pages = pages || [];
    if (!pages.length) return '<div class="cite-break"><b>' + esc(title) + '</b><p class="small muted">None in this scan.</p></div>';
    return '<div class="cite-break"><b>' + esc(title) + ' (' + pages.length + ')</b><ul>' + pages.map(function (p) {
      return '<li><a href="' + esc(p.url) + '" rel="noopener noreferrer" target="_blank">' + esc(p.title || p.url) + '</a><span class="small muted"> - ' + esc(p.reason || '') + '</span></li>';
    }).join('') + '</ul></div>';
  }

  function renderReport(report, mountId) {
    var mount = $(mountId);
    if (!mount || !report) return;
    current = report;
    var shown = (report.gaps || []).slice(0, FREE_CAP);
    var extra = Math.max(0, (report.verifiedGapCount || shown.length) - shown.length);
    var held = report.truncated || extra > 0;
    var b = report.breakdown;
    var html = '';
    html += gapScoreHtml(report);
    html += '<div class="cite-report-head"><div><h3>' + esc(report.brandName) + ' · ' + esc(String(report.verifiedGapCount || shown.length)) + ' verified gap' + ((report.verifiedGapCount || shown.length) === 1 ? '' : 's') + '</h3>';
    html += '<p class="small muted">Query “' + esc(report.query) + '” · ' + esc(String(report.pagesChecked || 0)) + ' pages checked · ' + esc(report.searchSource || '') + '</p></div>';
    html += '<div class="cite-actions">' + shareBarHtml('scan') + '<button class="btn ghost" type="button" data-export="csv">Export CSV</button> <button class="btn ghost" type="button" data-export="md">Export Markdown</button></div></div>';
    if (report.sampleNote) html += '<p class="small muted">' + esc(report.sampleNote) + '</p>';
    if (report.queryHint) html += '<p class="cite-note">' + esc(report.queryHint) + '</p>';
    if (report.message && report.message !== report.queryHint) html += '<p class="cite-note">' + esc(report.message) + '</p>';
    if (shown.length) {
      html += '<div class="tscroll"><table class="res-table cite-table"><thead><tr><th>Page title + link</th><th>Competitors cited</th><th>Public contact / editorial link</th><th>Pitch</th></tr></thead><tbody>' + gapRows(shown) + '</tbody></table></div>';
    } else {
      html += '<p class="cite-note">No verified gap pages to show for this scan.</p>';
    }
    if (b) {
      html += '<div class="cite-pills"><span>' + ((b.alreadyMentioned || []).length) + ' already mention ' + esc(report.brandName) + '</span><span>' + ((b.noCompetitors || []).length) + ' no named competitors / off-topic</span><span>' + ((b.blocked || []).length) + ' blocked / unreachable</span></div>';
      html += '<details class="cite-checked"' + (shown.length ? '' : ' open') + '><summary>What the scanner checked</summary><div class="cite-breaks">' +
        breakdownList('Already mentions ' + report.brandName, b.alreadyMentioned) +
        breakdownList('No named competitors / off-topic', b.noCompetitors) +
        breakdownList('Blocked / unreachable', b.blocked) +
        '</div></details>';
    }
    if (report.kind === 'live' && (report.suggestedQueries || []).length) {
      html += '<div class="cite-alts"><p class="small"><b>Try an alternate query</b></p><div class="cite-chips">' + report.suggestedQueries.map(function (q) {
        return '<button class="btn ghost cite-alt" type="button" data-query="' + esc(q) + '">' + esc(q) + '</button>';
      }).join('') + '</div></div>';
    }
    if (held) {
      html += '<div class="cite-cap"><p><b>Free scans show the first ' + FREE_CAP + ' verified gaps.</b> ' + extra + ' more verified gap' + (extra === 1 ? ' was' : 's were') + ' found and held back.</p>';
      html += '<button class="btn" type="button" data-lead="report">Get full report</button> <button class="btn ghost" type="button" data-lead="pilot">Book $299 Pilot</button></div>';
    } else if (report.kind === 'live') {
      html += '<div class="cite-cap"><p>Want the remaining pages checked and outreach drafted for you?</p><button class="btn" type="button" data-lead="report">Get full report</button> <button class="btn ghost" type="button" data-lead="pilot">Book $299 Pilot</button></div>';
    }
    mount.innerHTML = html;
    mount.hidden = false;
    bindAllShares(report);
    requestAnimationFrame(function () {
      mount.querySelectorAll('.cite-meter i').forEach(function (bar) {
        var w = bar.getAttribute('data-width') || '0';
        bar.style.width = w + '%';
      });
    });
    mount.querySelectorAll('[data-pitch]').forEach(function (btn) {
      btn.onclick = function () {
        var gap = shown[Number(btn.getAttribute('data-pitch'))];
        if (gap) copyText(gap.pitch, btn);
      };
    });
    mount.querySelectorAll('[data-export]').forEach(function (btn) {
      btn.onclick = function () {
        var stamp = String(report.brandName || 'scan').toLowerCase().replace(/[^a-z0-9]+/g, '-');
        if (btn.getAttribute('data-export') === 'csv') downloadText(stamp + '-citation-gaps.csv', reportToCsv(report), 'text/csv');
        else downloadText(stamp + '-citation-gaps.md', reportToMarkdown(report), 'text/markdown');
      };
    });
    mount.querySelectorAll('[data-lead]').forEach(function (btn) {
      btn.onclick = function () { openLead(btn.getAttribute('data-lead')); };
    });
    mount.querySelectorAll('[data-query]').forEach(function (btn) {
      btn.onclick = function () {
        $('query').value = btn.getAttribute('data-query');
        runScan();
      };
    });
  }

  function showFallback(message) {
    var box = $('scan-fallback');
    box.hidden = false;
    box.innerHTML = '<p>' + esc(message) + '</p><p>You can still browse the verified sample reports below, or open the CiteReach app directly.</p><p><a class="btn" href="' + APP_URL + '" rel="noopener" target="_blank">Open CiteReach</a></p>';
  }

  function gapScoreHtml(report) {
    var gaps = Number(report.verifiedGapCount || (report.gaps || []).length || 0);
    var checked = Number(report.pagesChecked || 0);
    var pct = checked ? Math.round((gaps / checked) * 100) : 0;
    var compMentions = (report.gaps || []).reduce(function (n, g) { return n + ((g.competitorsFound || []).length); }, 0);
    var brandMentions = (report.gaps || []).reduce(function (n, g) { return n + (Number(g.brandMentions) || 0); }, 0);
    var mentioned = report.breakdown && report.breakdown.alreadyMentioned ? report.breakdown.alreadyMentioned.length : 0;
    return '<div class="cite-score"><div><span class="cite-score-badge">Gap Score ' + pct + '</span><p>' +
      gaps + ' gap pages found vs ' + checked + ' checked. Competitor mentions on gap pages: ' + compMentions +
      '. Your brand mentions on gap pages: ' + brandMentions +
      (mentioned ? '. Pages that already mention you: ' + mentioned : '') +
      '.</p></div><div class="cite-meter" role="meter" aria-label="Gap score" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><i data-width="' + pct + '"></i></div></div>';
  }

  function setScanStep(step, message, done) {
    var box = $('scan-steps');
    if (!box) return;
    if (!step && !message) { box.hidden = true; return; }
    box.hidden = false;
    box.querySelectorAll('li').forEach(function (li) {
      var n = Number(li.getAttribute('data-step'));
      li.classList.toggle('on', !done && n === step);
      li.classList.toggle('done', done || n < step);
    });
    if ($('scan-step-msg')) $('scan-step-msg').textContent = message || '';
  }

  function setProgress(lines) {
    var el = $('scan-progress');
    if (!lines || !lines.length) {
      el.hidden = true;
      el.innerHTML = '';
      setScanStep(0, '', false);
      return;
    }
    el.hidden = true;
    el.innerHTML = '';
  }

  function stageToStep(stage) {
    if (stage === 'verify') return 3;
    if (stage === 'fetch') return 2;
    return 1;
  }

  function readForm() {
    var domain = $('domain').value.trim();
    var brandName = $('brand').value.trim() || brandFromDomain(domain);
    return {
      brandName: brandName,
      domain: domain,
      query: $('query').value.trim(),
      competitors: $('competitors').value.split(/[,|\n]/).map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 3),
    };
  }
  function scanPayload() {
    var form = readForm();
    var payload = { domain: form.domain };
    if (form.brandName) payload.brandName = form.brandName;
    if (form.query) payload.query = form.query;
    if (form.competitors.length) payload.competitors = form.competitors;
    return payload;
  }

  function fillPreset(p) {
    $('brand').value = p.brandName;
    $('domain').value = p.domain;
    $('competitors').value = p.competitors;
    $('query').value = p.query;
    updateQueryHint();
  }

  function looksLikeOwnBrand(query, brandName, domain) {
    if (/\b(vs\.?|versus|alternatives?|comparison|compare)\b/i.test(query)) return false;
    var q = query.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, '');
    if (!q) return false;
    var brand = brandName.trim().toLowerCase();
    var host = domain.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0];
    var bare = host.split('.')[0] || '';
    if (host && (q === host || q.indexOf(host) !== -1)) return true;
    if (brand && (q === brand || (brand.length >= 3 && q.indexOf(brand) !== -1))) return true;
    if (bare.length >= 3 && (q === bare || q.indexOf(bare) !== -1)) return true;
    return false;
  }

  function updateQueryHint() {
    var hint = $('query-live-hint');
    var form = readForm();
    if (form.query && looksLikeOwnBrand(form.query, form.brandName, form.domain)) {
      hint.hidden = false;
      hint.textContent = "Looks like you entered your own domain or brand. Type a buyer search such as 'Surfer SEO alternatives', not your own domain.";
    } else {
      hint.hidden = true;
      hint.textContent = '';
    }
  }

  async function runScan(queryOverride) {
    if (scanning) return;
    track();
    $('scan-fallback').hidden = true;
    $('live-report').hidden = true;
    $('scan-error').hidden = true;
    if (queryOverride) $('query').value = queryOverride;
    var form = readForm();
    if (!form.domain) {
      $('scan-error').hidden = false;
      $('scan-error').textContent = 'Paste your website to find missing pages.';
      $('domain').focus();
      return;
    }
    if (!$('brand').value.trim()) $('brand').value = form.brandName;
    var preset = findDemo(form.domain);
    if (preset && (!form.query || form.competitors.length < 2)) {
      if (!form.query) $('query').value = preset.query;
      if (form.competitors.length < 2) $('competitors').value = preset.competitors;
      if (!$('brand').value.trim()) $('brand').value = preset.brandName;
      form = readForm();
    }
    var input = scanPayload();
    scanning = true;
    $('scan-btn').disabled = true;
    $('scan-btn').textContent = 'Finding missing pages…';
    var progress = ['Starting live scan…'];
    setProgress(progress);
    setScanStep(1, 'Searching live buyer comparison pages', false);
    try {
      var response = await fetch(SCAN_URL, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(input),
      });
      var ctype = (response.headers.get('content-type') || '').toLowerCase();
      if (!response.ok) {
        var payload = null;
        try { payload = await response.json(); } catch (e) { payload = null; }
        if (response.status === 401 || (payload && payload.error === 'sign_in_required')) {
          throw Object.assign(new Error('The live scanner is not publicly reachable yet. The CiteReach backend is still private, so this page cannot finish a live scan from here.'), { fallback: true });
        }
        var apiError = (payload && payload.error) || 'The scan could not start.';
        if (/competitor|buyer query|brand name/i.test(apiError) && $('scan-more')) $('scan-more').open = true;
        throw new Error(apiError);
      }
      if (ctype.indexOf('text/html') !== -1) {
        throw Object.assign(new Error('The live scanner returned a sign-in page instead of scan results. The CiteReach backend is still private.'), { fallback: true });
      }
      if (!response.body) throw new Error('The scan returned no progress stream.');
      var reader = response.body.getReader();
      var decoder = new TextDecoder();
      var buffer = '';
      var report = null;
      while (true) {
        var chunk = await reader.read();
        if (chunk.done) break;
        buffer += decoder.decode(chunk.value, { stream: true });
        var lines = buffer.split('\n');
        buffer = lines.pop() || '';
        for (var i = 0; i < lines.length; i++) {
          var line = lines[i].trim();
          if (!line) continue;
          var event;
          try { event = JSON.parse(line); } catch (e) { continue; }
          if (event.type === 'progress') {
            progress = progress[progress.length - 1] === event.message ? progress : progress.concat([event.message]).slice(-6);
            setProgress(progress);
            setScanStep(stageToStep(event.stage), event.message, false);
          } else if (event.type === 'result') {
            report = event.report;
            progress = progress.concat(['Scan complete.']);
            setProgress(progress);
            setScanStep(3, 'Scan complete.', true);
          } else if (event.type === 'error') {
            throw new Error(event.message || 'The scan stopped before it could finish.');
          }
        }
      }
      if (!report) throw new Error('The scan finished without a report.');
      if ((report.gaps || []).length > FREE_CAP) {
        report.verifiedGapCount = report.verifiedGapCount || report.gaps.length;
        report.truncated = true;
        report.gaps = report.gaps.slice(0, FREE_CAP);
      }
      renderReport(report, 'live-report');
      $('live-report').scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) {
      setProgress([]);
      var msg = err && err.message ? err.message : 'The live scan failed.';
      if (err && (err.fallback || err.name === 'TypeError')) {
        showFallback(msg.indexOf('Failed to fetch') !== -1 || err.name === 'TypeError'
          ? 'The live scan could not reach CiteReach. This usually means a network error, a blocked request, or that the backend is still private.'
          : msg);
      } else {
        $('scan-error').hidden = false;
        $('scan-error').textContent = msg;
      }
    } finally {
      scanning = false;
      $('scan-btn').disabled = false;
      $('scan-btn').textContent = 'Find Missing Pages';
    }
  }

  function openLead(intent) {
    $('lead-box').hidden = false;
    $('lead-intent').value = intent || 'report';
    $('lead-title').textContent = intent === 'pilot' ? 'Book the $299 Pilot' : 'Get the full report';
    if (!$('lead-domain').value) $('lead-domain').value = $('domain').value;
    $('lead-box').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function renderSamples(id) {
    var report = samples.filter(function (s) { return s.id === id; })[0] || samples[0];
    if (!report) return;
    document.querySelectorAll('.cite-tab').forEach(function (btn) {
      btn.classList.toggle('on', btn.getAttribute('data-sample') === report.id);
    });
    renderReport(report, 'sample-report');
  }

  // Wire UI
  presets.forEach(function (p) {
    var btn = document.querySelector('[data-preset="' + p.id + '"]');
    if (btn) btn.onclick = function () { fillPreset(p); };
  });
  demos.forEach(function (d) {
    var btn = document.querySelector('[data-demo="' + d.id + '"]');
    if (btn) btn.onclick = function () { fillPreset(d); runScan(); };
  });
  $('scan-form').addEventListener('submit', function (e) { e.preventDefault(); runScan(); });
  ['brand', 'domain', 'query', 'competitors'].forEach(function (id) {
    if ($(id)) $(id).addEventListener('input', updateQueryHint);
  });
  document.querySelectorAll('.cite-tab').forEach(function (btn) {
    btn.onclick = function () { renderSamples(btn.getAttribute('data-sample')); };
  });
  $('lead-form').addEventListener('submit', async function (e) {
    e.preventDefault();
    var msg = $('lead-msg');
    var btn = $('lead-send');
    btn.disabled = true;
    msg.textContent = 'Sending…';
    try {
      var response = await fetch(LEADS_URL, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: $('lead-name').value,
          email: $('lead-email').value,
          domain: $('lead-domain').value,
          notes: $('lead-notes').value,
          intent: $('lead-intent').value,
        }),
      });
      var payload = null;
      try { payload = await response.json(); } catch (err) { payload = null; }
      if (!response.ok) {
        if (response.status === 401 || (payload && payload.error === 'sign_in_required')) {
          throw new Error('The request form cannot reach CiteReach while the backend is private. Email hello@growthmath.io and we will follow up.');
        }
        throw new Error((payload && payload.error) || 'Could not save the request.');
      }
      msg.textContent = (payload && payload.message) || 'Received. We stored your request and will follow up at the work email you entered.';
      $('lead-form').reset();
    } catch (err) {
      msg.textContent = err && err.message ? err.message : 'Could not save the request. Email hello@growthmath.io.';
    } finally {
      btn.disabled = false;
    }
  });

  function brandFromDomain(domain) {
    var host = String(domain || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0];
    var bare = host.split('.')[0] || '';
    return bare ? bare.charAt(0).toUpperCase() + bare.slice(1) : '';
  }
  function findDemo(domain) {
    var host = String(domain || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0];
    return demos.concat(presets).filter(function (d) { return d.domain === host; })[0] || null;
  }
  function applyQueryParams() {
    var q = new URLSearchParams(location.search);
    if (![...q.keys()].length) return;
    var domain = (q.get('domain') || '').trim();
    var competitors = (q.get('competitors') || '').trim();
    var query = (q.get('query') || '').trim();
    var brand = (q.get('brand') || '').trim();
    var autorun = q.get('autorun') === '1';
    var preset = findDemo(domain);
    if (preset) fillPreset(preset);
    if (domain) $('domain').value = domain;
    if (brand) $('brand').value = brand;
    else if (domain && !$('brand').value) $('brand').value = brandFromDomain(domain);
    if (competitors) $('competitors').value = competitors;
    if (query) $('query').value = query;
    updateQueryHint();
    if (!autorun) return;
    var form = readForm();
    if (form.domain) {
      runScan();
      return;
    }
    $('domain').focus();
  }

  document.addEventListener('click', function () { closeShareMenus(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeShareMenus(); });
  bindAllShares(samples[0] || null);
  renderSamples(samples[0] && samples[0].id);
  updateQueryHint();
  applyQueryParams();
})();
