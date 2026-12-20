// بوصلة – فحص سلامة الموقع الحقيقي بعد كل نشر (بيشتغل على GitHub Actions من health.yml)
// 1) يستنى لحد ما الموقع يبقى على نفس النسخة اللي اتنشرت
// 2) يفحص الكود والصفحات (site-check.js)
// 3) ينزّل كل ملف من الموقع ويقارن بصمته بالنسخة اللي في GitHub (ملف ناقص/قديم/بايظ)
// 4) يفتح الصفحات في كروم من غير نت للسيرفر ويمسك أي خطأ كود
// 5) يبعت النتيجة لـ Supabase (app_health_report) – والسيرفر يبعت لعبده إشعار ntfy لو فيه مشكلة
// متغيرات: SITE (لينك الموقع)، REPO_DIR (النسخة)، DEPLOY (نتيجة النشر)، CHROME (مسار كروم)، DRY=1 (من غير ما يبعت)
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { execFileSync } = require('child_process');
const SITE = (process.env.SITE || 'https://abdouabady.github.io/obour_map/').replace(/\/?$/, '/');
const DIR = path.resolve(process.env.REPO_DIR || '.');
const problems = [], notes = [];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const sha1 = b => crypto.createHash('sha1').update(b).digest('hex');

async function get(url, tries = 3) {
  let last;
  for (let i = 0; i < tries; i++) {
    try {
      const c = new AbortController(); const t = setTimeout(() => c.abort(), 30000);
      const r = await fetch(url + (url.includes('?') ? '&' : '?') + 'hc=' + Date.now(), { signal: c.signal, cache: 'no-store' });
      const b = Buffer.from(await r.arrayBuffer()); clearTimeout(t);
      if (r.status === 200) return { status: 200, body: b };
      last = { status: r.status, body: b };
    } catch (e) { last = { status: 'ERR ' + (e.name || e) }; }
    await sleep(2000 * (i + 1));
  }
  return last;
}

function listFiles() {
  const out = execFileSync('git', ['ls-files'], { cwd: DIR, encoding: 'utf8' }).split('\n').filter(Boolean);
  return out.filter(f => !/^(\.github\/|app-android\/|ci\/)/.test(f) && !['README.md', '.gitignore', '.atlas-build.json', '_headers', '.nojekyll'].includes(f));
}

