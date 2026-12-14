/* แท็บ AIA Expert (โหมดตัวแทน)
   เว็บนี้เป็นสาธารณะ จึงไม่มีเนื้อหาเอกสารภายในของ AIA อยู่ในโค้ด
   ตัวแทนเปิดไฟล์ .skill ของตัวเอง แล้วเว็บอ่านและค้นในเครื่องนั้นเท่านั้น */
(function(){
'use strict';
const U=AIUI, esc=U.esc, ic=U.icon, root=document.getElementById('expertRoot');
const SK='aia-uw-proposal-claims';
const MODES={
 UW:{t:'UW พิจารณารับประกัน',d:'ต้องตรวจสุขภาพไหม ใช้เอกสารอะไร ผลที่เป็นไปได้',ask:'ทำเป็น MEMO ครบทุกหัวข้อ: สรุปเคส วงเงิน การตรวจสุขภาพ เอกสารตามโรค เอกสารการเงิน เรื่องอื่น ผลพิจารณาเบื้องต้น และสิ่งที่ต้องทำก่อนส่งงาน',
  f:[['who','อายุ เพศ ส่วนสูง น้ำหนัก','เช่น ชาย 41 ปี สูง 172 หนัก 78',1],['job','อาชีพ และรายได้ต่อปี','เช่น วิศวกรซ่อมบำรุง รายได้ปีละ 780,000',1],['buy','แบบประกันและทุนที่จะซื้อ','เช่น Pay Life Plus ชำระ 20 ปี ทุน 1 ล้าน แนบ Multi-Pay CI Plus ทุน 2 ล้าน',1],['old','ทุนเดิมทุกกรมธรรม์ ทุกบริษัท','เช่น ประกันกลุ่ม 1 ล้าน ไม่มีเล่มส่วนตัว',1],['health','ประวัติสุขภาพ ยา ผลตรวจ การผ่าตัด บุหรี่','ระบุปีที่เป็น การรักษา และผลล่าสุด',1],['decl','เคยถูกปฏิเสธ เพิ่มเบี้ย หรือเคยเคลม','ถ้าไม่เคย พิมพ์ว่า ไม่เคย'],['etc','สัญชาติ ถิ่นที่อยู่ กิจกรรมเสี่ยง','เช่น ไทย อยู่ชลบุรี ไม่มีกิจกรรมเสี่ยง']]},
 P:{t:'P ฝ่ายนำเสนอ',d:'คิดเบี้ยทุกสัญญา เทียบทางเลือก และสรุปให้ลูกค้า',ask:'แสดงตารางเบี้ยแยกทุกสัญญาพร้อมสูตร เบี้ยปีต่อไป เงื่อนไขสำคัญ สรุปสำหรับลูกค้า 3 ถึง 5 บรรทัด และ Strategy coach อย่างน้อย 3 ทางเลือก',
  f:[['who','อายุ และเพศ','เช่น หญิง 37 ปี',1],['buy','แบบประกัน ทุนหรือแผน','เช่น Health Happy แผน 15 ล้าน คู่กับ Multi-Pay CI Plus ทุน 3 ล้าน',1],['need','ความต้องการและงบ','เช่น อยากรักษาเอกชน งบไม่เกิน 80,000 ต่อปี',1],['job','อาชีพ และรายได้ต่อปี','ใช้ดูเพดานทุนตามรายได้'],['pay','งวดชำระ','เช่น รายปี'],['health','ภาวะสุขภาพ','ถ้าปกติ พิมพ์ว่า สุขภาพปกติ'],['old','กรมธรรม์เดิม','แบบ ทุน และปีที่ทำ']]},
 C:{t:'C พิจารณาสินไหม',d:'จ่ายไหม จ่ายเท่าไร ใช้เอกสารอะไร เหลือสิทธิ์อะไร',ask:'ไล่ตรวจครบทุกด่าน แล้วตอบเป็นไทม์ไลน์ ตารางจ่ายหรือไม่จ่ายพร้อมสูตร ผลประโยชน์ที่เหลือ เอกสารที่ต้องยื่น และจุดที่อาจถูกปฏิเสธ',
  f:[['pol','สัญญาที่มีและทุน','เช่น Health Happy แผน 5 ล้าน, Multi-Pay CI Plus ทุน 1 ล้าน',1],['start','วันเริ่มคุ้มครอง','เช่น 15 มี.ค. 2568',1],['line','ลำดับเหตุการณ์พร้อมวันที่','เช่น 3 พ.ย. 2569 ปวดท้อง เข้า รพ. 5 พ.ย. ผ่าตัด',1],['dx','วินิจฉัยและการรักษา','โรค การผ่าตัด นอน รพ. กี่คืน',1],['bio','ส่งตรวจชิ้นเนื้อไหม ใช้ยาชาหรือยาสลบ','สำคัญเมื่อผ่าตัดโดยไม่นอน รพ.'],['cost','ค่าใช้จ่ายแยกตามบิล','เช่น ค่าห้อง 12,000 ค่าผ่าตัด 45,000 ค่ายา 8,000'],['past','เคลมเดิม','ถ้าไม่เคย พิมพ์ว่า ไม่เคย']]}
};
let S={mode:'UW',v:{UW:{},P:{},C:{}},att:[]}; try{ const s=JSON.parse(sGet('aia_expert')||'null'); if(s&&s.v) S=Object.assign(S,s); }catch(e){}
const save=()=>sSet('aia_expert',JSON.stringify(S));
let KB=null, res=null, found=0, query='', scope='all', busy=false;
const GROUP=[['all','ทุกเอกสาร'],['K01|K02','เกณฑ์รับประกันและแบบสอบถาม'],['K03|K15|K11','เบี้ยและแบบหลัก'],['K04','สัญญาสุขภาพ'],['K05|K10','โรคร้ายแรงและ UDR'],['K06','เคลม'],['K08','ประกาศและแคมเปญ'],['K12|K13|K14','โบรชัวร์แบบหลักและยูนิตลิงค์'],['K07','แบบที่ปิดขาย']];
const pii=()=>{ const t=Object.values(S.v[S.mode]).join(' '); const r=[]; if(/(?:^|\D)\d[\s-]?\d{4}[\s-]?\d{5}[\s-]?\d{2}[\s-]?\d(?!\d)/.test(t)) r.push('เลขบัตรประชาชน'); if(/(?:^|\D)0[689]\d[\s-]?\d{3}[\s-]?\d{4}(?!\d)/.test(t)) r.push('เบอร์โทรศัพท์'); if(/(?:^|[^A-Za-z])[TUP]\d{9}(?!\d)/.test(t)) r.push('เลขกรมธรรม์'); return r; };
function bmi(){ const t=S.v.UW.who||'', h=t.match(/(?:สูง|ส่วนสูง)\s*(\d{3})/), w=t.match(/(?:หนัก|น้ำหนัก)\s*(\d{2,3})/); return h&&w?(+w[1]/Math.pow(+h[1]/100,2)).toFixed(1):null; }
function prompt(){
 const m=MODES[S.mode], v=S.v[S.mode]; const miss=m.f.filter(f=>!(v[f[0]]||'').trim());
 let t='/'+SK+'\nโหมด '+S.mode+'\n\n'+m.f.filter(f=>(v[f[0]]||'').trim()).map(f=>f[1]+': '+v[f[0]].trim()).join('\n');
 if(S.mode==='UW'&&bmi()) t+='\nBMI ที่คำนวณได้: '+bmi();
 if(miss.length) t+='\n\nยังไม่มีข้อมูล: '+miss.map(f=>f[1]).join(', ')+'\nถ้าข้อที่ขาดทำให้คำตอบหลักเปลี่ยน ให้ถามก่อนตอบ';
 t+='\n\n'+m.ask+'\nอ้างชื่อเอกสารและวันที่ทุกตัวเลข ถ้าไม่พบให้บอกว่าไม่พบในเอกสารที่มี';
 if(S.att.length) t+='\n\nข้อความจากเอกสารที่ตัวแทนแนบ\n'+S.att.map((a,i)=>'['+(i+1)+'] '+a.doc+'\n'+a.txt).join('\n\n');
 return t;
}
function left(){
 const m=MODES[S.mode], v=S.v[S.mode], done=m.f.filter(f=>(v[f[0]]||'').trim()).length, need=m.f.filter(f=>f[3]&&!(v[f[0]]||'').trim()), p=pii();
 return '<div class="ex-pane"><h3>ข้อมูลเคส</h3><p>ใช้คำว่าลูกค้าแทนชื่อจริง ช่องที่มีคำว่าจำเป็นมีผลต่อคำตอบหลัก</p>'+
  m.f.map(f=>'<div class="ai-f"><label class="l" for="ex_'+f[0]+'">'+esc(f[1])+(f[3]?' <span class="sub" style="display:inline">จำเป็น</span>':'')+'</label><textarea id="ex_'+f[0]+'" rows="2" data-in="'+f[0]+'" placeholder="'+esc(f[2])+'">'+esc(v[f[0]]||'')+'</textarea></div>').join('')+
  '<div class="ex-meter" id="exMeter"><span>กรอกแล้ว '+done+' จาก '+m.f.length+' ข้อ</span><i style="--v:'+Math.round(done/m.f.length*100)+'"></i></div>'+
  '<div id="exWarn">'+warn(need,p)+'</div>'+
  '<div class="ai-row"><button type="button" class="ai-btn pri" data-act="copy">'+ic('copy')+'คัดลอกคำสั่งไปใช้กับ Claude</button><a class="ai-btn" href="https://claude.ai/new" target="_blank" rel="noopener">'+ic('open')+'เปิด Claude</a>'+(S.mode!=='C'?'<button type="button" class="ai-link" data-act="fromcna">ดึงข้อมูลจากแท็บวิเคราะห์ความต้องการ</button>':'')+'<button type="button" class="ai-link" data-act="clear">ล้างเคสนี้</button></div>'+
  '<details class="po-edit"><summary>ดูคำสั่งที่จะคัดลอก</summary><div class="ex-prev" id="exPrev">'+esc(prompt())+'</div></details></div>';
}
function warn(need,p){ return (p.length?'<p class="ai-alert bad">'+ic('warn')+'<span>พบ'+esc(p.join(' และ '))+' ลบออกก่อนคัดลอก</span></p>':'')+(need.length?'<p class="ai-alert">'+ic('warn')+'<span>ยังขาดข้อที่จำเป็น: '+esc(need.map(f=>f[1]).join(', '))+'</span></p>':''); }
function right(){
 let h='<div class="ex-pane"><h3>ค้นเอกสาร AIA ในเครื่อง</h3>';
 if(!KB) h+='<p>เลือกไฟล์ '+SK+'.skill ที่ได้รับมา เว็บจะอ่านในเบราว์เซอร์นี้และไม่ส่งไฟล์ออกไปไหน</p><label class="ex-drop" id="exDrop"><input type="file" accept=".skill,.zip" data-in="kbfile" hidden>'+(busy?'กำลังอ่านไฟล์':'เลือกไฟล์ .skill หรือ .zip<small>หรือลากไฟล์มาวางที่นี่</small>')+'</label><p class="ai-disc">เนื้อหาเป็นเอกสารภายในของ AIA ใช้ในงานตัวแทนเท่านั้น ห้ามส่งต่อให้ลูกค้าหรือบุคคลภายนอก</p>';
 else { h+='<p>พร้อมค้น '+Object.keys(KB).filter(k=>/^K\d/.test(k)).length+' ไฟล์ เก็บไว้ในเครื่องนี้เท่านั้น</p><div class="ex-search"><input class="ai-in" type="search" id="exQ" data-in="q" value="'+esc(query)+'" placeholder="เช่น Multi-Pay ระยะรอคอย" aria-label="คำค้น"><button type="button" class="ai-btn pri" data-act="find">'+ic('search')+'ค้น</button></div><div class="ai-f"><label class="l" for="exScope">ขอบเขต</label><select id="exScope" data-in="scope">'+GROUP.map(g=>'<option value="'+g[0]+'"'+(g[0]===scope?' selected':'')+'>'+g[1]+'</option>').join('')+'</select></div>';
  if(res) h+=res.length?'<p class="ex-n" role="status">พบ '+found+' จุด'+(found>25?' แสดง 25 จุดที่ตรงที่สุด':'')+'</p><ul class="ex-res">'+res.map((r,i)=>'<li><b>'+esc(r.doc)+'</b><small>'+esc(r.file)+(r.page?' หน้า '+esc(r.page):'')+'</small><p>'+mark(r.open?r.full:r.txt)+'</p><button type="button" class="ai-link" data-act="more" data-i="'+i+'">'+(r.open?'ย่อ':'ดูข้อความรอบๆ')+'</button><button type="button" class="ai-link" data-act="attach" data-i="'+i+'">แนบกับเคส</button></li>').join('')+'</ul>':'<div class="ai-empty"><b>ไม่พบคำนี้</b><p>ลองใช้คำสั้นลง หรือค้นเป็นภาษาอังกฤษตามชื่อแบบ</p></div>';
  h+='<div class="ai-row"><button type="button" class="ai-link" data-act="dropkb">'+ic('trash',16)+'ลบเอกสารออกจากเครื่องนี้</button></div>'; }
 if(S.att.length) h+='<h3 style="margin-top:22px">แนบกับเคสแล้ว '+S.att.length+' ข้อความ</h3><ul class="ex-res">'+S.att.map((a,i)=>'<li><b>'+esc(a.doc)+'</b><button type="button" class="ai-link" data-act="unatt" data-i="'+i+'">เอาออก</button></li>').join('')+'</ul>';
 return h+'</div>';
}
/* เอกสารบางเล่มเก็บวรรณยุกต์ในรหัสพิเศษและแยกสระอำ ต้องแปลงให้เหมือนที่พิมพ์ก่อนค้น */
const PUA={}; '\u0E10 \u0E34 \u0E35 \u0E36 \u0E37 \u0E48 \u0E49 \u0E4A \u0E4B \u0E4C \u0E48 \u0E49 \u0E4A \u0E4B \u0E4C \u0E0D \u0E31 \u0E4D \u0E47 \u0E48 \u0E49 \u0E4A \u0E4B \u0E4C \u0E38 \u0E39 \u0E3A'.split(' ').forEach((c,i)=>{ PUA[String.fromCharCode(0xF700+i)]=c; });
const norm=t=>String(t).replace(/[\uF700-\uF71A]/g,c=>PUA[c]).replace(/\u0E4D([\u0E48-\u0E4B]?)\u0E32/g,'$1\u0E33').replace(/\u00A0/g,' ');
/* คำที่ตัวแทนพิมพ์ กับคำที่เอกสารใช้ */
const SYN=[['ระยะเวลารอคอย','ระยะรอคอย','รอคอย','ระยะเวลาที่ไม่คุ้มครอง','ระยะเวลาไม่คุ้มครอง','waiting period'],['multi-pay','multi pay','multipay','มัลติเพย์','มัลติ เพย์'],['health happy','เฮลธ์ แฮปปี้','เฮลธ์แฮปปี้'],['health saver','เฮลธ์ เซฟเวอร์'],['infinite care','อินฟินิท แคร์'],['pay life','เพย์ไลฟ์','ตลอดชีพ พลัส'],['care for cancer','แคร์ ฟอร์ แคนเซอร์'],['supercare','super care','ซูเปอร์แคร์'],['issara','อิสระ พลัส'],['infinite wealth','อินฟินิท เวลท์'],['hb extra','เอชบี เอ็กซ์ตร้า'],['เบาหวาน','diabetes'],['ความดันโลหิตสูง','ความดันสูง','hypertension'],['ไทรอยด์','thyroid'],['ตับอักเสบ','hepatitis'],['ชิ้นเนื้อ','biopsy'],['ชาวต่างชาติ','คนต่างชาติ'],['bmi','ดัชนีมวลกาย'],['เอกสารการเงิน','หลักฐานทางการเงิน','เอกสารทางการเงิน']];
function terms(){ let q=' '+norm(query).toLowerCase()+' '; const g=[]; for(const s of SYN){ const hit=[...s].sort((a,b)=>b.length-a.length).find(w=>q.includes(w)); if(hit){ g.push(s); q=q.split(hit).join(' '); } } return g.concat(q.split(/\s+/).filter(Boolean).map(w=>[w])); }
function mark(t){ const w=terms().flat().filter(x=>x.length>1).sort((a,b)=>b.length-a.length).map(x=>esc(x).replace(/[.*+?^$\{\}()|[\]\\]/g,'\\$&')); const h=esc(t); return w.length?h.replace(new RegExp(w.join('|'),'gi'),m=>'<mark>'+m+'</mark>'):h; }
function find(){
 const g=terms(); if(!g.length){ U.toast('พิมพ์คำที่จะค้นก่อน'); return; } const re=scope==='all'?null:new RegExp('^('+scope+')'); const out=[], has=(t,s)=>s.some(x=>t.includes(x)), cnt=(t,s)=>s.reduce((a,x)=>a+t.split(x).length-1,0);
 for(const f of Object.keys(KB).sort()){ if(!/^K\d/.test(f)||(re&&!re.test(f))) continue; const L=KB[f].split(/\r?\n/), low=L.map(l=>l.toLowerCase()); let doc='', page='', last=-9;
  for(let i=0;i<L.length;i++){ if(L[i].startsWith('########')&&L[i].replace(/[#\s]/g,'')){ doc=L[i].replace(/^#+\s*/,'').replace(/\s*#+$/,''); page=''; continue; } const pm=L[i].match(/^--- หน้า (\d+)/); if(pm){ page=pm[1]; continue; }
   if(i-last<8||!g.some(s=>has(low[i],s))) continue; const dl=doc.toLowerCase(), idx=[]; let win=''; for(let j=i;j<Math.min(L.length,i+10)&&!L[j].startsWith('####');j++){ win+=low[j]+' '; if(g.some(s=>has(low[j],s))) idx.push(j); }
   if(!g.every(s=>has(win,s)||has(dl,s))) continue; last=i;
   const sc=g.reduce((a,s)=>a+Math.min(3,cnt(win,s))*2+(has(win,s)?3:0)+(has(dl,s)?3:0),0)-(f.startsWith('K07')?6:0), show=[...new Set(idx.slice(0,3).concat(i+1,i+2,i+3))].sort((a,b)=>a-b);
   out.push({doc:doc||f.replace('.txt',''),file:f,page,sc,txt:show.map(j=>(L[j]||'').trim()).filter(x=>x&&!x.startsWith('---')).join('\n'),full:L.slice(Math.max(0,i-3),i+18).map(x=>x.trim()).filter(Boolean).join('\n')}); } }
 out.sort((a,b)=>b.sc-a.sc); found=out.length; res=out.slice(0,25); render();
}
function render(){ root.innerHTML='<div class="ai-head"><h2>AIA Expert 3 โหมด</h2><p>กรอกเคสให้ครบ แล้วให้ Claude ที่ติดตั้งสกิล '+SK+' ตอบจากเอกสาร ผลเป็นความเห็นเบื้องต้น ผลจริงขึ้นกับการพิจารณาของ AIA</p></div><div class="ex-modes" role="group" aria-label="เลือกโหมด">'+Object.entries(MODES).map(([k,m])=>'<button type="button" class="ai-tile'+(S.mode===k?' on':'')+'" aria-pressed="'+(S.mode===k)+'" data-act="mode" data-k="'+k+'"><span><b>'+m.t+'</b><small>'+m.d+'</small></span></button>').join('')+'</div><div class="ex-two">'+left()+right()+'</div>'; save(); drop(); }
function drop(){ const d=document.getElementById('exDrop'); if(!d) return; ['dragover','dragleave','drop'].forEach(n=>d.addEventListener(n,e=>{ e.preventDefault(); d.classList.toggle('over',n==='dragover'); if(n==='drop'&&e.dataTransfer.files[0]) load(e.dataTransfer.files[0]); })); }
async function load(file){ busy=true; render(); try{ const t=await U.unzip(await file.arrayBuffer()); if(!Object.keys(t).some(k=>/^K0?\d/.test(k))) throw new Error('ไม่พบไฟล์ K01 ถึง K15 ในชุดนี้ ต้องเป็นไฟล์ '+SK); for(const k in t) t[k]=norm(t[k]); KB=t; await U.kbSet('expert',t).catch(()=>U.toast('อ่านได้ แต่เก็บในเครื่องไม่สำเร็จ ครั้งหน้าต้องเลือกไฟล์ใหม่')); U.toast('อ่านเอกสารแล้ว พร้อมค้น'); }catch(e){ U.toast(e.message||'อ่านไฟล์ไม่สำเร็จ'); } busy=false; render(); }
let armed=0;
U.bind(root,{
 click(a,b){ const i=+b.dataset.i;
  if(a==='mode'){ S.mode=b.dataset.k; render(); }
  else if(a==='copy'){ const p=pii(); if(p.length){ U.toast('ลบ'+p.join(' และ ')+'ออกก่อน'); return; } U.copy(prompt(),'คัดลอกคำสั่งแล้ว วางในแชท Claude'); }
  else if(a==='clear'){ if(Date.now()-armed>3500){ armed=Date.now(); U.toast('กดอีกครั้งเพื่อล้างเคสนี้'); return; } armed=0; S.v[S.mode]={}; S.att=[]; render(); }
  else if(a==='fromcna'){ let c=null; try{ c=JSON.parse(sGet('aia_cna')||'null'); }catch(e){} const p=c&&c.p; if(!p||p.age==null){ U.toast('ยังไม่มีข้อมูลลูกค้าในแท็บวิเคราะห์ความต้องการ'); return; } const v=S.v[S.mode]; const set=(k,t)=>{ if(t&&!(v[k]||'').trim()) v[k]=t; }; set('who',(p.sex==='m'?'ชาย ':p.sex==='f'?'หญิง ':'')+p.age+' ปี'); set('job',p.income_m?'รายได้ปีละ '+U.baht(p.income_m*12):''); set('old',[p.group_life_sum?'ประกันชีวิตกลุ่ม '+U.baht(p.group_life_sum):'',p.life_sum?'ทุนชีวิตส่วนตัว '+U.baht(p.life_sum):'',p.ci_sum?'ทุนโรคร้ายแรง '+U.baht(p.ci_sum):''].filter(Boolean).join(', ')); set('health',[p.smoker?'สูบบุหรี่':p.smoker===false?'ไม่สูบบุหรี่':'',p.chronic?'มีโรคประจำตัวหรือยาประจำ':'',p.hosp5?'เคยนอน รพ. หรือผ่าตัดใน 5 ปี ระบุรายละเอียดเพิ่ม':''].filter(Boolean).join(', ')); set('need',p.budget_y?'งบไม่เกิน '+U.baht(p.budget_y)+' ต่อปี':''); render(); U.toast('เติมช่องที่ว่างให้แล้ว'); }
  else if(a==='find') find();
  else if(a==='more'){ res[i].open=!res[i].open; render(); }
  else if(a==='attach'){ S.att.push({doc:res[i].doc,txt:res[i].full}); render(); U.toast('แนบแล้ว'); }
  else if(a==='unatt'){ S.att.splice(i,1); render(); }
  else if(a==='dropkb'){ KB=null; res=null; U.kbSet('expert',null).catch(()=>{}); render(); U.toast('ลบเอกสารออกจากเครื่องนี้แล้ว'); }
 },
 input(k,el){ if(k==='q'){ query=el.value; return; } if(k==='kbfile'||k==='scope') return; S.v[S.mode][k]=el.value; save(); const m=MODES[S.mode], v=S.v[S.mode], d=m.f.filter(f=>(v[f[0]]||'').trim()).length; const mt=document.getElementById('exMeter'); mt.firstElementChild.textContent='กรอกแล้ว '+d+' จาก '+m.f.length+' ข้อ'; mt.lastElementChild.style.setProperty('--v',Math.round(d/m.f.length*100)); document.getElementById('exWarn').innerHTML=warn(m.f.filter(f=>f[3]&&!(v[f[0]]||'').trim()),pii()); document.getElementById('exPrev').textContent=prompt(); },
 change(k,el){ if(k==='kbfile'&&el.files[0]) load(el.files[0]); if(k==='scope'){ scope=el.value; if(query) find(); } }
});
root.addEventListener('keydown',e=>{ if(e.key==='Enter'&&e.target.id==='exQ'){ e.preventDefault(); query=e.target.value; find(); } });
render(); U.kbGet('expert').then(t=>{ if(t){ KB=t; render(); } });
})();
