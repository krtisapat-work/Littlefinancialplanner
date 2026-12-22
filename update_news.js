/* ดึงข่าววงการประกันรายวัน เขียนลง news.json ให้แท็บ "ข่าวและโปร" อ่าน
 * node update_news.js   (Node 18 ขึ้นไป ไม่ต้องใช้ key)
 * เก็บเฉพาะหัวข้อ วันที่ และลิงก์ สรุปอยู่ใน news_summaries.json (ดูรายการที่ยังไม่มีสรุปด้วย news_todo.js)
 * แหล่งไหนดึงไม่ได้ให้ใช้ข้อมูลรอบก่อนและบันทึกสถานะไว้ */
'use strict';
const fs = require('fs'), path = require('path');
const OUT = process.env.NEWS_OUT || path.join(__dirname, 'news.json');
const UA = 'Mozilla/5.0 (compatible; LittleInsuranceNews/1.0)';
const KEEP_DAYS = 45, KEEP_AIA = 180, MAX_NEWS = 300; // ข่าว AIA ออกไม่ถี่ จึงเก็บนานกว่า
const AIA = 'https://www.aia.co.th';
const tag = (host, t) => `https://${host}/tag/${encodeURIComponent(t)}/feed`;
const INS = /คปภ|ประกันภัย|ประกันชีวิต|ประกันสุขภาพ|เบี้ยประกัน|กรมธรรม์|เอไอเอ|\bAIA\b/;

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '-', mdash: '-', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', hellip: '…' };
const decode = s => s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (m, e) => e[0] === '#'
  ? String.fromCodePoint(/^#x/i.test(e) ? parseInt(e.slice(2), 16) : +e.slice(1)) : (NAMED[e.toLowerCase()] ?? m));
const text = s => decode(decode(String(s || '').replace(/<!\[CDATA\[|\]\]>/g, '').replace(/<[^>]+>/g, ' '))).replace(/[\u200b\ufeff]/g, '').replace(/\s+/g, ' ').trim();
const bkk = d => new Date(+d + 7 * 3600e3).toISOString().slice(0, 10);
const MON = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
function thDate(s) {
  const m = text(s).match(/(\d{1,2})\s*([ก-๙]+)\s*(\d{4})/); if (!m) return null;
  const mo = MON.indexOf(m[2].replace('กรกฏ', 'กรกฎ')); if (mo < 0) return null;
  const y = +m[3] > 2400 ? +m[3] - 543 : +m[3];
  return `${y}-${String(mo + 1).padStart(2, '0')}-${m[1].padStart(2, '0')}`;
}
// ลิงก์ต้องเป็น https และตัดพารามิเตอร์ติดตามโฆษณาออก
function link(u, base) {
  try { const x = new URL(decode(u).trim(), base); if (x.protocol !== 'https:') return null;
    [...x.searchParams.keys()].forEach(k => { if (/^(cmpid|bannerid|utm_.*)$/i.test(k)) x.searchParams.delete(k); }); return x.href; } catch { return null; }
}
// ข่าวที่ไม่บอกวันที่ในหน้ารายการ อ่านจากชื่อลิงก์ เช่น aia-pr-news-30jul26
function urlDate(u) {
  const m = u.match(/-(\d{1,2})(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*(20)?(\d{2})$/i); if (!m) return null;
  const mo = 'janfebmaraprmayjunjulaugsepoctnovdec'.indexOf(m[2].toLowerCase()) / 3 + 1;
  return `20${m[4]}-${String(mo).padStart(2, '0')}-${m[1].padStart(2, '0')}`;
}
async function get(url) {
  for (let i = 1; ; i++) {
    try { const r = await fetch(url, { headers: { 'User-Agent': UA, 'Accept-Language': 'th' }, signal: AbortSignal.timeout(25000) });
      if (!r.ok) throw new Error('HTTP ' + r.status); return await r.text(); }
    catch (e) { if (i === 3) throw e; await new Promise(r => setTimeout(r, 1500 * i)); }
  }
}
const need = (list, n) => { if (list.length < n) throw new Error(`อ่านได้ ${list.length} รายการ รูปแบบหน้าเว็บอาจเปลี่ยน`); return list; };

function parsePress(html) {
  return [...html.matchAll(/<a[^>]*class="cmp-linkedlist__item"[^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/gs)].map(m => ({
    title: text((m[2].match(/cmp-linkedlist__title[^>]*>(.*?)<\/h\d>/s) || [])[1]),
    date: thDate((m[2].match(/cmp-linkedlist__description[^>]*>(.*?)<\/span>/s) || [])[1]), url: link(m[1], AIA) })).filter(x => x.title && x.url)
    .map(x => ({ ...x, date: x.date || urlDate(x.url) })).filter((x, i) => x.date || i < 5); // ไม่มีวันที่เลย เก็บเฉพาะที่อยู่บนสุดของหน้า
}
const CARD = /<a\s+href="([^"]+)"[^>]*>((?:(?!<\/a>).)*?cmp-contentcard__title.*?)<\/a>/gs;
const card = m => ({ url: link(m[1], AIA), head: text((m[2].match(/cmp-contentcard__title[^>]*>(.*?)<\/div>/s) || [])[1]),
  body: text((m[2].match(/cmp-contentcard__description[^>]*>(.*?)<\/h\d>/s) || [])[1]) });
function parseHomePress(html) {
  return [...html.matchAll(CARD)].map(card).filter(c => c.url && /press-releases\//.test(c.url) && c.body).map(c => ({ title: c.body, date: thDate(c.head), url: c.url }));
}
function parseCards(html) {
  const heads = [...html.matchAll(/class="cmp-text"[^>]*>\s*<h2[^>]*>(.*?)<\/h2>/gs)].map(m => [m.index, text(m[1])]).filter(h => /^บัตรเครดิต/.test(h[1]));
  return [...html.matchAll(CARD)].map(m => { const c = card(m), h = heads.filter(x => x[0] < m.index).pop();
    return { bank: h && h[1].replace(/^บัตรเครดิต\s*/, '').replace(/^ในเครือกรุงศรี.*/, 'กรุงศรี คอนซูมเมอร์').replace(/^ธนาคาร/, ''), title: c.body, end: thDate(c.head), url: c.url }; })
    .filter(x => x.bank && x.title && x.url);
}
function parseCamp(html) {
  return html.split('class="cmp-promotioncard"').slice(1).map(s => { const g = c => text((s.match(new RegExp(`cmp-promotioncard__${c}[^>]*>(.*?)</div>`, 's')) || [])[1]);
    return { title: g('title'), end: thDate(g('date')), url: link((s.match(/href=["']([^"']+)/) || [])[1] || '', AIA) }; }).filter(x => x.title && x.url);
}
function parseRss(xml) {
  return [...xml.matchAll(/<item[ >].*?<\/item>/gs)].map(([x]) => { const g = t => (x.match(new RegExp(`<${t}>(.*?)</${t}>`, 's')) || [])[1], d = new Date(text(g('pubDate')));
    return { title: text(g('title')), date: isNaN(d) ? null : bkk(d), url: link(text(g('link'))) }; }).filter(x => x.title && x.url);
}
const rss = (id, name, home, urls) => ({ id, name, home, kind: 'news', run: async () => {
  const all = []; for (const u of urls) all.push(...need(parseRss(await get(u)), 1)); return all.filter(x => INS.test(x.title)); } });
const SOURCES = [
  { id: 'aia', name: 'AIA ข่าวประชาสัมพันธ์', home: AIA + '/th/about-aia/media-centre/press-releases', kind: 'news',
    run: async () => [...need(parsePress(await get(AIA + '/th/about-aia/media-centre/press-releases')), 5), ...parseHomePress(await get(AIA + '/th'))] },
  { id: 'card', name: 'AIA โปรบัตรเครดิต', home: AIA + '/th/events-promotions/creditcards', kind: 'cards', run: async () => need(parseCards(await get(AIA + '/th/events-promotions/creditcards')), 5) },
  { id: 'camp', name: 'AIA โปรโมชัน', home: AIA + '/th/events-promotions/promotions-rewards', kind: 'camps', run: async () => need(parseCamp(await get(AIA + '/th/events-promotions/promotions-rewards')), 1) },
  rss('pcc', 'ประชาชาติธุรกิจ', 'https://www.prachachat.net/finance', ['คปภ', 'ประกันชีวิต', 'ประกันสุขภาพ'].map(t => tag('www.prachachat.net', t))),
  rss('mt', 'มติชน', 'https://www.matichon.co.th/economy', ['คปภ', 'ประกันชีวิต'].map(t => tag('www.matichon.co.th', t))),
  rss('kh', 'ข่าวหุ้น', 'https://www.kaohoon.com', ['คปภ', 'ประกันภัย', 'ประกันชีวิต'].map(t => tag('www.kaohoon.com', t))),
  rss('mh', 'มิติหุ้น', 'https://www.mitihoon.com', ['คปภ', 'ประกันภัย', 'ประกันชีวิต'].map(t => tag('www.mitihoon.com', t))),
  rss('iq', 'อินโฟเควสท์', 'https://www.infoquest.co.th', ['คปภ', 'ประกันภัย', 'ประกันชีวิต'].map(t => tag('www.infoquest.co.th', t))),
  rss('bi', 'The Bangkok Insight', 'https://www.thebangkokinsight.com', ['https://www.thebangkokinsight.com/feed/']),
];
const catOf = (src, t) => src === 'aia' || /เอไอเอ|\bAIA\b/.test(t) ? 'aia' : /คปภ/.test(t) ? 'oic' : 'ins';

async function main() {
  let old = {}; try { old = JSON.parse(fs.readFileSync(OUT, 'utf8')); } catch {}
  const now = new Date(), today = bkk(now), first = !old.updated, cut = src => bkk(now - (src === 'aia' ? KEEP_AIA : KEEP_DAYS) * 864e5);
  const out = { updated: now.toISOString(), sources: [], news: [], cards: old.cards || [], camps: old.camps || [] };
  const news = new Map((old.news || []).map(x => [x.url, x]));
  const res = await Promise.allSettled(SOURCES.map(s => s.run()));
  res.forEach((r, i) => {
    const s = SOURCES[i], prev = (old.sources || []).find(x => x.id === s.id) || {}, ok = r.status === 'fulfilled';
    out.sources.push({ id: s.id, name: s.name, home: s.home, ok, last: ok ? now.toISOString() : prev.last || null });
    console.log((ok ? 'OK  ' : 'FAIL') + ' ' + s.id + ' ' + (ok ? r.value.length : r.reason.message));
    if (!ok) return;
    if (s.kind !== 'news') {
      const seen = new Map((old[s.kind] || []).map(x => [x.url + x.title, x.seen]));
      out[s.kind] = r.value.map(x => ({ ...x, seen: seen.has(x.url + x.title) ? seen.get(x.url + x.title) : (old[s.kind] || []).length ? today : null }));
    } else for (const x of r.value) {
      const p = news.get(x.url); if (p && p.src !== s.id) continue;
      if (p && !x.date) x.date = p.date;
      news.set(x.url, { src: s.id, cat: catOf(s.id, x.title), title: x.title, date: x.date || (p && p.date) || null, url: x.url, seen: p ? p.seen : first ? null : today });
    }
  });
  const by = new Set();
  out.news = [...news.values()].filter(x => !x.date || (x.date >= cut(x.src) && x.date <= today))
    .sort((a, b) => (b.date || '').localeCompare(a.date || '')).filter(x => { const k = x.title.replace(/[^\wก-๙]/g, ''); return by.has(k) ? false : by.add(k); }).slice(0, MAX_NEWS);
  const good = out.sources.filter(s => s.ok).length;
  if (!good) { console.error('ดึงไม่ได้เลยสักแหล่ง ไม่เขียนทับ news.json'); process.exit(1); }
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n');
  console.log(`news ${out.news.length} cards ${out.cards.length} camps ${out.camps.length} แหล่งสำเร็จ ${good}/${SOURCES.length}`);
}
module.exports = { parsePress, parseHomePress, parseCards, parseCamp, parseRss, thDate, link, text, tag, AIA };
if (require.main === module) main();