async function main() {
  const api = fs.readFileSync(path.join(DIR, 'api.js'), 'utf8');
  const cfg = JSON.parse(api.match(/BOUSLA_API\s*=\s*(\{[^;]*\})/)[1]);
  const version = (fs.readFileSync(path.join(DIR, 'sw.js'), 'utf8').match(/VERSION='([^']+)'/) || [])[1] || '?';
  const t0 = Date.now();

  if ((process.env.DEPLOY || 'success') !== 'success') problems.push(`النشر نفسه على GitHub Pages فشل (${process.env.DEPLOY})`);

  // 1) الموقع وصل للنسخة الجديدة؟
  let live = '?';
  for (let i = 0; i < 24; i++) {
    const r = await get(SITE + 'sw.js', 1);
    live = r && r.status === 200 ? ((r.body.toString().match(/VERSION='([^']+)'/) || [])[1] || '?') : String(r && r.status);
    if (live === version) break;
    await sleep(15000);
  }
  if (live !== version) problems.push(`الموقع لسه على نسخة ${live} بدل ${version} بعد 6 دقايق`);

  // 2) الكود والصفحات
  try { execFileSync('node', [path.join(__dirname, 'site-check.js'), DIR], { encoding: 'utf8' }); }
  catch (e) { (e.stdout || '').split('\n').filter(l => l.includes('•')).forEach(l => problems.push(l.replace(/^\s*•\s*/, 'كود: '))); }

  // 3) كل ملف على الموقع = الملف اللي اتنشر؟
  const files = listFiles(); const bad = []; let i = 0;
  async function worker() {
    while (i < files.length) {
      const f = files[i++];
      const want = sha1(fs.readFileSync(path.join(DIR, f)));
      const r = await get(SITE + f.split('/').map(encodeURIComponent).join('/'));
      if (!r || r.status !== 200) bad.push(`${f} (${r && r.status})`);
      else if (sha1(r.body) !== want) bad.push(`${f} (مختلف)`);
    }
  }
  await Promise.all(Array.from({ length: 8 }, worker));
  if (bad.length) problems.push(`${bad.length} ملف على الموقع مش زي اللي اتنشر: ` + bad.slice(0, 8).join('، '));
  notes.push(`${files.length - bad.length}/${files.length} ملف مطابق`);

  // 4) الصفحات في كروم (من غير ما توصل لـ Supabase – علشان ميبقاش فيه «زميل» وهمي)
  let pp = null;
  try { pp = require(process.env.PUPPETEER || 'puppeteer-core'); } catch (e) { notes.push('فحص كروم اتعدّى (مفيش puppeteer)'); }
  const chrome = process.env.CHROME || ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(p => fs.existsSync(p));
  if (pp && chrome) {
    const browser = await pp.launch({ executablePath: chrome, headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
    try {
      for (const pg of ['index.html', 'app.html', 'admin.html']) {
        const page = await browser.newPage(); const errs = [];
        await page.setRequestInterception(true);
        page.on('request', q => /supabase\.co|ntfy\.sh/.test(q.url()) ? q.abort() : q.continue());
        page.on('pageerror', e => { const m = String(e && e.message || e); if (!/Failed to fetch|NetworkError|aborted/i.test(m)) errs.push(m.split('\n')[0]); });
        page.on('response', r => { const u = r.url(); if (u.startsWith(SITE) && r.status() >= 400 && !/favicon/.test(u)) errs.push(`${r.status()} ${u.slice(SITE.length).split('?')[0]}`); });
        try { await page.goto(SITE + pg + '?hc=' + Date.now(), { waitUntil: 'domcontentloaded', timeout: 60000 }); await sleep(8000);
          // أي أمر جوه وسم (onload/onclick...) بيتترجم بس لما الحدث يحصل – هنا بنجبره يتترجم دلوقتي
          const hs = await page.evaluate(() => { const bad = []; for (const el of document.querySelectorAll('*')) for (const a of el.getAttributeNames()) if (/^on[a-z]+$/.test(a)) { try { el[a]; } catch (e) { bad.push(a); } } return bad; });
          await sleep(500); if (hs.length) errs.push('أوامر وسوم مكسورة: ' + hs.join(','));
        }
        catch (e) { errs.push('مفتحتش: ' + e.message.split('\n')[0]); }
        if (errs.length) problems.push(`${pg}: ` + [...new Set(errs)].slice(0, 4).join(' | '));
        await page.close();
      }
      notes.push('الصفحات اتفتحت في كروم');
    } finally { await browser.close(); }
  }

  const ok = !problems.length;
  const summary = { version, live, problems: problems.slice(0, 12), notes, secs: Math.round((Date.now() - t0) / 1000), sha: (process.env.SHA || '').slice(0, 7) };
  console.log(ok ? '✓ الموقع سليم' : '⛔ فيه مشاكل:'); problems.forEach(p => console.log('  • ' + p)); notes.forEach(n => console.log('  · ' + n));

  // 5) النتيجة للسيرفر (هو اللي بيبعت الإشعار)
  if (!process.env.DRY) {
    try {
      const r = await fetch(cfg.url + '/rest/v1/rpc/app_health_report', {
        method: 'POST', headers: { apikey: cfg.anon, Authorization: 'Bearer ' + cfg.anon, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_ok: ok, p_version: version, p_summary: summary })
      });
      console.log('السيرفر:', r.status, (await r.text()).slice(0, 200));
    } catch (e) { console.log('مقدرتش أبعت النتيجة للسيرفر:', e.message); }
  }
  process.exit(ok ? 0 : 1);
}
main().catch(e => { console.error(e); process.exit(1); });
