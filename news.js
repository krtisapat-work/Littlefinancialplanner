/* แท็บข่าวและโปร: อ่าน news.json (หัวข้อ จาก update_news.js) คู่กับ news_summaries.json (สรุป)
 * รายการที่ยังไม่มีสรุปจะไม่แสดง */
let nwD=null, nwMode='news', nwCat='all', nwQ='', nwN=15, nwBank='all', nwBusy=false;
const NW_CAT={all:'ทั้งหมด',aia:'AIA',oic:'คปภ.',ins:'วงการประกัน'};
const nwEsc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const nwUrl=u=>/^https:\/\//.test(u||'')?nwEsc(u):'#';
const nwDay=(off=0)=>new Date(Date.now()+7*36e5+off*864e5).toISOString().slice(0,10);
const nwDate=(d,o)=>new Date(d+'T00:00:00Z').toLocaleDateString('th-TH',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric',...o});
const nwLeft=d=>Math.round((Date.parse(d)-Date.parse(nwDay()))/864e5);
const nwNew=x=>x.seen&&x.seen>=nwDay(-1)?'<span class="nwnew">ใหม่</span>':'';
const nwA=(u,t)=>`<a href="${nwUrl(u)}" target="_blank" rel="noopener noreferrer">${nwEsc(t)}</a>`;
const nwSrc=id=>(nwD.sources.find(s=>s.id===id)||{}).name||'';
const nwHost=u=>{ try{ return new URL(u).hostname.replace(/^www\./,''); }catch(e){ return ''; } };
// ลิงก์อ้างอิง: ข่าวเรื่องเดียวกันจากหลายสำนักรวมไว้ที่ข่าวเดียว
const nwRef=(x,name)=>`<small class="nwref">อ้างอิง: ${[{url:x.url,name},...(x.refs||[])].map(r=>nwA(r.url,(r.name?r.name+' ':'')+'('+nwHost(r.url)+')')).join(', ')}</small>`;
function nwJoin(d,s){
  const ok=x=>{ const m=s[x.url]; return m&&m.title===x.title&&(m.end||null)===(x.end||null)?m:null; }, name=id=>(d.sources.find(y=>y.id===id)||{}).name||'';
  const all=[...d.news,...d.cards,...d.camps]; d.wait=all.filter(x=>!ok(x)).length;
  const put=l=>l.filter(x=>(ok(x)||{}).sum).map(x=>({...x,sum:ok(x).sum,refs:d.news.filter(y=>(ok(y)||{}).same===x.url).map(y=>({url:y.url,name:name(y.src)}))}));
  d.news=put(d.news); d.cards=put(d.cards); d.camps=put(d.camps); return d;
}
const nwCards=()=>nwD.cards.filter(x=>!x.end||x.end>=nwDay());

async function newsInit(force){
  const root=document.getElementById('newsRoot');
  if(nwBusy||(nwD&&!force)) return; nwBusy=true;
  if(!nwD) root.innerHTML='<p class="nwmsg" role="status">กำลังโหลดข่าว</p>';
  try{
    const [d,s]=await Promise.all(['news.json','news_summaries.json'].map(async f=>{ const r=await fetch(f+'?t='+Math.floor(Date.now()/6e5),{cache:'no-cache'}); if(!r.ok) throw new Error(r.status); return r.json(); }));
    nwD=nwJoin(d,s); newsDraw();
  }catch(e){
    root.innerHTML='<div class="nwmsg" role="alert"><p>โหลดข่าวไม่สำเร็จ ตรวจอินเทอร์เน็ตแล้วลองอีกครั้ง</p><button type="button" class="b-doc" id="nwRetry">ลองอีกครั้ง</button></div>';
    document.getElementById('nwRetry').onclick=()=>newsInit(true);
  }
  nwBusy=false;
}
function newsDraw(){
  const cards=nwCards(), soon=cards.filter(x=>x.end&&nwLeft(x.end)<=14).length, week=nwD.news.filter(x=>x.date&&x.date>nwDay(-7)).length;
  const bad=nwD.sources.filter(s=>!s.ok), old=Date.now()-Date.parse(nwD.updated)>36*36e5;
  const at=new Date(nwD.updated).toLocaleString('th-TH',{timeZone:'Asia/Bangkok',day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
  document.getElementById('newsRoot').innerHTML=`
  <div class="nwtop"><div class="irrmode" role="group" aria-label="เลือกหน้า"><button type="button" data-m="news">ข่าว</button><button type="button" data-m="card">โปรบัตรเครดิต</button></div>
   <p>อัปเดตล่าสุด ${nwEsc(at)} น.${old?' <b>ข้อมูลเก่ากว่า 1 วัน</b>':''}</p></div>
  <div class="sumrow nwsum"><div class="sumcard"><div class="k">ข่าวใน 7 วัน</div><div class="v">${week}</div></div>
   <div class="sumcard"><div class="k">โปรบัตรที่ใช้ได้</div><div class="v">${cards.length}</div></div>
   <div class="sumcard"><div class="k">หมดเขตใน 14 วัน</div><div class="v">${soon}</div></div></div>
  <div id="nwBody"></div>
  <details class="nwsrc"><summary>แหล่งข้อมูล ${nwD.sources.length} แห่ง${bad.length?` ดึงไม่ได้ ${bad.length} แห่ง`:''}</summary>
   <ul>${nwD.sources.map(s=>`<li>${nwA(s.home,s.name)} ${s.ok?'อัปเดตแล้ว':'ดึงไม่ได้รอบล่าสุด'+(s.last?' แสดงข้อมูลเมื่อ '+nwEsc(nwDate(s.last.slice(0,10))):'')}</li>`).join('')}</ul>
   <p>${nwD.wait?`มี ${nwD.wait} รายการใหม่ที่ยังไม่ได้สรุป จะแสดงเมื่อสรุปเสร็จ `:''}สรุปเขียนใหม่จากเนื้อหาต้นทาง ให้ยึดรายละเอียดและเงื่อนไขตามลิงก์อ้างอิง</p></details>`;
  document.querySelectorAll('#newsRoot .irrmode button').forEach(b=>b.onclick=()=>{ nwMode=b.dataset.m; newsBody(); });
  newsBody();
}
function newsBody(){
  document.querySelectorAll('#newsRoot .irrmode button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===nwMode));
  nwMode==='news'?newsList():newsCards();
}
function newsList(){
  const camps=nwD.camps.filter(x=>!x.end||x.end>=nwDay());
  document.getElementById('nwBody').innerHTML=`<div class="nwgrid"><section class="taxbox" aria-label="ข่าว">
   <div class="nwbar"><div class="chips" role="group" aria-label="กรองหมวดข่าว">${Object.entries(NW_CAT).map(([k,v])=>`<button type="button" class="chip" data-c="${k}">${v}</button>`).join('')}</div>
    <input type="search" id="nwQ" placeholder="ค้นหาข่าว" aria-label="ค้นหาข่าว"></div><div id="nwItems"></div></section>
   <div class="nwside"><section class="taxbox"><h4>โปรโมชันของ AIA</h4><ul class="nwlinks">${camps.map(x=>`<li>${nwA(x.url,x.title)}${nwNew(x)}<p>${nwEsc(x.sum)}</p>${x.end?`<small>ถึง ${nwDate(x.end)}</small>`:''}${nwRef(x,'AIA')}</li>`).join('')||'<li>ยังไม่มีโปรโมชัน</li>'}</ul></section>
   <section class="taxbox"><h4>ประกาศทางการของ คปภ.</h4><p class="nwhint">ข่าว คปภ. ในหน้านี้สรุปจากสำนักข่าว ประกาศฉบับเต็มอ่านได้ที่ ${nwA('https://www.oic.or.th/th/press-release','เว็บ คปภ. (oic.or.th)')}</p></section></div></div>`;
  const q=document.getElementById('nwQ'); q.value=nwQ; q.oninput=()=>{ nwQ=q.value; nwN=15; newsItems(); };
  document.querySelectorAll('#nwBody .chip').forEach(b=>b.onclick=()=>{ nwCat=b.dataset.c; nwN=15; newsItems(); });
  newsItems();
}
function newsItems(){
  document.querySelectorAll('#nwBody .chip').forEach(b=>{ const o=b.dataset.c===nwCat; b.classList.toggle('on',o); b.setAttribute('aria-pressed',o); });
  const q=nwQ.trim().toLowerCase(), all=nwD.news.filter(x=>(nwCat==='all'||x.cat===nwCat)&&(!q||(x.title+' '+x.sum).toLowerCase().includes(q))), show=all.slice(0,nwN);
  let h='', day; const name=d=>!d?'ไม่ระบุวันที่':d===nwDay()?'วันนี้':d===nwDay(-1)?'เมื่อวาน':nwDate(d,{weekday:'short'});
  show.forEach((x,i)=>{ if(!i||x.date!==day){ h+=(i?'</ul>':'')+`<h5>${nwEsc(name(x.date))}</h5><ul class="nwlist">`; day=x.date; }
    h+=`<li>${nwA(x.url,x.title)}${nwNew(x)}<p>${nwEsc(x.sum)}</p>${nwRef(x,nwSrc(x.src))}</li>`; });
  const el=document.getElementById('nwItems');
  el.innerHTML=show.length?h+'</ul>'+(all.length>nwN?`<button type="button" class="b-doc" id="nwMore">ดูเพิ่มอีก ${Math.min(15,all.length-nwN)} ข่าว</button>`:''):'<p class="nwmsg">ไม่พบข่าวตามเงื่อนไขนี้ ลองเปลี่ยนคำค้นหรือหมวด</p>';
  const m=document.getElementById('nwMore'); if(m) m.onclick=()=>{ const at=nwN; nwN+=15; newsItems(); const a=el.querySelectorAll('.nwlist li>a')[at]; if(a) a.focus({preventScroll:true}); };
}
function newsCards(){
  const all=nwCards(), banks=[...new Set(all.map(x=>x.bank))]; if(nwBank!=='all'&&!banks.includes(nwBank)) nwBank='all';
  const list=all.filter(x=>nwBank==='all'||x.bank===nwBank);
  document.getElementById('nwBody').innerHTML=`<section class="taxbox"><div class="nwbar"><div class="chips" role="group" aria-label="กรองธนาคาร">${['all',...banks].map(b=>`<button type="button" class="chip${b===nwBank?' on':''}" aria-pressed="${b===nwBank}" data-b="${nwEsc(b)}">${b==='all'?'ทุกบัตร':nwEsc(b)}</button>`).join('')}</div>
   <button type="button" class="b-doc" id="nwCopy">คัดลอกส่งลูกค้า</button></div>
   <div class="irrflow nwtblw" tabindex="0" aria-label="ตารางโปรบัตรเครดิต"><table class="irrtbl nwtbl"><thead><tr><th scope="col">บัตร</th><th scope="col">โปรโมชัน</th><th scope="col">ใช้ได้ถึง</th><th scope="col">เหลือ</th></tr></thead><tbody>
   ${list.map(x=>{ const n=x.end?nwLeft(x.end):null; return `<tr><td>${nwEsc(x.bank)}</td><td>${nwA(x.url,x.title)}${nwNew(x)}<p>${nwEsc(x.sum)}</p>${nwRef(x,nwHost(x.url)==='aia.co.th'?'AIA':x.bank)}</td><td>${x.end?nwDate(x.end):'ไม่ระบุ'}</td><td class="${n!=null&&n<=14?'nwsoon':''}">${n==null?'':n===0?'วันสุดท้าย':n+' วัน'}</td></tr>`; }).join('')}</tbody></table></div>
   <p class="nwhint">โปรจ่ายเบี้ย AIA ด้วยบัตรเครดิต สรุปจากหน้าโปรโมชันของ AIA และธนาคาร เปิดลิงก์อ้างอิงเพื่ออ่านเงื่อนไขเต็มก่อนแจ้งลูกค้า</p></section>`;
  document.querySelectorAll('#nwBody .chip').forEach(b=>b.onclick=()=>{ nwBank=b.dataset.b; newsCards(); const f=[...document.querySelectorAll('#nwBody .chip')].find(c=>c.dataset.b===nwBank); if(f) f.focus({preventScroll:true}); });
  const c=document.getElementById('nwCopy');
  c.onclick=async()=>{ const t='โปรบัตรเครดิตสำหรับจ่ายเบี้ย AIA\n'+list.map((x,i)=>`${i+1}. ${x.bank}: ${x.title}${x.end?' (ถึง '+nwDate(x.end)+')':''}\n${x.sum}\nอ้างอิง: ${x.url}`).join('\n\n')+'\n\nเงื่อนไขเป็นไปตามที่ AIA และธนาคารกำหนด';
    try{ await navigator.clipboard.writeText(t); c.textContent='คัดลอกแล้ว'; }catch(e){ c.textContent='คัดลอกไม่สำเร็จ'; } setTimeout(()=>{ c.textContent='คัดลอกส่งลูกค้า'; },2000); };
}
