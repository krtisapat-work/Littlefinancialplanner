/* รายการที่ยังไม่มีสรุป พร้อมเนื้อหาต้นทางไว้อ่านก่อนเขียนสรุป
 * node news_todo.js [จำนวนสูงสุด]   พิมพ์ JSON ออกจอ ไม่เก็บเนื้อหาเต็มลง repo */
'use strict';
const fs = require('fs'), path = require('path'), { text, tag, AIA } = require('./update_news.js');
const read = f => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, f), 'utf8')); } catch { return {}; } };
const UA = 'Mozilla/5.0 (compatible; LittleInsuranceNews/1.0)';
function todo() {
  const d = read('news.json'), s = read('news_summaries.json');
  return [...(d.news || []).map(x => ({ kind: 'news', ...x })), ...(d.camps || []).map(x => ({ kind: 'camp', ...x })), ...(d.cards || []).map(x => ({ kind: 'card', ...x }))]
    .filter(x => !(s[x.url] && s[x.url].title === x.title && (s[x.url].end || null) === (x.end || null)));
}
function body(html) {
  const h = html.replace(/<(script|style|noscript|svg|header|footer|nav|form|aside)\b.*?<\/\1>/gsi, ' ');
  const ps = [...h.matchAll(/<(p|li|h[1-4]|td)\b[^>]*>(.*?)<\/\1>/gsi)].map(m => text(m[2])).filter(t => t.length > 25);
  return [...new Set(ps)].join('\n');
}
// หน้าข่าวที่ไม่เปิดให้อ่านตรง ใช้เนื้อหาที่สำนักข่าวใส่มาใน RSS ของตัวเอง ส่วนโปรที่อยู่ใน LINE ใช้ข้อความจากหน้าโปรโมชันของ AIA
const page = async u => { try { const r = await fetch(u, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(25000) }); return r.ok ? await r.text() : ''; } catch { return ''; } };
let feeds, camps;
async function backup(x) {
  if (x.kind === 'camp') { camps ??= page(AIA + '/th/events-promotions/promotions-rewards');
    const s = (await camps).split('class="cmp-promotioncard"').slice(1).find(c => text(c).includes(x.title)); return s ? text(s.replace(/<script.*?<\/script>/gs, ' ')).slice(-600) : ''; }
  if (x.src !== 'pcc') return '';
  feeds ??= Promise.all(['คปภ', 'ประกันชีวิต', 'ประกันสุขภาพ'].map(t => page(tag('www.prachachat.net', t))));
  const m = (await feeds).join('').match(/<item[ >].*?<\/item>/gs) || [], it = m.find(i => i.includes(x.url));
  return it ? text((it.match(/<content:encoded>(.*?)<\/content:encoded>/s) || [])[1]) : '';
}
async function main() {
  const list = todo().slice(0, +process.argv[2] || 60), out = []; let i = 0;
  await Promise.all(Array.from({ length: 5 }, async () => { while (i < list.length) { const x = list[i++]; let content = '', err;
    try { const r = await fetch(x.url, { headers: { 'User-Agent': UA, 'Accept-Language': 'th' }, signal: AbortSignal.timeout(25000) });
      if (!r.ok) throw new Error('HTTP ' + r.status); if (!/html/.test(r.headers.get('content-type') || '')) throw new Error('ไม่ใช่หน้าเว็บ'); content = body(await r.text()); } catch (e) { err = e.message; }
    if (content.length < 200) { const b = await backup(x); if (b) { content = b; err = undefined; } }
    if (!content && !err) err = 'อ่านเนื้อหาไม่ได้';
    out.push({ ...x, content: content.slice(0, 4000), err }); } }));
  console.log(JSON.stringify(out, null, 1));
}
module.exports = { todo };
if (require.main === module) main();
