/* LocalSeoScan business module: local SEO on-page audit from pasted HTML.
   Flow: paste a target page URL + its HTML -> run on-page checks in the browser
   (title, meta description, headings, image alt, canonical, structured data) ->
   BYOK improvement priorities -> export a client-ready audit report.
   v1 audits the HTML you paste: it does not crawl sites or fetch pages for you.
   Factory module contract: MODULE = { id, title, order, init(ctx), render(el) }.
   Audit and AI limits are soft (localStorage, resettable by clearing storage). */
import { makeLimit } from './limit.js';

export const MODULE = {
  id: 'localseoscan',
  title: 'Audits',
  order: 70,
  async init(ctx) {
    const api = makeLocalSeoScan(ctx.config, ctx);
    ctx.localseoscan = api;
    return api;
  },
  render(el) { el.__api.render(el); }
};

export function makeLocalSeoScan(config, ctx) {
  const cfg = config || {};
  const auditLimit = makeLimit({ prefix: cfg.limitPrefix || 'localseoscan_audit_', max: cfg.auditMax || 3 });
  const aiLimit = (ctx && ctx.limit) || makeLimit({ prefix: 'localseoscan_ai_', max: 20 });

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function nowIso() { return new Date().toISOString(); }
  function count(re, text) { const m = String(text || '').match(re); return m ? m.length : 0; }
  function stripTags(s) { return String(s || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(); }

  /* ---------- pure on-page audit (Node-testable) ---------- */

  function auditHtml(html, url, keywords) {
    const text = String(html || '');
    const checks = [];

    const titleM = text.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const title = titleM ? stripTags(titleM[1]) : '';
    const titleLen = title.length;
    if (!title) checks.push({ id: 'title', label: 'Title tag', status: 'fail', detail: 'No <title> tag found.' });
    else if (titleLen >= 10 && titleLen <= 60) checks.push({ id: 'title', label: 'Title tag', status: 'pass', detail: titleLen + ' chars: ' + title.slice(0, 60) });
    else checks.push({ id: 'title', label: 'Title tag', status: 'warn', detail: titleLen + ' chars (recommend 10-60): ' + title.slice(0, 60) });

    const metaM = text.match(/<meta[^>]+name=["']description["'][^>]*>/i) || text.match(/<meta[^>]+content=["'][^"']+["'][^>]*name=["']description["']>/i);
    const metaContent = (text.match(/<meta[^>]+name=["']description["'][^>]*content=["']([^"']*)["']/i) || [])[1] || '';
    if (!metaM) checks.push({ id: 'meta', label: 'Meta description', status: 'fail', detail: 'No meta description found.' });
    else if (metaContent.length >= 70 && metaContent.length <= 160) checks.push({ id: 'meta', label: 'Meta description', status: 'pass', detail: metaContent.length + ' chars.' });
    else checks.push({ id: 'meta', label: 'Meta description', status: 'warn', detail: metaContent.length + ' chars (recommend 70-160).' });

    const h1 = count(/<h1[\s>]/gi, text);
    if (h1 === 1) checks.push({ id: 'h1', label: 'H1 heading', status: 'pass', detail: 'One H1 found.' });
    else if (h1 === 0) checks.push({ id: 'h1', label: 'H1 heading', status: 'warn', detail: 'No H1 found.' });
    else checks.push({ id: 'h1', label: 'H1 heading', status: 'warn', detail: h1 + ' H1s found (recommend one).' });

    const imgs = count(/<img[\s>]/gi, text);
    const noAlt = count(/<img(?![^>]*\balt=)[^>]*>/gi, text);
    if (imgs === 0) checks.push({ id: 'alt', label: 'Image alt text', status: 'pass', detail: 'No images to check.' });
    else if (noAlt === 0) checks.push({ id: 'alt', label: 'Image alt text', status: 'pass', detail: 'All ' + imgs + ' images have alt text.' });
    else checks.push({ id: 'alt', label: 'Image alt text', status: 'warn', detail: noAlt + ' of ' + imgs + ' images missing alt text.' });

    const canonical = /<link[^>]+rel=["']canonical["'][^>]*>/i.test(text);
    checks.push(canonical
      ? { id: 'canonical', label: 'Canonical tag', status: 'pass', detail: 'Canonical present.' }
      : { id: 'canonical', label: 'Canonical tag', status: 'warn', detail: 'No canonical tag (may be fine for a single page).' });

    const ld = count(/<script[^>]+type=["']application\/ld\+json["'][^>]*>/gi, text);
    checks.push(ld > 0
      ? { id: 'ld', label: 'Structured data', status: 'pass', detail: ld + ' JSON-LD block(s) found.' }
      : { id: 'ld', label: 'Structured data', status: 'warn', detail: 'No structured data (JSON-LD) found.' });

    const kw = String(keywords || '').split(/[,\n]/).map((k) => k.trim().toLowerCase()).filter(Boolean);
    const titleLower = title.toLowerCase();
    const missing = kw.filter((k) => !titleLower.includes(k));
    if (!kw.length) checks.push({ id: 'kw', label: 'Keyword in title', status: 'pass', detail: 'No keywords provided.' });
    else if (missing.length === 0) checks.push({ id: 'kw', label: 'Keyword in title', status: 'pass', detail: 'All ' + kw.length + ' keyword(s) present in title.' });
    else checks.push({ id: 'kw', label: 'Keyword in title', status: 'warn', detail: 'Missing from title: ' + missing.join(', ') });

    const passCount = checks.filter((c) => c.status === 'pass').length;
    const warnCount = checks.filter((c) => c.status === 'warn').length;
    const failCount = checks.filter((c) => c.status === 'fail').length;
    const score = checks.length ? Math.round((passCount / checks.length) * 100) : 0;

    return {
      url: String(url || '').trim(),
      title,
      score,
      passCount, warnCount, failCount,
      checks,
      keywords: kw,
      updatedAt: nowIso()
    };
  }

  function buildReport(audit, fixes) {
    const lines = [];
    lines.push('# Local SEO audit — ' + (audit.url || 'page'));
    lines.push('');
    lines.push('Score: ' + audit.score + '/100 (' + audit.passCount + ' pass, ' + audit.warnCount + ' warn, ' + audit.failCount + ' fail).');
    lines.push('');
    lines.push('## Checks');
    lines.push('');
    lines.push('| Check | Status | Detail |');
    lines.push('|-------|--------|--------|');
    for (const c of audit.checks) lines.push('| ' + c.label + ' | ' + c.status + ' | ' + c.detail + ' |');
    if (fixes && fixes.length) {
      lines.push('');
      lines.push('## AI improvement priorities');
      lines.push('');
      lines.push('| Priority | Fix | Why | Effort |');
      lines.push('|----------|-----|-----|--------|');
      for (const f of fixes) lines.push('| ' + (f.priority || 'medium') + ' | ' + (f.what || '') + ' | ' + (f.why || '') + ' | ' + (f.effort || '') + ' |');
    }
    lines.push('');
    lines.push('Audited locally with LocalSeoScan. Not a full-site crawl.');
    return lines.join('\n');
  }

  function download(name, content, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function list() {
    const rows = await ctx.db.getAll('audits');
    return rows.sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
  }

  async function saveAudit(audit) {
    if (Number(auditLimit.remaining()) <= 0) {
      return { ok: false, error: 'Audit limit reached for this month (up to ' + auditLimit.max + '). Pro removes the limit \u2014 coming soon.' };
    }
    const row = {
      url: audit.url,
      title: audit.title,
      score: audit.score,
      passCount: audit.passCount,
      warnCount: audit.warnCount,
      failCount: audit.failCount,
      status: audit.score >= 80 ? 'good' : audit.score >= 50 ? 'needs work' : 'poor',
      checks: audit.checks,
      fixes: audit.fixes || [],
      keywords: audit.keywords || [],
      updatedAt: nowIso()
    };
    const id = await ctx.db.add('audits', row);
    auditLimit.recordUsage();
    return { ok: true, id };
  }

  async function removeAudit(id) { return ctx.db.remove('audits', id); }

  async function suggestFixes(audit, opts) {
    opts = opts || {};
    if (!ctx.pro.isPro() && !aiLimit.canUse()) {
      return { ok: false, error: 'AI limit reached for this month (up to ' + aiLimit.max + '). Pro removes the limit \u2014 coming soon.' };
    }
    const summary = 'Page: ' + (audit.url || '') + '\nScore: ' + audit.score + '/100\n' +
      audit.checks.map((c) => '- ' + c.label + ': ' + c.status + ' (' + c.detail + ')').join('\n');
    if (opts.mock) {
      aiLimit.recordUsage();
      return { ok: true, data: { fixes: [
        { priority: 'high', what: 'Write a unique title tag under 60 characters', why: 'Title is missing or generic', effort: '10 min' },
        { priority: 'medium', what: 'Add alt text to images', why: 'Some images are missing descriptive alt text', effort: '15 min' }
      ] } };
    }
    const key = (ctx.settings && ctx.settings.getKey()) || '';
    const r = await ctx.gemini.extract(summary, { apiKey: key, provider: 'gemini' });
    if (!r.ok) return r;
    const fixes = Array.isArray(r.data && r.data.fixes) ? r.data.fixes : [];
    if (!fixes.length) return { ok: false, error: 'No improvement priorities were returned. Try again.' };
    aiLimit.recordUsage();
    return { ok: true, data: { fixes } };
  }

  /* ---------- UI ---------- */

  function render(el) {
    el.innerHTML =
      '<div class="panel narrow">' +
        '<h2>Local SEO audit</h2>' +
        '<div class="row between"><p class="muted small" data-x="limits"></p>' +
        '<button class="ghost" data-x="upgrade">Upgrade to Pro ($20) \u2014 coming soon</button></div>' +
      '</div>' +
      '<div class="panel narrow add-form">' +
        '<h3>New audit</h3>' +
        '<div class="grid2">' +
          '<label><span>Page URL</span><input data-x="url" placeholder="https://example.com/" /></label>' +
          '<label><span>Target keywords (comma-separated)</span><input data-x="kw" placeholder="plumber, water heater repair" /></label>' +
        '</div>' +
        '<label><span>Page HTML</span><textarea data-x="html" rows="6" placeholder="Paste the page HTML you want to audit\u2026"></textarea></label>' +
        '<div class="row"><button class="primary" data-x="audit">Run on-page audit</button>' +
        '<button class="ghost" data-x="export">Export report (Markdown)</button></div>' +
        '<p class="muted small" data-x="status"></p>' +
      '</div>' +
      '<div class="panel narrow"><h3>Audit history</h3><div data-x="list"></div></div>';

    const q = (x) => el.querySelector('[data-x="' + x + '"]');
    const upgradeBtn = el.querySelector('[data-x="upgrade"]');
    if (upgradeBtn) upgradeBtn.addEventListener('click', () => ctx.pro && ctx.pro.openCheckout());
    let lastAudit = null;

    const renderLimits = () => {
      q('limits').textContent = 'Free limits this month \u2014 audits: ' + auditLimit.remaining() + '/' + auditLimit.max +
        ' \u00b7 AI: ' + aiLimit.remaining() + '/' + aiLimit.max + '.';
    };

    const renderList = async () => {
      const rows = await list();
      const box = q('list');
      if (!rows.length) { box.innerHTML = '<p class="empty">No audits yet. Paste a page HTML above and run the audit.</p>'; return; }
      box.innerHTML = rows.map((r) => {
        const fixes = r.fixes || [];
        return '<div class="add-form" data-audit="' + r.id + '">' +
          '<div class="row between"><h3>' + esc(r.title || r.url) + '</h3>' +
          '<span class="chip">' + r.score + '/100</span></div>' +
          '<p class="muted small">' + esc(r.url) + ' \u00b7 ' + r.passCount + ' pass / ' + r.warnCount + ' warn / ' + r.failCount + ' fail</p>' +
          '<div class="table-wrap"><table class="mini"><thead><tr><th>Check</th><th>Status</th><th>Detail</th></tr></thead><tbody>' +
          (r.checks || []).map((c) => '<tr><td>' + esc(c.label) + '</td><td>' + c.status + '</td><td>' + esc(c.detail) + '</td></tr>').join('') +
          '</tbody></table></div>' +
          (fixes.length ? '<p class="muted small">AI fixes: ' + fixes.map((f) => esc(f.what)).join('; ') + '</p>' : '') +
          '<div class="row"><button class="ghost" data-md="' + r.id + '">Export MD</button>' +
          '<button class="ghost" data-del="' + r.id + '">Delete</button></div>' +
          '</div>';
      }).join('');
      box.querySelectorAll('[data-md]').forEach((b) => b.addEventListener('click', () => {
        const row = rows.find((r) => r.id === Number(b.dataset.md));
        if (row) download('localseoscan-audit-' + row.id + '.md', buildReport(row, row.fixes), 'text/markdown');
      }));
      box.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', async () => {
        if (!confirm('Delete this audit?')) return;
        await removeAudit(Number(b.dataset.del));
        renderList();
      }));
    };

    q('audit').addEventListener('click', async () => {
      const html = String(q('html').value || '').trim();
      const url = String(q('url').value || '').trim();
      const status = q('status');
      if (!html) { status.textContent = 'Paste the page HTML first.'; return; }
      status.textContent = 'Running on-page checks\u2026';
      const audit = auditHtml(html, url, q('kw').value);
      lastAudit = audit;
      const fixes = audit.failCount ? [] : [];
      audit.fixes = fixes;
      const res = await saveAudit(audit);
      status.textContent = 'Audit done \u2014 score ' + audit.score + '/100 (' + (res.ok ? 'saved' : res.error) + ').';
      renderLimits();
      renderList();
    });

    q('export').addEventListener('click', async () => {
      if (!lastAudit) { q('status').textContent = 'Run an audit first.'; return; }
      download('localseoscan-audit.md', buildReport(lastAudit, lastAudit.fixes || []), 'text/markdown');
      q('status').textContent = 'Audit report exported.';
    });

    renderLimits();
    renderList();
  }

  return { auditHtml, buildReport, saveAudit, removeAudit, suggestFixes, list, render };
}
