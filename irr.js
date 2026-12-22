/* แท็บคำนวณ IRR: กระแสเงินสดของแบบประกันที่ถือจนครบสัญญา คิดแบบเดียวกับ XIRR ของ Excel
   XIRR หาอัตรา r ที่ทำให้ ผลรวมของ กระแสเงินสด / (1+r)^((วันที่ - วันแรก)/365) = 0
   ใช้ข้อมูลเบี้ยและเงินคืนจาก DATA, BEN และ LI999 ใน index.html */
const IRR_MONTH_FACTOR=0.09;            // เบี้ยรายเดือน = เบี้ยรายปี x 0.09
const IRR_DAY=86400000;
let irrState=null, irrLast=null, irrCmpLast=null;
/* แบบที่ไม่มีตารางเบี้ยในเว็บ ผู้ใช้กรอกเบี้ยจากใบเสนอขาย: จ่าย 5 ปี ครบสัญญาอายุ 99 (โบรชัวร์ Legacy Prestige Protection 10/2024) */
const IRR_MANUAL={legacy_prestige_protection:{pay:5,atAge:99,pct:100,maxAge:75,floor:'paid'}};

/* ---------- วันที่ (UTC ทั้งหมด กันเวลาเลื่อน) ---------- */
function irrDate(iso){ const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(iso||''); if(!m) return null; const d=new Date(Date.UTC(+m[1],m[2]-1,+m[3])); return d.getUTCMonth()===m[2]-1&&+m[1]>=1901&&+m[1]<=2200?d:null; }
function irrEdate(d,n){ const y=d.getUTCFullYear(), m=d.getUTCMonth()+n, last=new Date(Date.UTC(y,m+1,0)).getUTCDate(); return new Date(Date.UTC(y,m,Math.min(d.getUTCDate(),last))); }
function irrSerial(d){ return Math.round(d.getTime()/IRR_DAY)+25569; }
function irrDateTh(d){ return d.toLocaleDateString('th-TH',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'}); }

/* ---------- เครื่องคิด ---------- */
function irrSolve(cf,years){            // หาค่า r ด้วยการแบ่งครึ่งช่วง ไม่หลุดเมื่อผลใกล้ศูนย์หรือติดลบ
  const f=r=>cf.reduce((s,v,i)=>s+v/Math.pow(1+r,years[i]),0);
  if(!cf.some(v=>v>0)||!cf.some(v=>v<0)) return null;
  let lo=-0.9,hi=10,flo=f(lo);
  if(flo*f(hi)>0) return null;
  for(let i=0;i<200;i++){ const m=(lo+hi)/2, fm=f(m); if(flo*fm<=0) hi=m; else { lo=m; flo=fm; } }
  return (lo+hi)/2;
}
function xirr(cf,dates){ return irrSolve(cf,dates.map(d=>(d-dates[0])/IRR_DAY/365)); }
function irrTaxSaved(ded,t){ return t.net>0 ? progressiveTax(t.net).tax-progressiveTax(Math.max(0,t.net-ded)).tax : ded*t.rate; }

/* แผนการรับจ่ายต่อปี: pay = จำนวนปีที่จ่ายเบี้ย, recv = [{yr: ปีนับจากวันเริ่ม, pct: % ของทุน, mat}] */
function irrPlan(id,o){
  if(id==='lifetime_income_999'){
    if(!(o.age>=0&&o.age<=65)) return null;
    const N=li999Years(o.age), recv=[];
    for(let y=1;y<=N;y++){ const c=li999CashbackPct(y,o.age); if(c) recv.push({yr:y,pct:c}); if(y===N) recv.push({yr:y,pct:LI999.maturityPct,mat:true}); }
    return {prem:o.sa*LI999.refRate/1000,pay:LI999.payYears,N,recv};
  }
  const man=IRR_MANUAL[id];
  if(man) return o.age>=0&&o.age<=man.maxAge?{prem:null,pay:man.pay,N:man.atAge-o.age,recv:[{yr:man.atAge-o.age,pct:man.pct,mat:true}],floor:man.floor}:null;
  const spec=BEN[id], s=benefitSchedule(id,o);
  if(!s||s.prem==null||!s.pay) return null;
  const matY=maturityYearOf(spec,o.age), recv=[];
  for(const r of s.rows){
    if(s.type==='annuity'){ const p=spec.annuity.pctPerYear, pct=typeof p==='object'?p[o.gender]:p; if(r.recvThis>0) recv.push({yr:r.y-1,pct,ann:true}); continue; }   // บำนาญจ่าย ณ วันครบรอบอายุนั้น
    const c=cashbackPctOf(spec,r.y,o.age); if(c) recv.push({yr:r.y,pct:c});
    if(r.y===matY) recv.push({yr:spec.maturity.atAge===99?99-o.age:r.y,pct:spec.maturity.pct,mat:true});   // ครบสัญญาวันครบรอบอายุ 99
  }
  if(!recv.length) return null;
  return {prem:s.prem,pay:Math.min(s.pay,s.rows.length),N:Math.max(...recv.map(r=>r.yr)),recv,floor:spec.matFloor};
}
/* กระแสเงินสดเต็มตาราง: ทุกปี (step 12) หรือทุกเดือน (step 1) แล้วต่อด้วยแถวภาษีรายปีภาษี */
function irrCalc(plan,o,freq){
  const step=freq==='month'?1:12, inst=freq==='month'?Math.round(o.prem*o.factor*100)/100:o.prem;
  const rows=[];
  for(let m=0;m<=plan.N*12;m+=step){
    const rv=m%12===0?plan.recv.filter(r=>r.yr===m/12):[];
    const pct=rv.reduce((s,r)=>s+r.pct,0);
    rows.push({m,date:irrEdate(o.start,m),prem:m<plan.pay*12?inst:0,pct,recv:pct/100*o.sa,mat:rv.some(r=>r.mat),ann:rv.some(r=>r.ann)});
  }
  const mr=plan.floor&&rows.find(r=>r.mat);     // เงินครบสัญญาไม่ต่ำกว่าเบี้ยที่จ่ายจริง
  if(mr) mr.recv=Math.max(mr.recv,rows.reduce((s,r)=>s+r.prem-(plan.floor==='net'&&r!==mr?r.recv:0),0));
  const y0=o.start.getUTCFullYear(), nTax=plan.pay+1, tax=[];
  for(let i=0;i<nTax;i++){
    const yr=y0+i, due=rows.filter(r=>r.prem>0&&r.date.getUTCFullYear()===yr);
    const paid=due.reduce((s,r)=>s+r.prem,0), ded=Math.min(paid,o.cap), saved=irrTaxSaved(ded,o.tax);
    const date=paid?(o.when==='next'?new Date(Date.UTC(yr+1,2,31)):due[due.length-1].date):o.start;
    tax.push({yr,paid,ded,saved,date});
  }
  const cf=rows.map(r=>r.recv-r.prem), ds=rows.map(r=>r.date);
  const sum=(a,k)=>a.reduce((s,r)=>s+r[k],0);
  const base=xirr(cf,ds), withTax=xirr(cf.concat(tax.map(t=>t.saved)),ds.concat(tax.map(t=>t.date)));
  const g=irrSolve(cf,cf.map((_,i)=>i*step/12));
  return {freq,step,inst,rows,tax,prem:sum(rows,'prem'),recv:sum(rows,'recv'),saved:sum(tax,'saved'),base,withTax,grid:g};
}

/* ---------- หน้าจอ ---------- */
function irrProducts(){
  return DATA.catalog.filter(p=>{
    if(p.id==='lifetime_income_999'||IRR_MANUAL[p.id]) return true;
    if(!BEN[p.id]||!(DATA.premiums[p.id]||{}).terms) return false;
    return p.terms.some(t=>[20,35,45].some(age=>irrPlan(p.id,{age,gender:'F',sa:1000000,term:t})));
  });
}
function irrRange(p){ return {min:p.minSA||0,max:p.maxSA||Infinity}; }
function irrDefaultSA(id){ const it=sel[id]; if(it&&parseFloat(it.sa)>0) return parseFloat(it.sa); if(id==='lifetime_income_999') return LI999.brochureExample.sa; return (BEN[id]||{}).defaultSA||Math.max(byId[id].minSA||0,1000000); }
const irrR2=v=>Math.round(v*1e4)/100||0;          // กันผล -0.00%
const irrPct=v=>v==null?'คำนวณไม่ได้':irrR2(v).toFixed(2)+'%';
const irrPts=v=>v==null?'คำนวณไม่ได้':(irrR2(v)>=0?'+':'')+irrR2(v).toFixed(2)+'%';
const irrEl=id=>document.getElementById('irr'+id);
const irrNum=id=>{ const v=parseFloat(unnum(irrEl(id).value)); return Number.isFinite(v)&&v>0?v:0; };

function irrInit(){
  if(irrState) return;
  irrState={};
  const ps=irrProducts(), cats=[...new Set(['saving',...ps.map(p=>p.cat)])], c=customer(), now=new Date();
  const iso=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
  document.getElementById('irrRoot').innerHTML=`
  <div class="irrmode" role="group" aria-label="รูปแบบการคำนวณ"><button type="button" id="irrMode1" aria-pressed="true" onclick="irrSetMode(false)">คำนวณแบบเดียว</button><button type="button" id="irrMode2" aria-pressed="false" onclick="irrSetMode(true)">เทียบหลายแบบ</button></div>
  <div class="irrwrap" id="irrWrap">
   <form class="taxbox irrform" onsubmit="return false">
    <h4 class="only1">แบบประกันและการจ่ายเบี้ย</h4>
    <h4 class="only2">เลือกแบบที่จะเทียบ</h4><div class="only2 irrpick" id="irrPickBox">${irrPickerHtml(ps)}</div>
    <h4 class="only2">ข้อมูลร่วมของทุกแบบ</h4>
    <div class="fld only1"><label for="irrProd">แบบประกัน</label><select id="irrProd">${cats.map(k=>`<optgroup label="${CATNAME[k]}">${ps.filter(p=>p.cat===k).map(p=>`<option value="${p.id}">${p.en}</option>`).join('')}</optgroup>`).join('')}</select></div>
    <div class="fld only1" id="irrTermRow"><label for="irrTerm">แบบชำระเบี้ย</label><select id="irrTerm"></select></div>
    <div class="incgrid">
     <div class="fld"><label for="irrAge">อายุ (ปี)</label><input id="irrAge" type="number" min="0" max="80" value="${c.age!=null?c.age:35}"></div>
     <div class="fld"><label for="irrGender">เพศ</label><select id="irrGender"><option value="M">ชาย</option><option value="F">หญิง</option></select></div>
    </div>
    <div class="fld only2"><label for="irrBasis">เทียบโดยให้</label><select id="irrBasis"><option value="prem">เบี้ยรายปีเท่ากัน</option><option value="sa">ทุนประกันเท่ากัน</option></select></div>
    <div class="fld only2"><label for="irrAmt" id="irrAmtLab">เบี้ยรายปีต่อแบบ (บาท)</label><input id="irrAmt" type="text" inputmode="numeric" autocomplete="off" value="100,000"><div class="psub">แก้ทุนและเบี้ยรายแบบได้ในตารางผล</div></div>
    <div class="fld only1"><label for="irrSA">ทุนประกัน (บาท)</label><input id="irrSA" type="text" inputmode="numeric" autocomplete="off"></div>
    <div class="fld only1"><label for="irrPrem">เบี้ยรายปี (บาท)</label><input id="irrPrem" type="text" inputmode="numeric" autocomplete="off"><div class="psub" id="irrPremHint"></div></div>
    <div class="fld"><label for="irrFreq">งวดจ่ายเบี้ย</label><select id="irrFreq"><option value="year">รายปี</option><option value="month">รายเดือน</option></select></div>
    <div class="fld"><label for="irrFactor">ตัวคูณเบี้ยรายเดือน (เทียบเบี้ยรายปี)</label><input id="irrFactor" type="number" min="0.08" max="0.12" step="0.001" value="${IRR_MONTH_FACTOR}"><div class="psub" id="irrFactorHint"></div></div>
    <div class="fld"><label for="irrStart">วันที่เริ่มสัญญา</label><input id="irrStart" type="date" value="${iso}"></div>
    <h4 class="irrh">สิทธิลดหย่อนภาษี</h4>
    <div class="fld"><label for="irrRate">ขั้นภาษีสูงสุดของลูกค้า</label><select id="irrRate">${[0,.05,.1,.15,.2,.25,.3,.35].map(r=>`<option value="${r}"${r===.2?' selected':''}>${Math.round(r*100)}%</option>`).join('')}<option value="net">คิดจากเงินได้สุทธิ</option></select></div>
    <div class="fld exprow" id="irrNetRow"><label for="irrNet">เงินได้สุทธิต่อปี ก่อนหักเบี้ยฉบับนี้ (บาท)</label><input id="irrNet" type="text" inputmode="numeric" autocomplete="off" placeholder="เช่น 1,200,000"></div>
    <div class="fld only2"><label for="irrCapL">สิทธิลดหย่อนประกันชีวิตที่เหลือต่อปี (บาท)</label><input id="irrCapL" type="text" inputmode="numeric" autocomplete="off" value="100,000"><div class="psub">ใช้กับแบบชีวิตและออมทรัพย์</div></div>
    <div class="fld only2"><label for="irrCapA">สิทธิลดหย่อนบำนาญที่เหลือต่อปี (บาท)</label><input id="irrCapA" type="text" inputmode="numeric" autocomplete="off" value="200,000"><div class="psub">15% ของเงินได้ ไม่เกิน 200,000 บาท กรอกยอดที่ใช้ได้จริง</div></div>
    <div class="fld only1"><label for="irrCap">สิทธิลดหย่อนที่ยังเหลือต่อปี (บาท)</label><input id="irrCap" type="text" inputmode="numeric" autocomplete="off"><div class="psub" id="irrCapHint"></div></div>
    <div class="fld"><label for="irrWhen">วันที่ได้ประโยชน์ทางภาษี</label><select id="irrWhen"><option value="next">31 มีนาคมปีถัดไป (ยื่นภาษีแล้วได้คืน)</option><option value="same">วันจ่ายเบี้ยงวดสุดท้ายของปีภาษีนั้น</option></select></div>
   </form>
   <div class="irrout" id="irrOut"></div>
  </div>`;
  irrEl('Gender').value=c.gender;
  irrEl('Prod').addEventListener('change',()=>irrPick(irrEl('Prod').value));
  ['Term','Gender'].forEach(k=>irrEl(k).addEventListener('change',irrResetPrem));
  irrEl('Age').addEventListener('input',irrResetPrem);
  irrEl('SA').addEventListener('input',()=>{ grpCaret(irrEl('SA')); irrResetPrem(); });
  irrCmpBind();
  ['Prem','Net','Cap'].forEach(k=>irrEl(k).addEventListener('input',()=>{ grpCaret(irrEl(k)); if(k==='Prem') irrState.typed=true; renderIrr(); }));
  ['Freq','Factor','Start','Rate','When'].forEach(k=>irrEl(k).addEventListener('input',renderIrr));
  // อายุและเพศที่หัวเว็บเปลี่ยน ให้แท็บนี้เปลี่ยนตาม
  document.getElementById('cAge').addEventListener('input',e=>{ irrEl('Age').value=e.target.value; irrResetPrem(); });
  document.getElementById('cGender').addEventListener('change',e=>{ irrEl('Gender').value=e.target.value; irrResetPrem(); });
  irrPick('5pay10');
}

function irrPick(id,o){
  o=o||{}; const p=byId[id]; if(irrState.cmp) irrSetMode(false);
  irrEl('Prod').value=id;
  irrEl('Term').innerHTML=p.terms.map(t=>`<option value="${t}">${TERMNAME[t]||t}</option>`).join('');
  irrEl('TermRow').style.display=p.terms.length>1?'':'none';
  const t=o.term||(sel[id]&&sel[id].term); if(t&&p.terms.includes(t)) irrEl('Term').value=t;
  if(o.age!=null) irrEl('Age').value=o.age;
  if(o.gender) irrEl('Gender').value=o.gender;
  irrEl('SA').value=fmt(o.sa||irrDefaultSA(id));
  const pension=p.cat==='annuity';
  irrEl('Cap').value=fmt(pension?200000:100000);
  irrEl('CapHint').textContent=pension?'บำนาญลดหย่อนได้ 15% ของเงินได้ ไม่เกิน 200,000 บาท และรวมกลุ่มเกษียณไม่เกิน 500,000 บาท ให้กรอกยอดที่ใช้ได้จริง':'ชีวิตรวมสุขภาพไม่เกิน 100,000 บาทต่อปี ถ้ามีกรมธรรม์อื่นใช้สิทธิอยู่ ให้หักออกก่อน';
  irrResetPrem(o.prem);
}
function irrResetPrem(prem){            // ข้อมูลที่ใช้หาเบี้ยเปลี่ยน ให้ทิ้งเบี้ยที่เคยพิมพ์ไว้
  irrState.typed=false; irrState.over={};
  const plan=irrPlan(irrEl('Prod').value,irrInputs());
  irrEl('Prem').value=typeof prem==='number'&&prem>0?irrMoney(prem):plan&&plan.prem?irrMoney(plan.prem):'';
  renderIrr();
}
function irrInputs(){
  const age=parseInt(irrEl('Age').value,10), net=irrEl('Rate').value==='net';
  return {age:Number.isFinite(age)?age:-1,gender:irrEl('Gender').value,sa:irrNum('SA'),term:irrEl('Term').value,prem:irrNum('Prem'),
    factor:parseFloat(irrEl('Factor').value)||0,start:irrDate(irrEl('Start').value),freq:irrEl('Freq').value,
    cap:irrNum('Cap'),when:irrEl('When').value,netMode:net,tax:{rate:net?0:parseFloat(irrEl('Rate').value),net:net?irrNum('Net'):0}};
}
function irrProblem(p,o,plan){
  const r=irrRange(p);
  if(!o.sa) return 'กรอกทุนประกันก่อน';
  if(!plan) return 'อายุหรือแบบชำระนี้ไม่มีในตารางเบี้ยของแบบประกันนี้ (อายุรับประกัน '+String(p.entry).replace(/\s*[\u2013\u2014]\s*/g,' ถึง ')+')';
  if(o.sa<r.min||o.sa>r.max) return 'ทุนประกันของแบบนี้ต้องอยู่ระหว่าง '+fmt(r.min)+(r.max<Infinity?' ถึง '+fmt(r.max):' ขึ้นไป')+' บาท';
  if(!o.prem) return IRR_MANUAL[p.id]?'แบบนี้ไม่มีตารางเบี้ยในเว็บ กรอกเบี้ยรายปีจากใบเสนอขาย':'กรอกเบี้ยรายปีก่อน';
  if(!o.start) return 'เลือกวันที่เริ่มสัญญาก่อน';
  if(!(o.factor>=.08&&o.factor<=.12)) return 'ตัวคูณเบี้ยรายเดือนต้องอยู่ระหว่าง 0.08 ถึง 0.12';
  if(o.netMode&&!o.tax.net) return 'กรอกเงินได้สุทธิต่อปี หรือเลือกขั้นภาษีแทน';
  return '';
}
function renderIrr(){
  if(irrState.cmp){ irrEl('NetRow').classList.toggle('on',irrEl('Rate').value==='net'); irrEl('FactorHint').textContent='เบี้ยรายเดือน = เบี้ยรายปี คูณตัวเลขนี้ ให้ยืนยันกับใบเสนอขาย'; return renderIrrCmp(); }
  const id=irrEl('Prod').value, p=byId[id], o=irrInputs(), plan=irrPlan(id,o), out=irrEl('Out');
  irrEl('NetRow').classList.toggle('on',o.netMode);
  irrEl('PremHint').textContent=irrState.typed?'ใช้เบี้ยที่กรอกเอง':IRR_MANUAL[id]?'ไม่มีตารางเบี้ยในเว็บ กรอกจากใบเสนอขาย':id==='lifetime_income_999'?'ประมาณจากตัวอย่างในโบรชัวร์ (หญิง 35 ปี) ให้แก้ตามใบเสนอขายจริง':'จากตารางเบี้ยในโบรชัวร์ แก้ตามใบเสนอขายได้';
  irrEl('FactorHint').textContent='เบี้ยเดือนละ '+irrMoney(o.prem*o.factor)+' บาท รวมปีละ '+fmt(o.prem*o.factor*12)+' บาท ให้ยืนยันกับใบเสนอขาย';
  const bad=irrProblem(p,o,plan); irrLast=null;
  if(bad){ out.innerHTML='<div class="taxbox" role="status"><h4>ยังคำนวณไม่ได้</h4><div>'+bad+'</div></div>'; return; }
  const Y=irrCalc(plan,o,'year'), M=irrCalc(plan,o,'month'), R=o.freq==='month'?M:Y;
  irrLast={id,p,o,plan,Y,M};
  const add=(a)=>a.base==null||a.withTax==null?null:a.withTax-a.base;
  const mth=v=>v==null?'คำนวณไม่ได้':((Math.pow(1+v,1/12)-1)*100).toFixed(4)+'%';
  const line=(k,a,b,cls)=>`<tr${cls?` class="${cls}"`:''}><th scope="row">${k}</th><td class="num">${a}</td><td class="num">${b}</td></tr>`;
  out.innerHTML=`
   <div class="sumrow">
    <div class="sumcard"><div class="k">IRR ไม่รวมภาษี</div><div class="v">${irrPct(R.base)}</div></div>
    <div class="sumcard"><div class="k">IRR รวมภาษี</div><div class="v irrup">${irrPct(R.withTax)}</div></div>
    <div class="sumcard"><div class="k">ส่วนเพิ่มจากภาษี</div><div class="v irrup">${irrPts(add(R))}</div></div>
   </div>
   <div class="taxbox"><h4>คำตอบสำหรับลูกค้า</h4><p class="irrsay" id="irrSay">${irrSay(p,o,plan,R)}</p>
    <div class="irrbtns"><button type="button" class="b-detail" onclick="irrCopy(this)">คัดลอกข้อความ</button><button type="button" class="b-xls" onclick="exportIrr()">ดาวน์โหลด Excel</button></div></div>
   <div class="taxbox"><h4>เทียบก่อนและหลังรวมภาษี (จ่าย${o.freq==='month'?'รายเดือน':'รายปี'})</h4>
    <div class="irrscroll"><table class="bentbl irrtbl"><thead><tr><th scope="col">รายการ</th><th scope="col">ไม่รวมภาษี</th><th scope="col">รวมภาษี</th></tr></thead><tbody>
    ${line('เบี้ยที่จ่ายทั้งหมด',fmt(R.prem),fmt(R.prem))}${line('ภาษีที่ประหยัดได้','0',fmt(R.saved))}${line('เงินที่จ่ายจริงสุทธิ',fmt(R.prem),fmt(R.prem-R.saved))}${line('เงินคืนและเงินครบสัญญา',fmt(R.recv),fmt(R.recv))}${line('ส่วนต่างที่ได้',fmt(R.recv-R.prem),fmt(R.recv-R.prem+R.saved))}${line('IRR ต่อปี (XIRR)',irrPct(R.base),irrPct(R.withTax),'irrsel')}${line('เทียบเป็นอัตราต่อเดือน',mth(R.base),mth(R.withTax))}
    </tbody></table></div></div>
   <div class="taxbox"><h4>เทียบจ่ายรายปีกับรายเดือน</h4>
    <div class="irrscroll"><table class="bentbl irrtbl"><thead><tr><th scope="col">รายการ</th><th scope="col">จ่ายรายปี</th><th scope="col">จ่ายรายเดือน</th></tr></thead><tbody>
    ${line('เบี้ยต่องวด',irrMoney(Y.inst),irrMoney(M.inst))}${line('เบี้ยที่จ่ายทั้งหมด',fmt(Y.prem),fmt(M.prem))}${line('ภาษีที่ประหยัดได้',fmt(Y.saved),fmt(M.saved))}${line('IRR ต่อปี ไม่รวมภาษี',irrPct(Y.base),irrPct(M.base))}${line('IRR ต่อปี รวมภาษี',irrPct(Y.withTax),irrPct(M.withTax),'irrsel')}${line('ส่วนเพิ่มจากภาษี',irrPts(add(Y)),irrPts(add(M)))}
    </tbody></table></div></div>
   <div class="taxbox"><h4>กระแสเงินสด</h4>${irrFlowTable(R)}</div>
   <div class="taxbox"><h4>วิธีคิดและข้อจำกัด</h4><ul class="irrnote">
    <li>ใช้หลักเดียวกับ XIRR ของ Excel คือคิดตามวันที่จ่ายและรับเงินจริง ปีละ 365 วัน</li>
    <li>เบี้ยจ่ายต้นงวด เงินคืนและเงินครบสัญญารับวันครบรอบปีกรมธรรม์ และลูกค้ามีชีวิตอยู่ถือจนครบสัญญา</li>
    <li>รับเงินคืนทันทีทุกครั้ง ไม่ฝากสะสมกับบริษัท ไม่รวมเงินปันผลหรือผลตอบแทนที่ไม่รับรองการจ่าย</li>
    <li>ภาษีที่ประหยัดได้คิดเฉพาะเบี้ยหลักส่วนที่เข้าเงื่อนไขลดหย่อน และถือว่าขั้นภาษีเท่าเดิมทุกปีที่จ่ายเบี้ย</li>
    <li>เวนคืนก่อน 10 ปีอาจผิดเงื่อนไขลดหย่อนและต้องคืนภาษี IRR นี้ไม่รวมมูลค่าความคุ้มครองชีวิต</li>
    ${plan.floor?`<li>${IRR_NOTE_FLOOR}</li>`:''}${IRR_CI.includes(id)?`<li>${IRR_NOTE_CI}</li>`:''}
    <li>เป็นตัวเลขประมาณการ ผลประโยชน์จริงเป็นไปตามกรมธรรม์</li></ul></div>`;
}
function irrMoney(v){ return v.toLocaleString('en-US',{maximumFractionDigits:2}); }
function irrSay(p,o,plan,R){
  const per=o.freq==='month'?'เดือนละ':'ปีละ';
  const tax=R.saved>0?` เมื่อรวมภาษีที่ประหยัดได้ ${fmt(R.saved)} บาท ${o.netMode?'จากเงินได้สุทธิ '+fmt(o.tax.net)+' บาท':'ที่ขั้นภาษี '+Math.round(o.tax.rate*100)+'%'} IRR เป็น ${irrPct(R.withTax)} ต่อปี เพิ่มขึ้น ${irrPts(R.withTax-R.base).replace('+','')} ต่อปี`:' กรณีนี้ไม่มีภาษีที่ประหยัดได้';
  return `${p.en} ทุนประกัน ${fmt(o.sa)} บาท จ่ายเบี้ย${per} ${irrMoney(R.inst)} บาท ${plan.pay} ปี รวม ${fmt(R.prem)} บาท รับเงินตลอดสัญญา ${fmt(R.recv)} บาท คิดเป็น IRR ${irrPct(R.base)} ต่อปี${tax}`;
}
async function irrCopy(b){
  const t=irrEl('Say').textContent; let ok=false;
  try{ await navigator.clipboard.writeText(t); ok=true; }
  catch(e){ const r=document.createRange(); r.selectNodeContents(irrEl('Say')); const s=getSelection(); s.removeAllRanges(); s.addRange(r); try{ ok=document.execCommand('copy'); }catch(_){} }
  b.textContent=ok?'คัดลอกแล้ว':'คัดลอกไม่ได้ ให้เลือกข้อความเอง'; setTimeout(()=>{ b.textContent='คัดลอกข้อความ'; },2000);
}
function irrFlowTable(R){
  const ev=R.rows.filter(r=>r.prem||r.recv).map(r=>({d:r.date,k:irrLabel(r,R),p:r.prem,r:r.recv,t:0}))
    .concat(R.tax.filter(t=>t.saved>0).map(t=>({d:t.date,k:'ภาษีปี '+(t.yr+543),p:0,r:0,t:t.saved}))).sort((a,b)=>a.d-b.d);
  const z=v=>v?fmt(v):'';
  return `<div class="irrscroll irrflow" tabindex="0" role="region" aria-label="ตารางกระแสเงินสด"><table class="bentbl irrtbl"><thead><tr><th scope="col">วันที่</th><th scope="col">รายการ</th><th scope="col">จ่ายเบี้ย</th><th scope="col">รับเงิน</th><th scope="col">ภาษีที่ประหยัด</th></tr></thead><tbody>${ev.map(e=>`<tr><td>${irrDateTh(e.d)}</td><td>${e.k}</td><td class="num">${z(e.p)}</td><td class="num irrup">${z(e.r)}</td><td class="num irrup">${z(e.t)}</td></tr>`).join('')}</tbody></table></div>`;
}
function irrLabel(r,R){
  const a=[]; if(r.prem) a.push('เบี้ยงวดที่ '+(r.m/R.step+1));
  if(r.recv) a.push(r.ann?'บำนาญ':r.mat?'เงินครบสัญญา':'เงินคืนสิ้นปีที่ '+r.m/12);
  return a.join(' และ');
}
function openIrr(id,o){ switchTab('irr'); irrPick(id,o); }
function openIrrFromVal(id){ const g=k=>document.getElementById(k), age=parseInt(g('valAge').value,10); closeModal(); openIrr(id,{age:Number.isFinite(age)?age:35,gender:g('valGender').value,sa:parseFloat(unnum(g('valSA').value))||0,term:g('valTerm').value}); }
function openIrrFrom999(){ const s=li999State(); closeModal(); openIrr('lifetime_income_999',{age:s.age,gender:s.gender,sa:s.sa,prem:s.prem}); }

/* ---------- เทียบหลายแบบ ---------- */
const IRR_CI=['ci_supercare','ci_supercare_prestige','ci_procare'];
const IRR_NOTE_FLOOR='แบบนี้จ่ายเงินครบสัญญาไม่ต่ำกว่าเบี้ยหลักที่จ่ายไป (แบบที่มีเงินคืนรายงวดให้หักเงินคืนออกก่อน) ตัวคำนวณใช้ยอดที่มากกว่า และยังไม่เทียบกับมูลค่าเวนคืน';
const IRR_NOTE_FLOORS=IRR_NOTE_FLOOR.replace('แบบนี้จ่าย','Pay Life Plus, Legacy Prestige Plus, Legacy Prestige Protection, 10Pay Life, 15Pay Life, CI ProCare, Endowment 15/25 และ Excellent จ่าย');
const IRR_NOTE_CI='แบบโรคร้ายแรงคิดกรณีไม่เคยเคลมจนครบอายุ 99 ปี และไม่รวมโบนัสสุขภาพทุก 3 ปีของ CI ProCare ที่ขึ้นกับสถานะ AIA Vitality เบี้ยส่วนที่เป็นความคุ้มครองสุขภาพลดหย่อนได้ไม่เกิน 25,000 บาทต่อปี ให้ปรับสิทธิลดหย่อนตามหนังสือรับรองของบริษัท';
const IRR_NOTE_HOLD='IRR ของแต่ละแบบคิดตามระยะถือของแบบนั้น แบบออมทรัพย์ 10 ปีกับแบบตลอดชีพจึงผูกเงินไว้นานไม่เท่ากัน ให้ดูจำนวนปีที่ถือประกอบ';
const IRR_XTAX=['ใช้เมื่อช่องเงินได้สุทธิเป็น 0','ใส่แล้วคิดตามขั้นบันไดแทน','1 = 31 มี.ค. ปีถัดไป, 2 = วันจ่ายเบี้ยงวดสุดท้ายของปี'];
const IRR_XNOTES=['ช่องสีเหลืองแก้ได้ ผลลัพธ์ทุกช่องเป็นสูตรและคำนวณใหม่เอง ถ้าเปลี่ยนอายุหรือแบบประกันให้ดาวน์โหลดไฟล์ใหม่จากเว็บ',
  'เบี้ยจ่ายต้นงวด เงินคืนรับวันครบรอบปีกรมธรรม์ ลูกค้ามีชีวิตอยู่และถือจนครบสัญญา ไม่ฝากเงินคืนไว้กับบริษัท',
  'ไม่รวมเงินปันผล ผลตอบแทนที่ไม่รับรองการจ่าย และมูลค่าความคุ้มครองชีวิต',
  'ภาษีคิดเฉพาะเบี้ยหลักส่วนที่เข้าเงื่อนไขลดหย่อน เวนคืนก่อน 10 ปีอาจผิดเงื่อนไขและต้องคืนภาษี',
  'เบี้ยรายเดือนใช้ตัวคูณประมาณ ให้ยืนยันกับใบเสนอขาย ผลประโยชน์จริงเป็นไปตามกรมธรรม์'];
const irrWho=o=>(o.gender==='M'?'ชาย':'หญิง')+' อายุ '+o.age+' ปี';
const irrCmpName=x=>x.p.en+(x.p.terms.length>1?' '+(TERMNAME[x.term]||x.term):'');
const irrShort=x=>irrCmpName(x).replace(/^AIA /,'').replace(/ \((Non Par|Par|New|Index-Linked)\)/,'').replace(/ \(แบบจนถึงอายุ 60\)/,'');
const IRR_CATSHORT={saving:'ออมทรัพย์',protection:'ประกันชีวิต',annuity:'บำนาญ'};
const IRR_CATS=['saving','protection','annuity'];
function irrPickerHtml(ps){
  const on=['5pay10|5pay','saving_sure|10pay','endowment_1525|15pay','20pay_life|20pay','annuity_sure|9pay'];
  return IRR_CATS.map(c=>`<fieldset class="irrgrp"><legend>${CATNAME[c]}<button type="button" data-all="${c}">เลือกทั้งหมวด</button><button type="button" data-none="${c}">ล้าง</button></legend><div class="irrchk">${
    ps.filter(p=>p.cat===c).flatMap(p=>p.terms.map(t=>`<label><input type="checkbox" data-cat="${c}" value="${p.id}|${t}"${on.includes(p.id+'|'+t)?' checked':''}>${irrShort({p,term:t})}</label>`)).join('')}</div></fieldset>`).join('');
}
function irrCmpBind(){
  irrState.over={}; const box=irrEl('PickBox');
  box.addEventListener('change',renderIrr);
  box.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; const c=b.dataset.all||b.dataset.none;
    box.querySelectorAll('input[data-cat="'+c+'"]').forEach(i=>{ i.checked=!!b.dataset.all; }); renderIrr(); });
  irrEl('Basis').addEventListener('change',()=>{ const sa=irrEl('Basis').value==='sa'; irrEl('AmtLab').textContent=sa?'ทุนประกันต่อแบบ (บาท)':'เบี้ยรายปีต่อแบบ (บาท)'; irrEl('Amt').value=sa?'1,000,000':'100,000'; irrState.over={}; renderIrr(); });
  irrEl('Amt').addEventListener('input',()=>{ grpCaret(irrEl('Amt')); irrState.over={}; renderIrr(); });
  ['CapL','CapA'].forEach(k=>irrEl(k).addEventListener('input',()=>{ grpCaret(irrEl(k)); renderIrr(); }));
}
function irrSetMode(cmp){
  irrState.cmp=cmp; irrEl('Wrap').classList.toggle('cmp',cmp);
  irrEl('Mode1').setAttribute('aria-pressed',String(!cmp)); irrEl('Mode2').setAttribute('aria-pressed',String(cmp));
  renderIrr();
}
/* ทุนที่ทำให้เบี้ยไม่เกินงบ ปัดลงหลักพัน อยู่ในช่วงทุนที่แบบนั้นรับ */
function irrSAFor(p,o,budget){
  const r=irrRange(p), lo=Math.max(r.min,1000), fit=v=>Math.min(r.max,Math.max(lo,Math.floor(v/1000+1e-9)*1000)); let sa=lo;
  for(let i=0;i<8;i++){ const pl=irrPlan(p.id,{...o,sa}); if(!pl||!pl.prem) return lo; const nx=fit(budget/(pl.prem/sa)); if(nx===sa) break; sa=nx; }
  for(let i=0;i<8&&sa>lo;i++){ const pr=irrPlan(p.id,{...o,sa}).prem; if(pr<=budget+.005) break; sa=fit(Math.min(sa-1000,sa*budget/pr)); }
  return sa;
}
function irrCmpInputs(){ return {...irrInputs(),capL:irrNum('CapL'),capA:irrNum('CapA'),basis:irrEl('Basis').value,amt:irrNum('Amt')}; }
function irrCmpRow(key,g){
  const [id,term]=key.split('|'), p=byId[id], ov=irrState.over[key]||{}, o={...g,term,cap:p.cat==='annuity'?g.capA:g.capL}, r=irrRange(p), x={key,id,term,p,o};
  o.sa=ov.sa!=null?ov.sa:g.basis==='sa'?Math.min(r.max,Math.max(r.min,g.amt)):irrSAFor(p,o,g.amt);
  x.plan=irrPlan(id,o); o.prem=ov.prem!=null?ov.prem:x.plan&&x.plan.prem?Math.round(x.plan.prem*100)/100:0;
  x.bad=!g.amt?'กรอก'+(g.basis==='sa'?'ทุนประกัน':'เบี้ยรายปี')+'ก่อน':irrProblem(p,o,x.plan);
  if(!x.bad) x.R=irrCalc(x.plan,o,g.freq);
  x.hint=ov.sa!=null||ov.prem!=null?'':g.basis==='sa'?(o.sa>g.amt?'ใช้ทุนขั้นต่ำของแบบ':o.sa<g.amt?'ใช้ทุนสูงสุดของแบบ':''):o.prem>g.amt+.005?'ทุนขั้นต่ำ เกินงบ':o.sa===r.max&&o.prem<g.amt?'ทุนสูงสุด':'';
  return x;
}
const irrCmpOut=x=>{ const R=x.R; return {per:x.o.freq==='month'?'เดือนละ '+irrMoney(R.inst):'',prem:fmt(R.prem),recv:fmt(R.recv),saved:fmt(R.saved),base:irrPct(R.base),tax:irrPct(R.withTax),add:R.base==null||R.withTax==null?'คำนวณไม่ได้':irrPts(R.withTax-R.base)}; };
function irrCmpTr(x){
  const nm=irrShort(x), pl=x.plan, inp=(k,v,l)=>`<input type="text" inputmode="numeric" autocomplete="off" data-k="${k}" value="${v?irrMoney(v):''}" aria-label="${l} ${nm}">`;
  const head=`<th scope="row">${nm}<small>${IRR_CATSHORT[x.p.cat]}${pl?` จ่าย ${pl.pay} ปี ถือ ${pl.N} ปี`:''}</small></th><td>${inp('sa',x.o.sa,'ทุนประกัน')}<small data-o="hint">${x.hint}</small></td><td>${inp('prem',x.o.prem,'เบี้ยรายปี')}<small data-o="per">${x.R?irrCmpOut(x).per:''}</small></td>`;
  const act=`<td><div class="irract">${x.R?'<button type="button" data-act="open" aria-label="ดูรายละเอียด '+nm+'">ดู</button>':''}<button type="button" data-act="del" aria-label="เอา ${nm} ออก">เอาออก</button></div></td>`;
  if(x.bad) return `<tr data-key="${x.key}">${head}<td class="irrbad" colspan="6">${x.bad}</td>${act}</tr>`;
  const v=irrCmpOut(x), td=(k,c)=>`<td class="num${c||''}" data-o="${k}">${v[k]}</td>`;
  return `<tr data-key="${x.key}">${head}${td('prem')}${td('recv')}${td('saved')}${td('base',' irrkey')}${td('tax',' irrkey irrup')}${td('add',' irrup')}${act}</tr>`;
}
const IRR_SORT={tax:['IRR รวมภาษี สูงไปต่ำ',x=>-x.R.withTax],base:['IRR ไม่รวมภาษี สูงไปต่ำ',x=>-x.R.base],hold:['ถือสั้นไปยาว',x=>x.plan.N],cat:['ตามหมวด',x=>IRR_CATS.indexOf(x.p.cat)]};
function irrCmpCalc(){
  const g=irrCmpInputs(), keys=[...irrEl('PickBox').querySelectorAll('input:checked')].map(i=>i.value), all=keys.map(k=>irrCmpRow(k,g)), f=IRR_SORT[irrState.sort||'tax'][1];
  const ok=all.filter(x=>x.R).sort((a,b)=>f(a)-f(b));
  irrCmpLast=ok.length?{o:g,rows:ok}:null;
  return {g,ok,bad:all.filter(x=>!x.R)};
}
function irrCmpSay(g,ok){
  const tax=g.netMode?'เงินได้สุทธิ '+fmt(g.tax.net)+' บาท':'ขั้นภาษี '+Math.round(g.tax.rate*100)+'%';
  return `เทียบ IRR ${irrWho(g)} จ่ายเบี้ย${g.freq==='month'?'รายเดือน':'รายปี'} ${tax}\n`+ok.map((x,i)=>`${i+1}. ${irrCmpName(x)} เบี้ย${g.freq==='month'?'เดือน':'ปี'}ละ ${irrMoney(x.R.inst)} บาท จ่าย ${x.plan.pay} ปี ถือ ${x.plan.N} ปี IRR ${irrPct(x.R.base)} รวมภาษี ${irrPct(x.R.withTax)} (เพิ่ม ${irrPts(x.R.withTax-x.R.base).replace('+','')})`).join('\n');
}
function renderIrrCmp(){
  const {g,ok,bad}=irrCmpCalc(), out=irrEl('Out');
  if(!ok.length&&!bad.length){ out.innerHTML='<div class="taxbox" role="status"><h4>ยังไม่ได้เลือกแบบประกัน</h4><div>ติ๊กแบบที่ต้องการเทียบอย่างน้อย 1 แบบ</div></div>'; return; }
  const th=['แบบประกัน','ทุนประกัน','เบี้ยรายปี','เบี้ยที่จ่ายทั้งหมด','รับเงินตลอดสัญญา','ภาษีที่ประหยัด','IRR ไม่รวมภาษี','IRR รวมภาษี','ส่วนเพิ่มจากภาษี'];
  out.innerHTML=`<div class="taxbox"><div class="irrcmphd"><h4>เปรียบเทียบ ${ok.length+bad.length} แบบ (จ่าย${g.freq==='month'?'รายเดือน':'รายปี'})</h4><label>เรียงตาม<select id="irrSort">${Object.keys(IRR_SORT).map(k=>`<option value="${k}"${k===(irrState.sort||'tax')?' selected':''}>${IRR_SORT[k][0]}</option>`).join('')}</select></label></div>
    <div class="irrscroll irrflow irrcmp" tabindex="0" role="region" aria-label="ตารางเปรียบเทียบ IRR"><table class="bentbl irrtbl"><thead><tr>${th.map(t=>`<th scope="col">${t}</th>`).join('')}<th scope="col">จัดการ</th></tr></thead><tbody>${ok.concat(bad).map(irrCmpTr).join('')}</tbody></table></div></div>
   ${ok.length?`<div class="taxbox"><h4>ข้อความสรุปส่งลูกค้า</h4><p class="irrsay" id="irrSay">${irrCmpSay(g,ok)}</p><div class="irrbtns"><button type="button" class="b-detail" onclick="irrCopy(this)">คัดลอกข้อความ</button><button type="button" class="b-xls" onclick="exportIrr()">ดาวน์โหลด Excel</button></div></div>`:''}
   <div class="taxbox"><h4>วิธีคิดและข้อจำกัด</h4><ul class="irrnote"><li>${IRR_NOTE_HOLD}</li><li>ภาษีคิดทีละแบบ เหมือนซื้อแบบนั้นแบบเดียว ถ้าซื้อหลายแบบพร้อมกันต้องแบ่งสิทธิลดหย่อน</li>${IRR_XNOTES.slice(1).map(n=>`<li>${n}</li>`).join('')}<li>${IRR_NOTE_FLOORS}</li><li>${IRR_NOTE_CI}</li><li>แบบยูนิตลิงค์ไม่อยู่ในรายการ เพราะผลตอบแทนขึ้นกับกองทุนและไม่มีเงินครบสัญญาที่รับรอง</li></ul></div>`;
  irrEl('Sort').addEventListener('change',e=>{ irrState.sort=e.target.value; renderIrrCmp(); irrEl('Sort').focus(); });
  const tb=out.querySelector('.irrcmp tbody');
  tb.addEventListener('input',e=>{ const i=e.target, k=i.dataset.k, tr=i.closest('tr'), key=tr.dataset.key; grpCaret(i); const v=parseFloat(unnum(i.value))||0, ov=irrState.over[key]||(irrState.over[key]={});
    if(k==='sa'){ ov.sa=v; if(!IRR_MANUAL[key.split('|')[0]]) delete ov.prem; } else { ov.prem=v; if(ov.sa==null) ov.sa=parseFloat(unnum(tr.querySelector('[data-k=sa]').value))||0; }
    irrCmpPatch(tr,k); });
  tb.addEventListener('change',()=>setTimeout(()=>{ const a=document.activeElement, k=a&&a.dataset&&a.dataset.k, key=k&&a.closest('tr').dataset.key, act=a&&a.dataset&&a.dataset.act;   // เรียงใหม่หลังพิมพ์เสร็จ คืนจุดที่กำลังพิมพ์
    if(act) return; renderIrrCmp(); if(key){ const n=irrEl('Out').querySelector(`tr[data-key="${key}"] [data-k=${k}]`); if(n){ n.focus(); n.select(); } } },0));
  tb.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; const key=b.closest('tr').dataset.key;
    if(b.dataset.act==='del'){ irrEl('PickBox').querySelector(`input[value="${key}"]`).checked=false; delete irrState.over[key]; renderIrrCmp(); return; }
    const x=irrCmpRow(key,irrCmpInputs()), id=x.id; irrPick(id,{sa:x.o.sa,term:x.term,prem:x.o.prem}); irrEl('Cap').value=fmt(x.o.cap); renderIrr(); scrollTo(0,0); });
}
/* พิมพ์ในตาราง: เปลี่ยนเฉพาะช่องผลของแถวนั้น ไม่สร้างตารางใหม่ คีย์บอร์ดมือถือจึงไม่ปิด */
function irrCmpPatch(tr,k){
  const key=tr.dataset.key, {g,ok}=irrCmpCalc(), x=irrCmpRow(key,g), other=tr.querySelector(`[data-k=${k==='sa'?'prem':'sa'}]`);
  other.value=x.o[k==='sa'?'prem':'sa']?irrMoney(x.o[k==='sa'?'prem':'sa']):'';
  const bad=tr.querySelector('.irrbad');
  if(x.bad||bad){ const cells=[...tr.children].slice(3), t=document.createElement('tbody'); t.innerHTML=irrCmpTr(x); const nw=[...t.firstElementChild.children].slice(3); cells.forEach(c=>c.remove()); tr.append(...nw); }
  tr.querySelector('[data-o=hint]').textContent=x.hint; tr.querySelector('[data-o=per]').textContent=x.R?irrCmpOut(x).per:'';
  if(x.R){ const v=irrCmpOut(x); tr.querySelectorAll('td.num[data-o]').forEach(td=>{ td.textContent=v[td.dataset.o]; }); }
  const say=irrEl('Say'); if(say&&ok.length) say.textContent=irrCmpSay(g,ok);
}

