/* Customer Need Analysis engine
   กฎ: สกิล fa-customer-need-analysis ฉบับ 1.5 (IM Impower, 11 ธ.ค. 2569)
   เบี้ยแบบหลักและแผนสุขภาพใช้ตารางที่อยู่ในเว็บนี้แล้ว (DATA.premiums)
   เบี้ยสัญญาเพิ่มเติมใน RIDERS มาจากโบรชัวร์บนเว็บ aia.co.th เท่านั้น
   ห้ามใส่ตารางจากคู่มือใน AIA Agent Portal ลงไฟล์นี้ เพราะเว็บนี้เป็นสาธารณะ */
(function(root,make){ if(typeof module==='object'&&module.exports) module.exports=make(); else root.CNA=make(); })(typeof self!=='undefined'?self:this,function(){
'use strict';

const RIDERS=/*RIDERS_JSON*/{"MPCI":{"src":"โบรชัวร์ AIA Multi-Pay CI Plus ก.ค. 2568","per":1000,"rows":[[0,5,6.31,5.13],[6,10,4.61,3.83],[11,15,4.55,3.76],[16,20,4.52,3.49],[21,25,5.05,4.18],[26,30,5.56,4.73],[31,35,6.61,6.23],[36,40,8.75,7.35],[41,45,16.87,10.04],[46,50,27.7,16.31],[51,55,49.73,29.16],[56,60,83.62,45.37],[61,65,130.07,69.55],[66,70,163.89,102.32],[71,75,235.83,157.17]]},"CFC":{"src":"โบรชัวร์ AIA Care for Cancer ก.ค. 2568","per":100000,"rows":[[0,15,119.51,119.51],[16,20,135.16,139.33],[21,25,155.84,182.5],[26,30,189.26,253.4],[31,35,253.51,375.68],[36,40,386.81,462.17],[41,45,512.13,669.69],[46,50,800.92,921.1],[51,55,1282.87,1247.1],[56,60,1869.36,1774.95],[61,65,2876.04,2115.73],[66,70,4676.21,3143.33]]},"HBX":{"src":"โบรชัวร์ AIA HB Extra ก.ย. 2568","per":100,"rows":[[0,20,360,325],[21,35,210,280],[36,40,230,290],[41,45,250,320],[46,50,290,370],[51,55,350,400],[56,60,420,460],[61,65,510,490],[66,70,710,600]]},"TPD":{"src":"โบรชัวร์ AIA TPD ก.ค. 2568","per":1000,"rows":[[0,5,0.1,0.08],[6,15,0.08,0.06],[16,20,0.23,0.08],[21,25,0.28,0.09],[26,30,0.31,0.1],[31,35,0.36,0.12],[36,40,0.46,0.16],[41,45,0.61,0.24],[46,50,0.87,0.36],[51,55,1.25,0.55],[56,60,1.86,0.91],[61,65,2.98,1.58],[66,70,5.03,3.01]]},"CICARE":{"src":"โบรชัวร์ AIA CI Care ก.ค. 2565","per":1000,"rows":[[0,15,2.24,1.95],[16,20,1.54,1.81],[21,25,1.55,2.29],[26,30,1.97,2.88],[31,35,2.66,4.04],[36,40,3.98,4.9],[41,45,9.84,6.4],[46,50,16.4,10.37],[51,55,28.8,16.36],[56,60,48.67,26.26],[61,65,67.19,36.37],[66,70,91.4,49.77]]},"HCIHERO":{"src":"โบรชัวร์ AIA Health CI Hero ก.ค. 2569","plans":[2,6,12],"Begin":[[0,5,[14700,18000,20700],[12300,14400,16200]],[6,10,[5700,6600,7800],[5100,6000,6300]],[11,15,[4800,6300,6900],[3600,4800,5700]],[16,20,[3300,4200,5100],[3600,4800,5400]],[21,25,[4200,5100,6000],[4500,5700,6900]],[26,30,[5700,7200,8400],[6600,8100,10200]],[31,35,[6900,8700,9900],[7800,9300,12000]],[36,40,[9300,12600,14400],[10800,13800,16500]],[41,45,[12300,14400,17400],[13200,17100,21000]],[46,50,[17100,21600,26400],[18600,23100,28800]],[51,55,[21300,28200,32700],[22500,29400,33000]],[56,60,[29100,37200,45600],[30600,37800,46800]],[61,65,[40800,49800,55800],[41100,51600,58500]]],"Balanced":[[0,5,[17400,21000,24300],[14400,17100,19200]],[6,10,[6600,7800,9000],[6000,6900,7500]],[11,15,[5700,7500,8100],[4200,5700,6600]],[16,20,[3900,5100,6000],[4200,5700,6300]],[21,25,[4800,6000,7200],[5400,6600,8100]],[26,30,[6600,8400,9900],[7800,9600,12000]],[31,35,[8100,10200,11700],[9000,11100,14100]],[36,40,[11100,14700,17100],[12600,16200,19500]],[41,45,[14400,17100,20400],[15600,20100,24600]],[46,50,[20100,25500,30900],[21900,27000,33900]],[51,55,[25200,33000,38400],[26400,34500,38700]],[56,60,[34200,43500,53700],[36000,44400,54900]],[61,65,[48000,58500,65700],[48300,60600,69000]]]},"HHKIDS":{"src":"โบรชัวร์ AIA Health Happy Kids ก.ค. 2568","plans":[1,5,15,25],"d10":[[0,5,[53500,73900,104700,143000],[47600,64400,88500,123000]],[6,10,[28600,39400,58500,82500],[24600,34500,47700,67900]]],"d30":[[0,5,[33500,53900,84600,123000],[27600,44400,68400,103000]],[6,10,[14500,22400,40500,64500],[11000,17500,29700,49900]]]},"WPCI":{"src":"โบรชัวร์ AIA WPCI เม.ย. 2569","per":1000,"rows":[[16,20,12.1,14],[21,25,14.7,17.8],[26,30,21.9,24.1],[31,35,37.6,34.2],[36,40,68.8,50.7],[41,45,119.8,82.2],[46,50,182.3,130.9],[51,55,276.9,192.8],[56,60,395.8,267.2],[61,65,506,348.8],[66,70,574.8,409.4],[71,75,576,430.1]]}}/*END*/;

// ---------- ตัวเลือก ----------
const O={
 sex:[['m','ชาย'],['f','หญิง']],
 occ:[['employee','พนักงานบริษัท'],['owner','เจ้าของกิจการ'],['freelance','อาชีพอิสระ'],['gov','ข้าราชการ / รัฐวิสาหกิจ'],['noincome','ไม่มีรายได้ (แม่บ้าน พ่อบ้าน)'],['student','นักเรียน นักศึกษา'],['retired','เกษียณแล้ว']],
 marital:[['single','โสด'],['married','สมรส'],['other','หย่า / หม้าย']],
 band:[['b1','ต่ำกว่า 15,000'],['b2','15,000 - 30,000'],['b3','30,001 - 50,000'],['b4','50,001 - 100,000'],['b5','100,001 - 200,000'],['b6','มากกว่า 200,000']],
 welfare:[['group_ipd','ประกันกลุ่มค่ารักษา'],['group_life','ประกันชีวิตกลุ่ม'],['sso','ประกันสังคม'],['civil','สิทธิข้าราชการ'],['uc','บัตรทอง'],['pvd','กองทุนสำรองเลี้ยงชีพ / กบข.']],
 health:[['none','ไม่มี'],['small','มี วงเงินไม่เกิน 1 ล้านต่อปี'],['big','มี วงเงินมากกว่า 1 ล้านต่อปี']],
 budget:[['lt15','ไม่เกิน 15,000'],['15to50','15,000 - 50,000'],['50to150','50,001 - 150,000'],['gt150','มากกว่า 150,000']],
 yn:[[true,'ใช่'],[false,'ไม่ใช่']]
};

const CATS={
 1:{n:'คุ้มครองรายได้และภาระครอบครัว',c:'ถ้าวันหนึ่งไม่อยู่ ครอบครัวและหนี้สินจะเป็นอย่างไร'},
 2:{n:'ค่ารักษาพยาบาล',c:'ค่าห้อง ค่าหมอ ค่ายา เวลานอนโรงพยาบาล'},
 3:{n:'โรคร้ายแรง',c:'เงินก้อนสำหรับใช้ชีวิตต่อ เมื่อเป็นมะเร็ง หัวใจ หลอดเลือดสมอง'},
 4:{n:'อุบัติเหตุและทุพพลภาพ',c:'ถ้าบาดเจ็บหรือทำงานไม่ได้ถาวร รายได้จะมาจากไหน'},
 5:{n:'ทุนการศึกษาบุตร',c:'เงินก้อนสำหรับค่าเรียนของลูก'},
 6:{n:'เกษียณ',c:'มีเงินใช้ทุกเดือนหลังหยุดทำงาน'},
 7:{n:'ลดหย่อนภาษี',c:'ใช้สิทธิลดหย่อนภาษีจากเบี้ยประกันให้คุ้ม'},
 8:{n:'ออมเงินและลงทุน',c:'เก็บเงินให้ถึงเป้าหมาย'},
 9:{n:'ส่งต่อมรดก',c:'ส่งต่อทรัพย์สินให้คนที่รัก อย่างครบและตรงใจ'}
};
const ORDER=[1,2,3,4,5,6,8,7,9];

const INTERESTS=[
 ['med','กังวลค่ารักษาพยาบาล','กังวลค่ารักษาเวลาเจ็บป่วย',[2]],
 ['ci','กังวลโรคร้ายแรง / มะเร็ง','กลัวโรคร้ายแรง เช่น มะเร็ง หัวใจ',[3]],
 ['fam','ห่วงครอบครัว / มีหนี้','ห่วงครอบครัวและหนี้สิน ถ้าวันหนึ่งไม่อยู่',[1]],
 ['wel','อยากรู้ว่าสวัสดิการพอไหม','อยากรู้ว่าสวัสดิการที่มีอยู่เพียงพอหรือไม่',[2,3,1]],
 ['risk','งานเสี่ยง / เดินทางบ่อย','ทำงานหรือเดินทางที่มีความเสี่ยง',[4]],
 ['edu','ทุนการศึกษาบุตร','อยากเตรียมเงินค่าเรียนให้ลูก',[5]],
 ['ret','เกษียณ','อยากมีเงินใช้หลังเกษียณ',[6]],
 ['tax','ลดหย่อนภาษี','อยากลดหย่อนภาษี',[7]],
 ['sav','ออม / ลงทุน','อยากออมเงินหรือลงทุน',[8]],
 ['leg','ส่งต่อมรดก','อยากส่งต่อทรัพย์สินให้คนที่รัก',[9]]
];

const SCHOOL={
 gov:['รัฐบาล (ห้องปกติ)',30000,'โรงเรียนรัฐบาลทั่วไป'],
 gov_ep:['รัฐบาล ห้องพิเศษ / EP',80000,'ห้อง EP หรือห้องพิเศษของโรงเรียนรัฐ'],
 satit:['สาธิต',60000,'สาธิตจุฬาฯ สาธิตเกษตร สาธิตประสานมิตร'],
 catholic:['เอกชนชื่อดัง / คาทอลิก',110000,'อัสสัมชัญคอนแวนต์ วัฒนาวิทยาลัย มาแตร์เดอี'],
 bilingual:['สองภาษา / EP เอกชน',220000,'ทิวไผ่งาม EP มงฟอร์ด EP วัฒนา EP'],
 integrated:['บูรณาการ',180000,'รุ่งอรุณ เพลินพัฒนา'],
 alt:['ทางเลือก (มอนเตสซอรี่ / วอลดอร์ฟ)',200000,'ปัญโญทัย (ค่าเรียนเป็นประมาณการ)'],
 inter_mid:['นานาชาติ ระดับกลาง',450000,'Wells RIS KIS'],
 inter_top:['นานาชาติ ระดับพรีเมียม',900000,'Shrewsbury Harrow ISB']
};
const UNI={
 none:['ยังไม่วางแผน / ไม่รวม',0],thai_gov:['มหาวิทยาลัยรัฐ ภาคปกติ',200000],
 thai_inter:['หลักสูตรนานาชาติ / เอกชน',1000000],med_private:['แพทย์ มหาวิทยาลัยเอกชน',4800000],abroad:['ต่างประเทศ',6000000]
};
const baht=n=>Math.round(n).toLocaleString('en-US');

// ---------- คำถามรายหมวด: q=ถามในโหมดเร็ว ----------
const QS=[
 {k:'age',cat:0,q:1,a:'อายุลูกค้า',c:'ขออนุญาตทราบอายุ',t:'num',u:'ปี',min:0,max:75,skip:p=>p.age!=null,why:'ใช้เลือกแบบที่รับอายุนี้และคิดเบี้ย'},
 {k:'sex',cat:0,q:1,a:'เพศ',c:'เพศ',t:'one',o:O.sex,skip:p=>p.sex!=null,why:'เบี้ยชายและหญิงต่างกัน'},
 {k:'occ',cat:0,q:1,a:'ลักษณะรายได้',c:'ปัจจุบันทำงานลักษณะใด',t:'one',o:O.occ,skip:p=>p.occ!=null,why:'ดูว่ามีสวัสดิการชดเชยรายได้หรือไม่'},
 {k:'income_band',cat:0,q:1,a:'ช่วงรายได้ต่อเดือน',c:'รายได้ต่อเดือนอยู่ในช่วงใด',t:'one',o:O.band,skip:p=>p.income_m!=null||p.income_band!=null,why:'ใช้คิดทุนและสิทธิลดหย่อน'},
 {k:'c1_exp',cat:1,a:'รายจ่ายครอบครัวต่อเดือน',c:'ค่าใช้จ่ายของครอบครัวต่อเดือนประมาณเท่าใด',t:'num',u:'บาท/เดือน',step:5000,quick:[20000,30000,50000,80000],why:'เป็นฐานของทุนชีวิต'},
 {k:'c1_years',cat:1,a:'ต้องดูแลครอบครัวอีกกี่ปี',c:'อยากให้ครอบครัวมีเงินใช้ต่อได้นานเท่าใด ถ้าวันหนึ่งไม่อยู่',t:'one',o:[[3,'3 ปี'],[5,'5 ปี'],[10,'10 ปี'],[15,'จนลูกเรียนจบ (15 ปี)']],why:'คูณกับรายจ่ายเพื่อหาทุนที่ต้องมี'},
 {k:'debt',cat:1,a:'หนี้คงเหลือ',c:'ยอดหนี้บ้าน รถ หรืออื่นๆ ที่ยังผ่อนอยู่รวมเท่าใด',t:'num',u:'บาท',step:100000,quick:[500000,1000000,3000000],skip:p=>p.debt!=null,why:'หนี้ต้องปิดได้ถ้าผู้กู้ไม่อยู่'},
 {k:'c1_liquid',cat:1,a:'เงินฝากที่ใช้ได้ทันที',c:'มีเงินฝากหรือเงินลงทุนที่ครอบครัวนำมาใช้ได้ทันทีประมาณเท่าใด',t:'num',u:'บาท',step:50000,quick:[100000,300000,1000000],why:'หักออกจากทุนที่ต้องมี'},
 {k:'c1_paylen',cat:1,a:'อยากจ่ายเบี้ยนานแค่ไหน',c:'สะดวกชำระเบี้ยเป็นระยะเวลาเท่าใด',t:'one',o:[[10,'10 ปี'],[15,'15 ปี'],[20,'20 ปี (เบี้ยต่อปีต่ำที่สุด)']],why:'กำหนดแบบชำระของ Pay Life Plus'},
 {k:'c2_hosp',cat:2,q:1,a:'โรงพยาบาลที่ต้องการใช้',c:'เวลาเจ็บป่วย อยากรักษาที่โรงพยาบาลแบบใด',t:'one',o:[['gov','โรงพยาบาลรัฐ'],['std','เอกชนทั่วไป'],['prem','เอกชนระดับพรีเมียม'],['world','ต่างประเทศได้ด้วย']],why:'ใช้เลือกแผนค่ารักษา'},
 {k:'c2_copay',cat:2,q:1,a:'รับส่วนร่วมจ่ายได้ไหม (เบี้ยถูกลง)',c:'ยินดีร่วมจ่ายค่ารักษาบางส่วน เพื่อให้เบี้ยต่อปีถูกลงหรือไม่',t:'one',o:[[true,'ได้'],[false,'ไม่ร่วมจ่าย']],why:'เปิดทางเลือก Health Starter'},
 {k:'group_ipd_limit',cat:2,a:'วงเงินประกันกลุ่มต่อครั้ง',c:'ประกันกลุ่มของบริษัทจ่ายค่ารักษาได้ประมาณเท่าใดต่อครั้ง',t:'num',u:'บาท',step:10000,quick:[20000,40000,100000],skip:p=>!has(p.welfare,'group_ipd')||p.group_ipd_limit!=null,why:'เทียบกับค่ารักษาจริง'},
 {k:'c2_hb',cat:2,a:'ต้องการเงินชดเชยรายวันตอนนอน รพ. ไหม',c:'ถ้าต้องนอนโรงพยาบาล อยากได้เงินชดเชยรายได้ที่หายไปเป็นรายวันหรือไม่',t:'one',o:[[true,'ต้องการ'],[false,'ไม่ต้องการ']],skip:p=>p.occ==='employee'||p.occ==='gov',why:'เหมาะกับคนที่ไม่ทำงานแล้วไม่มีรายได้'},
 {k:'c3_worry',cat:3,q:1,a:'โรคที่กังวล (เลือกได้หลายข้อ)',c:'กังวลโรคร้ายแรงใดบ้าง เลือกได้หลายข้อ',t:'many',o:[['ca','มะเร็ง'],['ht','โรคหัวใจ'],['st','หลอดเลือดสมอง'],['og','ไต ตับ ปอด'],['lt','ภาวะที่ต้องมีคนดูแล']],why:'กังวลหลายโรคเหมาะกับแบบเจอจ่ายหลายจบ'},
 {k:'c3_famca',cat:3,q:1,a:'ญาติสายตรงเคยเป็นมะเร็ง',c:'พ่อ แม่ หรือพี่น้อง เคยเป็นมะเร็งหรือไม่',t:'one',o:[[true,'เคย'],[false,'ไม่เคย']],why:'ถ้าเคย จะเสริม Care for Cancer'},
 {k:'c3_burden',cat:3,a:'ภาระต่อเดือนที่ยังต้องจ่าย',c:'ถ้าต้องหยุดงานรักษาตัว ยังมีค่าใช้จ่ายที่ต้องจ่ายต่อเดือนเท่าใด (ผ่อนบ้าน ค่ากิน ค่าเรียนลูก)',t:'num',u:'บาท/เดือน',step:5000,quick:[20000,30000,50000],why:'เป็นฐานของทุนโรคร้ายแรง'},
 {k:'c3_carer',cat:3,a:'ต้องจ้างคนดูแลไหม',c:'ถ้าป่วยหนัก ใครจะดูแลที่บ้าน',t:'one',o:[[0,'ครอบครัวดูแลเอง'],[15000,'จ้างผู้ดูแล ราว 15,000/เดือน'],[35000,'จ้างพยาบาล ราว 35,000/เดือน']],why:'บวกในทุนโรคร้ายแรง'},
 {k:'c3_years',cat:3,a:'สำรองเงินพักรักษากี่ปี',c:'อยากมีเงินสำรองให้พักรักษาตัวได้นานเท่าใด',t:'one',o:[[1,'1 ปี'],[2,'2 ปี'],[3,'3 ปี'],[5,'5 ปี']],why:'คูณกับภาระต่อเดือน'},
 {k:'c3_nonhosp',cat:3,a:'ค่าใช้จ่ายนอก รพ. ต่อเดือน',c:'ค่าใช้จ่ายนอกโรงพยาบาล เช่น ค่าเดินทาง กายภาพบำบัด ต่อเดือนประมาณเท่าใด',t:'one',o:[[0,'แทบไม่มี'],[5000,'ราว 5,000 บาท'],[35000,'ราว 35,000 บาท (รวมกายภาพ)']],why:'บวกในทุนโรคร้ายแรง'},
 {k:'c3_fixed',cat:3,a:'อยากให้เบี้ย CI จบก่อนเกษียณไหม',c:'อยากให้เบี้ยโรคร้ายแรงชำระจบก่อนเกษียณ แทนการจ่ายเบี้ยที่ปรับขึ้นตามอายุหรือไม่',t:'one',o:[[true,'อยาก'],[false,'ไม่จำเป็น']],skip:p=>p.age>60,why:'เปิดทางเลือก CI ProCare เบี้ยคงที่'},
 {k:'c4_risk',cat:4,q:1,a:'งานหรือการเดินทางมีความเสี่ยง',c:'ทำงานหรือเดินทางที่มีความเสี่ยงต่ออุบัติเหตุ เช่น ขับขี่จักรยานยนต์ ทำงานในพื้นที่ก่อสร้าง หรือไม่',t:'one',o:O.yn,why:'ดูความจำเป็นของประกันอุบัติเหตุ'},
 {k:'c4_sole',cat:4,q:1,a:'เป็นรายได้หลักของบ้าน',c:'เป็นรายได้หลักของครอบครัวหรือไม่',t:'one',o:O.yn,skip:p=>['noincome','student','retired'].includes(p.occ),why:'ถ้าใช่ ต้องมีความคุ้มครองทุพพลภาพ'},
 {k:'c5_school',cat:5,q:1,a:'แนวโรงเรียนที่วางไว้',c:'วางแผนให้ลูกเรียนโรงเรียนแนวใด',t:'one',o:Object.entries(SCHOOL).map(([v,s])=>[v,s[0],baht(s[1])+' ต่อปี เช่น '+s[2]]),why:'ใช้ค่าเรียนจริงคำนวณทุน'},
 {k:'c5_uni',cat:5,q:1,a:'แผนมหาวิทยาลัย',c:'หลังจบมัธยม วางแผนให้ลูกเรียนต่อแบบใด',t:'one',o:Object.entries(UNI).map(([v,s])=>[v,s[0],s[1]?baht(s[1])+' ตลอดหลักสูตร':'ไม่นับในเป้าเงินออม']),why:'เป็นเป้าเงินออม'},
 {k:'c5_scope',cat:5,q:1,a:'ขอบเขตทุนการศึกษา',c:'อยากเตรียมเงินก้อนสำหรับค่าเรียนส่วนใด',t:'one',o:[['all','ทั้งโรงเรียนและมหาวิทยาลัย'],['uni','เฉพาะมหาวิทยาลัย']],why:'ค่าเรียนโรงเรียนไปรวมในทุนชีวิต'},
 {k:'kid_age',cat:5,q:1,a:'อายุลูกคนเล็ก',c:'ลูกคนเล็กอายุเท่าใด',t:'num',u:'ปี',min:0,max:25,skip:p=>p.kid_age!=null,why:'นับปีจนเข้ามหาวิทยาลัย'},
 {k:'c5_kidhealth',cat:5,a:'ลูกมีประกันสุขภาพแล้วหรือยัง',c:'ลูกมีประกันสุขภาพแล้วหรือยัง',t:'one',o:[[true,'มีแล้ว'],[false,'ยังไม่มี']],skip:p=>(p.kid_age==null?99:p.kid_age)>10,why:'ถ้ายังไม่มี จะเสริม Health Happy Kids'},
 {k:'c5_saved',cat:5,a:'เงินที่เตรียมไว้แล้ว',c:'ตอนนี้เตรียมเงินค่าเรียนไว้แล้วประมาณเท่าใด',t:'num',u:'บาท',step:50000,why:'หักออกจากเป้า'},
 {k:'c6_age',cat:6,q:1,a:'อายุที่อยากเกษียณ',c:'อยากหยุดทำงานเมื่ออายุเท่าใด',t:'one',o:[[55,'55 ปี'],[60,'60 ปี'],[65,'65 ปี']],why:'นับปีที่ต้องใช้เงินถึงอายุ 85'},
 {k:'c6_need',cat:6,a:'รายจ่ายต่อเดือนหลังเกษียณ',c:'หลังเกษียณ อยากมีเงินใช้เดือนละเท่าใด',t:'num',u:'บาท/เดือน',step:5000,quick:[15000,20000,30000,50000],why:'เป็นเป้าบำนาญ'},
 {k:'c6_saved',cat:6,a:'เงินเกษียณที่คาดว่าจะมี',c:'คาดว่าจะมีเงินเก็บสำหรับเกษียณ (รวมกองทุนสำรองเลี้ยงชีพ) ประมาณเท่าใด',t:'num',u:'บาท',step:100000,why:'หักออกจากเป้า'},
 {k:'c6_pension',cat:6,a:'บำนาญต่อเดือนที่มีอยู่แล้ว',c:'หลังเกษียณ มีบำนาญจากที่ทำงานหรือประกันสังคมเดือนละเท่าใด',t:'num',u:'บาท/เดือน',step:500,why:'หักออกจากรายจ่าย'},
 {k:'c7_income',cat:7,q:1,a:'เงินได้ทั้งปี',c:'เงินได้ทั้งปีประมาณเท่าใด',t:'num',u:'บาท/ปี',step:50000,skip:p=>p.income_m!=null,why:'เพดานบำนาญคิดจาก 15% ของเงินได้'},
 {k:'c7_life',cat:7,q:1,a:'เบี้ยประกันชีวิตที่จ่ายอยู่ต่อปี',c:'ปัจจุบันจ่ายเบี้ยประกันชีวิตปีละเท่าใด',t:'num',u:'บาท/ปี',step:5000,quick:[0,20000,50000,100000],why:'หาสิทธิที่ยังเหลือ'},
 {k:'c7_health',cat:7,a:'เบี้ยประกันสุขภาพตัวเองต่อปี',c:'จ่ายเบี้ยประกันสุขภาพของตัวเองปีละเท่าใด',t:'num',u:'บาท/ปี',step:5000,quick:[0,15000,25000],why:'สิทธิสุขภาพไม่เกิน 25,000'},
 {k:'c7_retfund',cat:7,a:'PVD / กบข. / RMF ต่อปี',c:'ใส่เงินกองทุนสำรองเลี้ยงชีพ กบข. หรือ RMF ปีละเท่าใด',t:'num',u:'บาท/ปี',step:10000,why:'กลุ่มเกษียณรวมกันไม่เกิน 500,000'},
 {k:'c7_parents',cat:7,a:'อยากทำประกันสุขภาพให้พ่อแม่',c:'อยากทำประกันสุขภาพให้คุณพ่อคุณแม่ด้วยหรือไม่',t:'one',o:O.yn,skip:p=>!p.parents_dep,why:'ลดหย่อนเพิ่มได้ไม่เกิน 15,000'},
 {k:'c8_goal',cat:8,q:1,a:'เป้าหมายการออม',c:'เก็บเงินเพื่ออะไร',t:'one',o:[['emerg','เงินสำรองฉุกเฉิน'],['home','ซื้อบ้าน / รถ'],['gen','ออมทั่วไป'],['wealth','สร้างความมั่งคั่งระยะยาว']],why:'เลือกแบบออมให้ตรงเป้า'},
 {k:'c8_years',cat:8,q:1,a:'ระยะเวลาออม',c:'ต้องการใช้เงินก้อนนี้อีกกี่ปี',t:'one',o:[[5,'ไม่เกิน 5 ปี'],[10,'10 ปี'],[15,'15 ปี'],[25,'20 ปีขึ้นไป']],why:'แบบสะสมทรัพย์ต้องถือจนครบสัญญา'},
 {k:'c8_risk',cat:8,q:1,a:'รับความเสี่ยงการลงทุนได้แค่ไหน',c:'ถ้าเงินลงทุนลดลงชั่วคราว รับได้แค่ไหน',t:'one',o:[['low','ไม่อยากให้เงินต้นลดเลย'],['mid','รับได้บ้าง ถ้าระยะยาวได้ผลดีกว่า'],['high','รับได้มาก เน้นผลตอบแทน']],why:'แยกสะสมทรัพย์กับยูนิตลิงค์'},
 {k:'c8_target',cat:8,a:'เป้าเงินก้อน',c:'อยากได้เงินก้อนเท่าใด',t:'num',u:'บาท',step:100000,quick:[500000,1000000,3000000],why:'ใช้เป็นทุนของแบบออม'},
 {k:'c8_month',cat:8,a:'เก็บได้เดือนละ',c:'เก็บเงินได้เดือนละเท่าใด',t:'num',u:'บาท/เดือน',step:1000,quick:[1000,3000,5000,10000],why:'ใช้เป็นเบี้ยต่อปี'},
 {k:'c9_target',cat:9,q:1,a:'มรดกที่อยากส่งต่อ',c:'อยากส่งต่อเงินให้คนที่รักเป็นจำนวนเท่าใด',t:'num',u:'บาท',step:1000000,quick:[10000000,20000000,50000000],why:'เป็นทุนของแบบ Legacy'},
 {k:'c9_paylen',cat:9,a:'ระยะชำระที่สะดวก',c:'สะดวกชำระเบี้ยเป็นระยะเวลาเท่าใด',t:'one',o:[[5,'5 ปี'],[20,'20 ปี']],why:'เลือกแบบ Legacy ให้ตรงระยะชำระ'},
 {k:'q_budget',cat:99,q:1,a:'งบเบี้ยต่อปี',c:'งบประมาณเบี้ยประกันต่อปีที่สะดวกอยู่ที่เท่าใด',t:'one',o:O.budget,skip:p=>p.budget_y!=null,why:'กำหนดขั้นทุนและเพดานเบี้ยรวม'},
 {k:'smoker',cat:99,a:'สูบบุหรี่ / บุหรี่ไฟฟ้า',c:'สูบบุหรี่หรือบุหรี่ไฟฟ้าหรือไม่',t:'one',o:[[true,'สูบ'],[false,'ไม่สูบ']],skip:p=>p.smoker!=null,why:'ต้องแถลงในใบคำขอ'},
 {k:'chronic',cat:99,a:'โรคประจำตัว / ยาประจำ',c:'มีโรคประจำตัว หรือทานยาเป็นประจำหรือไม่',t:'one',o:[[true,'มี'],[false,'ไม่มี']],skip:p=>p.chronic!=null,why:'มีผลต่อการพิจารณารับประกัน'},
 {k:'hosp5',cat:99,a:'นอน รพ. / ผ่าตัด ใน 5 ปี',c:'ในช่วง 5 ปีที่ผ่านมา เคยนอนโรงพยาบาลหรือผ่าตัดหรือไม่',t:'one',o:[[true,'เคย'],[false,'ไม่เคย']],skip:p=>p.hosp5!=null,why:'ต้องแถลงและอาจต้องใช้ประวัติการรักษา'}
];

// ---------- ฟังก์ชันตามกฎข้อ 8 ----------
const has=(l,x)=>Array.isArray(l)&&l.includes(x);
const BANDMID={b1:10000,b2:22500,b3:40000,b4:75000,b5:150000,b6:250000};
const inc=p=>p.income_m!=null?p.income_m:(BANDMID[p.income_band]||0);
const incY=p=>p.c7_income!=null?p.c7_income:inc(p)*12;
const noInc=p=>['noincome','student','retired'].includes(p.occ)&&!(inc(p)>0);
const tier=p=>{ if(p.budget_y!=null) return p.budget_y<=15000?'S':p.budget_y<=50000?'M':'L';
 return {lt15:'S','15to50':'M','50to150':'L',gt150:'L'}[p.q_budget]||'M'; };
const cap=p=>p.budget_y!=null?p.budget_y:({lt15:15000,'15to50':50000,'50to150':150000}[p.q_budget]||null);
const worryCount=p=>Array.isArray(p.c3_worry)?p.c3_worry.length:2;
const up=(x,s)=>Math.ceil(x/s-1e-9)*s;
const eduYears=p=>Math.max(0,18-(p.kid_age==null?18:p.kid_age));
const kidsN=p=>Math.max(1,p.kids||1);
function schoolPart(p){ if(p.c5_scope==='uni'||!SCHOOL[p.c5_school]) return 0; let s=0; for(let i=0;i<eduYears(p);i++) s+=SCHOOL[p.c5_school][1]*Math.pow(1.04,i); return s*kidsN(p); }
function uniPart(p){ if(!UNI[p.c5_uni]) return 0; return Math.max(0,UNI[p.c5_uni][1]*Math.pow(1.04,eduYears(p))*kidsN(p)-(p.c5_saved||0)); }
function taxRoom(p){
 const h=Math.min(25000,p.c7_health||0), life=Math.max(0,100000-(p.c7_life||0)-h), health=Math.min(Math.max(0,25000-h),life);
 const annuity=Math.max(0,Math.min(incY(p)*0.15,200000,500000-(p.c7_retfund||0)));
 const parents=p.c7_parents?15000:0;
 return {life,health,parents,annuity,total:life+parents+annuity};
}

function autoCats(p){
 const r=[]; const add=(n,w)=>r.push([n,w]);
 if(p.kids>0||p.debt>0||p.parents_dep||p.marital==='married') add(1,'มีคนที่พึ่งพารายได้ หรือมีหนี้');
 if(has(p.welfare,'group_ipd')&&p.health_own!=='big') add(2,'มีแค่ประกันกลุ่ม ซึ่งสิ้นสุดเมื่อออกจากงาน');
 else if(p.health_own==='none'||p.health_own==null) add(2,'ยังไม่มีประกันสุขภาพส่วนตัว');
 if(!(p.ci_sum>0)) add(3,'ยังไม่มีทุนโรคร้ายแรง');
 if(p.occ==='owner'||p.occ==='freelance') add(4,'ไม่มีสวัสดิการชดเชยเมื่อทำงานไม่ได้');
 if(p.kids>0&&p.kid_age!=null&&p.kid_age<=15) add(5,'มีบุตรอายุไม่เกิน 15 ปี');
 if(p.age>=40&&p.occ!=='retired') add(6,'อายุ 40 ปีขึ้นไป');
 if(inc(p)>=50000) add(7,'รายได้อยู่ในช่วงที่ได้ประโยชน์จากการลดหย่อน');
 if(inc(p)>=200000||(p.occ==='owner'&&inc(p)>=100000)) add(9,'รายได้หรือทรัพย์สินสูง');
 return r;
}
function suggestCats(p,interests){
 const m=new Map(); for(const [n,w] of autoCats(p)) m.set(n,[w]);
 for(const id of interests||[]){ const it=INTERESTS.find(x=>x[0]===id); if(it) for(const n of it[3]) m.set(n,[...(m.get(n)||[]),'ลูกค้าสนใจ: '+it[1]]); }
 return ORDER.filter(n=>m.has(n)).map(n=>({n,why:m.get(n)}));
}
function questions(p,open,quick,asked){ // asked = คำถามที่แสดงไปแล้วในรอบนี้ ต้องไม่หายเมื่อเพิ่งตอบ
 return QS.filter(q=>(q.cat===0||q.cat===99||open.includes(q.cat))&&(!quick||q.q)&&((asked&&asked.includes(q.k))||!(q.skip&&q.skip(p))));
}

// ---------- เบี้ย ----------
const row=(rows,age)=>rows.find(r=>age>=r[0]&&age<=r[1]);
const T_TABLE='ตารางเบี้ย', T_EX='ประมาณการจากตัวอย่าง', T_RANGE='ช่วงเบี้ย';
function makePricer(env,age,sex){
 const si=sex==='f'?1:0, G=sex==='f'?'F':'M';
 const rider=(k,sa,unit)=>{ const t=RIDERS[k], r=row(t.rows,age); if(!r) return null; const rate=r[2+si]; return {y:Math.round(rate*sa/t.per),tag:T_TABLE,how:baht2(rate)+' x '+baht(sa)+' / '+baht(t.per),src:t.src}; };
 const site=(pid,term,sa)=>{ const r=env.rate(pid,term,G,age); if(r==null) return null; const d=env.disc(pid,sa,term)||0; return {y:Math.round((r-d)*sa/1000),tag:T_TABLE,how:baht2(r)+(d?' ลบส่วนลดทุนสูง '+baht2(d):'')+' x '+baht(sa)+' / 1,000',src:'ตารางเบี้ยในเว็บนี้'}; };
 const plan=(pid,pl,area)=>{ const v=env.plan(pid,pl,area,G,age); return v==null?null:{y:v,tag:T_TABLE,how:'เบี้ยต่อแผนตามช่วงอายุ',src:'ตารางเบี้ยในเว็บนี้'}; };
 const plp=(s,a)=>env.rate('paylife_plus','20pay',s,a);
 return {
  PLP:(sa,t)=>site('paylife_plus',(t||20)+'pay',sa),
  '20PL':sa=>site('20pay_life','20pay',sa),
  LGPP:sa=>site('legacy_prestige_plus','20pay',sa),
  LGP:sa=>site('legacy_prestige','15pay',sa),
  LGPT:sa=>{ const base=sex==='f'?[140.71,'F',60]:[136.55,'M',55], a=plp(G,age), b=plp(base[1],base[2]); if(a==null) return null; const r=base[0]*a/b; return {y:Math.round(r*sa/1000),tag:T_EX,how:'ตัวอย่าง '+(sex==='f'?'หญิง 60':'ชาย 55')+' ปรับอายุด้วยตาราง Pay Life Plus',src:'โบรชัวร์ Legacy Prestige Protection'}; },
  SENIOR:sa=>({y:Math.round(59.80*sa/1000),tag:T_EX,how:'ตัวอย่าง ชาย 50 ปี 59.80 ต่อทุน 1,000',src:'โบรชัวร์ Senior Happy'}),
  EXCEL:sa=>site('excellent','20pay',sa), END1525:sa=>site('endowment_1525','15pay',sa),
  ANNSURE:(sa,t)=>site('annuity_sure',t||'to60',sa), ANNFIX:sa=>site('annuity_fix','annuity',sa),
  SVSURE:sa=>({y:Math.round(253.77*sa/1000),tag:T_EX,how:'ตัวอย่าง หญิง 35 ปี 253.77 ต่อทุน 1,000',src:'โบรชัวร์ Saving Sure'}),
  LTI:sa=>({y:Math.round(839*sa/1000),tag:T_EX,how:'ตัวอย่าง หญิง 35 ปี 839.00 ต่อทุน 1,000',src:'โบรชัวร์ Lifetime Income 9/99'}),
  HHAPPY:pl=>plan('health_happy',pl), HSAVER:pl=>plan('health_saver',pl), HSTART:(pl,ar)=>plan('health_starter',pl,ar), INFCARE:ar=>plan('infinite_care','plan120',ar),
  HCIHERO:(i,m)=>{ const r=row(RIDERS.HCIHERO[m],age); return r?{y:r[2+si][i],tag:T_TABLE,how:'แบบ '+m+' แผน '+RIDERS.HCIHERO.plans[i]+' ล้าน',src:RIDERS.HCIHERO.src}:null; },
  MPCI:sa=>rider('MPCI',sa), CFC:sa=>rider('CFC',sa), HBX:d=>rider('HBX',d), TPD:sa=>rider('TPD',sa), CICARE:sa=>rider('CICARE',sa),
  CIPLUS:sa=>site('ci_plus','rider',sa), PROCARE:sa=>site('ci_procare','20pay',sa), WPCI:sa=>rider('WPCI',sa)
 };
}
const baht2=n=>Number(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
function kidsPrice(age,sex,i){ const si=sex==='f'?1:0,f=k=>{const r=row(RIDERS.HHKIDS[k],age);return r?r[2+si][i]:null;}; return {d10:f('d10'),d30:f('d30')}; }

// ---------- ความต้องการรายหมวด ----------
function needs(p,open,quick){
 const t=tier(p), n={}, I=inc(p)*12, own=(p.life_sum||0)+(p.group_life_sum||0);
 { const ok=!quick&&p.c1_exp!=null&&p.c1_years!=null; const sch=open.includes(5)&&p.c5_scope!=='uni'?schoolPart(p):0; let v,f;
   if(ok){ v=p.c1_exp*12*p.c1_years+(p.debt||0)-own-(p.c1_liquid||0)+sch;
     f='รายจ่าย '+baht(p.c1_exp)+' x 12 x '+p.c1_years+' ปี'+(p.debt?' + หนี้ '+baht(p.debt):'')+(sch?' + ค่าเรียนโรงเรียน '+baht(sch):'')+(own?' - ทุนที่มี '+baht(own):'')+(p.c1_liquid?' - เงินพร้อมใช้ '+baht(p.c1_liquid):''); }
   else { v=noInc(p)||!I?{S:500000,M:1000000,L:2000000}[t]:t==='S'?Math.max(500000,I*3):I*(t==='M'?5:10)+(p.debt||0);
     f='ขั้นสำเร็จรูป '+t+(noInc(p)||!I?'':': รายได้ต่อปี '+baht(I)+' x '+{S:3,M:5,L:10}[t]+(t!=='S'&&p.debt?' + หนี้ '+baht(p.debt):''))+(own?' - ทุนที่มี '+baht(own):''); v-=own; }
   n[1]={v:Math.max(0,v),f}; }
 { const ok=!quick&&p.c3_burden!=null&&p.c3_years!=null; const m=(p.c3_burden||0)+(p.c3_carer||0)+(p.c3_nonhosp||0); let v,f;
   if(ok){ v=m*12*p.c3_years-(p.ci_sum||0); f='ภาระและค่าดูแล '+baht(m)+' x 12 x '+p.c3_years+' ปี'+(p.ci_sum?' - ทุนที่มี '+baht(p.ci_sum):''); }
   else { v={S:1e6,M:3e6,L:5e6}[t]-(p.ci_sum||0); f='ขั้นสำเร็จรูป '+t+(p.ci_sum?' - ทุนที่มี '+baht(p.ci_sum):''); }
   n[3]={v:Math.max(0,v),f}; }
 { const ok=!quick&&p.kid_age!=null&&p.c5_school&&p.c5_uni; const pre={S:3e5,M:1e6,L:2.5e6}[t];
   n[5]=ok?{v:schoolPart(p)+uniPart(p),uni:uniPart(p),school:schoolPart(p),f:'ค่าเรียนโรงเรียน '+baht(schoolPart(p))+' + มหาวิทยาลัย '+baht(uniPart(p))+' (ขึ้นปีละ 4%)'}:{v:pre,uni:pre,school:0,f:'ขั้นสำเร็จรูป '+t}; }
 { const r=p.c6_age||60; const ok=!quick&&p.c6_need!=null; let v,y,f;
   if(ok){ v=(p.c6_need-(p.c6_pension||0))*12*(85-r)-(p.c6_saved||0); y=v/(85-r); f='('+baht(p.c6_need)+' - บำนาญ '+baht(p.c6_pension||0)+') x 12 x '+(85-r)+' ปี - เงินที่คาดว่าจะมี '+baht(p.c6_saved||0); }
   else { y={S:60000,M:120000,L:240000}[t]; v=y*(85-r); f='ขั้นสำเร็จรูป '+t+': บำนาญปีละ '+baht(y); }
   n[6]={v:Math.max(0,v),y:Math.max(0,y),f}; }
 { const r=taxRoom(p); n[7]={v:r.total,room:r,f:'ประกันชีวิตและสุขภาพ '+baht(r.life)+' + บำนาญ '+baht(r.annuity)+(r.parents?' + สุขภาพพ่อแม่ '+baht(r.parents):'')}; }
 { const t9={S:1e7,M:2e7,L:5e7}[t]; const raw=(p.c9_target!=null&&!quick?p.c9_target:p.c9_target!=null?p.c9_target:t9)-(p.life_sum||0); n[9]={v:Math.max(0,raw),f:(p.c9_target!=null?'เป้ามรดก '+baht(p.c9_target):'ขั้นสำเร็จรูป '+t)+(p.life_sum?' - ทุนชีวิตส่วนตัว '+baht(p.life_sum):'')}; }
 return n;
}
function gapOpen(p,c,n){
 switch(c){
  case 1:return n[1].v>0; case 2:return p.health_own!=='big'||p.c2_hosp==='world';
  case 3:return n[3].v>0||!(p.ci_sum>0); case 4:return (!p.has_tpd&&!!p.c4_sole)||(!p.has_pa&&!!p.c4_risk);
  case 5:return n[5].v>0; case 6:return n[6].v>0||!p.has_annuity; case 7:return n[7].v>0; case 9:return n[9].v>0; default:return true; }
}

// ---------- ยูนิตลิงค์: ใช้เฉพาะตัวเลขในโบรชัวร์ ----------
const UL={ISSARA:{min:12000,ref:50,ex:'ชาย 35 ปี เบี้ย 40,000 ทุน 2,000,000 (50 เท่า)'},'20PLINK':{min:12000,ref:57,ex:'ชาย 35 ปี เบี้ย 17,500 ทุน 1,000,000 (57 เท่า)'},WMAX:{min:12000,ref:25,ex:'ชาย 35 ปี เบี้ย 40,000 ทุน 1,000,000 (25 เท่า)'},ELITE:{min:500000,ref:1.1,ex:'ทุน 110% ของเบี้ยหลัก'},INFW:{min:488000,ref:30,ex:'ชาย 35 ปี เบี้ย 488,000 ต่อปี ชำระ 10 ปี ทุนขั้นต่ำ 15 ล้าน'}};
function ulItem(id,age,byPrem,wantSa){
 const u=UL[id]; const est=age<=45||id==='ELITE'||id==='INFW';
 const y=Math.max(u.min,Math.round((byPrem!=null?byPrem:wantSa/u.ref)/1000)*1000);
 return {y:est||byPrem!=null?y:u.min,tag:T_RANGE,how:est?'จุดอ้างอิงจากโบรชัวร์ '+u.ex:'แสดงเบี้ยขั้นต่ำของแบบ เพราะโบรชัวร์ไม่มีตัวอย่างในช่วงอายุนี้',src:'โบรชัวร์ยูนิตลิงค์',ul:{min:u.min,ref:u.ref,est},sa:est&&id!=='INFW'&&id!=='ELITE'?Math.round(y*u.ref/10000)*10000:null};
}

const N={PLP:'AIA Pay Life Plus','20PL':'AIA 20 Pay Life',LGPP:'AIA Legacy Prestige Plus (ชำระ 20 ปี)',LGP:'AIA Legacy Prestige (ชำระ 15 ปี)',LGPT:'AIA Legacy Prestige Protection (ชำระ 5 ปี)',SENIOR:'AIA Senior Happy',ISSARA:'AIA Issara Plus (ยูนิตลิงค์)','20PLINK':'AIA 20 Pay Link (ยูนิตลิงค์)',WMAX:'AIA Wealth Max (ยูนิตลิงค์)',ELITE:'AIA Elite Income Prestige (ยูนิตลิงค์)',INFW:'AIA Infinite Wealth Prestige (ยูนิตลิงค์)',TPD:'AIA TPD ทุพพลภาพถาวรสิ้นเชิง',HHKIDS:'AIA Health Happy Kids',INFCARE:'AIA Infinite Care',HCIHERO:'AIA Health CI Hero',HSTART:'AIA Health Starter',HSAVER:'AIA Health Saver',HHAPPY:'AIA Health Happy',HBX:'AIA HB Extra ชดเชยรายวัน',MPCI:'AIA Multi-Pay CI Plus + Total Care',CIPLUS:'AIA CI Plus',CICARE:'AIA CI Care',PROCARE:'AIA CI ProCare (เบี้ยคงที่ ชำระ 20 ปี)',CFC:'AIA Care for Cancer',WPCI:'AIA WPCI ยกเว้นเบี้ยแบบหลัก',PA:'AIA PA อุบัติเหตุส่วนบุคคล',EXCEL:'AIA Excellent',END1525:'AIA สะสมทรัพย์ 15/25',ANNSURE:'AIA Annuity Sure (บำนาญ ได้ชัวร์)',ANNFIX:'AIA Annuity Fix (บำนาญมั่นคง)',LTI:'AIA Lifetime Income 9/99',SVSURE:'AIA Saving Sure'};
const SITEID={PLP:'paylife_plus','20PL':'20pay_life',LGPP:'legacy_prestige_plus',LGP:'legacy_prestige',EXCEL:'excellent',END1525:'endowment_1525',ANNSURE:'annuity_sure',ANNFIX:'annuity_fix',HHAPPY:'health_happy',HSAVER:'health_saver',HSTART:'health_starter',INFCARE:'infinite_care',MPCI:'multipay_ci_plus',CIPLUS:'ci_plus',PROCARE:'ci_procare',LTI:'lifetime_income_999'};
const RIDERSET=['TPD','HHKIDS','INFCARE','HCIHERO','HSTART','HSAVER','HHAPPY','HBX','MPCI','CIPLUS','CICARE','CFC','WPCI'];
const LIFEMAIN=['PLP','20PL','LGPP','LGP','LGPT','EXCEL','END1525','SVSURE','LTI','PROCARE'];

function buildPlan(p0,open,quick,env){
 const p=Object.assign({},p0), age=p.age, sex=p.sex||'f', t=tier(p), budget=cap(p), n=needs(p,open,quick), P=makePricer(env,age,sex);
 const items=[], closed=[], gaps=[];
 const add=(cat,id,role,o)=>{ // รวมรายการซ้ำ: ใช้ทุนที่สูงกว่า และเก็บเหตุผลทุกหมวด
  const ex=items.find(x=>x.id===id&&x.who===(o.who||''));
  if(ex){ if(!ex.cats.includes(cat)) ex.cats.push(cat); ex.why.push(o.why); if((o.sa||0)>(ex.sa||0)){ ex.sa=o.sa; ex.term=o.term||ex.term; ex.prem=o.prem; ex.label=o.label; } if(role==='main'&&ex.role!=='main') ex.role='main'; return ex; }
  const it=Object.assign({cats:[cat],cat,id,name:N[id],role,who:'',why:[o.why]},o,{why:[o.why]}); items.push(it); return it; };
 const saTxt=s=>'ทุน '+baht(s)+' บาท';
 const plpItem=(sa,term)=>{ const lo=term===20?150000:300000; sa=Math.min(9999999,Math.max(lo,up(sa,100000))); return {sa,term,label:saTxt(sa)+' ชำระ '+term+' ปี',prem:P.PLP(sa,term)}; };
 const plpHigh=()=>{ const lim=budget; if(!lim||!(age<=75)) return false; const r=P.PLP(Math.min(9999999,up(n[1].v,100000)),20); return !!r&&r.y>lim*0.4; };

 for(const c of ORDER.filter(x=>open.includes(x))){
  if(!gapOpen(p,c,n)){ closed.push(c); continue; }
  if(c===1){
   const need=n[1].v; gaps.push({c,txt:'ทุนชีวิตขาดอีก '+baht(up(need,100000))+' บาท',f:n[1].f});
   if(need>=1e7&&inc(p)>=100000&&age<=75){ const sa=up(need,1e5); add(1,'LGPP','main',{sa,label:saTxt(sa),prem:P.LGPP(sa),why:'ทุนที่ต้องการตั้งแต่ 10 ล้านขึ้นไป และรายได้รองรับ'}); }
   else if(age>=50&&age<=70&&p.chronic) add(1,'SENIOR','main',{sa:200000,label:saTxt(200000)+' (สูงสุดของแบบ)',prem:P.SENIOR(200000),why:'อายุ 50 ถึง 70 ปีและมีโรคประจำตัว ต้องตรวจเงื่อนไขการรับประกัน'});
   else if(age<=70&&(plpHigh()||(t==='S'&&need>=2e6))){ const u=ulItem('ISSARA',age,null,need); add(1,'ISSARA','main',{sa:u.sa,label:u.sa?'ทุนประมาณ '+baht(u.sa)+' บาท':'ทุนตามหลักเกณฑ์บริษัท',prem:u,ul:true,why:'ทุนที่ต้องการสูงเมื่อเทียบกับงบ ยูนิตลิงค์ให้ทุนชีวิตต่อเบี้ยสูงกว่า แต่มีความเสี่ยงการลงทุน'}); }
   else if(age<=75){ const x=plpItem(need,p.c1_paylen||20); add(1,'PLP','main',Object.assign(x,{why:'คุ้มครองตลอดชีพ เลือกระยะชำระได้ และแนบสัญญาสุขภาพกับโรคร้ายแรงได้'})); }
   if(age<=70){ const sa=Math.min(9999999,Math.max(1e5,up(need,1e5))); add(1,'20PL','alt',{sa,label:saTxt(sa),prem:P['20PL'](sa),why:'ทุนขั้นต่ำ 100,000 ต่ำกว่า Pay Life Plus'}); }
   if(p.c4_sole&&!p.has_tpd&&age<=70){ const sa=Math.min(1e7,up(inc(p)*60,1e5)); if(sa>0) add(1,'TPD','addon',{sa,label:saTxt(sa),prem:P.TPD(sa),why:'เป็นรายได้หลัก ทุพพลภาพถาวรทำให้รายได้หยุด'}); }
  }
  if(c===2){
   const h=p.c2_hosp||'std'; gaps.push({c,txt:has(p.welfare,'group_ipd')?'ค่ารักษามีแค่ประกันกลุ่ม'+(p.group_ipd_limit?' วงเงิน '+baht(p.group_ipd_limit)+' บาทต่อครั้ง':'')+' ซึ่งสิ้นสุดเมื่อออกจากงาน':p.health_own==='small'?'วงเงินค่ารักษาที่มีไม่เกิน 1 ล้านบาทต่อปี':'ยังไม่มีประกันสุขภาพส่วนตัว',f:'เลือกแผนตามโรงพยาบาลที่ต้องการและงบ'});
   if(age<=10){ const i=h==='prem'||h==='world'?2:1, k=kidsPrice(age,sex,i); add(2,'HHKIDS','main',{step:i,label:'แผน '+RIDERS.HHKIDS.plans[i]+' ล้าน รับผิดส่วนแรก 30,000',prem:{y:k.d30,tag:T_TABLE,how:'ถ้าเลือกส่วนแรก 10,000 เบี้ย '+baht(k.d10),src:RIDERS.HHKIDS.src},why:'อายุไม่เกิน 10 ปี'}); }
   else if(h==='world'&&age>=18) add(2,'INFCARE','main',{label:'แผน 120 ล้าน ทั่วโลกยกเว้นสหรัฐฯ ไม่มีส่วนแรก',plan:'plan120',area:'worldwide_ex_us',prem:P.INFCARE('worldwide_ex_us'),why:'ต้องการคุ้มครองทั่วโลก วงเงินสูง'});
   else if((t==='S'||has(p.welfare,'group_ipd')||has(p.welfare,'civil'))&&age<=65){ const i=h==='gov'?0:h==='prem'?2:1,m=p.c2_copay?'Begin':'Balanced'; add(2,'HCIHERO','main',{step:i,mode:m,label:'แบบ '+m+' แผน '+RIDERS.HCIHERO.plans[i]+' ล้าน',prem:P.HCIHERO(i,m),why:t==='S'?'งบน้อย ได้ทั้งค่ารักษาและโรคร้ายแรงในแบบเดียว':'มีสวัสดิการค่ารักษาเบื้องต้นอยู่แล้ว ได้ทั้งค่ารักษาและโรคร้ายแรงในแบบเดียว'});
    if(t!=='S'&&h==='prem'&&!p.c2_copay&&age>=11) add(2,'HHAPPY','alt',{plan:'15m',label:'แผน 15 ล้านต่อปี',prem:P.HHAPPY('15m'),why:'ถ้าไม่อยากพึ่งประกันกลุ่ม และต้องการวงเงินสูงสำหรับโรงพยาบาลเอกชนระดับพรีเมียม'}); }
   else if(p.c2_copay){ const pl=h==='gov'?'1500':h==='prem'?'4500':'3500'; add(2,'HSTART','main',{plan:pl,area:'Balanced',label:'แผน '+pl+' แบบ Balanced',prem:P.HSTART(pl,'Balanced'),why:'ยินดีมีส่วนร่วมจ่าย เบี้ยถูกลง'}); }
   else if(h==='gov'&&age>=11) add(2,'HSAVER','main',{plan:'300000',label:'แผน 300,000',prem:P.HSAVER('300000'),why:'ใช้โรงพยาบาลรัฐ เบี้ยเริ่มต้นต่ำ'});
   else if(age>=11){ const i=h==='prem'?(t==='L'?3:2):1, pl=['1m','5m','15m','25m'][i]; add(2,'HHAPPY','main',{step:i,plan:pl,label:'แผน '+[1,5,15,25][i]+' ล้านต่อปี',prem:P.HHAPPY(pl),why:h==='prem'?'วงเงินรองรับโรงพยาบาลเอกชนระดับพรีเมียม':'วงเงินรองรับโรงพยาบาลเอกชนทั่วไป'}); }
   if((p.c2_hb||p.occ==='owner'||p.occ==='freelance')&&age<=70) add(2,'HBX','addon',{sa:1000,label:'วันละ 1,000 บาท',prem:P.HBX(1000),why:'ไม่มีรายได้ระหว่างนอนโรงพยาบาล'});
  }
  if(c===3){
   const top=noInc(p)?4e6:8e6, sa=Math.min(top,Math.max(1e6,up(n[3].v,1e6))); gaps.push({c,txt:'ทุนโรคร้ายแรงขาดอีก '+baht(sa)+' บาท',f:n[3].f});
   if(age<=75) add(3,'MPCI','main',{sa,label:saTxt(sa),prem:P.MPCI(sa),why:'เจอ จ่าย หลายจบ ระยะต้น 40% ระยะรุนแรง 100% เป็นซ้ำจ่ายอีกตามเงื่อนไข'});
   if(t==='S'&&worryCount(p)<=1){ if(age<=75) add(3,'CIPLUS','alt',{sa,label:saTxt(sa),prem:P.CIPLUS(sa),why:'งบน้อยและกังวลโรคเดียว เจอจ่ายครั้งเดียว 100%'}); if(age<=70) add(3,'CICARE','alt',{sa,label:saTxt(sa),prem:P.CICARE(sa),why:'ระยะต้นถึงรุนแรง รวมสูงสุด 140% ถึงอายุ 80'}); }
   if(p.c3_fixed&&age<=60) add(3,'PROCARE','option',{sa:200000,label:saTxt(200000)+' (ทุนขั้นต่ำ)',prem:P.PROCARE(200000),why:'แบ่งทุนบางส่วนมาเป็นเบี้ยคงที่ 20 ปี ให้จบก่อนเกษียณ'});
   if((has(p.c3_worry,'ca')||p.c3_famca)&&age<=70) add(3,'CFC','addon',{sa:1e6,label:'แผน 1 ล้าน',prem:P.CFC(1e6),why:'กังวลมะเร็งหรือมีประวัติครอบครัว ได้ค่าชดเชยรายวันระหว่างรักษา'});
   if(age>=16&&age<=75) add(3,'WPCI','addon',{label:'ทุนเท่าเบี้ยแบบหลักต่อปี ชำระ 20 ปี',why:'ถ้าเป็นโรคร้ายแรง ไม่ต้องจ่ายเบี้ยแบบหลักต่อ'});
  }
  if(c===4){
   const tx=[]; if(p.c4_sole&&!p.has_tpd) tx.push('ไม่มีความคุ้มครองทุพพลภาพ'); if(p.c4_risk&&!p.has_pa) tx.push('ไม่มีประกันอุบัติเหตุ'); gaps.push({c,txt:tx.join(' และ '),f:'TPD = รายได้ต่อปี x 5 ไม่เกิน 10 ล้าน (ประมาณการของกฎ)'});
   if(p.c4_sole&&!p.has_tpd&&age<=70){ const sa=Math.min(1e7,up(inc(p)*60,1e5)); if(sa>0) add(4,'TPD','main',{sa,label:saTxt(sa),prem:P.TPD(sa),why:'รายได้หลักของบ้าน'}); }
   if(p.c4_risk&&!p.has_pa&&age<=60){ const sa={S:5e5,M:1e6,L:2e6}[t]; add(4,'PA','main',{sa,label:saTxt(sa),prem:null,why:'ความเสี่ยงอุบัติเหตุสูง'}); }
  }
  if(c===5){
   const uni=n[5].uni, y=eduYears(p); gaps.push({c,txt:'ทุนการศึกษาที่ต้องเตรียม '+baht(up(n[5].v,1e5))+' บาท',f:n[5].f});
   if(uni>0){
    if(y>=16&&y<=22&&age<=75){ const sa=Math.max(1e5,up(uni/3.4,1e5)); add(5,'EXCEL','main',{sa,label:saTxt(sa),prem:P.EXCEL(sa),why:'ครบสัญญาปีที่ 20 ได้ 300% ใกล้ปีที่ลูกเข้ามหาวิทยาลัย มีเงินคืน 10% ทุก 4 ปี'}); }
    else if(y>=23&&age<=70){ const sa=Math.max(1e5,up(uni/1.44,1e5)); add(5,'END1525','main',{sa,label:saTxt(sa),prem:P.END1525(sa),why:'ครบสัญญาปีที่ 25 ตรงช่วงที่ลูกเข้ามหาวิทยาลัย'}); }
    else if(age<=70){ const yr=Math.max(1,y), u=ulItem('ISSARA',age,uni/yr); const u2=ulItem('20PLINK',age,uni/yr);
     add(5,'ISSARA','main',{who:'ทุนการศึกษา',sa:u.sa,label:'เบี้ย '+baht(u.y)+' ต่อปี เก็บ '+yr+' ปี',prem:u,ul:true,why:'ไม่มีแบบสะสมทรัพย์ที่ครบกำหนดภายใน 15 ปี ถอนเงินได้ในปีที่ลูกเข้ามหาวิทยาลัย มีความเสี่ยงการลงทุน'});
     add(5,'20PLINK','alt',{who:'ทุนการศึกษา',sa:u2.sa,label:'เบี้ย '+baht(u2.y)+' ต่อปี ชำระ 20 ปี',prem:u2,ul:true,why:'ถอนเงินในปีที่ลูกเข้ามหาวิทยาลัยได้ มีความเสี่ยงการลงทุน'}); }
   }
   if((p.kid_age==null?99:p.kid_age)<=10&&p.c5_kidhealth===false){ const k=kidsPrice(p.kid_age,'m',1), f=kidsPrice(p.kid_age,'f',1); add(5,'HHKIDS','addon',{who:'ของลูก',label:'แผน 5 ล้าน รับผิดส่วนแรก 30,000',prem:{y:k.d30,tag:T_TABLE,how:'ลูกชาย '+baht(k.d30)+' ลูกสาว '+baht(f.d30),src:RIDERS.HHKIDS.src},why:'ลูกอายุไม่เกิน 10 ปี และยังไม่มีประกันสุขภาพ',child:true}); }
  }
  if(c===6){
   const y=n[6].y; gaps.push({c,txt:'รายได้หลังเกษียณขาดปีละ '+baht(y)+' บาท',f:n[6].f});
   if(t==='L'&&inc(p)>=200000&&age<=70){ const u=ulItem('ELITE',age,500000); add(6,'ELITE','main',{label:'เบี้ยขั้นต่ำ 500,000 ต่อปี',prem:u,ul:true,why:'ต้องการรายได้สม่ำเสมอระดับพรีเมียม มีความเสี่ยงการลงทุน'}); }
   else if(age>=20&&age<=50){ const sa=Math.max(1e5,up(y/0.15,1e5)), nine=P.ANNSURE(sa,'9pay'); add(6,'ANNSURE','main',{sa,term:'to60',label:saTxt(sa)+' ชำระถึงอายุ 60 รับปีละ '+baht(sa*0.15),prem:Object.assign(P.ANNSURE(sa,'to60')||{},nine?{alt:'ถ้าชำระ 9 ปี เบี้ย '+baht(nine.y)}:{}),why:'บำนาญปีละ 15% ของทุน อายุ 60 ถึง 90 ลดหย่อนภาษีได้'}); }
   else if(age>=20&&age<=55){ const sa=Math.max(2e5,up(y/(sex==='f'?0.0595:0.0625),1e5)); add(6,'ANNFIX','main',{sa,label:'มูลค่าบำนาญตั้งต้น '+baht(sa),prem:P.ANNFIX(sa),why:'เริ่มรับบำนาญหลังอายุ 60 การันตี 15 ปี'}); }
   else if(age<=65) add(6,'LTI','main',{sa:1e5,label:saTxt(1e5)+' (ทุนขั้นต่ำ)',prem:P.LTI(1e5),why:'อายุเกินเกณฑ์ซื้อบำนาญ ใช้เงินคืนรายงวดแทน กฎไม่ได้กำหนดทุนของกรณีนี้'});
  }
  if(c===8){
   const tgt=p.c8_target, yPrem=p.c8_month>0?p.c8_month*12:(tgt?null:{S:12000,M:36000,L:120000}[t]), low=p.c8_risk==='low'||p.c8_risk==null, yrs=+p.c8_years||10;
   gaps.push({c,txt:tgt?'เป้าเงินก้อน '+baht(tgt)+' บาท':'ออมปีละ '+baht(yPrem)+' บาท',f:tgt?'ใช้เป้าเป็นทุน':'ใช้เงินที่เก็บได้ต่อปีเป็นเบี้ย'});
   const bySa=f=>{ if(tgt) return Math.max(1e5,up(tgt,1e5)); const r=f(1e6); return Math.max(1e5,Math.floor(yPrem/(r.y/1e6)/1e4)*1e4); };
   if(low&&yrs<=15&&age<=70){ const sa=bySa(P.END1525); add(8,'END1525','main',{sa,label:saTxt(sa),prem:P.END1525(sa),why:'ไม่อยากเสี่ยง ถือจนครบสัญญาปีที่ 25 ได้รวม 144% ของทุน'}); }
   else if(low&&age<=50){ const sa=bySa(P.SVSURE); add(8,'SVSURE','main',{sa,label:saTxt(sa),prem:P.SVSURE(sa),why:'ไม่อยากเสี่ยง ออมยาว ชำระ 10 ปี'}); }
   else if(low&&age<=65){ const sa=bySa(P.LTI); add(8,'LTI','main',{sa,label:saTxt(sa),prem:P.LTI(sa),why:'ไม่อยากเสี่ยง อายุเกิน 50'}); }
   else if(!low&&age<=70){ const want=yPrem||Math.max(12000,tgt/Math.max(5,yrs)), id=t==='L'&&age<=60?'WMAX':(p.c8_month||1000)*12>=12000?'20PLINK':'ISSARA', u=ulItem(id,age,want); add(8,id,'main',{who:'ออม',sa:u.sa,label:'เบี้ย '+baht(u.y)+' ต่อปี',prem:u,ul:true,why:'รับความเสี่ยงได้ ผลตอบแทนไม่การันตี'}); }
  }
  if(c===7){
   const r=n[7].room; gaps.push({c,txt:'สิทธิลดหย่อนที่ยังเหลือ '+baht(r.total)+' บาท',f:n[7].f});
   if(r.annuity>0&&age>=20&&age<=55){ const id=age<=50?'ANNSURE':'ANNFIX', u=P[id](1e6), lo=id==='ANNSURE'?1e5:2e5, sa=Math.max(lo,Math.floor(r.annuity/(u.y/1e6)/1e5)*1e5);
    if(!items.some(x=>x.id==='ANNSURE'||x.id==='ANNFIX')) add(7,id,'addon',{sa,term:id==='ANNSURE'?'to60':undefined,label:(id==='ANNSURE'?saTxt(sa)+' ชำระถึงอายุ 60':'มูลค่าบำนาญตั้งต้น '+baht(sa)),prem:P[id](sa),why:'ใช้สิทธิลดหย่อนบำนาญไม่เกิน '+baht(r.annuity)+' บาทต่อปี'});
    else { const x=items.find(x=>x.id==='ANNSURE'||x.id==='ANNFIX'); if(!x.cats.includes(7)) x.cats.push(7); x.why.push('ใช้สิทธิลดหย่อนบำนาญได้ไม่เกิน '+baht(r.annuity)+' บาทต่อปี'); } }
   if(r.life>0){ const x=items.find(x=>LIFEMAIN.includes(x.id)&&x.role==='main'); if(x){ if(!x.cats.includes(7)) x.cats.push(7); x.why.push('เบี้ยใช้ลดหย่อนหมวดประกันชีวิตได้'); } }
   if(r.health>0){ const x=items.find(x=>x.cat===2&&x.role==='main'); if(x){ if(!x.cats.includes(7)) x.cats.push(7); x.why.push('เบี้ยส่วนสุขภาพลดหย่อนได้ไม่เกิน 25,000 บาท'); } }
  }
  if(c===9){
   const need=Math.max(1e7,up(n[9].v,1e6)); gaps.push({c,txt:'ทุนสำหรับส่งต่อขาดอีก '+baht(need)+' บาท',f:n[9].f});
   if(p.c9_paylen===5&&age<=75&&need>=1.5e7) add(9,'LGPT','main',{sa:need,label:saTxt(need),prem:P.LGPT(need),why:'ชำระ 5 ปี ทุนตั้งแต่ 15 ล้าน'});
   else if(age<=75) add(9,'LGPP','main',{sa:need,label:saTxt(need),prem:P.LGPP(need),why:'ชำระ 20 ปี ทุนตั้งแต่ 10 ล้าน'});
   if(age<=65) add(9,'LGP','alt',{sa:need,label:saTxt(need),prem:P.LGP(need),why:'แบบดั้งเดิมของตระกูล Legacy ชำระ 15 ปี'});
   if(age>=18&&age<=75) add(9,'INFW','alt',{label:'ทุนขั้นต่ำ 15 ล้าน',prem:ulItem('INFW',age,488000),ul:true,why:'ยูนิตลิงค์สำหรับส่งต่อแบบยืดหยุ่น มีความเสี่ยงการลงทุน'});
  }
 }
 // สัญญาเพิ่มเติมต้องแนบกับแบบหลัก
 const needMain=l=>l.some(x=>RIDERSET.includes(x.id)&&!x.child&&x.role!=='alt')&&!p.has_main&&!l.some(x=>['PLP','20PL','LGPP','LGP'].includes(x.id)&&x.role==='main');
 const baseMain=()=>Object.assign({cats:[0],cat:0,id:'PLP',name:N.PLP,role:'main',base:true,who:''},plpItem(200000,20),{why:['สัญญาเพิ่มเติมต้องแนบกับแบบหลัก ใช้ทุน 200,000 ตามกฎ']});
 if(needMain(items)) items.unshift(baseMain());
 const setWpci=l=>{ const w=l.find(x=>x.id==='WPCI'); if(!w) return; const m=l.find(x=>['PLP','LGPP','LGP'].includes(x.id)&&x.role==='main'); if(!m||!m.prem){ if(p.has_main){ w.prem=null; w.label='ทุนเท่าเบี้ยแบบหลักของกรมธรรม์เดิม'; } else l.splice(l.indexOf(w),1); return; } w.sa=m.prem.y; w.prem=P.WPCI(m.prem.y); if(!w.prem) l.splice(l.indexOf(w),1); };
 setWpci(items);
 const count=x=>x.role==='main'||x.role==='addon';
 const sum=l=>l.filter(count).reduce((a,x)=>a+(x.prem?x.prem.y||0:0),0);
 const total=sum(items);

 // ---------- ชุดที่อยู่ในงบ ----------
 // ลำดับ: ตัดรายการเสริมจากท้ายหมวด ลดทุนทีละขั้น แล้วจึงตัดทั้งรายการจากท้ายหมวด
 // จากนั้นคืนขั้นที่ยังใส่ได้ และใช้งบที่เหลือกับทุนชีวิตในหมวด 1
 let fit=null, fitNone=false;
 if(budget&&total>budget){
  const full=items.filter(count);
  let l=full.map(x=>Object.assign({},x,{why:x.why.slice(),cats:x.cats.slice(),hist:[]}));
  const orig=new Map(l.map((x,i)=>[x,full[i]])), dropped=[];
  const swap=(x,id,o)=>Object.assign(x,{id,name:N[id],ul:false,area:undefined},o); // เปลี่ยนเป็นแบบที่ลดทุนต่อได้ เมื่อแบบเดิมลงต่ำกว่านี้ไม่ได้
  const over=()=>{ setWpci(l); return sum(l)>budget; };
  const snap=x=>({id:x.id,name:x.name,ul:x.ul,area:x.area,sa:x.sa,step:x.step,plan:x.plan,term:x.term,prem:x.prem,label:x.label});
  const ulSet=(x,y)=>{ const u=ulItem(x.id,age,y); x.prem=u; x.sa=u.sa; x.label='เบี้ย '+baht(u.y)+' ต่อปี'+(u.sa?' ทุนประมาณ '+baht(u.sa):''); };
  const down=x=>{ const s=snap(x); let ok=false;
   if(x.id==='MPCI'&&x.sa>1e6){ x.sa-=1e6; x.prem=P.MPCI(x.sa); x.label=saTxt(x.sa); ok=true; }
   else if(x.id==='HHAPPY'&&x.step>0){ x.step--; x.plan=['1m','5m','15m','25m'][x.step]; x.prem=P.HHAPPY(x.plan); x.label='แผน '+[1,5,15,25][x.step]+' ล้านต่อปี'; ok=true; }
   else if(x.id==='HCIHERO'&&x.step>0){ x.step--; x.prem=P.HCIHERO(x.step,x.mode); x.label='แบบ '+x.mode+' แผน '+RIDERS.HCIHERO.plans[x.step]+' ล้าน'; ok=true; }
   else if(x.id==='PLP'){ const lo=2e5; /* ขั้นต่ำ 150,000 ปัดขึ้นทีละ 100,000 */ if(x.term!==20){ Object.assign(x,plpItem(x.sa,20)); ok=true; } else if(x.sa>lo){ const k=x.sa>2e6?1e6:1e5; Object.assign(x,plpItem(Math.max(lo,x.sa-k),20)); ok=true; } }
   else if(['ANNSURE','ANNFIX','EXCEL','END1525','SVSURE','LTI'].includes(x.id)){ const lo=x.id==='ANNFIX'?2e5:1e5; if(x.sa>lo){ x.sa=Math.max(lo,x.sa-1e5); x.prem=P[x.id](x.sa,x.term); x.label=(x.id==='ANNFIX'?'มูลค่าบำนาญตั้งต้น '+baht(x.sa):saTxt(x.sa))+(x.id==='ANNSURE'?' ชำระถึงอายุ 60 รับปีละ '+baht(x.sa*0.15):''); ok=true; } }
   else if(x.id==='LGPT'&&x.sa>1.5e7){ x.sa=Math.max(1.5e7,x.sa-1e6); x.prem=P.LGPT(x.sa); x.label=saTxt(x.sa); ok=true; }
   else if(x.id==='LGPT'&&!l.some(y=>y!==x&&y.id==='LGPP'&&y.role==='main')){ swap(x,'LGPP',{sa:orig.get(x).sa,label:saTxt(orig.get(x).sa),prem:P.LGPP(orig.get(x).sa)}); ok=true; }
   else if(x.id==='LGPP'&&x.sa>1e7){ x.sa=Math.max(1e7,x.sa-1e6); x.prem=P.LGPP(x.sa); x.label=saTxt(x.sa); ok=true; }
   else if(x.id==='LGPP'&&age<=75&&!l.some(y=>y!==x&&y.id==='PLP'&&y.role==='main')){ swap(x,'PLP',plpItem(9e6,20)); ok=true; }
   else if(x.id==='INFCARE'){ swap(x,'HHAPPY',{step:3,plan:'25m',label:'แผน 25 ล้านต่อปี',prem:P.HHAPPY('25m')}); ok=true; }
   else if(x.id==='ELITE'&&age>=20&&age<=50){ const sa=Math.max(1e5,up(n[6].y/0.15,1e5)); swap(x,'ANNSURE',{sa,term:'to60',label:saTxt(sa)+' ชำระถึงอายุ 60 รับปีละ '+baht(sa*0.15),prem:P.ANNSURE(sa,'to60')}); ok=true; }
   else if(x.id==='ELITE'&&age>=20&&age<=55){ const sa=Math.max(2e5,up(n[6].y/(sex==='f'?0.0595:0.0625),1e5)); swap(x,'ANNFIX',{sa,label:'มูลค่าบำนาญตั้งต้น '+baht(sa),prem:P.ANNFIX(sa)}); ok=true; }
   else if(x.id==='ELITE'&&age<=65){ swap(x,'LTI',{sa:1e5,label:saTxt(1e5)+' (ทุนขั้นต่ำ)',prem:P.LTI(1e5)}); ok=true; }
   else if(x.id==='TPD'&&x.sa>5e5){ x.sa=Math.max(5e5,x.sa-5e5); x.prem=P.TPD(x.sa); x.label=saTxt(x.sa); ok=true; }
   if(ok) x.hist.push(s); return ok; };
  for(const x of l) if(x.ul&&UL[x.id]&&x.prem&&x.prem.y>UL[x.id].min) ulSet(x,UL[x.id].min);
  const rev=ORDER.slice().reverse();
  for(const c of rev) for(const x of l.filter(x=>x.cat===c&&x.role==='addon').reverse()) if(over()&&l.includes(x)){ l=l.filter(y=>y!==x); dropped.push(x); }
  for(const c of rev) for(const x of l.filter(x=>x.cat===c&&x.role==='main').reverse()) while(over()&&down(x));
  const fixBase=()=>{ if(needMain(l)&&!l.some(y=>y.base)) l.unshift(Object.assign(baseMain(),{hist:[]})); if(!l.some(y=>RIDERSET.includes(y.id)&&!y.child)) l=l.filter(y=>!y.base); };
  const dropMain=big=>{ for(const c of rev) for(const x of l.filter(x=>x.cat===c&&x.role==='main'&&!x.base&&(!big||(x.prem&&x.prem.y>budget))).reverse()) if(over()){ l=l.filter(y=>y!==x); dropped.push(x); fixBase(); } };
  dropMain(true); dropMain(false);
  // รายการหลักที่ถูกตัดไปก่อน แต่ยังใส่ได้ในขนาดเล็กสุด ให้กลับมาตามลำดับหมวด
  const tryAdd=x=>{ const keep=l.slice(); l.push(x); fixBase(); if(over()){ l=keep; setWpci(l); return false; } dropped.splice(dropped.indexOf(x),1); return true; };
  for(const c of ORDER) for(const x of dropped.filter(x=>x.cat===c&&x.role==='main')) tryAdd(x);
  for(const c of ORDER) for(const x of l.filter(x=>x.cat===c&&x.role==='main'&&!['PLP','LGPP','LGPT'].includes(x.id))) while(x.hist.length){ const s=snap(x), h=x.hist.pop(); Object.assign(x,h); if(over()){ Object.assign(x,s); x.hist.push(h); setWpci(l); break; } }
  for(const c of ORDER) for(const x of dropped.filter(x=>x.cat===c&&x.role==='addon')) tryAdd(x);
  // แบบทุนสูงที่ถูกเปลี่ยนหรือลดทุน กลับไปทุนสูงสุดที่งบยังรับได้
  for(const x of l.filter(x=>x.role==='main'&&x.hist&&x.hist.some(h=>h.id==='LGPP'||h.id==='LGPT'))) for(const h of x.hist.filter(h=>h.id==='LGPP'||h.id==='LGPT').reverse()){ const k=snap(x); Object.assign(x,h); if(over()){ Object.assign(x,k); over(); break; } }
  const ulLife=l.find(x=>x.ul&&x.cat===1&&x.role==='main'), m=l.find(x=>x.id==='PLP'&&x.role==='main');
  if(ulLife){ const left=budget-sum(l); if(left>=1000) ulSet(ulLife,Math.min(ulLife.prem.y+Math.floor(left/1000)*1000,Math.max(UL[ulLife.id].min,orig.get(ulLife)?orig.get(ulLife).prem.y:0))); }
  else if(m){ const s0=m.sa, w1=open.includes(1)&&gapOpen(p,1,n)?up(n[1].v,1e5):0, w9=open.includes(9)&&gapOpen(p,9,n)&&!l.some(x=>x!==m&&x.cats.includes(9)&&x.role==='main')?up(n[9].v,1e5):0;
   while(m.sa+1e5<=Math.min(9999999,Math.max(w1,w9))){ const keep=snap(m); Object.assign(m,plpItem(m.sa+1e5,m.term||20)); if(over()){ Object.assign(m,keep); break; } } if(w9&&m.sa>Math.max(s0,w1)&&!m.cats.includes(9)) m.why.push('ใช้งบที่เหลือเพิ่มทุนสำหรับส่งต่อให้ครอบครัว'); else if(m.sa>s0&&m.base) m.why.push('ใช้งบที่เหลือเพิ่มทุนชีวิต'); }
  // ยูนิตลิงค์หมวดอื่นใช้งบที่เหลือ ไม่เกินเบี้ยของแผนเต็ม
  for(const c of ORDER) for(const x of l.filter(x=>x.cat===c&&x.ul&&x!==ulLife&&x.role==='main'&&UL[x.id]&&x.prem)){ const o=orig.get(x), left=Math.floor((budget-sum(l))/1000)*1000; if(left>=1000&&o&&o.prem&&o.prem.y>x.prem.y) ulSet(x,Math.min(o.prem.y,x.prem.y+left)); }
  // บำนาญสำหรับลดหย่อนที่ใส่เต็มสิทธิไม่ไหว ให้ใส่เท่าที่งบเหลือ
  for(const x of dropped.filter(x=>x.role==='addon'&&(x.id==='ANNSURE'||x.id==='ANNFIX'))) while(!tryAdd(x)&&down(x));
  for(const x of l){ const o=orig.get(x); if(o&&o.id!==x.id) x.why=['เปลี่ยนจาก '+o.name+' เพื่อให้อยู่ในงบ']; }
  over();
  const cuts=[], still=new Set();
  for(const f of full){ const x=l.find(y=>orig.get(y)===f)||l.find(y=>y.id===f.id&&y.who===f.who); const nm=f.name+(f.who?' ('+f.who+')':'');
   if(!x){ cuts.push({t:'cut',txt:'ตัด '+nm}); if(f.role==='main') f.cats.forEach(k=>k&&!l.some(y=>y.role==='main'&&y.cats.includes(k))&&still.add(k)); }
   else if(x.id!==f.id){ cuts.push({t:'less',txt:'เปลี่ยน '+nm+' '+f.label+' เป็น '+x.name+' '+x.label}); f.cats.forEach(k=>k&&still.add(k)); }
   else if(x.label!==f.label&&!(f.base&&(x.sa||0)>=(f.sa||0))&&f.id!=='WPCI'){ cuts.push({t:'less',txt:'ลด '+nm+' จาก '+f.label+' เหลือ '+x.label}); f.cats.forEach(k=>k&&still.add(k)); } }
  if(open.includes(1)&&gapOpen(p,1,n)){ const life=l.filter(x=>x.role==='main'&&(x.cat===1||x.base)&&x.sa).reduce((a,x)=>a+x.sa,0); if(life<n[1].v) still.add(1); else still.delete(1); }
  fit={items:l,total:sum(l),cuts,still:ORDER.filter(c=>still.has(c)),ok:sum(l)<=budget};
  if(!l.some(x=>count(x)&&x.prem)){ fit=null; fitNone=true; } // งบต่ำกว่าเบี้ยขั้นต่ำของทุกแบบในแผน
 }

 // ---------- สิ่งที่มีอยู่แล้ว ----------
 const have=[]; const W=Object.fromEntries(O.welfare);
 (p.welfare||[]).forEach(w=>have.push(W[w]+(w==='group_ipd'&&p.group_ipd_limit?' วงเงิน '+baht(p.group_ipd_limit)+' บาทต่อครั้ง':'')+(w==='group_life'&&p.group_life_sum?' ทุน '+baht(p.group_life_sum)+' บาท':'')));
 if(p.life_sum) have.push('ทุนประกันชีวิตส่วนตัว '+baht(p.life_sum)+' บาท'); if(p.health_own&&p.health_own!=='none') have.push('ประกันสุขภาพส่วนตัว '+(p.health_own==='big'?'วงเงินมากกว่า 1 ล้าน':'วงเงินไม่เกิน 1 ล้าน')+'ต่อปี');
 if(p.ci_sum) have.push('ทุนโรคร้ายแรง '+baht(p.ci_sum)+' บาท'); if(p.has_pa) have.push('ประกันอุบัติเหตุ'); if(p.has_tpd) have.push('ความคุ้มครองทุพพลภาพ'); if(p.has_savings) have.push('ประกันสะสมทรัพย์หรือยูนิตลิงค์'); if(p.has_annuity) have.push('ประกันบำนาญ');
 closed.forEach(c=>have.push('ไม่พบช่องว่าง: '+CATS[c].n));

 // ---------- ข้อที่ต้องเช็กเพิ่ม ----------
 const chk=[];
 if(p.smoker) chk.push('ลูกค้าสูบบุหรี่ ต้องแถลงตามจริงในใบคำขอ และอาจมีผลต่อเบี้ย');
 if(p.chronic) chk.push('มีโรคประจำตัวหรือทานยาประจำ ต้องแถลง และเตรียมผลตรวจล่าสุด');
 if(p.hosp5) chk.push('เคยนอนโรงพยาบาลหรือผ่าตัดใน 5 ปี ต้องแถลง และอาจต้องใช้ประวัติการรักษา');
 if(has(p.welfare,'group_ipd')||has(p.welfare,'group_life')) chk.push('ประกันกลุ่มสิ้นสุดเมื่อพ้นสภาพพนักงาน และอาจไม่รวมคู่สมรสกับบุตร ขอเอกสารสวัสดิการมายืนยัน');
 if(items.some(x=>x.ul)) chk.push('ยูนิตลิงค์: ความเสี่ยงการลงทุนเป็นของผู้เอาประกัน ค่าการประกันภัยเพิ่มตามอายุ ถ้าเบี้ยต่ำเมื่อเทียบกับทุน มูลค่าอาจหมดก่อนอายุ 99');
 if(items.some(x=>x.ul)&&items.some(x=>RIDERSET.includes(x.id))) chk.push('สัญญาเพิ่มเติมในแผนนี้แนบกับ Pay Life Plus ถ้าจะแนบกับยูนิตลิงค์ต้องใช้แบบ UDR และคิดเบี้ยใหม่ใน iPoS+');
 if(items.some(x=>count(x)&&x.prem&&x.prem.tag===T_EX)) chk.push('รายการที่ติดป้ายประมาณการคิดจากตัวอย่างในโบรชัวร์ ต้องยืนยันเบี้ยใน iPoS+');
 if(items.some(x=>count(x)&&!x.prem)) chk.push('รายการที่ไม่มีตัวเลขเบี้ย ยังไม่รวมในเบี้ยรวม ต้องดูใน iPoS+');
 // ไม่ใส่วันปิดรับใบคำขอในหน้าเว็บจนกว่าจะมีประกาศของบริษัท
 if(items.some(x=>count(x)&&(x.id==='HHAPPY'||x.id==='HSAVER'))) chk.push('Health Happy และ Health Saver ยืนยันสถานะการขายและเบี้ยล่าสุดกับบริษัทก่อนยื่นใบคำขอ');
 if(open.includes(7)&&!closed.includes(7)) chk.push('เพดานลดหย่อนภาษีเป็นของปีภาษี 2569 ตรวจประกาศกรมสรรพากรก่อนแจ้งลูกค้า');
 if(open.includes(7)&&p.c7_parents) chk.push('ประกันสุขภาพพ่อแม่ต้องทำแบบสอบถามแยก ใช้อายุของพ่อแม่');
 if(p.kids>0&&!open.includes(5)) chk.push('มีบุตร แต่ไม่ได้เปิดหมวดทุนการศึกษา');
 if((p.kids>0||p.debt>0)&&!open.includes(1)) chk.push('มีบุตรหรือมีหนี้ แต่ตัดหมวดคุ้มครองรายได้ออก ควรยืนยันกับลูกค้าอีกครั้ง');
 chk.push('เบี้ยเป็นอัตรามาตรฐานปีแรก สุขภาพปกติ ยังไม่รวมเบี้ยเพิ่มจากสุขภาพหรืออาชีพ');
 return {tier:t,budget,needs:n,have,closed,gaps,items,total,fit,fitNone,checks:chk,age,sex};
}

// ---------- แยกข้อมูลจากข้อความที่พิมพ์เล่า ----------
const TW={'หนึ่ง':1,'สอง':2,'สาม':3,'สี่':4,'ห้า':5,'หก':6,'เจ็ด':7,'แปด':8,'เก้า':9,'สิบ':10};
const UNIT={'ล้าน':1e6,'ล':1e6,'แสน':1e5,'หมื่น':1e4,'พัน':1e3,'k':1e3,'K':1e3};
const NUM='(\\d[\\d,]*(?:\\.\\d+)?|หนึ่ง|สอง|สาม|สี่|ห้า|หก|เจ็ด|แปด|เก้า|สิบ)\\s*(ล้าน|แสน|หมื่น|พัน|[kK](?![a-z])|ล(?![ก-ฮะ-์]))?';
const toNum=(a,u)=>(TW[a]||+String(a).replace(/,/g,''))*(UNIT[u]||1);
const MON=['ม.ค','ก.พ','มี.ค','เม.ย','พ.ค','มิ.ย','ก.ค','ส.ค','ก.ย','ต.ค','พ.ย','ธ.ค'];
function parseNote(txt,today){
 const s=' '+String(txt||'').replace(/\s+/g,' ')+' ', f={}, ev={}, ints=[]; today=today||new Date();
 const put=(k,v,e)=>{ f[k]=v; ev[k]=String(e).trim(); };
 const m=(re)=>s.match(new RegExp(re));
 let x;
 if(x=m('(\\d{1,2})\\s*ช\\.|ชาย\\s*(?:อายุ)?\\s*(\\d{1,2})')) { put('sex','m',x[0]); put('age',+(x[1]||x[2]),x[0]); }
 else if(x=m('(\\d{1,2})\\s*ญ\\.|หญิง\\s*(?:อายุ)?\\s*(\\d{1,2})')) { put('sex','f',x[0]); put('age',+(x[1]||x[2]),x[0]); }
 if(!f.sex){ if(x=m('ผู้หญิง|หญิง|นางสาว|มีสามี')) put('sex','f',x[0]); else if(x=m('ผู้ชาย|ชาย|มีภรรยา|เมีย')) put('sex','m',x[0]); else if(x=m('ภรรยา|คุณแม่')) put('sex','f',x[0]); else if(x=m('สามี|คุณพ่อ')) put('sex','m',x[0]); }
 const bd=s.match(new RegExp('(\\d{1,2})\\s*('+MON.map(z=>z.replace('.','\\.')).join('|')+')\\.?\\s*(\\d{2,4})(?!\\d)'));
 if(bd){ let y=+bd[3]; if(y<100) y+=2500; if(y>2400) y-=543; const mo=MON.indexOf(bd[2]), d=+bd[1]; let a=today.getFullYear()-y-((today.getMonth()<mo||(today.getMonth()===mo&&today.getDate()<d))?1:0); if(a>=1&&a<=99&&/เกิด/.test(s.slice(Math.max(0,bd.index-25),bd.index+bd[0].length+10))){ if(f.age!=null&&f.age!==a) ev.age_conflict='ข้อความบอกอายุ '+f.age+' แต่วันเกิดคิดได้ '+a+' ปี'; put('age',a,bd[0]); } }
 if(f.age==null&&(x=m('อายุ\\s*(\\d{1,2})|(\\d{1,2})\\s*ปี(?!ละ|ที่|นี้)'))) put('age',+(x[1]||x[2]),x[0]);
 if(x=m('เจ้าของ|กิจการ|ธุรกิจ|เปิดร้าน')) put('occ','owner',x[0]); else if(x=m('ฟรีแลนซ์|อิสระ|ขายของออนไลน์')) put('occ','freelance',x[0]); else if(x=m('ข้าราชการ|รัฐวิสาหกิจ|รับราชการ')) put('occ','gov',x[0]); else if(x=m('พนักงาน|บริษัท|มนุษย์เงินเดือน|วิศวกร|เงินเดือน')) put('occ','employee',x[0]); else if(x=m('แม่บ้าน|พ่อบ้าน')) put('occ','noincome',x[0]); else if(x=m('เกษียณแล้ว')) put('occ','retired',x[0]);
 if(x=m('แต่งงาน|สมรส|มีภรรยา|มีสามี|ภรรยา|เมีย|สามี')) put('marital','married',x[0]); else if(x=m('โสด')) put('marital','single',x[0]);
 if(x=m('(?:ลูก|บุตร)(?:สาว|ชาย)?\\s*(\\d)(?!\\d)\\s*(?:คน)?')) put('kids',+x[1],x[0]); else if(x=m('ลูก(?!ค้า)|บุตร')) put('kids',1,x[0]);
 const ka=[]; for(const z of s.matchAll(/(\d{1,2})\s*ขวบ/g)) ka.push([+z[1],z[0]]); for(const z of s.matchAll(/อนุบาล/g)) ka.push([4,z[0]+' (ประมาณ 4 ปี)']); for(const z of s.matchAll(/ป\.\s*(\d)/g)) ka.push([6+ +z[1],z[0]+' (ประมาณ '+(6+ +z[1])+' ปี)']); if(x=m('ลูก[^\\d]{0,20}อายุ\\s*(\\d{1,2})')) ka.push([+x[1],x[0]]);
 if(ka.length){ ka.sort((a,b)=>a[0]-b[0]); put('kid_age',ka[0][0],ka[0][1]); if(!f.kids) put('kids',1,ka[0][1]); }
 if(x=m('(?:เงินเดือน|รายได้)[^\\d]{0,14}'+NUM)){ const v=toNum(x[1],x[2]); if(v>=3000) put('income_m',/ต่อปี|ปีละ|\/ปี/.test(s.slice(x.index,x.index+x[0].length+8))?Math.round(v/12):v,x[0]); }
 if(x=m('เหลือ[^\\d]{0,6}'+NUM)){ let v=toNum(x[1],x[2]); if(!x[2]&&v<100) v*=1e6; if(v>=10000) put('debt',v,x[0]); }
 if(f.debt==null&&(x=m('(?:ผ่อนบ้าน|หนี้|กู้)[^\\d]{0,14}'+NUM))){ const v=toNum(x[1],x[2]); if(v>=50000) put('debt',v,x[0]); }
 if(x=m('งบ.{0,22}?'+NUM+'[^\\d]{0,8}')){ let v=toNum(x[1],x[2]); if(v>=500){ const mth=/เดือน/.test(x[0]); put('budget_y',mth?v*12:v,x[0]); } }
 const w=[]; const we=[]; const wl=(re,k)=>{ const z=m(re); if(z){ w.push(k); we.push(z[0]); } }; wl('ประกันกลุ่ม','group_ipd'); wl('ประกันชีวิตกลุ่ม','group_life'); wl('ประกันสังคม','sso'); wl('เบิกได้|สิทธิข้าราชการ','civil'); wl('บัตรทอง','uc'); wl('กองทุนสำรอง|PVD|กบข','pvd'); if(w.length) put('welfare',w,we.join(', '));
 const sm=[...s.matchAll(/(เลิกบุหรี่|เลิกสูบ|ไม่สูบ|กลับมาสูบ|สูบบุหรี่|บุหรี่ไฟฟ้า|สูบ)/g)]; if(sm.length){ const last=sm[sm.length-1][0], off=/เลิก|ไม่สูบ/.test(last); put('smoker',!off,last); if(sm.some(z=>/เลิก|ไม่สูบ/.test(z[0])!==off)) ev.smoker_conflict='ข้อความมีทั้งเลิกบุหรี่และกลับมาสูบ ใช้ข้อความที่อยู่ท้ายสุด'; }
 if(x=m('ความดัน|เบาหวาน|ไขมัน|ไทรอยด์|หอบหืด|ทานยาประจำ|ยาประจำ')) put('chronic',true,x[0]);
 if(x=m('ผ่าตัด|ส่องกล้อง|นอนโรงพยาบาล|นอน รพ|แอดมิท')) put('hosp5',true,x[0]);
 if(x=m('ไม่มีประกัน(?:อะไร)?เลย|ไม่มีประกันสุขภาพ')) put('health_own','none',x[0]);
 if(x=m('(?:เลี้ยงดู|ดูแล|ส่งเงินให้)(?:พ่อ|แม่|คุณพ่อ|คุณแม่)')) put('parents_dep',true,x[0]);
 const iw=[['med','ค่ารักษา|เหมาจ่าย|ประกันสุขภาพ|โรงพยาบาล'],['ci','โรคร้าย|มะเร็ง|\\bCI\\b'],['fam','ห่วงครอบครัว|ผ่อนบ้าน|หนี้|ที่บ้านลำบาก'],['edu','ค่าเรียน|ทุนการศึกษา|ค่าเทอม'],['ret','เกษียณ|บำนาญ'],['tax','ลดหย่อน|ภาษี'],['sav','ออมเงิน|ลงทุน|เก็บเงิน'],['leg','มรดก'],['risk','งานเสี่ยง|มอเตอร์ไซค์|เดินทางบ่อย']]; for(const [k,re] of iw) if(m(re)) ints.push(k);
 return {fields:f,evidence:ev,interests:ints};
}
// เลขที่ห้ามเก็บ: บัตรประชาชน เบอร์โทร
function findPII(txt){ const r=[]; const s=String(txt||''); if(/(?:^|\D)\d[\s-]?\d{4}[\s-]?\d{5}[\s-]?\d{2}[\s-]?\d(?!\d)/.test(s)) r.push('เลขบัตรประชาชน'); if(/(?:^|\D)0[689]\d[\s-]?\d{3}[\s-]?\d{4}(?!\d)/.test(s)) r.push('เบอร์โทรศัพท์'); if(/(?:^|[^A-Za-z])[TUP]\d{9}(?!\d)/.test(s)) r.push('เลขกรมธรรม์'); return r; }

const DISCLAIMER='การวิเคราะห์ความต้องการเบื้องต้น ไม่ใช่ข้อเสนอขาย เบี้ยและการรับประกันเป็นไปตามผลพิจารณาของ AIA การจ่ายผลประโยชน์เป็นไปตามเงื่อนไขกรมธรรม์';
return {O,CATS,ORDER,INTERESTS,QS,SCHOOL,UNI,RIDERS,SITEID,DISCLAIMER,baht,inc,tier,cap,has,autoCats,suggestCats,questions,needs,buildPlan,parseNote,findPII,schoolPart,uniPart,taxRoom,makePricer};
});
