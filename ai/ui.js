/* ส่วนกลางของแท็บ AI for FA: ตัวช่วยหน้าจอ คัดลอกข้อความ และอ่านไฟล์ .skill ในเครื่อง */
window.AIUI=(function(){
'use strict';
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const baht=n=>Math.round(n).toLocaleString('en-US');
const I={ // ไอคอนเส้น 24x24 น้ำหนักเดียวกันทั้งชุด
 check:'M5 12.5l4.5 4.5L19 7.5',plus:'M12 5v14M5 12h14',x:'M6 6l12 12M18 6L6 18',copy:'M9 9h10v11H9zM5 15V4h10',print:'M7 9V4h10v5M7 17H4v-7h16v7h-3M7 14h10v6H7z',
 next:'M9 5l7 7-7 7',back:'M15 5l-7 7 7 7',file:'M6 3h8l4 4v14H6zM14 3v4h4',search:'M11 18a7 7 0 100-14 7 7 0 000 14zM20 20l-4-4',warn:'M12 4l9 16H3zM12 10v4M12 17v.5',open:'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',down:'M12 4v11M7 11l5 5 5-5M5 20h14',edit:'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',trash:'M5 7h14M10 4h4M7 7l1 13h8l1-13',lock:'M7 11V8a5 5 0 0110 0v3M5 11h14v10H5z'};
const icon=(n,s)=>'<svg class="ai-i" viewBox="0 0 24 24" width="'+(s||18)+'" height="'+(s||18)+'" aria-hidden="true"><path d="'+I[n]+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
let tEl,tT;
function toast(msg,ms){ if(!tEl){ tEl=document.createElement('div'); tEl.className='ai-toast'; tEl.setAttribute('role','status'); document.body.appendChild(tEl); } tEl.textContent=msg; tEl.classList.add('on'); clearTimeout(tT); tT=setTimeout(()=>tEl.classList.remove("on"),ms||2600); }
async function copy(txt,ok){
 try{ await navigator.clipboard.writeText(txt); toast(ok||'คัดลอกแล้ว'); return true; }
 catch(e){ const a=document.createElement('textarea'); a.value=txt; a.style.cssText='position:fixed;left:-9999px;top:0'; document.body.appendChild(a); a.select(); let r=false; try{ r=document.execCommand('copy'); }catch(_){ } a.remove(); toast(r?(ok||'คัดลอกแล้ว'):'เบราว์เซอร์ไม่ให้คัดลอก เลือกข้อความแล้วกดคัดลอกเอง'); return r; }
}
function download(name,txt,type){ const u=URL.createObjectURL(new Blob([txt],{type:type||'text/html;charset=utf-8'})); const a=document.createElement('a'); a.href=u; a.download=name; a.click(); setTimeout(()=>URL.revokeObjectURL(u),4000); }

// ---------- อ่าน zip/.skill ในเบราว์เซอร์ ไฟล์ไม่ถูกส่งออกจากเครื่อง ----------
async function unzip(buf){
 const d=new DataView(buf), n=buf.byteLength; let e=-1;
 for(let i=n-22;i>=Math.max(0,n-65557);i--) if(d.getUint32(i,true)===0x06054b50){ e=i; break; }
 if(e<0) throw new Error('ไฟล์นี้ไม่ใช่ .skill หรือ .zip');
 const cnt=d.getUint16(e+10,true); let o=d.getUint32(e+16,true); const out={};
 for(let i=0;i<cnt;i++){
  if(d.getUint32(o,true)!==0x02014b50) throw new Error('ไฟล์เสียหาย อ่านรายการไม่ได้');
  const m=d.getUint16(o+10,true), cs=d.getUint32(o+20,true), nl=d.getUint16(o+28,true), xl=d.getUint16(o+30,true), cl=d.getUint16(o+32,true), lo=d.getUint32(o+42,true);
  const name=new TextDecoder().decode(new Uint8Array(buf,o+46,nl)); o+=46+nl+xl+cl;
  if(!/\.(txt|md)$/i.test(name)) continue;
  const st=lo+30+d.getUint16(lo+26,true)+d.getUint16(lo+28,true), raw=new Uint8Array(buf,st,cs);
  let data=raw; if(m===8){ data=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); } else if(m!==0) continue;
  out[name.split('/').pop()]=new TextDecoder().decode(data);
 }
 return out;
}
// เก็บไว้ใน IndexedDB ของเครื่องนี้เท่านั้น
function db(){ return new Promise((ok,no)=>{ const r=indexedDB.open('aia_fa_kb',1); r.onupgradeneeded=()=>r.result.createObjectStore('kb'); r.onsuccess=()=>ok(r.result); r.onerror=()=>no(r.error); }); }
async function kbSet(k,v){ const d=await db(); return new Promise((ok,no)=>{ const t=d.transaction('kb','readwrite'); if(v===null) t.objectStore('kb').delete(k); else t.objectStore('kb').put(v,k); t.oncomplete=()=>ok(); t.onerror=()=>no(t.error); }); }
async function kbGet(k){ try{ const d=await db(); return await new Promise((ok)=>{ const q=d.transaction('kb').objectStore('kb').get(k); q.onsuccess=()=>ok(q.result||null); q.onerror=()=>ok(null); }); }catch(e){ return null; } }

const agentInfo={get(){ try{ return JSON.parse(lGet('aia_agent_info')||'{}'); }catch(e){ return {}; } },set(v){ lSet('aia_agent_info',JSON.stringify(v)); }};
// คลิกและพิมพ์แบบรวมศูนย์ต่อหนึ่งแท็บ
function bind(root,h){ root.addEventListener('click',e=>{ const b=e.target.closest('[data-act]'); if(b&&root.contains(b)&&!b.disabled&&h.click) h.click(b.dataset.act,b,e); }); root.addEventListener('input',e=>{ if(e.target.dataset.in&&h.input) h.input(e.target.dataset.in,e.target,e); }); root.addEventListener('change',e=>{ if(e.target.dataset.in&&h.change) h.change(e.target.dataset.in,e.target,e); }); }
return {esc,baht,icon,toast,copy,download,unzip,kbSet,kbGet,agentInfo,bind};
})();