/* ---------- Excel: ทุกผลลัพธ์เป็นสูตร แก้ช่องสีเหลืองแล้วคำนวณใหม่เอง ---------- */
const IRR_ST={txt:0,title:1,head:2,sec:3,inNum:4,inRate:5,inPct:6,inDate:7,num:8,num2:9,pct:10,date:11,pctB:12,note:13,label:14,int:15,inInt:16,numB:17,lblB:18,pct4:19,inTxt:20,ctr:21,pctz:22};
function irrStyles(){
  const font=(sz,b,c)=>`<font>${b?'<b/>':''}<sz val="${sz}"/><color rgb="FF${c}"/><name val="Tahoma"/><family val="2"/></font>`;
  const fill=c=>`<fill><patternFill patternType="solid"><fgColor rgb="FF${c}"/><bgColor indexed="64"/></patternFill></fill>`;
  const xf=(nf,fo,fi,bo,al)=>`<xf numFmtId="${nf}" fontId="${fo}" fillId="${fi}" borderId="${bo}" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"${al?` applyAlignment="1"><alignment ${al}/></xf>`:'/>'}`;
  const xs=[xf(0,0,0,0),xf(0,1,0,0),xf(0,2,2,1,'horizontal="center" vertical="center" wrapText="1"'),xf(0,3,0,0),xf(164,4,3,1),xf(165,4,3,1),xf(9,4,3,1),xf(166,4,3,1,'horizontal="right"'),xf(164,0,0,1),xf(167,0,0,1),xf(10,0,0,1),xf(166,0,0,1,'horizontal="center"'),xf(10,3,4,1),xf(0,5,0,0,'vertical="top" wrapText="1"'),xf(0,0,0,1),xf(1,0,0,1,'horizontal="center"'),xf(1,4,3,1),xf(164,3,4,1),xf(0,3,4,1),xf(168,0,0,1),xf(0,0,0,1,'horizontal="right"'),xf(0,0,0,1,'horizontal="center"'),xf(169,0,0,1)];
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="6"><numFmt numFmtId="164" formatCode="#,##0;\\-#,##0;0"/><numFmt numFmtId="165" formatCode="#,##0.00##"/><numFmt numFmtId="166" formatCode="dd/mm/yyyy"/><numFmt numFmtId="167" formatCode="#,##0.00;\\-#,##0.00;\\-"/><numFmt numFmtId="168" formatCode="0.0000%"/><numFmt numFmtId="169" formatCode="0%;\\-0%;\\-"/></numFmts><fonts count="6">${font(10,0,'1A1D23')}${font(15,1,'C8102E')}${font(10,1,'FFFFFF')}${font(10,1,'1A1D23')}${font(10,0,'0000FF')}${font(9.5,0,'5E6675')}</fonts><fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${fill('2A2F38')}${fill('FFF9DB')}${fill('F0FAF4')}</fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border>${['left','right','top','bottom'].map(s=>`<${s} style="thin"><color rgb="FFD5D9E0"/></${s}>`).join('')}<diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${xs.length}">${xs.join('')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
}
function irrSheetXml(sh){
  const body=sh.rows.map((row,ri)=>{
    if(!row||!row.length) return '';
    const cells=row.map((c,ci)=>{
      if(c==null) return ''; const ref=colLetter(ci)+(ri+1), s=` s="${IRR_ST[c.s||'txt']}"`;
      if(c.f!=null) return typeof c.v==='number'?`<c r="${ref}"${s}><f>${xmlEsc(c.f)}</f><v>${c.v}</v></c>`:c.v==null?`<c r="${ref}"${s} t="e"><f>${xmlEsc(c.f)}</f><v>#NUM!</v></c>`:`<c r="${ref}"${s} t="str"><f>${xmlEsc(c.f)}</f><v>${xmlEsc(c.v)}</v></c>`;
      if(typeof c.v==='number') return `<c r="${ref}"${s}><v>${c.v}</v></c>`;
      return c.v===''||c.v==null?`<c r="${ref}"${s}/>`:`<c r="${ref}"${s} t="inlineStr"><is><t xml:space="preserve">${xmlEsc(c.v)}</t></is></c>`;
    }).join('');
    const h=(sh.heights||{})[ri+1]; return `<row r="${ri+1}"${h?` ht="${h}" customHeight="1"`:''}>${cells}</row>`;
  }).join('');
  const pane=sh.freeze?`<pane ySplit="${sh.freeze}" topLeftCell="A${sh.freeze+1}" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft"/>`:'';
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView showGridLines="0" workbookViewId="0">${pane}</sheetView></sheetViews><sheetFormatPr defaultRowHeight="17" customHeight="1"/><cols>${sh.cols.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${body}</sheetData>${sh.merges&&sh.merges.length?`<mergeCells count="${sh.merges.length}">${sh.merges.map(m=>`<mergeCell ref="${m}"/>`).join('')}</mergeCells>`:''}<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.2" footer="0.2"/><pageSetup paperSize="9" orientation="${sh.land?'landscape':'portrait'}" fitToWidth="1" fitToHeight="0"/></worksheet>`;
}
/* แถวกระแสเงินสด ใช้ร่วมกันทั้งไฟล์แบบเดียวและไฟล์เทียบหลายแบบ
   ref = ที่อยู่ช่องข้อมูล (มีชื่อชีตนำหน้า), tx = {pre, c:[คอลัมน์ 5 ตัว], top} ของตารางภาษี */
const IRR_HR=3;                                           // แถวหัวตารางของชีตกระแสเงินสด
const irrC=(v,s,f)=>({v,s,f});
const irrSpan=R=>({a:IRR_HR+1,z:IRR_HR+R.rows.length,tz:IRR_HR+R.rows.length+R.tax.length});
function irrFlowRows(R,title,ref,tx,floor){
  const C=irrC, yr=R.step===12, a=IRR_HR+1, z=IRR_HR+R.rows.length;
  const rows=[[C(title,'title')],[C('ค่าลบคือเงินที่ลูกค้าจ่าย ค่าบวกคือเงินที่ลูกค้าได้รับ แถวภาษีอยู่ท้ายตาราง'+(floor?' เงินครบสัญญาไม่ต่ำกว่าเบี้ยที่จ่ายไป':''),'txt')],
    [yr?'ปีที่ผ่านไป':'เดือนที่ผ่านไป','วันที่','รายการ','เบี้ยที่จ่าย','เงินคืน % ของทุน','เงินคืนและเงินครบสัญญา','ภาษีที่ประหยัด','กระแสเงินสด ไม่รวมภาษี','กระแสเงินสด รวมภาษี'].map(t=>C(t,'head'))];
  R.rows.forEach((r,i)=>{ const n=a+i, base=`${ref.sa}*E${n}`;
    const recv=floor&&r.mat?`MAX(${base},SUM($D$${a}:$D$${z})${floor==='net'?`-SUM($F$${a}:F${n-1})`:''})`:base;
    rows.push([C(r.m/R.step,'int'),C(irrSerial(r.date),'date',`EDATE(${ref.start},A${n}${yr?'*12':''})`),C(irrLabel(r,R),'label'),
      r.prem?C(r.prem,'num2',yr?ref.prem:ref.inst):C(0,'num2'),C(r.pct/100,'pctz'),C(r.recv,'num2',recv),C(0,'num2'),
      C(r.recv-r.prem,'num2',`F${n}-D${n}`),C(r.recv-r.prem,'num2',`F${n}-D${n}+G${n}`)]); });
  R.tax.forEach((t,i)=>{ const n=a+R.rows.length+i, tr=tx.top+i, T=k=>tx.pre+tx.c[k]+tr;
    rows.push([C('','ctr'),C(irrSerial(t.date),'date',T(4)),C(t.paid?'ภาษีที่ประหยัดของปี '+(t.yr+543):'ไม่มีเบี้ยในปีภาษีสุดท้าย','label',`IF(${T(1)}=0,"ไม่มีเบี้ยในปีภาษีสุดท้าย","ภาษีที่ประหยัดของปี "&(${T(0)}+543))`),C(0,'num2'),C(0,'pctz'),C(0,'num2'),C(t.saved,'num2',T(3)),C(0,'num2',`F${n}-D${n}`),C(t.saved,'num2',`F${n}-D${n}+G${n}`)]); });
  return rows;
}
const IRR_TAXHEAD=['ปีภาษี (ค.ศ.)','เบี้ยที่จ่ายในปี','เบี้ยที่ใช้ลดหย่อน','ภาษีที่ประหยัด','วันที่ได้ประโยชน์'];
/* แถวภาษีรายปีภาษีและแถวรวม: flow = ชื่อชีตกระแสเงินสดนำหน้า, bk = {lo,step} ช่วงขั้นภาษี */
function irrTaxRows(R,flow,ref,tx,bk){
  const C=irrC, q=irrSpan(R), dt=`${flow}$B$${q.a}:$B$${q.z}`, pr=`${flow}$D$${q.a}:$D$${q.z}`, [A,B,D,E]=[0,1,2,3].map(i=>tx.c[i]);
  const T1=x=>`SUMPRODUCT((${x}>${bk.lo})*(${x}-${bk.lo})*${bk.step})`;
  const rows=R.tax.map((t,i)=>{ const n=tx.top+i;
    return [C(t.yr,'int',i?`${A}${n-1}+1`:`YEAR(${ref.start})`),C(t.paid,'num2',`SUMPRODUCT((YEAR(${dt})=${A}${n})*${pr})`),C(t.ded,'num2',`MIN(${B}${n},${ref.cap})`),
      C(t.saved,'num2',`IF(${ref.net}>0,${T1(ref.net)}-${T1(`MAX(0,${ref.net}-${D}${n})`)},${D}${n}*${ref.tr})`),
      C(irrSerial(t.date),'date',`IF(${B}${n}=0,${ref.start},IF(${ref.when}=1,DATE(${A}${n}+1,3,31),EDATE(${ref.start},(SUMPRODUCT((YEAR(${dt})<=${A}${n})*(${pr}>0))-1)*${R.step})))`)]; });
  const n=tx.top+R.tax.length, s=c=>`SUM(${c}${tx.top}:${c}${n-1})`;
  rows.push([C('รวม','lblB'),C(R.prem,'numB',s(B)),C(R.tax.reduce((x,t)=>x+t.ded,0),'numB',s(D)),C(R.saved,'numB',s(E)),C('','lblB')]);
  return rows;
}
function irrBrackets(){ const C=irrC, lo=[0,...TAXBR.slice(0,-1).map(b=>b[0])];
  return [[C('ขั้นภาษีเงินได้บุคคลธรรมดา','sec')],['เงินได้สุทธิเกิน','อัตรา','อัตราที่เพิ่มจากขั้นก่อน'].map(t=>C(t,'head')),
    ...lo.map((v,i)=>[C(v,'num'),C(TAXBR[i][1],'pct'),C(TAXBR[i][1]-(i?TAXBR[i-1][1]:0),'pct')])]; }
/* สูตรผลลัพธ์จากชีตกระแสเงินสด: net = ช่องส่วนต่างรวมภาษี, base = ช่อง XIRR ไม่รวมภาษี, chk = ช่อง IRR ตามงวด */
function irrFormulas(R,flow,at){
  const q=irrSpan(R), rg=(c,z)=>`${flow}$${c}$${q.a}:$${c}$${z}`, h=rg('H',q.z), d=rg('B',q.z), h2=rg('I',q.tz), d2=rg('B',q.tz);
  return {prem:`SUM(${rg('D',q.z)})`,recv:`SUM(${rg('F',q.z)})`,saved:`SUM(${rg('G',q.tz)})`,base:`XIRR(${h},${d},${at.chk})`,
    tax:`IF(${at.net}>=0,XIRR(${h2},${d2},MAX(${at.base},0.01)),IFERROR(XIRR(${h2},${d2},${at.base}),XIRR(${h2},${d2},${at.base}/2)))`,
    chk:R.step===12?`IRR(${h},0.01)`:`(1+IRR(${h},0.001))^12-1`};
}
function irrWorkbook(L){
  const {p,o,plan,Y,M}=L, C=irrC, S="'สรุป IRR'!", T="'ภาษี'!", c5=['A','B','C','D','E'];
  const ref={sa:'$B$8',prem:'$B$10',inst:'$B$12',start:'$B$13',cap:'$B$15',tr:'$B$16',net:'$B$17',when:'$B$18'};
  for(const k in ref) ref[k]=S+ref[k];
  const nm={Y:"'กระแสเงินสด รายปี'!",M:"'กระแสเงินสด รายเดือน'!"};
  const taxTop={Y:4,M:4+Y.tax.length+4};                  // แถวแรกของข้อมูลภาษีแต่ละตาราง
  const flow=(R,k)=>({name:nm[k].slice(1,-2),rows:irrFlowRows(R,'กระแสเงินสด จ่ายเบี้ย'+(k==='Y'?'รายปี':'รายเดือน'),ref,{pre:T,c:c5,top:taxTop[k]},plan.floor),
    cols:[12,13,38,16,13,18,16,20,20],freeze:IRR_HR,land:true,heights:{1:26,3:34}});
  // ภาษี
  const bkt=irrBrackets(), nb=bkt.length-2, bk={lo:'$H$4:$H$'+(3+nb),step:'$J$4:$J$'+(3+nb)};
  const taxRows=[[C('ภาษีที่ประหยัดได้ต่อปีภาษี','title')]];
  [['Y',Y,'จ่ายเบี้ยรายปี'],['M',M,'จ่ายเบี้ยรายเดือน']].forEach(([k,R,h])=>{
    const top=taxTop[k]; taxRows[top-3]=[C(h,'sec')]; taxRows[top-2]=IRR_TAXHEAD.map(t=>C(t,'head'));
    irrTaxRows(R,nm[k],ref,{c:c5,top},bk).forEach((r,i)=>{ taxRows[top-1+i]=r; });
  });
  bkt.forEach((r,i)=>{ const row=taxRows[1+i]||(taxRows[1+i]=[]); r.forEach((c,x)=>{ row[7+x]=c; }); });
  for(let i=0;i<taxRows.length;i++){ const r=taxRows[i]||(taxRows[i]=[]); for(let x=0;x<r.length;x++) if(r[x]===undefined) r[x]=null; }
  // สรุป
  const res=(k,R)=>{ const c=k==='Y'?'B':'C', f=irrFormulas(R,nm[k],{net:c+'25',base:c+'26',chk:c+'31'});
    return [[R.prem,'num',f.prem],[R.recv,'num',f.recv],[R.saved,'num',f.saved],
      [R.recv-R.prem,'num',`${c}22-${c}21`],[R.recv-R.prem+R.saved,'num',`${c}22-${c}21+${c}23`],
      [R.base,'pctB',f.base],[R.withTax,'pctB',f.tax],[R.base==null||R.withTax==null?null:R.withTax-R.base,'pctB',`${c}27-${c}26`],
      [R.base==null?null:Math.pow(1+R.base,1/12)-1,'pct4',`(1+${c}26)^(1/12)-1`],[R.withTax==null?null:Math.pow(1+R.withTax,1/12)-1,'pct4',`(1+${c}27)^(1/12)-1`],
      [R.grid,'pct',f.chk]]; };
  const ry=res('Y',Y), rm=res('M',M);
  const lab=['เบี้ยที่จ่ายทั้งหมด (บาท)','เงินคืนและเงินครบสัญญา (บาท)','ภาษีที่ประหยัดได้รวม (บาท)','ส่วนต่างที่ได้ ไม่รวมภาษี (บาท)','ส่วนต่างที่ได้ รวมภาษี (บาท)','IRR ต่อปี ไม่รวมภาษี (XIRR)','IRR ต่อปี รวมภาษี (XIRR)','ส่วนเพิ่มจากภาษี (ต่อปี)','อัตราต่อเดือน ไม่รวมภาษี','อัตราต่อเดือน รวมภาษี','ตรวจทานด้วย IRR ตามงวด ไม่รวมภาษี'];
  const agent=lGet('aia_agent_name')||'';
  const kv=(k,v,s,f,n)=>[C(k,'label'),C(v,s,f),C(n||'','txt')];
  const notes=[...IRR_XNOTES,...(plan.floor?[IRR_NOTE_FLOOR]:[]),...(IRR_CI.includes(p.id)?[IRR_NOTE_CI]:[])];
  const sum=[[C('สรุป IRR ของแบบประกัน','title')],[C(p.th,'sec')],[C(p.en+(agent?' ผู้เสนอ: '+agent:''),'txt')],[],
    [C('ข้อมูลที่ใช้คำนวณ','sec')],kv('อายุและเพศ',irrWho(o),'inTxt'),kv('แบบชำระเบี้ย','จ่าย '+plan.pay+' ปี','inTxt'),
    kv('ทุนประกัน (บาท)',o.sa,'inNum'),kv('อัตราเบี้ยรายปีต่อทุน 1,000',o.prem/o.sa*1000,'inRate'),kv('เบี้ยรายปี (บาท)',o.prem,'num2',`ROUND(B8*B9/1000,2)`),kv('ตัวคูณเบี้ยรายเดือน',o.factor,'inRate'),
    kv('เบี้ยรายเดือน (บาท)',M.inst,'num2','ROUND(B10*B11,2)'),kv('วันที่เริ่มสัญญา',irrSerial(o.start),'inDate'),[C('ภาษี','sec')],
    kv('สิทธิลดหย่อนที่เหลือต่อปี (บาท)',o.cap,'inNum'),kv('ขั้นภาษีสูงสุด',o.tax.rate,'inPct',null,IRR_XTAX[0]),kv('เงินได้สุทธิก่อนหักเบี้ยนี้ (บาท)',o.tax.net,'inNum',null,IRR_XTAX[1]),kv('วันที่ได้ประโยชน์ทางภาษี',o.when==='next'?1:2,'inInt',null,IRR_XTAX[2]),
    [],[C('ผลลัพธ์','head'),C('จ่ายเบี้ยรายปี','head'),C('จ่ายเบี้ยรายเดือน','head')],
    ...lab.map((l,i)=>[C(l,i>=5&&i<=7?'lblB':'label'),C(...ry[i]),C(...rm[i])]),[],[C('เงื่อนไขการคำนวณ','sec')],...notes.map(n=>[C(n,'note')])];
  const n0=sum.length-notes.length+1, heights={1:28}; notes.forEach((_,i)=>{ heights[n0+i]=30; });
  return [{name:'สรุป IRR',rows:sum,cols:[40,21,21,26],heights,merges:notes.map((_,i)=>`A${n0+i}:D${n0+i}`)},flow(Y,'Y'),flow(M,'M'),{name:'ภาษี',rows:taxRows,cols:[15,18,18,17,18,3,3,19,10,24],land:true,heights:{1:26}}];
}
/* ไฟล์เทียบหลายแบบ: ชีตแรกคือข้อมูลร่วมและตารางเทียบ แล้วหนึ่งชีตต่อหนึ่งแบบ (กระแสเงินสดและภาษี) */
function irrCmpWorkbook(L){
  const C=irrC, S="'เปรียบเทียบ'!", o=L.o, month=o.freq==='month', HR=17, N=16;
  const com={start:'$B$7',tr:'$B$10',net:'$B$11',when:'$B$12'}; for(const k in com) com[k]=S+com[k];
  const bkt=irrBrackets(), nb=bkt.length-2, bk={lo:"'ขั้นภาษี'!$A$3:$A$"+(2+nb),step:"'ขั้นภาษี'!$C$3:$C$"+(2+nb)};
  const kv=(k,v,s,f,n)=>[C(k,'label'),C(v,s,f),C(n||'','txt')];
  const rows=[[C('เปรียบเทียบ IRR ของแบบประกัน','title')],[C(irrWho(o)+' จ่ายเบี้ย'+(month?'รายเดือน':'รายปี')+(lGet('aia_agent_name')?' ผู้เสนอ: '+lGet('aia_agent_name'):''),'txt')],[],
    [C('ข้อมูลร่วมของทุกแบบ','sec')],kv('งวดจ่ายเบี้ย',month?'รายเดือน':'รายปี','inTxt'),kv('ตัวคูณเบี้ยรายเดือน',o.factor,'inRate'),kv('วันที่เริ่มสัญญา',irrSerial(o.start),'inDate'),
    kv('สิทธิลดหย่อนประกันชีวิตต่อปี (บาท)',o.capL,'inNum'),kv('สิทธิลดหย่อนบำนาญต่อปี (บาท)',o.capA,'inNum'),kv('ขั้นภาษีสูงสุด',o.tax.rate,'inPct',null,IRR_XTAX[0]),
    kv('เงินได้สุทธิก่อนหักเบี้ย (บาท)',o.tax.net,'inNum',null,IRR_XTAX[1]),kv('วันที่ได้ประโยชน์ทางภาษี',o.when==='next'?1:2,'inInt',null,IRR_XTAX[2]),[],
    [C('ช่องสีเหลืองแก้ได้ ผลลัพธ์ทุกช่องเป็นสูตรและคำนวณใหม่เอง','txt')],[C('ภาษีคิดทีละแบบ เหมือนซื้อแบบนั้นแบบเดียว ถ้าซื้อหลายแบบพร้อมกันต้องแบ่งสิทธิลดหย่อน','txt')],[],
    ['แบบประกัน','หมวด','จ่ายเบี้ย (ปี)','ถือจนครบ (ปี)','ทุนประกัน','เบี้ยรายปีต่อทุน 1,000','เบี้ยรายปี',month?'เบี้ยต่อเดือน':'เบี้ยต่องวด','เบี้ยที่จ่ายทั้งหมด','เงินคืนและเงินครบสัญญา','ภาษีที่ประหยัด','ส่วนต่างที่ได้ รวมภาษี','IRR ไม่รวมภาษี','IRR รวมภาษี','ส่วนเพิ่มจากภาษี','ตรวจทานด้วย IRR ตามงวด'].map(t=>C(t,'head'))];
  const sheets=[], used=new Set();
  L.rows.forEach((x,i)=>{ const n=HR+1+i, R=x.R, tx={pre:'',c:['K','L','M','N','O'],top:IRR_HR+1};
    let name=(i+1)+' '+x.p.en.replace(/^AIA /,'').replace(/\s*\([^)]*\)/g,'')+(x.p.terms.length>1?' '+(TERMNAME[x.term]||x.term):''); name=name.replace(/[\\/?*[\]:']/g,'-').slice(0,31).trim(); used.add(name);
    const flow=`'${name}'!`, ref={sa:S+'$E$'+n,prem:S+'$H$'+n,inst:S+'$H$'+n,start:com.start,cap:S+(x.p.cat==='annuity'?'$B$9':'$B$8'),tr:com.tr,net:com.net,when:com.when};
    const f=irrFormulas(R,flow,{net:'L'+n,base:'M'+n,chk:'P'+n});
    rows.push([C(irrCmpName(x),'label'),C(IRR_CATSHORT[x.p.cat],'ctr'),C(x.plan.pay,'int'),C(x.plan.N,'int'),C(x.o.sa,'inNum'),C(x.o.prem/x.o.sa*1000,'inRate'),C(x.o.prem,'num2',`ROUND(E${n}*F${n}/1000,2)`),
      C(R.inst,'num2',month?`ROUND(G${n}*$B$6,2)`:`G${n}`),C(R.prem,'num',f.prem),C(R.recv,'num',f.recv),C(R.saved,'num',f.saved),C(R.recv-R.prem+R.saved,'num',`J${n}-I${n}+K${n}`),
      C(R.base,'pctB',f.base),C(R.withTax,'pctB',f.tax),C(R.base==null||R.withTax==null?null:R.withTax-R.base,'pctB',`N${n}-M${n}`),C(R.grid,'pct',f.chk)]);
    const fr=irrFlowRows(R,x.p.en+' ('+(TERMNAME[x.term]||x.term)+')',ref,tx,x.plan.floor);
    const put=(r,cells)=>{ const row=fr[r]||(fr[r]=[]); while(row.length<10) row.push(null); row.push(...cells); };
    put(1,[C('ภาษีที่ประหยัดได้ต่อปีภาษี','sec')]); put(2,IRR_TAXHEAD.map(t=>C(t,'head'))); irrTaxRows(R,'',ref,tx,bk).forEach((r,k)=>put(IRR_HR+k,r));
    sheets.push({name,rows:fr,cols:[12,13,38,16,13,18,16,20,20,3,13,16,16,16,16],freeze:IRR_HR,land:true,heights:{1:26,3:34}});
  });
  const fl=L.rows.some(x=>x.plan.floor), ci=L.rows.some(x=>IRR_CI.includes(x.p.id));
  const notes=[...IRR_XNOTES.slice(1),...(fl?[IRR_NOTE_FLOORS]:[]),...(ci?[IRR_NOTE_CI]:[]),IRR_NOTE_HOLD];
  rows.push([],[C('เงื่อนไขการคำนวณ','sec')],...notes.map(n=>[C(n,'txt')]));
  return [{name:'เปรียบเทียบ',rows,cols:[46,18,11,11,16,14,15,15,17,18,15,17,13,13,13,15],land:true,heights:{1:28,[HR]:50}},...sheets,{name:'ขั้นภาษี',rows:bkt,cols:[20,12,26]}];
}
function irrXlsx(sheets){
  const H='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', O='http://schemas.openxmlformats.org/', RT=O+'officeDocument/2006/relationships';
  return zipStore([
    ['[Content_Types].xml',H+`<Types xmlns="${O}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
    ['_rels/.rels',H+`<Relationships xmlns="${O}package/2006/relationships"><Relationship Id="rId1" Type="${RT}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml',H+`<workbook xmlns="${O}spreadsheetml/2006/main" xmlns:r="${RT}"><sheets>${sheets.map((s,i)=>`<sheet name="${s.name}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets><definedNames>${sheets.map((s,i)=>s.freeze?`<definedName name="_xlnm.Print_Titles" localSheetId="${i}">'${s.name}'!$${s.freeze}:$${s.freeze}</definedName>`:'').join('')}</definedNames><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`],
    ['xl/_rels/workbook.xml.rels',H+`<Relationships xmlns="${O}package/2006/relationships">${sheets.map((_,i)=>`<Relationship Id="rId${i+1}" Type="${RT}/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length+1}" Type="${RT}/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml',irrStyles()],
    ...sheets.map((s,i)=>[`xl/worksheets/sheet${i+1}.xml`,irrSheetXml(s)])]);
}
function exportIrr(){
  const cmp=irrState.cmp, L=cmp?irrCmpLast:irrLast; if(!L) return;
  const blob=new Blob([irrXlsx(cmp?irrCmpWorkbook(L):irrWorkbook(L))],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob);
  a.download='AIA_IRR_'+(cmp?'compare':L.id)+'_'+irrEl('Start').value+'.xlsx'; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),10000);
}
