// بوصلة – فحص سلامة النسخة المبنية قبل/بعد النشر (من غير أي مكتبات)
// الاستخدام: node site-check.js <فولدر النسخة المبنية>
// بيفحص: كل ملفات الجافاسكريبت، السكربتات اللي جوه الصفحات، الأوامر اللي جوه وسوم الـ HTML (onload/onclick...)،
// ملفات JSON، وإن كل ملف الأبلكيشن بيحتاجه وقت التجهيز (PRECACHE) موجود ومش فاضي وبصمته مطابقة.
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const root = path.resolve(process.argv[2] || '.');
const errs = [];
const SKIP_DIRS = new Set(['.git', '.github', 'node_modules', 'app-android', 'assets', 'data', 'ci', 'backup', 'backups']);

function walk(d, out = []) {
  for (const n of fs.readdirSync(d)) {
    const p = path.join(d, n), st = fs.statSync(p);
    if (st.isDirectory()) { if (!SKIP_DIRS.has(n)) walk(p, out); }
    else out.push(p);
  }
  return out;
}
const rel = p => path.relative(root, p).split(path.sep).join('/');
function compile(code, where) {
  try { new vm.Script(code, { filename: where }); }
  catch (e) { errs.push(`${where}: ${e.name}: ${e.message}`); }
}
function unescapeHtml(s) {
  return s.replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
}
function lineOf(text, idx) { return text.slice(0, idx).split('\n').length; }

for (const f of walk(root)) {
  const r = rel(f);
  if (/\.(js|mjs)$/.test(f)) {
    const code = fs.readFileSync(f, 'utf8');
    if (/__[A-Z][A-Z_]+__/.test(code) && r === 'sw.js') errs.push(`${r}: فيه قيمة مكانها لسه فاضي (__...__)`);
    compile(code, r);
  } else if (/\.(json|webmanifest)$/.test(f)) {
    try { JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { errs.push(`${r}: JSON مش سليم: ${e.message}`); }
  } else if (/\.html?$/.test(f)) {
    const html = fs.readFileSync(f, 'utf8');
    // السكربتات اللي جوه الصفحة
    const sre = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi; let m;
    while ((m = sre.exec(html))) {
      const attrs = m[1];
      if (/\bsrc\s*=/.test(attrs)) continue;
      const t = (attrs.match(/\btype\s*=\s*["']?([^"'\s>]+)/i) || [])[1];
      if (t && !/javascript|ecmascript/i.test(t)) continue;   // json / module / template
      compile(m[2], `${r}:${lineOf(html, m.index)} (script)`);
    }
    // الأوامر اللي جوه الوسوم: onload="..." onclick='...'
    const are = /<[a-zA-Z][^>]*?\s(on[a-z]+)\s*=\s*("([^"]*)"|'([^']*)')/g;
    while ((m = are.exec(html))) {
      const code = unescapeHtml(m[3] !== undefined ? m[3] : m[4]);
      compile(`(function(event){${code}\n})`, `${r}:${lineOf(html, m.index)} (${m[1]})`);
    }
    if (/\\'/.test(html.replace(/<script\b[\s\S]*?<\/script>/gi, '')))
      errs.push(`${r}: فيه \\' بره السكربتات (غالباً غلطة في build-pwa.py)`);
  }
}

// PRECACHE + بصمات الملفات اللي جوه sw.js
const swp = path.join(root, 'sw.js');
if (fs.existsSync(swp)) {
  const sw = fs.readFileSync(swp, 'utf8');
  const pm = sw.match(/PRECACHE\s*=\s*(\[[^\]]*\])/);
  let pre = [];
  try { pre = pm ? JSON.parse(pm[1]) : []; } catch (e) { errs.push('sw.js: PRECACHE مش مفهومة'); }
  if (pm && !pre.length) errs.push('sw.js: PRECACHE فاضية');
  for (const f of pre) {
    const p = path.join(root, f);
    if (!fs.existsSync(p)) errs.push(`ملف مطلوب للتجهيز مش موجود: ${f}`);
    else if (!fs.statSync(p).size) errs.push(`ملف مطلوب للتجهيز فاضي: ${f}`);
  }
  const hi = sw.indexOf('{"' + (pre[0] || 'index.html') + '"');
  if (hi > 0) {
    let depth = 0, j = hi;
    for (; j < sw.length; j++) { if (sw[j] === '{') depth++; if (sw[j] === '}' && !--depth) break; }
    try {
      const H = JSON.parse(sw.slice(hi, j + 1));
      for (const [f, h] of Object.entries(H)) {
        const p = path.join(root, f); if (!fs.existsSync(p)) continue;
        const d = crypto.createHash('sha1').update(fs.readFileSync(p)).digest('hex').slice(0, h.length);
        if (d !== h) errs.push(`بصمة ${f} في sw.js مش مطابقة للملف`);
      }
    } catch (e) { errs.push('sw.js: بصمات الملفات مش مفهومة'); }
  }
} else if (fs.existsSync(path.join(root, 'index.html'))) errs.push('sw.js مش موجود');

if (errs.length) {
  console.log(`⛔ فحص السلامة لقى ${errs.length} مشكلة:`);
  errs.slice(0, 40).forEach(e => console.log('   • ' + e));
  process.exit(1);
}
console.log('✓ فحص السلامة: الكود والصفحات والملفات سليمة');
