/* แท็บ วิเคราะห์ความต้องการ (Customer Need Analysis) */
(function(){
'use strict';
const U=AIUI, C=CNA, esc=U.esc, baht=U.baht, ic=U.icon;
const root=document.getElementById('cnaRoot');
const STEPS=['ข้อมูลตั้งต้น','ความสนใจ','เลือกหมวด','คำถาม','แผน'];
const blank=()=>({step:0,max:0,p:{},ints:[],open:null,quick:false,asked:[],note:'',found:null,view:'fit'});
let S=blank(); try{ const s=JSON.parse(sGet('aia_cna')||'null'); if(s&&s.p) S=Object.assign(blank(),s); }catch(e){}
const save=()=>sSet('aia_cna',JSON.stringify(S));
const agent=()=>document.body.classList.contains('agent');
const env={rate:(pid,t,G,a)=>rateOf(pid,t,G,a),disc:(pid,sa,t)=>discountPerK(pid,sa,t),plan:(pid,pl,ar,G,a)=>{ const d=DATA.premiums[pid]; if(!d) return null; const A=d.areas?(ar||d.areas[0].key):'_', v=(((d.rates[pl]||{})[A]||{})[G]||{})[a]; return v===undefined?null:v; }};

// ---------- ช่องกรอก ----------
const F0=[
 ['ตัวลูกค้า',[['sex','เพศ','one',C.O.sex],['age','อายุ','num','ปี',1],['occ','อาชีพ หรือลักษณะรายได้','one',C.O.occ],['income_m','รายได้ต่อเดือน','num','บาท',5000]]],
 ['ครอบครัวและภาระ',[['marital','สถานภาพ','one',C.O.marital],['kids','จำนวนบุตร','num','คน',1],['kid_age','อายุบุตรคนเล็ก','num','ปี',1,p=>p.kids>0],['parents_dep','ดูแลค่าใช้จ่ายพ่อแม่','one',C.O.yn],['debt','หนี้คงเหลือ บ้าน รถ อื่นๆ','num','บาท',100000]]],
 ['สวัสดิการและประกันที่มี',[['welfare','สวัสดิการที่มี','many',C.O.welfare],['group_ipd_limit','ประกันกลุ่มจ่ายค่ารักษาต่อครั้ง','num','บาท',10000,p=>C.has(p.welfare,'group_ipd')],['group_life_sum','ทุนประกันชีวิตกลุ่ม','num','บาท',100000,p=>C.has(p.welfare,'group_life')],['health_own','ประกันสุขภาพส่วนตัว','one',C.O.health],['life_sum','ทุนประกันชีวิตส่วนตัวรวม','num','บาท',100000],['ci_sum','ทุนโรคร้ายแรงที่มี','num','บาท',100000],['hasx','มีประกันเหล่านี้แล้ว','flags',[['has_main','แบบหลักของ AIA'],['has_pa','อุบัติเหตุ'],['has_tpd','ทุพพลภาพ'],['has_savings','สะสมทรัพย์ / ยูนิตลิงค์'],['has_annuity','บำนาญ']]]]],
 ['งบและสุขภาพ',[['budget_y','งบเบี้ยต่อปีที่สะดวก','num','บาท',5000],['smoker','สูบบุหรี่ หรือบุหรี่ไฟฟ้า','one',C.O.yn],['chronic','มีโรคประจำตัว หรือทานยาประจำ','one',C.O.yn],['hosp5','นอน รพ. หรือผ่าตัดใน 5 ปี','one',C.O.yn]]]
];
const LABEL={}; F0.forEach(g=>g[1].forEach(f=>LABEL[f[0]]=f[1])); LABEL.income_band='ช่วงรายได้ต่อเดือน';
const OPT={}; F0.forEach(g=>g[1].forEach(f=>{ if(Array.isArray(f[3])) OPT[f[0]]=f[3]; })); OPT.income_band=C.O.band; OPT.q_budget=C.O.budget;
const UNITS={age:' ปี',kid_age:' ปี',kids:' คน'};
const show=(k,v)=>{ if(Array.isArray(v)) return v.map(x=>show(k,x)).join(', '); const o=(OPT[k]||[]).find(o=>o[0]===v); if(o) return o[1]; if(typeof v==='number') return baht(v)+(UNITS[k]||' บาท'); return String(v); };
const same=(a,b)=>String(a)===String(b);
function chips(k,opts,v,many){ const d=opts.some(o=>o[2]); return '<div class="'+(d?'ai-tiles':'ai-chips')+'" role="group">'+opts.map((o,i)=>{ const on=many?C.has(v,o[0]):v!=null&&same(v,o[0]); return '<button type="button" class="'+(d?'ai-tile':'ai-chip')+(on?' on':'')+'" aria-pressed="'+on+'" data-act="'+(many?'many':'one')+'" data-k="'+k+'" data-i="'+i+'">'+(many?'<span class="bx">'+(on?ic('check',12):'')+'</span>':'')+'<span>'+(d?'<b>'+esc(o[1])+'</b><small>'+esc(o[2]||'')+'</small>':esc(o[1]))+'</span></button>'; }).join('')+'</div>'; }
function num(k,v,u,step,quick){ return '<div class="ai-num"><button type="button" data-act="dec" data-k="'+k+'" data-s="'+(step||1)+'" aria-label="ลด">&minus;</button><input type="text" inputmode="numeric" data-in="'+k+'" aria-label="'+esc(LABEL[k]||k)+'" value="'+(v==null?'':baht(v))+'" placeholder="ไม่ทราบ"><span>'+esc(u||'')+'</span><button type="button" data-act="inc" data-k="'+k+'" data-s="'+(step||1)+'" aria-label="เพิ่ม">+</button></div>'+(quick?'<div class="ai-quick">'+quick.map(q=>'<button type="button" data-act="set" data-k="'+k+'" data-v="'+q+'" class="'+(v===q?'on':'')+'">'+baht(q)+'</button>').join('')+'</div>':''); }

// ---------- หน้าแต่ละขั้น ----------
function step0(){
 const p=S.p, pii=C.findPII(S.note);
 let h='<div class="ai-note"><label for="cnaNote"><b>เล่าเรื่องลูกค้า</b><span>พิมพ์หรือวางโน้ตได้เลย ระบบจะเติมช่องด้านล่างให้ ใช้ชื่อเล่นหรือคำว่าลูกค้า ห้ามใส่เลขบัตรหรือเบอร์โทร</span></label><textarea id="cnaNote" data-in="note" rows="4" placeholder="เช่น ชาย 42 วิศวกร เงินเดือน 65k ลูก 2 คน อนุบาล ผ่อนบ้านเหลือ 2.8 ล้าน มีประกันกลุ่ม งบไม่เกินห้าหมื่นต่อปี กังวลมะเร็ง">'+esc(S.note)+'</textarea>'+
  '<div id="cnaPii" class="ai-alert"'+(pii.length?'':' hidden')+'>'+ic('warn')+'<span>พบ'+esc(pii.join(' และ '))+'ในข้อความ ลบออกก่อนอ่านข้อความ</span></div>'+
  '<div class="ai-row"><button type="button" class="ai-btn pri" data-act="read">อ่านข้อความ</button><button type="button" class="ai-btn" data-act="imgprompt">'+ic('copy')+'คัดลอกคำสั่งให้ Claude อ่านภาพแชท</button><button type="button" class="ai-link" data-act="sample">ลองกับลูกค้าตัวอย่าง</button></div>';
 if(S.found){ const k=Object.keys(S.found.fields); h+='<div class="ai-found">'+(k.length?'<b>อ่านได้ '+k.length+' ข้อ</b> ตรวจแล้วแก้ในช่องด้านล่างได้<ul>'+k.map(x=>'<li><span>'+esc(LABEL[x]||x)+'</span><b>'+esc(show(x,S.found.fields[x]))+'</b><small>จากคำว่า “'+esc(S.found.evidence[x]||'')+'”</small></li>').join('')+'</ul>':'ไม่พบข้อมูลที่อ่านได้ ลองใส่คำว่า อายุ เงินเดือน ลูก หรืองบ นำหน้าตัวเลข')+
  Object.keys(S.found.evidence).filter(x=>/_conflict$/.test(x)).map(x=>'<p class="ai-alert">'+ic('warn')+'<span>'+esc(S.found.evidence[x])+' ยืนยันกับลูกค้าอีกครั้ง</span></p>').join('')+'</div>'; }
 h+='</div>';
 for(const [t,fs] of F0){ h+='<fieldset class="ai-fs"><legend>'+t+'</legend><div class="ai-fields">'+fs.filter(f=>{const c=f[5]; return !(typeof c==='function')||c(p);}).map(f=>{ const [k,l,ty]=f; const wide=ty==='many'||ty==='flags'||k==='occ'; return '<div class="ai-f'+(wide?' wide':'')+'"><div class="l">'+esc(l)+'</div>'+(ty==='num'?num(k,p[k],f[3],f[4]):ty==='flags'?'<div class="ai-chips" role="group">'+f[3].map(o=>'<button type="button" class="ai-chip'+(p[o[0]]?' on':'')+'" aria-pressed="'+!!p[o[0]]+'" data-act="flag" data-k="'+o[0]+'"><span class="bx">'+(p[o[0]]?ic('check',12):'')+'</span><span>'+esc(o[1])+'</span></button>').join('')+'</div>':chips(k,f[3],p[k],ty==='many'))+'</div>'; }).join('')+'</div></fieldset>'; }
 return h;
}
function step1(){ const a=agent(); return '<p class="ai-lead">เลือกได้หลายข้อ ระบบจะเปิดหมวดที่เกี่ยวข้องให้ และเสริมด้วยหมวดที่ข้อมูลตั้งต้นบอกว่าควรดู</p><div class="ai-tiles">'+C.INTERESTS.map(x=>{ const on=S.ints.includes(x[0]); return '<button type="button" class="ai-tile'+(on?' on':'')+'" aria-pressed="'+on+'" data-act="int" data-k="'+x[0]+'"><span class="bx">'+(on?ic('check',12):'')+'</span><span><b>'+esc(a?x[1]:x[2])+'</b>'+(a?'<small>เปิดหมวด '+x[3].map(n=>C.CATS[n].n).join(', ')+'</small>':'')+'</span></button>'; }).join('')+'</div>'; }
function step2(){
 const sug=C.suggestCats(S.p,S.ints), ids=sug.map(x=>x.n); if(!S.open) S.open=ids.slice();
 const card=(n,w,rec)=>{ const on=S.open.includes(n), c=C.CATS[n]; return '<button type="button" class="ai-cat'+(on?' on':'')+'" aria-pressed="'+on+'" data-act="cat" data-k="'+n+'"><span class="bx">'+(on?ic('check',12):'')+'</span><span class="t"><b>'+esc(agent()?c.n:c.c)+'</b>'+(w?'<small>'+esc(w)+'</small>':'')+'</span><em>'+(on?(rec?'แตะเพื่อตัดออก':'เพิ่มแล้ว'):(rec?'ตัดออกแล้ว':'แตะเพื่อเพิ่ม'))+'</em></button>'; };
 const rest=C.ORDER.filter(n=>!ids.includes(n));
 return '<h4>หมวดที่แนะนำ</h4>'+(sug.length?'<div class="ai-cats">'+sug.map(x=>card(x.n,agent()?x.why.join(' และ '):[...new Set(x.why.map(w=>/^ลูกค้าสนใจ/.test(w)?'คุณสนใจเรื่องนี้':w))].join(' และ '),true)).join('')+'</div>':'<p class="ai-lead">ยังไม่มีหมวดที่แนะนำ เลือกจากหมวดอื่นด้านล่าง</p>')+(rest.length?'<h4>หมวดอื่น</h4><div class="ai-cats">'+rest.map(n=>card(n,agent()?C.CATS[n].c:'',false)).join('')+'</div>':'')+
 ((S.p.kids>0||S.p.debt>0)&&!S.open.includes(1)?'<p class="ai-alert">'+ic('warn')+'<span>ลูกค้ามีบุตรหรือมีหนี้ แต่หมวดคุ้มครองรายได้ถูกตัดออก</span></p>':'')+
 '<h4>ถามละเอียดแค่ไหน</h4><div class="ai-tiles two"><button type="button" class="ai-tile'+(!S.quick?' on':'')+'" aria-pressed="'+!S.quick+'" data-act="quick" data-v="0"><span><b>ละเอียด</b><small>ถามครบทุกข้อ คิดทุนจากตัวเลขจริงของลูกค้า</small></span></button><button type="button" class="ai-tile'+(S.quick?' on':'')+'" aria-pressed="'+S.quick+'" data-act="quick" data-v="1"><span><b>เร็ว</b><small>ถามเฉพาะข้อสำคัญ ใช้ทุนขั้นสำเร็จรูปตามงบ</small></span></button></div>';
}
function qList(){ const l=C.questions(S.p,S.open||[],S.quick,S.asked); S.asked=l.map(q=>q.k); return l; }
function step3(){
 const l=qList(), a=agent(); if(!l.length) return '<p class="ai-lead">ข้อมูลครบแล้ว กดถัดไปเพื่อดูแผน</p>';
 const groups=[[0,'ข้อมูลพื้นฐานที่ยังขาด'],...C.ORDER.slice().sort((x,y)=>x-y).map(n=>[n,a?C.CATS[n].n:C.CATS[n].c]),[99,'คำถามท้าย']]; let h='';
 for(const [c,t] of groups){ const q=l.filter(x=>x.cat===c); if(!q.length) continue; h+='<fieldset class="ai-fs"><legend>'+esc(t)+'</legend>'+q.map(x=>{ LABEL[x.k]=LABEL[x.k]||x.a; if(x.o) OPT[x.k]=x.o; const v=S.p[x.k]; return '<div class="ai-q"><div class="l">'+esc(a?x.a:x.c)+(a&&x.why?'<small>'+esc(x.why)+'</small>':'')+'</div>'+(x.t==='num'?num(x.k,v,x.u,x.step,x.quick):chips(x.k,x.o,v,x.t==='many'))+'</div>'; }).join('')+'</fieldset>'; }
 return h;
}
const ROLE={main:'หลัก',addon:'เสริม',alt:'ทางเลือก',option:'แบ่งทุน'};
let R=null;
const nm=x=>x.name+(x.who?' ('+x.who+')':'');
function planTable(items,total,budget){
 const main=items.filter(x=>x.role==='main'||x.role==='addon'), alt=items.filter(x=>x.role==='alt'||x.role==='option');
 const tr=x=>'<tr class="r-'+x.role+'"><td><span class="ai-role '+x.role+'">'+ROLE[x.role]+'</span><b>'+esc(nm(x))+'</b><span class="sub">'+esc(x.label||'')+'</span></td><td data-l="เหตุผล">'+esc(x.why.filter(Boolean).join(' และ '))+'</td><td class="num" data-l="เบี้ยต่อปี">'+(x.prem?'<b>'+baht(x.prem.y)+'</b><span class="sub">'+esc(x.prem.tag)+'</span>'+(agent()?'<span class="sub how">'+esc(x.prem.how)+(x.prem.alt?' '+esc(x.prem.alt):'')+'</span>':''):'<b>ดูใน iPoS+</b><span class="sub">ไม่มีตารางเบี้ยในชุดเอกสาร</span>')+'</td></tr>';
 return '<table class="ai-plan"><thead><tr><th>แบบประกันและทุน</th><th>เหตุผล</th><th class="num">เบี้ยต่อปี (บาท)</th></tr></thead><tbody>'+main.map(tr).join('')+'</tbody><tfoot><tr><td colspan="2">เบี้ยรวมต่อปี'+(budget?' เทียบงบ '+baht(budget)+' บาท':'')+'</td><td class="num"><b>'+baht(total)+'</b>'+(budget?'<span class="sub">'+(total<=budget?'เหลือในงบ '+baht(budget-total):'เกินงบ '+baht(total-budget))+'</span>':'')+'</td></tr></tfoot>'+(alt.length?'<tbody class="alts"><tr class="sep"><td colspan="3">ทางเลือกอื่น ไม่รวมในเบี้ยรวม</td></tr>'+alt.map(tr).join('')+'</tbody>':'')+'</table>';
}
function step4(){
 const p=S.p; if(p.age==null||p.sex==null) return '<div class="ai-empty"><b>ยังออกแผนไม่ได้</b><p>ต้องมีอายุและเพศของลูกค้าก่อน เพราะใช้เลือกแบบและคิดเบี้ย</p><button type="button" class="ai-btn pri" data-act="go" data-v="0">ไปกรอกอายุและเพศ</button></div>';
 if(p.age>75) return '<div class="ai-empty"><b>กฎยังไม่ครอบคลุมกรณีนี้</b><p>แบบประกันในชุดนี้รับอายุไม่เกิน 75 ปี</p></div>';
 if(!S.open||!S.open.length) return '<div class="ai-empty"><b>ยังไม่ได้เลือกหมวด</b><p>เลือกอย่างน้อยหนึ่งหมวดเพื่อออกแผน</p><button type="button" class="ai-btn pri" data-act="go" data-v="2">ไปเลือกหมวด</button></div>';
 R=C.buildPlan(p,S.open,S.quick,env); const v=R.fit&&S.view==='fit', ai=U.agentInfo.get();
 let h='<div class="ai-print-h"><b>แผนความคุ้มครองเบื้องต้น</b> ลูกค้า'+(p.sex==='m'?'ชาย':'หญิง')+' อายุ '+p.age+' ปี วันที่ '+new Date().toLocaleDateString('th-TH',{day:'numeric',month:'long',year:'numeric'})+'</div>';
 h+='<section class="ai-sec"><h4>สิ่งที่มีอยู่แล้ว</h4>'+(R.have.length?'<ul class="ai-ul">'+R.have.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'<p class="ai-lead">ยังไม่มีข้อมูลสวัสดิการหรือกรมธรรม์เดิม</p>')+'</section>';
 h+='<section class="ai-sec"><h4>ช่องว่างที่ควรปิด</h4><ol class="ai-gaps">'+R.gaps.map(g=>'<li><b>'+esc(C.CATS[g.c].n)+'</b><span>'+esc(g.txt)+'</span>'+(agent()?'<small>'+esc(g.f)+'</small>':'')+'</li>').join('')+'</ol></section>';
 h+='<section class="ai-sec"><div class="ai-sech"><h4>แผนที่แนะนำ</h4>'+(R.fit?'<div class="ai-seg" role="group" aria-label="เลือกชุดแผน"><button type="button" data-act="view" data-v="fit" class="'+(v?'on':'')+'" aria-pressed="'+v+'">ชุดที่อยู่ในงบ '+baht(R.fit.total)+'</button><button type="button" data-act="view" data-v="full" class="'+(!v?'on':'')+'" aria-pressed="'+!v+'">ปิดครบทุกช่องว่าง '+baht(R.total)+'</button></div>':'')+'</div>'+
  (v?planTable(R.fit.items.concat(R.items.filter(x=>x.role==='option')),R.fit.total,R.budget)+'<div class="ai-cuts"><b>ปรับจากแผนเต็มเพื่อให้อยู่ในงบ '+baht(R.budget)+' บาท</b><ul class="ai-ul">'+R.fit.cuts.map(c=>'<li>'+esc(c.txt)+'</li>').join('')+'</ul>'+(R.fit.still.length?'<p>ช่องว่างที่ยังเปิดอยู่: '+R.fit.still.map(c=>C.CATS[c].n).join(', ')+'</p>':'')+'</div>':(R.fitNone?'<p class="ai-lead">งบ '+baht(R.budget)+' บาทต่อปี ต่ำกว่าเบี้ยขั้นต่ำของแบบที่ตรงกับความต้องการ ตารางนี้จึงเป็นแผนเต็ม</p>':'')+planTable(R.items,R.total,R.budget))+'</section>';
 h+='<section class="ai-sec"><h4>ข้อที่ต้องเช็กเพิ่ม</h4><ul class="ai-ul">'+R.checks.map(c=>'<li>'+esc(c)+'</li>').join('')+'</ul></section>';
 h+='<section class="ai-sec ai-sign"><h4>ผู้จัดทำ</h4><div class="ai-fields">'+[['name','ชื่อตัวแทน'],['tel','เบอร์โทร'],['code','รหัสตัวแทน'],['lic','เลขที่ใบอนุญาต']].map(f=>'<div class="ai-f"><label class="l" for="cnaA_'+f[0]+'">'+f[1]+'</label><input id="cnaA_'+f[0]+'" type="text" class="ai-in" data-in="agent_'+f[0]+'" value="'+esc(ai[f[0]]||'')+'"></div>').join('')+'</div><p class="ai-disc">'+esc(C.DISCLAIMER)+'</p></section>';
 h+='<div class="ai-actions"><button type="button" class="ai-btn pri" data-act="line">'+ic('copy')+'คัดลอกข้อความ LINE</button><button type="button" class="ai-btn" data-act="print">'+ic('print')+'พิมพ์หรือบันทึก PDF</button><button type="button" class="ai-btn" data-act="handoff">'+ic('copy')+'คัดลอกสรุปส่งต่อ</button><button type="button" class="ai-btn" data-act="toplan">'+ic('plus')+'ส่งเข้าแท็บแผนของคุณ</button></div>';
 return h;
}
function cur(){ return R&&R.fit&&S.view==='fit'?{items:R.fit.items,total:R.fit.total}:{items:R.items.filter(x=>x.role==='main'||x.role==='addon'),total:R.total}; }
function lineText(){ const c=cur(), a=U.agentInfo.get(), L=['สรุปแผนความคุ้มครองเบื้องต้น','']; L.push('เรื่องที่ควรดูแล'); R.gaps.forEach(g=>L.push('- '+C.CATS[g.c].n+': '+g.txt)); L.push('','แผนที่แนะนำ'); c.items.forEach(x=>L.push('- '+nm(x)+' '+(x.label||'')+((x.label||'').startsWith('เบี้ย ')&&x.prem?'':x.prem?' เบี้ย '+baht(x.prem.y)+' บาทต่อปี':' เบี้ยแจ้งเพิ่มเติม'))); L.push('','เบี้ยรวมประมาณ '+baht(c.total)+' บาทต่อปี'+(R.budget?' (งบ '+baht(R.budget)+' บาท)':'')); if(a.name) L.push('',a.name+(a.tel?' โทร '+a.tel:'')+(a.lic?' ใบอนุญาตเลขที่ '+a.lic:'')); L.push('',C.DISCLAIMER); return L.join('\n'); }
function handoff(){ const c=cur(), p=S.p; return ['ข้อมูลลูกค้า (ไม่ระบุชื่อ)',Object.keys(p).filter(k=>p[k]!=null&&p[k]!==''&&LABEL[k]).map(k=>'- '+LABEL[k]+': '+show(k,p[k])).join('\n'),'','ช่องว่าง',R.gaps.map(g=>'- '+C.CATS[g.c].n+': '+g.txt+' ('+g.f+')').join('\n'),'','แผน',c.items.map(x=>'- ['+ROLE[x.role]+'] '+nm(x)+' '+(x.label||'')+' เบี้ย '+(x.prem?baht(x.prem.y)+' ('+x.prem.tag+')':'ดูใน iPoS+')+' เหตุผล: '+x.why.join(' และ ')).join('\n'),'- เบี้ยรวม '+baht(c.total)+' บาทต่อปี','','งานที่ต้องทำต่อ',R.checks.map(x=>'- '+x).join('\n')].join('\n'); }
function toPlan(){
 const c=cur(); let n=0; const miss=[]; document.getElementById('cAge').value=S.p.age; document.getElementById('cGender').value=S.p.sex==='m'?'M':'F';
 for(const x of c.items){ const id=C.SITEID[x.id]; if(!id||!byId[id]){ miss.push(x.name); continue; } const pd=DATA.premiums[id]; sel[id]={id,sa:x.sa||byId[id].minSA||1000000,term:byId[id].terms[0],rider:'low',manual:x.id==='LTI'&&x.prem?String(x.prem.y):'',ci:nextColorIdx(),plan:pd&&pd.plans&&pd.plans.length?(x.plan||pd.plans[0].key):undefined,area:pd&&pd.areas?(x.area||pd.areas[0].key):undefined}; const t={PLP:(x.term||20)+'pay',LGPP:'20pay',LGP:'15pay',ANNSURE:'to60'}[x.id]; if(t&&byId[id].terms.includes(t)) sel[id].term=t; n++; }
 if(!n){ U.toast('แบบในชุดนี้ยังไม่มีในแท็บแผนของคุณ'); return; } renderAll(); switchTab('quote'); U.toast('ส่งแล้ว '+n+' รายการ'+(miss.length?' แบบที่ไม่มีในแท็บแผนของคุณ: '+miss.join(', '):''),miss.length?7000:undefined);
}
const IMG_PROMPT='/fa-customer-need-analysis\nโน้ตเละ: อ่านภาพแชท โน้ต และเอกสารที่แนบทุกชิ้นให้ครบ แล้วสรุปข้อมูลลูกค้าเป็นข้อความบรรทัดเดียวสำหรับวางในเว็บ AIA Planner\nใช้คำนำหน้าตามนี้ เว้นข้อที่ไม่พบ: ชาย/หญิง ตามด้วยอายุ, อาชีพ, เงินเดือน, สถานภาพ, ลูก N คน อายุคนเล็ก, ผ่อนบ้าน เหลือเท่าไร, ประกันกลุ่ม/ประกันสังคม, งบต่อปี, สูบบุหรี่หรือไม่สูบ, โรคประจำตัว, เคยผ่าตัดหรือนอนโรงพยาบาล, เรื่องที่กังวล\nห้ามใส่ชื่อจริง เลขบัตรประชาชน เบอร์โทร หรือเลขกรมธรรม์ จากนั้นบอกข้อมูลที่ขัดกัน จุดเสี่ยงที่ต้องเช็ก และข้อมูลที่ยังขาดแยกไว้ด้านล่าง';
const SAMPLE='ชาย 42 วิศวกรซ่อมบำรุง เงินเดือน 65k แต่งงานแล้ว ลูก 2 คน ป.1 และอนุบาล ผ่อนบ้านเหลือ 2.8 ล้าน มีประกันกลุ่มและประกันสังคม เลิกบุหรี่แล้ว วันเกิด 28 ส.ค. 28 ปีที่แล้วส่องกล้องเอานิ่วออก เพื่อนเพิ่งเจอมะเร็งเลยอยากได้เงินก้อน อยากลดหย่อนภาษี คิดเรื่องเกษียณด้วยแต่ไม่รีบ งบไม่เกินห้าหมื่นต่อปี ช่วงนี้กลับมาสูบนิดหน่อย';

// ---------- โครงหน้า ----------
function side(){ const p=S.p, k=Object.keys(p).filter(k=>p[k]!=null&&p[k]!==''&&p[k]!==false&&LABEL[k]&&!(Array.isArray(p[k])&&!p[k].length)&&F0.some(g=>g[1].some(f=>f[0]===k))); return '<aside class="ai-side"><b>ข้อมูลที่มีตอนนี้</b>'+(k.length?'<dl>'+k.map(x=>'<div><dt>'+esc(LABEL[x])+'</dt><dd>'+esc(show(x,p[x]))+'</dd></div>').join('')+'</dl>':'<p>ยังไม่มี เริ่มจากเล่าเรื่องลูกค้าหรือกรอกช่อง</p>')+(S.open&&S.step>2?'<b>หมวดที่เปิด</b><ul>'+C.ORDER.filter(n=>S.open.includes(n)).map(n=>'<li>'+C.CATS[n].n+'</li>').join('')+'</ul>':'')+'<button type="button" class="ai-link" data-act="reset">'+ic('trash',16)+'ล้างข้อมูลลูกค้า</button><p class="sm">ข้อมูลอยู่ในแท็บเบราว์เซอร์นี้เท่านั้น ปิดแท็บแล้วหายไป</p></aside>'; }
function render(top){
 const body=[step0,step1,step2,step3,step4][S.step]();
 root.innerHTML='<div class="ai-head"><div><h2>วิเคราะห์ความต้องการ</h2><p>ตอบตามจริงเท่าที่รู้ ได้แผน ทุน เหตุผล และเบี้ยที่พอดีกับงบ</p></div></div><ol class="ai-steps">'+STEPS.map((t,i)=>'<li class="'+(i===S.step?'on':i<=S.max?'done':'')+'"><button type="button" data-act="go" data-v="'+i+'"'+(i>S.max?' disabled':'')+(i===S.step?' aria-current="step"':'')+'><span>'+(i+1)+'</span>'+t+'</button></li>').join('')+'</ol>'+
 '<div class="ai-grid'+(S.step===4?' full':'')+'"><div class="ai-main"><div class="ai-body s'+S.step+'">'+body+'</div><div class="ai-nav">'+(S.step>0?'<button type="button" class="ai-btn" data-act="prev">'+ic('back')+'ย้อนกลับ</button>':'')+'<span></span>'+(S.step<4?'<button type="button" class="ai-btn pri" data-act="next">'+(S.step===3?'ออกแผน':'ถัดไป')+ic('next')+'</button>':'<button type="button" class="ai-btn" data-act="reset">เริ่มลูกค้าใหม่</button>')+'</div></div>'+(S.step<4?side():'')+'</div>';
 save(); if(top){ const y=root.getBoundingClientRect().top+scrollY-(document.querySelector('header').offsetHeight||0)-12; if(scrollY>y) scrollTo({top:Math.max(0,y)}); }
}
function go(i){ if(i===3&&S.step!==3) S.asked=[]; if(i===2&&S.step<2) S.open=null; S.step=i; S.max=Math.max(S.max,i); render(true); }
const parseNum=t=>{ t=String(t).trim(); if(!t) return null; const u=/ล้าน/.test(t)?1e6:/แสน/.test(t)?1e5:/หมื่น/.test(t)?1e4:/พัน|k$/i.test(t)?1e3:1, d=t.replace(/[^\d.]/g,''); return d===''?null:Math.round(+d*u); };
const setP=(k,v)=>{ if(v==null||v===''||(Array.isArray(v)&&!v.length)) delete S.p[k]; else S.p[k]=v; };
let armed=0;
U.bind(root,{
 click(a,b){ const k=b.dataset.k, v=b.dataset.v;
  if(a==='one'){ const o=OPT[k][+b.dataset.i][0]; setP(k,S.p[k]!=null&&same(S.p[k],o)?null:o); render(); }
  else if(a==='many'){ const o=OPT[k][+b.dataset.i][0], l=(S.p[k]||[]).slice(), i=l.indexOf(o); i<0?l.push(o):l.splice(i,1); setP(k,l); render(); }
  else if(a==='flag'){ setP(k,S.p[k]?null:true); render(); }
  else if(a==='inc'||a==='dec'){ const s=+b.dataset.s; const base=S.p[k]==null?(k==='age'?35:0):S.p[k]; setP(k,S.p[k]==null&&k==='age'?35:Math.max(0,base+(a==='inc'?s:-s))); render(); }
  else if(a==='set'){ setP(k,+v); if(+v===0) S.p[k]=0; render(); }
  else if(a==='int'){ const i=S.ints.indexOf(k); i<0?S.ints.push(k):S.ints.splice(i,1); S.open=null; render(); }
  else if(a==='cat'){ const n=+k, i=S.open.indexOf(n); i<0?S.open.push(n):S.open.splice(i,1); render(); }
  else if(a==='quick'){ S.quick=v==='1'; render(); }
  else if(a==='view'){ S.view=v; render(); }
  else if(a==='go') go(+v); else if(a==='next') go(S.step+1); else if(a==='prev') go(S.step-1);
  else if(a==='read'){ const x=C.findPII(S.note); if(x.length){ U.toast('ลบ'+x.join(' และ ')+'ออกจากข้อความก่อน'); return; } if(!S.note.trim()){ U.toast('พิมพ์หรือวางข้อความก่อน'); return; } const r=C.parseNote(S.note); S.found=r; Object.assign(S.p,r.fields); S.ints=[...new Set(S.ints.concat(r.interests))]; S.open=null; render(); }
  else if(a==='sample'){ S=blank(); S.note=SAMPLE; const r=C.parseNote(SAMPLE); S.found=r; S.p=Object.assign({},r.fields,{group_ipd_limit:40000}); S.ints=r.interests; render(); U.toast('ใส่ลูกค้าตัวอย่างแล้ว'); }
  else if(a==='imgprompt') U.copy(IMG_PROMPT,'คัดลอกคำสั่งแล้ว วางใน Claude พร้อมแนบภาพ');
  else if(a==='line') U.copy(lineText(),'คัดลอกข้อความ LINE แล้ว'); else if(a==='handoff') U.copy(handoff(),'คัดลอกสรุปส่งต่อแล้ว');
  else if(a==='toplan') toPlan();
  else if(a==='print'){ document.body.classList.add('print-cna'); const off=()=>{ document.body.classList.remove('print-cna'); removeEventListener('afterprint',off); }; addEventListener('afterprint',off); window.print(); }
  else if(a==='reset'){ if(Date.now()-armed>3500){ armed=Date.now(); U.toast('กดอีกครั้งเพื่อล้างข้อมูลลูกค้าคนนี้'); return; } armed=0; S=blank(); render(true); }
 },
 input(k,el){ if(k==='note'){ S.note=el.value; save(); const x=C.findPII(S.note), b=document.getElementById('cnaPii'); b.hidden=!x.length; if(x.length) b.querySelector('span').textContent='พบ'+x.join(' และ ')+'ในข้อความ ลบออกก่อนอ่านข้อความ'; } else if(k.startsWith('agent_')){ const a=U.agentInfo.get(); a[k.slice(6)]=el.value; U.agentInfo.set(a); } else { const v=parseNum(el.value); if(v==null) delete S.p[k]; else S.p[k]=v; save(); } },
 change(k,el){ if(k==='note'||k.startsWith('agent_')) return; const v=parseNum(el.value); if(v==null) delete S.p[k]; else S.p[k]=v; el.value=v==null?'':baht(v); save(); if(S.step===0&&(k==='kids')) setTimeout(()=>{ if(!root.contains(document.activeElement)||document.activeElement===document.body) render(); },0); }
});
window.renderCna=()=>render();
render();
})();
