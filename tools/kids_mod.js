/* ---------- nhiều hồ sơ bé · tiểu học · truyện kể ---------- */
/*THDATA*/
/* tools/tv_mod.js (Tiếng Việt lớp 2) chèn ngay trước const ENT */
const AVS=['🐣','🐻','🐰','🦊','🐼','🐯','🦁','🐨','🐸','🐵','🦄','🐬','🚀','⚽','🌸','⭐'];
function avHtml(k,cls){cls=cls||'av';return k.av&&k.av.indexOf('data:')===0?`<img class="${cls}" src="${k.av}" alt="">`:`<span class="${cls}">${esc(k.av||'🐣')}</span>`}
function kidLbl(k){return k.lv==='th'?'Tiểu học · Lớp '+k.grade:'Mầm non'}
document.body.classList.toggle('th',KTH);
if(KID.name||KID.birth){S.profile.name=KID.name||'';S.profile.birth=KID.birth||''}
else if(S.profile.name||S.profile.birth){KID.name=S.profile.name;KID.birth=S.profile.birth;kidsSave()}
$('#pbirth').min='2010-01-01';
/* menu theo cấp học */
VIEWS.push('th-hom-nay','toan','tieng-viet','tieng-anh','truyen');
ROUTES['truyen']=['hoc','truyen'];
if(KTH){ROUTES['toan']=['hoc','toan'];ROUTES['tieng-viet']=['hoc','tieng-viet'];ROUTES['tieng-anh']=['hoc','tieng-anh'];ROUTES['hom-nay']=['hom-nay','th-hom-nay'];['bai-hoc','hoat-dong','moc-phat-trien'].forEach(k=>delete ROUTES[k]);
 GROUPS.hoc=[['toan','🔢 Toán'],['tieng-viet','📝 Tiếng Việt'],['tieng-anh','🔤 Tiếng Anh'],['truyen','📖 Truyện']];GROUPS.bome=[];
 ALIAS.hoc='toan';ALIAS['hoc-truc-tuyen']='toan';ALIAS.bome='ho-so';ALIAS['bai-hoc']='toan';ALIAS['hoat-dong']='toan';ALIAS['moc-phat-trien']='ho-so';
}
else GROUPS.hoc.push(['truyen','📖 Truyện']);
VIEWS.push('thu-cung','tong-quan','lich');ROUTES['tong-quan']=['bome','tong-quan'];ROUTES['lich']=['bome','lich'];GROUPS.bome=KTH?[['tong-quan','📊 Tuần này'],['lich','📅 Lịch'],['ho-so','⚙️ Cài đặt']]:[['tong-quan','📊 Tuần này'],['lich','📅 Lịch'],['moc-phat-trien','🌱 Mốc'],['ho-so','⚙️ Cài đặt']];ALIAS.bome='tong-quan';ROUTES['thu-cung']=['choi','thu-cung'];GROUPS.choi=[['thu-cung','🐾 Thú cưng'],['be-choi','🎮 Trò chơi']];ALIAS.choi='thu-cung';
for(const g in lastIn)if(!ROUTES[lastIn[g]]||!(GROUPS[g]||[]).some(t=>t[0]===lastIn[g]))delete lastIn[g];

/* ----- hồ sơ: cấp học, lớp, ảnh đại diện ----- */
let avSel=KID.av||'🐣';
function pfSync(){$('#plv').value=KID.lv||'mn';$('#pgrade').value=String(KID.grade||2);$('#pgradeL').hidden=$('#plv').value!=='th';avShow()}
function avShow(){$('#avNow').innerHTML=avHtml({av:avSel},'av big');$('#avs').innerHTML=AVS.map(a=>`<button type="button" data-avp="${a}"${a===avSel?' class="on"':''}>${a}</button>`).join('')}
$('#plv').addEventListener('change',()=>{$('#pgradeL').hidden=$('#plv').value!=='th'});
$('#avs').addEventListener('click',e=>{const b=e.target.closest('[data-avp]');if(b){avSel=b.dataset.avp;avShow()}});
$('#avFile').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];if(!f)return;const r=new FileReader();
 r.onload=()=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),m=Math.min(im.width,im.height);
  x.drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,128,128);avSel=c.toDataURL('image/jpeg',.82);avShow()};im.src=r.result};r.readAsDataURL(f)});
function kidsRender(){
 $('#kidList').innerHTML=KR.list.map(k=>`<div class="kidrow${k.id===KID.id?' on':''}">${avHtml(k)}<div><b>${esc(k.name||'Bé chưa đặt tên')}</b><div class="mut">${kidLbl(k)}</div></div>
  ${k.id===KID.id?'<span class="mut">Đang dùng</span>':`<button class="btn ghost" data-kgo="${k.id}">Chọn</button>`}${KR.list.length>1?`<button class="btn ghost kdel" data-kdel="${k.id}" title="Xoá hồ sơ">🗑️</button>`:''}</div>`).join('');
 $('#kidDlgL').innerHTML=KR.list.map(k=>`<button class="kidpick${k.id===KID.id?' on':''}" data-kgo="${k.id}">${avHtml(k)}<span><b>${esc(k.name||'Bé chưa đặt tên')}</b><small>${kidLbl(k)}</small></span></button>`).join('');}
function kidGo(id,hash){KR.cur=id;kidsSave();location.hash=hash||'#hom-nay';location.reload()}
function kidAdd(){kwOpen('add')}
/* màn chào mừng / thêm bé */
let KW={};
function kwOpen(mode){const k=mode==='add'?{name:'',birth:'',lv:'mn',grade:2,av:AVS[KR.list.length%AVS.length]}:KID;KW={mode,name:k.name||'',birth:k.birth||'',lv:k.lv||'mn',grade:k.grade||2,av:k.av||'🐣'};
 $('#kidDlg').hidden=true;$('#kwT').textContent=mode==='first'?'Chào mừng bố mẹ! 👋':mode==='add'?'Thêm bé':'Sửa hồ sơ bé';
 $('#kwSub').textContent=mode==='first'?'Cho app biết vài điều về bé để gợi ý bài học, video và trò chơi đúng tuổi.':'Mỗi bé có tiến độ học, sao và thú cưng riêng.';
 $('#kwName').value=KW.name;$('#kwBirth').value=KW.birth;$('#kwBirth').max=today();$('#kwSkip').hidden=mode!=='first';kwDraw();$('#kw').hidden=false}
function kwDraw(){document.querySelectorAll('[data-kwl]').forEach(b=>b.classList.toggle('on',b.dataset.kwl===KW.lv));$('#kwGr').hidden=KW.lv!=='th';
 $('#kwGr').innerHTML='<span>Bé học lớp mấy?</span><div>'+[1,2,3,4,5].map(g=>`<button type="button" data-kwg="${g}"${g===KW.grade?' class="on"':''}>Lớp ${g}</button>`).join('')+'</div>';
 $('#kwAv').innerHTML=AVS.map(a=>`<button type="button" data-kwa="${a}"${a===KW.av?' class="on"':''}>${a}</button>`).join('');
 $('#kwGo').textContent=KW.mode==='first'?'Bắt đầu thôi!':KW.mode==='add'?'Thêm bé':'Lưu'}
function kwSave(){KW.name=$('#kwName').value.trim();KW.birth=$('#kwBirth').value;if(!KW.name){$('#kwName').focus();$('#kwName').classList.add('err');return}
 const v={name:KW.name,birth:KW.birth,lv:KW.lv,grade:KW.grade,av:KW.av};
 if(KW.mode==='add'){const id='k'+Date.now().toString(36);KR.list.push(Object.assign({id},v));kidGo(id,KW.lv==='th'?'#toan':'#hom-nay');return}
 const lv0=KID.lv;Object.assign(KID,v);kidsSave();S.profile.name=v.name;S.profile.birth=v.birth;saveProfile();$('#kw').hidden=true;
 if(v.lv!==lv0){location.hash=v.lv==='th'?'#toan':'#hom-nay';location.reload();return}avSel=v.av;pfSync();kidsRender();render()}
$('#kwBirth').addEventListener('change',()=>{const b=$('#kwBirth').value;if(!b)return;const [y,m]=b.split('-').map(Number),n=new Date(),a=(n.getFullYear()-y)*12+n.getMonth()+1-m;
 if(a>=72){KW.lv='th';KW.grade=Math.max(1,Math.min(5,Math.floor(a/12)-5))}else KW.lv='mn';kwDraw()});
$('#kwName').addEventListener('input',()=>$('#kwName').classList.remove('err'));
document.addEventListener('click',e=>{const t=e.target;let b;if(!t.closest('#kw'))return;
 if(b=t.closest('[data-kwl]')){KW.lv=b.dataset.kwl;kwDraw();return}if(b=t.closest('[data-kwg]')){KW.grade=+b.dataset.kwg;kwDraw();return}
 if(b=t.closest('[data-kwa]')){KW.av=b.dataset.kwa;kwDraw();return}if(t.closest('#kwGo')){kwSave();return}
 if(t.closest('#kwSkip,#kwX')){$('#kw').hidden=true;try{localStorage.setItem('be-kw-skip','1')}catch(x){}}});
let delArm='';
document.addEventListener('click',e=>{const g=e.target.closest('[data-kgo]');if(g){if(g.dataset.kgo===KID.id&&g.closest('#kidDlg')){kwOpen('edit');return}kidGo(g.dataset.kgo);return}
 const d=e.target.closest('[data-kdel]');if(d){const id=d.dataset.kdel,k=KR.list.find(x=>x.id===id);
  if(delArm!==id){delArm=id;d.textContent='Bấm lần nữa để xoá';setTimeout(()=>{if(delArm===id){delArm='';kidsRender()}},4000);return}
  const sfx=id==='k1'?'':'@'+id;['be-lon-moi-ngay-v2','be-lon-moi-ngay-v1','be-lon-moi-ngay-hoc-v1','be-pet'].forEach(b=>{try{localStorage.removeItem(b+sfx)}catch(x){}});
  KR.list=KR.list.filter(x=>x!==k);if(KR.cur===id){kidGo(KR.list[0].id);return}kidsSave();delArm='';kidsRender();return}
 if(e.target.closest('#kidAdd,#kidAdd2')){kidAdd();return}
 if(e.target.closest('#kidEdit')){kwOpen('edit');return}
 if(e.target.closest('#kid')){if(KR.list.length===1&&!KID.name){kwOpen('edit');return}kidsRender();$('#kidDlg').hidden=false;return}
 if(e.target.closest('#kidDlgX')||e.target.id==='kidDlg')$('#kidDlg').hidden=true;});
$('#kid').setAttribute('role','button');$('#kid').tabIndex=0;
$('#kid').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();$('#kid').click()}});
$('#pf').addEventListener('submit',()=>{const lv0=KID.lv;KID.name=S.profile.name;KID.birth=S.profile.birth;KID.lv=$('#plv').value;KID.grade=+$('#pgrade').value;KID.av=avSel;
 kidsSave();kidsRender();if(KID.lv!==lv0){location.hash=KID.lv==='th'?'#toan':'#hom-nay';location.reload()}});

/* ----- tiện ích ----- */
const RN=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pk=a=>a[Math.floor(Math.random()*a.length)];
const fmtN=x=>{const s=String(Math.round(x*1000)/1000).split('.');return s[0].replace(/\B(?=(\d{3})+(?!\d))/g,'.')+(s[1]?','+s[1]:'')};
function nOpts(ans,spread,dec){const s=new Set([ans]);let t=0;while(s.size<4&&t<80){t++;let d=RN(1,spread||5)*(Math.random()<.5?-1:1);if(dec)d=d/dec;const v=Math.round((ans+d)*1000)/1000;if(v>=0)s.add(v)}
 let k=1;while(s.size<4)s.add(ans+10*k++);return shuffle([...s]).map(fmtN)}
function MQ(q,ans,o,ex){return Object.assign({q,a:typeof ans==='number'?fmtN(ans):String(ans),o:o||nOpts(ans)},ex||{})}
function oSet(ans,c){const f=x=>typeof x==='number'?fmtN(x):String(x),A=f(ans),l=[];c.forEach(x=>{const v=f(x);if(v!==A&&!l.includes(v)&&!(typeof x==='number'&&x<=0))l.push(v)});return shuffle(shuffle(l).slice(0,3).concat([A]))}
const qx=(a,op,b)=>`<div class="qbig">${a} ${op} ${b} = ?</div>`;
function viNum(n){const D=['không','một','hai','ba','bốn','năm','sáu','bảy','tám','chín'];if(n===0)return 'không';
 const h=Math.floor(n/100),t=Math.floor(n%100/10),u=n%10;let w=[];if(h)w.push(D[h],'trăm');
 if(t===0){if(u)w.push(h?'linh':'',u===0?'':D[u])}else if(t===1){w.push('mười');if(u)w.push(u===5?'lăm':D[u])}
 else{w.push(D[t],'mươi');if(u)w.push(u===1?'mốt':u===5?'lăm':u===4?'tư':D[u])}return w.filter(Boolean).join(' ')}
function clockSvg(h,m){const a=(h%12+m/60)*30,b=m*6,p=(ang,l)=>[50+l*Math.sin(ang*Math.PI/180),50-l*Math.cos(ang*Math.PI/180)].map(v=>v.toFixed(1));
 let t='';for(let i=1;i<=12;i++){const [x,y]=p(i*30,38);t+=`<text x="${x}" y="${(+y+4).toFixed(1)}" text-anchor="middle" font-size="9" font-weight="700">${i}</text>`}
 const [hx,hy]=p(a,24),[mx,my]=p(b,34);return `<svg class="clock" viewBox="0 0 100 100"><circle cx="50" cy="50" r="47" fill="#fff" stroke="#3a86ff" stroke-width="4"/>${t}<line x1="50" y1="50" x2="${hx}" y2="${hy}" stroke="#1d1a14" stroke-width="4.5" stroke-linecap="round"/><line x1="50" y1="50" x2="${mx}" y2="${my}" stroke="#e8457c" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="50" r="3.5"/></svg>`}
const tLbl=(h,m)=>h+' giờ'+(m?' '+m+' phút':'');
const NAMES=['Lan','Minh','An','Hoa','Nam','Mai','Bình','Linh'];
/* ----- Toán theo lớp (chương trình GDPT 2018) ----- */

/* chọn phép tính: sơ đồ đoạn thẳng */
const BT=(x,y,t,c,f)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${f||17}" font-weight="700" fill="${c||'#1d1a14'}">${t}</text>`;
function svgCmp(nb,ns,lb,ls,ld){return `<svg class="qbar" viewBox="0 0 300 122" role="img" aria-label="Sơ đồ"><text x="0" y="27" font-size="16" font-weight="700">${ns}</text><rect x="62" y="8" width="140" height="28" rx="6" fill="#8ecbff"/>${BT(132,28,ls)}
<line x1="202" y1="4" x2="202" y2="96" stroke="#888" stroke-dasharray="4 3"/><text x="0" y="79" font-size="16" font-weight="700">${nb}</text><rect x="62" y="60" width="140" height="28" rx="6" fill="#8ecbff"/><rect x="202" y="60" width="96" height="28" rx="6" fill="#ff9bb3"/>${BT(250,80,ld)}${BT(250,54,'phần hơn','#c2185b',14)}
<path d="M62 96 v6 h236 v-6" fill="none" stroke="#555" stroke-width="1.5"/>${BT(180,119,lb)}</svg>`}
function svgPart(parts,tot,eq){const W=290,n=parts.length;let ws=eq?parts.map(()=>W/n):[.58,.42].slice(0,n).map(f=>f*W),x=5,o='',C=['#ffd84d','#8ee6b0','#8ecbff','#ffb38e'];
 parts.forEach((p,i)=>{o+=`<rect x="${x}" y="6" width="${ws[i]-3}" height="32" rx="6" fill="${C[eq?0:i%4]}"/>`+(ws[i]>=26?BT(x+ws[i]/2,28,p,null,ws[i]<40?14:17):'');x+=ws[i]});
 return `<svg class="qbar" viewBox="0 0 300 76" role="img" aria-label="Sơ đồ">${o}<path d="M5 46 v6 h${W-3} v-6" fill="none" stroke="#555" stroke-width="1.5"/>${BT(5+W/2,72,tot)}</svg>`}
const PTO=['+ Cộng','− Trừ','× Nhân',': Chia'],PTH1='Gợi ý: nhìn sơ đồ. Câu hỏi hỏi số lớn, số bé hay phần hơn?',PTH2='Gợi ý: tìm tổng thể hay tìm bộ phận? Các phần có bằng nhau không?';
const PTOBJ=['quyển vở','viên bi','bông hoa','cái kẹo','quả táo','con tem'],PTEQ=[['hộp','cái bánh'],['túi','quả cam'],['đĩa','quả táo'],['bình','bông hoa']];
function ptQ(){const A=pk(NAMES),B=pk(NAMES.filter(x=>x!==A)),o=pk(PTOBJ),t=RN(0,11),x=RN(20,70),y=RN(8,x-5),d=RN(3,19);let q,a,w,h=PTH1,g;
 const M=(q,a,w,g,h)=>MQ(`<div class="qtxt story">${q}</div>${g}`,a,PTO.slice(),{why:w,hint:h||PTH1});
 if(t===0)return M(`${A} có ${x} ${o}, ${B} có ${y} ${o}. Hỏi ${A} có nhiều hơn ${B} bao nhiêu ${o}?`,PTO[1],`Hỏi “nhiều hơn bao nhiêu” là tìm phần hơn: số lớn − số bé = ${x} − ${y} = ${x-y}`,svgCmp(A,B,x,y,'?'));
 if(t===1)return M(`${B} có ${y} ${o}, ${A} có ${x} ${o}. Hỏi ${B} có ít hơn ${A} bao nhiêu ${o}?`,PTO[1],`Hỏi “ít hơn bao nhiêu” cũng là tìm phần hơn: số lớn − số bé = ${x} − ${y} = ${x-y}`,svgCmp(A,B,x,y,'?'));
 if(t===2)return M(`${A} có ${y} ${o}, ${B} có nhiều hơn ${A} ${d} ${o}. Hỏi ${B} có bao nhiêu ${o}?`,PTO[0],`${B} nhiều hơn nên ${B} là số lớn. Số lớn = số bé + phần hơn = ${y} + ${d} = ${y+d}`,svgCmp(B,A,'?',y,d));
 if(t===3)return M(`${A} có ${x} ${o}, ${B} có ít hơn ${A} ${d} ${o}. Hỏi ${B} có bao nhiêu ${o}?`,PTO[1],`${B} ít hơn nên ${B} là số bé. Số bé = số lớn − phần hơn = ${x} − ${d} = ${x-d}`,svgCmp(A,B,x,'?',d));
 if(t===4)return M(`${A} có ${x} ${o}. ${A} có nhiều hơn ${B} ${d} ${o}. Hỏi ${B} có bao nhiêu ${o}?`,PTO[1],`Cẩn thận! Có chữ “nhiều hơn”, nhưng người nhiều hơn là ${A}. Vậy ${B} là số bé: ${x} − ${d} = ${x-d}`,svgCmp(A,B,x,'?',d),'Gợi ý: ai nhiều hơn? Bạn được hỏi là số lớn hay số bé?');
 if(t===5)return M(`${A} có ${y} ${o}. ${A} có ít hơn ${B} ${d} ${o}. Hỏi ${B} có bao nhiêu ${o}?`,PTO[0],`Cẩn thận! Có chữ “ít hơn”, nhưng người ít hơn là ${A}. Vậy ${B} là số lớn: ${y} + ${d} = ${y+d}`,svgCmp(B,A,'?',y,d),'Gợi ý: ai ít hơn? Bạn được hỏi là số lớn hay số bé?');
 if(t===6){if(Math.random()<.5){const c=RN(100,125),e=RN(3,12);return M(`${A} cao ${c} cm, ${B} cao hơn ${A} ${e} cm. Hỏi ${B} cao bao nhiêu xăng-ti-mét?`,PTO[0],`${B} cao hơn nên là số lớn: ${c} + ${e} = ${c+e} (cm)`,svgCmp(B,A,'?',c,e))}
  const k=RN(22,35),e=RN(2,8);return M(`${A} nặng ${k} kg, ${B} nhẹ hơn ${A} ${e} kg. Hỏi ${B} nặng bao nhiêu ki-lô-gam?`,PTO[1],`${B} nhẹ hơn nên là số bé: ${k} − ${e} = ${k-e} (kg)`,svgCmp(A,B,k,'?',e))}
 if(t===7){const a1=RN(10,45),b1=RN(6,40);return M(`Trong vườn có ${a1} cây cam và ${b1} cây bưởi. Hỏi trong vườn có tất cả bao nhiêu cây?`,PTO[0],`Biết hai bộ phận, tìm tổng thể → phép cộng: ${a1} + ${b1} = ${a1+b1}`,svgPart([a1,b1],'? cây'),PTH2)}
 if(t===8){if(Math.random()<.5){const T=RN(25,40),a1=RN(10,T-8);return M(`Lớp em có ${T} bạn, trong đó có ${a1} bạn nữ. Hỏi lớp em có bao nhiêu bạn nam?`,PTO[1],`Biết tổng thể và một bộ phận, tìm bộ phận còn lại → phép trừ: ${T} − ${a1} = ${T-a1}`,svgPart([a1,'?'],T+' bạn'),PTH2)}
  const T=RN(20,60),a1=RN(5,T-6);return M(`Mẹ mua ${T} quả trứng, mẹ đã dùng ${a1} quả. Hỏi còn lại bao nhiêu quả trứng?`,PTO[1],`Biết tổng thể và phần đã dùng, tìm phần còn lại → phép trừ: ${T} − ${a1} = ${T-a1}`,svgPart([a1,'?'],T+' quả'),PTH2)}
 const [c,o2]=pk(PTEQ),m=pk([2,5]),n=RN(3,8);
 if(t===9)return M(`Mỗi ${c} có ${m} ${o2}. Hỏi ${n} ${c} có bao nhiêu ${o2}?`,PTO[2],`Có ${n} phần bằng nhau, mỗi phần ${m} → tìm tổng thể bằng phép nhân: ${m} × ${n} = ${m*n}`,svgPart(Array(n).fill(m),'?',1),PTH2);
 if(t===10)return M(`Có ${m*n} ${o2} chia đều vào ${m} ${c}. Hỏi mỗi ${c} có mấy ${o2}?`,PTO[3],`Biết tổng thể, chia thành ${m} phần bằng nhau → phép chia: ${m*n} : ${m} = ${n}`,svgPart(Array(m).fill('?'),m*n+' '+o2,1),PTH2);
 return M(`Có ${m*n} ${o2}, xếp vào mỗi ${c} ${m} ${o2}. Hỏi xếp được mấy ${c}?`,PTO[3],`Biết tổng thể, mỗi phần ${m} bằng nhau → phép chia: ${m*n} : ${m} = ${n}`,svgPart(Array(n).fill(m),m*n+' '+o2,1),PTH2)}
const PTGUIDE=`<div class="ptg"><h2>Chọn phép tính thế nào?</h2>
<h3>1. Bài toán so sánh: nhiều hơn, ít hơn</h3>${svgCmp('Số lớn','Số bé','Số lớn','Số bé','')}
<div class="ptr"><b>Số lớn</b> = Số bé <b>+</b> Phần hơn</div><div class="ptr"><b>Số bé</b> = Số lớn <b>−</b> Phần hơn</div><div class="ptr"><b>Phần hơn</b> (hơn, kém bao nhiêu) = Số lớn <b>−</b> Số bé</div>
<p class="ptw">⚠️ Đừng chỉ nhìn chữ “nhiều hơn” là cộng. Hãy hỏi: <b>bạn được hỏi là số lớn hay số bé?</b> Ví dụ: “An có 20 viên bi, An nhiều hơn Bình 5 viên. Hỏi Bình có mấy viên?” → Bình là số bé → 20 − 5.</p>
<h3>2. Tổng thể và bộ phận</h3>${svgPart(['bộ phận','bộ phận'],'tổng thể')}
<div class="ptt"><div><b>Tìm tổng thể</b><span>Các phần khác nhau → <b>cộng</b></span><span>Các phần bằng nhau → <b>nhân</b></span></div><div><b>Tìm bộ phận</b><span>Biết 1 phần, tìm phần kia → <b>trừ</b></span><span>Chia thành phần bằng nhau → <b>chia</b></span></div></div>
<p class="ptw">Từ hay gặp: “tất cả, cả hai” → tìm tổng thể. “còn lại, bao nhiêu bạn nam” → tìm bộ phận. “mỗi … có” → các phần bằng nhau.</p>
<h3>3 bước khi làm bài</h3><ol><li>Đọc kỹ đề, tìm cái đã biết và cái phải tìm.</li><li>Vẽ sơ đồ đoạn thẳng.</li><li>Hỏi: tìm số lớn hay số bé? Tìm tổng thể hay bộ phận? Các phần có bằng nhau không?</li></ol>
<button class="btn" data-mqgo="2.pt">Bắt đầu luyện tập</button></div>`;
/* toán giờ: khoảng thời gian */
const H12=h=>h>12?h-12:h,PD=h=>h<=10?'sáng':h<=12?'trưa':h<=18?'chiều':h<=21?'tối':'đêm',hL=h=>`${H12(h)} giờ ${PD(h)}`,hO=h=>h>12?`${h} giờ (${hL(h)})`:hL(h);
const TX=(x,y,t,c,f,a)=>`<text x="${x}" y="${y}" text-anchor="${a||'middle'}" font-size="${f||15}" font-weight="700" fill="${c||'#1d1a14'}">${t}</text>`;
function svgTime(l,r,mid){return `<svg class="qbar" viewBox="0 0 300 84" role="img" aria-label="Sơ đồ thời gian">${TX(4,16,l,'#2a6fd6',15,'start')}${TX(296,16,r,'#c2185b',15,'end')}<line x1="20" y1="34" x2="280" y2="34" stroke="#8ecbff" stroke-width="7" stroke-linecap="round"/><circle cx="20" cy="34" r="8" fill="#3a86ff"/><circle cx="280" cy="34" r="8" fill="#e8457c"/><path d="M20 50 v6 h260 v-6" fill="none" stroke="#555" stroke-width="1.5"/>${TX(150,76,mid,null,17)}</svg>`}
function svgHop(s,e){const n=e-s,X=h=>+(20+(h-s)*260/n).toFixed(1);let o='';
 for(let h=s;h<=e;h++){const x=X(h),c=h===s?'#2a6fd6':h===e?'#c2185b':h===12?'#a86400':'#1d1a14';if(h<e)o+=`<path d="M${x} 46 Q${(x+X(h+1))/2} 14 ${X(h+1)} 46" fill="none" stroke="#2bb673" stroke-width="2"/>`;
  o+=`<circle cx="${x}" cy="46" r="${h===s||h===e?6:3.5}" fill="${c}"/>`+TX(x,66,h,c,n>9?12:14)}
 return `<svg class="qbar" viewBox="0 0 300 102" role="img" aria-label="Đếm từng giờ từ ${s} giờ đến ${e} giờ">${TX(4,14,hL(s),'#2a6fd6',14,'start')}${TX(296,14,hL(e),'#c2185b',14,'end')}<line x1="20" y1="46" x2="280" y2="46" stroke="#bbb" stroke-width="2"/>${o}<path d="M20 74 v5 h260 v-5" fill="none" stroke="#555" stroke-width="1.5"/>${TX(150,97,n+' giờ',null,16)}</svg>`}
/* [câu đầu, câu giữa, câu hỏi, giờ đi từ-đến, số giờ từ-đến] */
const KTX=[
 [n=>`Gia đình ${n} đi ô tô từ Hà Nội lúc`,'và đến Sa Pa lúc',n=>`Hỏi gia đình ${n} đi từ Hà Nội đến Sa Pa hết mấy giờ?`,5,10,5,7],
 [()=>'Một đoàn tàu rời ga lúc','và đến nơi lúc',()=>'Hỏi đoàn tàu chạy hết mấy giờ?',6,15,2,6],
 [n=>`Lớp của ${n} đi tham quan lúc`,'và về đến trường lúc',()=>'Hỏi chuyến tham quan kéo dài mấy giờ?',7,8,6,9],
 [()=>'Một cửa hàng mở cửa lúc','và đóng cửa lúc',()=>'Hỏi cửa hàng mở cửa trong mấy giờ?',7,9,8,12],
 [()=>'Bác nông dân ra đồng lúc','và về nhà lúc',()=>'Hỏi bác nông dân ở ngoài đồng trong mấy giờ?',5,8,3,6]];
const optN=(a,c)=>{const l=[a];c.forEach(x=>{if(l.length<4&&!l.includes(x))l.push(x)});return shuffle(l)};
function ktQ(){const A=pk(NAMES),r=Math.random(),T=(q,g,a,o,ex)=>MQ(`<div class="qtxt story">${q}</div>${g}`,a,o,ex);
 if(r<.75){const calc=r<.2;let c,s,e;do{c=pk(KTX);s=RN(c[3],c[4]);e=s+RN(c[5],c[6])}while(calc&&(s>11||e<13));
  const d=e-s,x=H12(e),cv=[s,e].filter(h=>h>12).map(h=>`${hL(h)} là ${h} giờ`).join(', ');
  const q=`${c[0](A)} ${hL(s)} ${c[1]} ${hL(e)}. ${c[2](A)}`,sum='Con vừa cộng hai giờ trên đồng hồ. Muốn biết hết bao lâu thì lấy giờ kết thúc trừ giờ bắt đầu.';
  const why=(cv?`Đổi: ${cv}. `:'')+`Muốn biết hết bao lâu thì lấy giờ kết thúc − giờ bắt đầu: ${e} − ${s} = ${d} (giờ).`+(s<12&&e>12?` Đếm lại: từ ${s} giờ đến 12 giờ trưa là ${12-s} giờ, từ 12 giờ trưa đến ${hL(e)} là ${e-12} giờ, ${12-s} + ${e-12} = ${d}.`:'');
  const ex={why,whyH:svgHop(s,e),hint:cv?'Gợi ý: đổi giờ chiều, giờ tối trước (cộng thêm 12). Rồi lấy giờ kết thúc trừ giờ bắt đầu.':'Gợi ý: đếm từng giờ từ lúc bắt đầu đến lúc kết thúc.'},g=svgTime(hL(s),hL(e),'? giờ');
  if(calc){const a=`${e} − ${s}`,k=`${e} + ${s}`,wr=[[k,e+s],[`${x} + ${s}`,x+s],[Math.max(x,s)+' − '+Math.min(x,s),Math.abs(x-s)],[`${e} − 12`,x],[`${e} + 12`,e+12]].filter(y=>y[1]!==d).map(y=>y[0]);ex.hb={[k]:sum};if(x+s!==d)ex.hb[`${x} + ${s}`]=sum;
   return T(q+' Phép tính nào đúng?',g,a,optN(a,wr),ex)}
  const w=n=>n+' giờ';ex.hb={[w(e+s)]:sum,[w(e)]:`${e} giờ là lúc kết thúc, không phải số giờ đã trôi qua.`};
  return T(q,g,w(d),optN(w(d),[w(e+s)].concat(shuffle([w(d+1),w(d-1),w(Math.abs(x-s)||d+2),w(e)]))),ex)}
 const s=RN(6,14),d=RN(2,6),e=s+d,ship=Math.random()<.5;
 if(r<.88)return T(ship?`Một đoàn tàu rời ga lúc ${hL(s)} và chạy trong ${d} giờ. Hỏi đoàn tàu đến nơi lúc mấy giờ?`:`${A} đi về quê lúc ${hL(s)}, đi trong ${d} giờ thì đến nơi. Hỏi ${A} đến nơi lúc mấy giờ?`,svgTime(hL(s),'? giờ',d+' giờ'),hO(e),optN(hO(e),[hO(s-d>0?s-d:e+2)].concat(shuffle([hO(e+1),hO(e-1)]))),
  {why:`Biết giờ bắt đầu và số giờ trôi qua, tìm giờ kết thúc thì làm phép cộng: ${s} + ${d} = ${e}. ${e>12?`${e} giờ là ${hL(e)}.`:''}`,whyH:svgHop(s,e),hint:'Gợi ý: đến nơi thì muộn hơn lúc đi. Muộn hơn thì cộng hay trừ?'});
 return T(ship?`Một đoàn tàu chạy trong ${d} giờ và đến nơi lúc ${hL(e)}. Hỏi đoàn tàu rời ga lúc mấy giờ?`:`${A} đi về quê trong ${d} giờ và đến nơi lúc ${hL(e)}. Hỏi ${A} bắt đầu đi lúc mấy giờ?`,svgTime('? giờ',hL(e),d+' giờ'),hO(s),optN(hO(s),[hO(e+d)].concat(shuffle([hO(s+1),hO(s-1)]))),
  {why:`Biết giờ kết thúc và số giờ trôi qua, tìm giờ bắt đầu thì làm phép trừ: ${e} − ${d} = ${s}.${e>12?` (${hL(e)} là ${e} giờ)`:''}`,whyH:svgHop(s,e),hint:'Gợi ý: lúc đi thì sớm hơn lúc đến nơi. Sớm hơn thì cộng hay trừ?'})}
const KTGUIDE=`<div class="ptg"><h2>Tính khoảng thời gian thế nào?</h2>
<h3>1. Có hai loại “giờ”, đừng lẫn nhé</h3><div class="ptt"><div><b>🕗 Giờ trên đồng hồ</b><span>Có chữ <b>“lúc”</b></span><span>đi <b>lúc</b> 8 giờ sáng, đến <b>lúc</b> 2 giờ chiều</span></div><div><b>⏳ Số giờ trôi qua</b><span>Có chữ <b>“hết mấy giờ”, “trong mấy giờ”</b></span><span>đi <b>hết</b> 6 giờ</span></div></div>
<h3>2. Làm phép tính gì?</h3>${svgTime('Bắt đầu','Kết thúc','Số giờ trôi qua')}
<div class="ptr"><b>Số giờ trôi qua</b> = Kết thúc <b>−</b> Bắt đầu</div><div class="ptr"><b>Giờ kết thúc</b> = Bắt đầu <b>+</b> Số giờ trôi qua</div><div class="ptr"><b>Giờ bắt đầu</b> = Kết thúc <b>−</b> Số giờ trôi qua</div>
<h3>3. Giờ chiều, giờ tối: cộng thêm 12</h3><div class="ptr">1 giờ chiều = 13 giờ, 2 giờ chiều = 14 giờ, 3 giờ chiều = 15 giờ, …, 8 giờ tối = 20 giờ</div>
<h3>Bài mẫu</h3><p>Gia đình An đi ô tô từ Hà Nội <b>lúc</b> 8 giờ sáng và đến Nghệ An <b>lúc</b> 2 giờ chiều. Hỏi gia đình An đi <b>hết mấy giờ</b>?</p>${svgHop(8,14)}
<div class="ptr pts"><i>Bài giải</i><span>Đổi: 2 giờ chiều = 14 giờ</span><span>Gia đình An đi từ Hà Nội đến Nghệ An hết số giờ là:</span><b>14 − 8 = 6 (giờ)</b><span>Đáp số: 6 giờ</span></div>
<p class="ptw">⚠️ Hay nhầm: lấy <b>14 + 8</b>. 14 giờ và 8 giờ đều là giờ trên đồng hồ. Cộng hai giờ trên đồng hồ thì không ra số giờ đã đi.</p>
<p class="ptw">✅ Thử lại: từ 8 giờ đến 12 giờ trưa là 4 giờ, từ 12 giờ trưa đến 2 giờ chiều là 2 giờ. 4 + 2 = 6 (giờ). Đúng rồi!</p>
<button class="btn" data-mqgo="2.kt">Bắt đầu luyện tập</button></div>`;
/* toán tuần: tuần trước, tuần sau */
const TH=['thứ Hai','thứ Ba','thứ Tư','thứ Năm','thứ Sáu','thứ Bảy','Chủ nhật'],THS=['T2','T3','T4','T5','T6','T7','CN'],MD=[31,28,31,30,31,30,31,31,30,31,30,31],cap=t=>t[0].toUpperCase()+t.slice(1);
/* D: ngày đã biết, w: cột của thứ, hi: ngày cần tìm, m: 0 = chỉ ngày đã biết, 1 = thêm ô "?", 2 = đủ các ngày */
function svgWeek(D,w,dim,hi,m){let o='';THS.forEach((t,c)=>{o+=TX(84+c*33,15,t,c===6?'#c2185b':'#555',13)});
 [-1,0,1].forEach(r=>{const y=22+(r+1)*30;o+=TX(0,y+19,['Tuần trước','Tuần này','Tuần sau'][r+1],r?'#555':'#2a6fd6',11.5,'start');
  for(let c=0;c<7;c++){const n=D+r*7+c-w,ok=n>=1&&n<=dim,k=n===D,q=n===hi;o+=`<rect x="${69+c*33}" y="${y}" width="30" height="27" rx="6" fill="${k?'#8ecbff':q&&m?'#ffd84d':ok?'#fff':'#f1ede0'}" stroke="#d9d2bd"/>`;
   const t=!ok?'':k?n:q&&m===1?'?':m===2?n:'';if(t!=='')o+=TX(84+c*33,y+19,t,null,14)}});
 return `<svg class="qbar" viewBox="0 0 300 114" role="img" aria-label="Ba tuần trên tờ lịch">${o}</svg>`}
function tuQ(){const t=pk([0,0,1,1,2,2,3]);let mo,D,k;do{mo=RN(1,12);D=RN(1,MD[mo-1]);k=t===0?7:t===1?-7:t===2?pk([7,-7]):pk([-2,-1,1,2,3])}while(D+k<1||D+k>MD[mo-1]);
 const w=RN(0,6),n=D+k,dim=MD[mo-1],W=TH[w],sau=k>0;
 if(t<2){const op=D-k,o=optN(String(n),(op>=1&&op<=dim?[op]:[]).concat(shuffle([n+1,n-1,D+(sau?1:-1),n+2]).filter(x=>x>=1&&x<=dim)).map(String));
  return MQ(`<div class="qtxt story">${cap(W)} tuần này là ngày ${D} tháng ${mo}. Hỏi ${W} tuần ${sau?'sau':'trước'} là ngày bao nhiêu?</div>${svgWeek(D,w,dim,n,1)}`,String(n),o,
   {why:`Một tuần có 7 ngày. “Tuần ${sau?'sau':'trước'}” là ${sau?'đi tới':'lùi lại'} 7 ngày nên làm phép ${sau?'cộng':'trừ'}: ${D} ${sau?'+':'−'} 7 = ${n}.`,whyH:svgWeek(D,w,dim,n,2),hb:{[op]:`Con nhầm chiều rồi. Tuần ${sau?'sau thì ngày lớn hơn':'trước thì ngày bé hơn'}, cộng 7 hay trừ 7 nhỉ?`},hint:'Gợi ý: một tuần có 7 ngày. Tuần sau thì cộng 7, tuần trước thì trừ 7.'})}
 const a=((w+k)%7+7)%7,steps=[];for(let i=1;i<=Math.abs(k);i++)steps.push(TH[((w+(sau?i:-i))%7+7)%7]);
 return MQ(`<div class="qtxt story">${cap(W)} tuần này là ngày ${D} tháng ${mo}. Hỏi ngày ${n} tháng ${mo} là thứ mấy?</div>${svgWeek(D,w,dim,n,0)}`,cap(TH[a]),optN(cap(TH[a]),shuffle([a+1,a+6,a+2,a+5]).map(i=>cap(TH[i%7]))),
  {why:t===2?`Ngày ${D} và ngày ${n} cách nhau 7 ngày, đúng một tuần, nên cùng là ${W}.`:`Từ ngày ${D} ${sau?'đếm tới':'đếm lùi'} ${Math.abs(k)} ngày: ${steps.join(', ')}. Vậy ngày ${n} là ${TH[a]}.`,whyH:svgWeek(D,w,dim,n,2),hint:'Gợi ý: hai ngày cách nhau mấy ngày? Cách đúng 7 ngày thì cùng thứ. Nếu ít hơn 7 thì đếm từng ngày.'})}
const TUGUIDE=`<div class="ptg"><h2>Tuần trước, tuần sau</h2>
<h3>1. Một tuần có 7 ngày</h3><p>Trên tờ lịch, các ngày cùng thứ nằm thẳng một cột. Xuống một hàng là thêm 7 ngày, lên một hàng là bớt 7 ngày.</p>${svgWeek(15,1,31,22,2)}
<div class="ptr"><b>Tuần sau</b>, cùng thứ = ngày đó <b>+&nbsp;7</b></div><div class="ptr"><b>Tuần trước</b>, cùng thứ = ngày đó <b>−&nbsp;7</b></div>
<h3>Bài mẫu</h3><p>Thứ Ba tuần này là ngày 15 tháng 1. Vậy thứ Ba tuần trước là ngày mấy? Ngày 22 tháng 1 là thứ mấy?</p>
<div class="ptr pts"><span>Tuần trước thì trừ 7: <b>15 − 7 = 8</b>. Thứ Ba tuần trước là ngày 8.</span><span>Từ ngày 15 đến ngày 22: <b>22 − 15 = 7</b>, đúng một tuần. Ngày 22 cũng là thứ Ba.</span></div>
<p class="ptw">⚠️ Đừng lẫn: <b>trước</b> là đã qua, ngày bé hơn, làm phép <b>trừ</b>. <b>Sau</b> là chưa đến, ngày lớn hơn, làm phép <b>cộng</b>.</p>
<p class="ptw">Nếu hai ngày cách nhau ít hơn 7 ngày thì đếm từng ngày. Ví dụ: ngày 15 là thứ Ba, ngày 16 là thứ Tư, ngày 17 là thứ Năm.</p>
<button class="btn" data-mqgo="2.tuan">Bắt đầu luyện tập</button></div>`;
/* ----- hình học lớp 2 ----- */
const HP='#2a6fd6',HF=['#ffe28a','#a9ecc4','#b5dcff','#ffc6ad','#e3ccff'];
const hSvg=(h,b,l)=>`<svg class="qbar" viewBox="0 0 300 ${h}" role="img" aria-label="${l||'Hình vẽ'}">${b}</svg>`;
const hPath=(p,o)=>`<path d="M${p.map(a=>a.map(v=>+v.toFixed(1)).join(' ')).join('L')}${o&&o.z?'Z':''}" fill="${(o&&o.f)||'none'}" stroke="${(o&&o.c)||HP}" stroke-width="${(o&&o.w)||4}" stroke-linejoin="round" stroke-linecap="round"/>`;
const hDot=(x,y,n,dx,dy)=>`<circle cx="${+x.toFixed(1)}" cy="${+y.toFixed(1)}" r="5" fill="#c2185b"/>`+(n?TX(+(x+(dx||0)).toFixed(1),+(y+(dy==null?-11:dy)).toFixed(1),n,null,16):'');
/* 4 (hoặc 6) ô, mỗi ô một hình 140 x 92, đánh số */
function hTiles(L,cols){const c=cols||2,w=300/c-4,h=c===3?84:96;let o='';L.forEach((b,i)=>{const x=(i%c)*(w+6)-(c===3?1:0)+1,y=Math.floor(i/c)*(h+6)+1;
  o+=`<g transform="translate(${x.toFixed(1)} ${y})"><rect width="${(w-2).toFixed(1)}" height="${h}" rx="10" fill="#fffdf5" stroke="#d9d2bd"/><g transform="translate(${((w-2)/2).toFixed(1)} ${h/2})${c===3?' scale(.78)':''}">${b}</g>${c===2?`<circle cx="15" cy="15" r="11" fill="#1d1a14"/>${TX(15,20,i+1,'#fff',14)}`:''}</g>`});
 return hSvg(Math.ceil(L.length/c)*(h+6),o,'Các hình để chọn')}
const hPick=n=>['Hình 1','Hình 2','Hình 3','Hình 4'].slice(0,n||4);
const hRot=(p,a)=>{const r=a*Math.PI/180,c=Math.cos(r),s=Math.sin(r);return p.map(([x,y])=>[x*c-y*s,x*s+y*c])};
const hAbc=n=>shuffle(['A','B','C','D','E','G','H','I','K','M','N','P']).slice(0,n).sort();

/* 1. điểm, đoạn thẳng, đường thẳng, đường cong, đường gấp khúc, ba điểm thẳng hàng */
const LK={doan:'Đoạn thẳng',thang:'Đường thẳng',cong:'Đường cong',gk:'Đường gấp khúc'};
const LW={doan:'Đoạn thẳng thì thẳng và có hai điểm ở hai đầu, dừng lại ở đó.',thang:'Đường thẳng thì thẳng và kéo dài mãi về hai phía, không dừng ở điểm nào.',cong:'Đường cong thì uốn lượn, không thẳng.',gk:'Đường gấp khúc gồm nhiều đoạn thẳng nối tiếp nhau, gấp lại ở mỗi chỗ nối.'};
function hLine(k,nm){const a=RN(-14,14),f=Math.random()<.5?-1:1,n=nm||[];
 if(k==='doan'){const [p,q]=hRot([[-42,0],[42,0]],a);return hPath([p,q])+hDot(p[0],p[1],n[0])+hDot(q[0],q[1],n[1])}
 if(k==='thang'){const [p,q,r,s]=hRot([[-66,0],[66,0],[-28,0],[28,0]],a*.7);return hPath([p,q])+hDot(r[0],r[1],n[0])+hDot(s[0],s[1],n[1])}
 if(k==='cong')return pk([`<path d="M-52 ${18*f}C-25 ${-55*f} 15 ${55*f} 52 ${-18*f}"`,`<path d="M-50 ${20*f}Q0 ${-58*f} 50 ${20*f}"`])+` fill="none" stroke="${HP}" stroke-width="4" stroke-linecap="round"/>`;
 const y=RN(18,25)*f,p=Math.random()<.5?[[-50,y],[-10,-y],[48,y*.7]]:[[-54,y],[-22,-y],[14,y],[52,-y]];return hPath(p)+p.map(q=>hDot(q[0],q[1])).join('')}
const HLH='Gợi ý: nét thẳng hay cong? Có dừng ở hai đầu không? Có chỗ gấp không?';
function hTriple(p,nm,ln){const b=[];if(ln)b.push(hPath([ln[0],ln[1]],{c:ln[2]||'#8ecbff',w:3}));p.forEach((q,i)=>b.push(hDot(q[0],q[1],nm[i],0,q[1]<30?24:-12)));return hSvg(170,b.join(''),'Bốn điểm')}
function duongQ(){const t=RN(0,9),k=pk(Object.keys(LK));
 if(t<3){return MQ(`<div class="qtxt">Hình vẽ dưới đây là gì?</div>${hSvg(110,`<g transform="translate(150 58) scale(1.25)">${hLine(k)}</g>`)}`,LK[k],shuffle(Object.values(LK)),{why:LW[k],hint:HLH,hb:k==='doan'?{'Đường thẳng':'Đường thẳng kéo dài mãi về hai phía. Hình này dừng lại ở hai điểm đầu mà.'}:k==='thang'?{'Đoạn thẳng':'Đoạn thẳng dừng ở hai điểm đầu. Hình này còn kéo dài qua hai điểm đó.'}:{}})}
 if(t<6){const L=shuffle(Object.keys(LK)),i=L.indexOf(k);return MQ(`<div class="qtxt">Hình nào là ${LK[k].toLowerCase()}?</div>${hTiles(L.map(x=>`<g transform="translate(7 4) scale(.84)">${hLine(x)}</g>`))}`,'Hình '+(i+1),hPick(),{why:LW[k],hint:HLH})}
 /* ba điểm thẳng hàng: đúng một bộ ba trong bốn điểm */
 const m=RN(-20,20)/100,y0=RN(80,90),xs=[RN(35,60),RN(120,170),RN(225,262)],Y=x=>y0+(x-150)*m,p=xs.map(x=>[x,Y(x)]),up=Math.random()<.5?-1:1,dx=RN(70,230);p.push([dx,Y(dx)+up*RN(48,56)]);
 const nm=shuffle(hAbc(4)),tri=[[0,1,2],[0,1,3],[0,2,3],[1,2,3]].map(a=>a.map(i=>nm[i]).sort().join(', ')),full=[[12,Y(12)],[288,Y(288)]],show=Math.random()<.4;
 return MQ(`<div class="qtxt">Ba điểm nào thẳng hàng?</div>${hTriple(p,nm,show?full:null)}`,tri[0],shuffle(tri),{why:`Ba điểm thẳng hàng là ba điểm cùng nằm trên một đường thẳng. Đặt thước qua ba điểm ${tri[0]} thì vừa khít, còn điểm ${nm[3]} nằm ngoài.`,whyH:hTriple(p,nm,full.concat('#2bb673')),hint:'Gợi ý: tưởng tượng đặt cái thước. Thước đi qua được ba điểm nào?'})}

/* 2. hình tứ giác */
const TG=[[[-40,-26],[34,-32],[46,24],[-30,30]],[[-30,-30],[30,-30],[30,30],[-30,30]],[[-46,-26],[46,-26],[46,26],[-46,26]],[[-24,-28],[24,-28],[46,28],[-46,28]],[[-22,-28],[48,-28],[22,28],[-48,28]],[[-6,-36],[34,-6],[-6,36],[-34,-6]],[[-44,4],[2,-34],[46,-8],[6,34]]];
const KTG={tam:[[[0,-32],[44,28],[-44,28]],[[-44,-28],[40,-6],[-20,32]],[[-38,-30],[-38,30],[44,30]]],nam:[[[0,-36],[38,-8],[24,32],[-24,32],[-38,-8]],[[-34,-30],[24,-30],[46,2],[20,32],[-40,24]]],sau:[[[-22,-32],[22,-32],[44,0],[22,32],[-22,32],[-44,0]]]};
const KTW={tam:'chỉ có 3 cạnh, là hình tam giác',nam:'có 5 cạnh',sau:'có 6 cạnh',tron:'không có cạnh nào, là hình tròn',cong:'có một nét cong, không phải cạnh thẳng'};
const hQuad=i=>hPath(hRot(TG[i==null?RN(0,TG.length-1):i],RN(-10,10)),{z:1,f:pk(HF)});
function hNot(k){if(k==='tron')return `<circle r="33" fill="${pk(HF)}" stroke="${HP}" stroke-width="4"/>`;if(k==='cong')return `<path d="M-40 26V-14Q0 -56 40 -14V26Z" fill="${pk(HF)}" stroke="${HP}" stroke-width="4" stroke-linejoin="round"/>`;return hPath(hRot(pk(KTG[k]),RN(-10,10)),{z:1,f:pk(HF)})}
const TGH='Gợi ý: lấy ngón tay lần theo hình và đếm số cạnh thẳng. Hình tứ giác có đúng 4 cạnh.';
function tugiacQ(){const t=RN(0,9),nk=shuffle(['tam','nam','sau','tron','cong']);
 if(t<3){const L=shuffle([null].concat(nk.slice(0,3))),i=L.indexOf(null);return MQ(`<div class="qtxt">Hình nào là hình tứ giác?</div>${hTiles(L.map(x=>x?hNot(x):hQuad()))}`,'Hình '+(i+1),hPick(),{why:`Hình ${i+1} có 4 cạnh và 4 đỉnh nên là hình tứ giác. `+L.map((x,j)=>x?`Hình ${j+1} ${KTW[x]}.`:'').filter(Boolean).join(' '),hint:TGH})}
 if(t<6){const k=nk[0],v=shuffle(TG.map((_,i)=>i)).slice(0,3),L=shuffle([null].concat(v)),i=L.indexOf(null);return MQ(`<div class="qtxt">Hình nào không phải là hình tứ giác?</div>${hTiles(L.map(x=>x===null?hNot(k):hQuad(x)))}`,'Hình '+(i+1),hPick(),{why:`Hình ${i+1} ${KTW[k]} nên không phải hình tứ giác. Ba hình kia đều có 4 cạnh. Hình vuông và hình chữ nhật cũng là hình tứ giác.`,hint:TGH})}
 if(t<9){const n=RN(1,5),L=shuffle(Array(n).fill(null).concat(Array(6-n).fill(0).map(()=>pk(nk))));return MQ(`<div class="qtxt">Có bao nhiêu hình tứ giác?</div>${hTiles(L.map(x=>x?hNot(x):hQuad()),3)}`,n,shuffle([n].concat(shuffle([0,1,2,3,4,5,6].filter(x=>x!==n&&Math.abs(x-n)<4)).slice(0,3))).map(String),{why:`Đếm những hình có đúng 4 cạnh thẳng: có ${n} hình. Hình vuông, hình chữ nhật cũng là hình tứ giác.`,hint:TGH})}
 const c=Math.random()<.5;return MQ(`<div class="qtxt">Hình tứ giác có mấy ${c?'cạnh':'đỉnh'}?</div>${hSvg(110,`<g transform="translate(150 55) scale(1.25)">${hQuad()}</g>`)}`,4,['2','3','4','5'],{why:'“Tứ” nghĩa là bốn. Hình tứ giác có 4 cạnh và 4 đỉnh.',hint:'Gợi ý: '+(c?'cạnh là các đoạn thẳng bao quanh hình.':'đỉnh là chỗ hai cạnh gặp nhau.')})}

/* 3. đường gấp khúc */
function hZig(L,nm,o){o=o||{};const S=L.reduce((a,b)=>a+(b||20),0),W=248;let x=26,y=0,d=Math.random()<.5&&!o.fix?1:-1;const p=[[x,y]];
 L.forEach(l=>{const w=W*(l||20)/S;x+=w;y+=d*Math.min(95,w*1.5);d=-d;p.push([x,y])});
 const mn=Math.min(...p.map(q=>q[1])),mx=Math.max(...p.map(q=>q[1])),k=Math.min(1,98/(mx-mn));p.forEach(q=>q[1]=38+(q[1]-mn)*k);
 let b=hPath(p);p.forEach((q,i)=>{const pr=p[i-1]||p[i+1],top=q[1]<=pr[1];b+=hDot(q[0],q[1],o.e&&(i===0||i===p.length-1)?o.e[i?1:0]:nm?nm[i]:'',0,top?-11:22)});
 if(!o.no)L.forEach((l,i)=>{const [a,c]=[p[i],p[i+1]],up=c[1]<a[1],mxx=(a[0]+c[0])/2,my=(a[1]+c[1])/2;const tw=l?(l+'').length*9+28:36;b+=`<rect x="${(mxx-tw/2).toFixed(1)}" y="${(my-10).toFixed(1)}" width="${tw}" height="20" rx="6" fill="#fff"/>${TX(+mxx.toFixed(1),+(my+5).toFixed(1),l?l+' cm':'? cm',l?'#1d1a14':'#c2185b',14)}`});
 return hSvg(166,b,'Đường gấp khúc')}
const GKH='Gợi ý: độ dài đường gấp khúc bằng tổng độ dài tất cả các đoạn. Con cộng đủ các đoạn chưa?';
const hDat=x=>`<div style="font-size:21px;font-weight:700;color:#2a6fd6;line-height:1.5">${x}</div>`;
function gkChu(){const nm=pk(['MNPQ','ABCD']),[a,b,c,d]=nm,S=[a+b,b+c,c+d],T=x=>`<div class="qtxt">Tính độ dài đường gấp khúc ${nm}, biết:</div>${x}`;
 if(Math.random()<.45){const e=RN(11,33),s=e*3;return MQ(T(hDat(S.join(' = ')+` = ${e} cm`)+hZig([20,20,20],nm.split(''),{no:1})),s,hOpt(s,[e*2,e,s+10,s-10,s+1]),{why:`${S.join(' = ')} = ${e} cm nghĩa là cả ba đoạn đều dài ${e} cm. Độ dài đường gấp khúc ${nm} là: ${e} + ${e} + ${e} = ${s} (cm).`,whyH:hZig([e,e,e],nm.split('')),hint:'Gợi ý: dấu bằng nghĩa là các đoạn dài như nhau. Có mấy đoạn thì cộng mấy lần.',hb:{[e]:'Đó mới là độ dài một đoạn. Đường gấp khúc này có 3 đoạn.',[e*2]:'Con mới cộng hai đoạn. Đường gấp khúc này có 3 đoạn.'}})}
 const x=RN(11,45),y=RN(16,48),s=x+y,f=Math.random()<.5,one=f?S[0]:S[2],two=f?`${S[1]} + ${S[2]}`:`${S[0]} + ${S[1]}`,D=f?[`${one} = ${x} cm`,`${two} = ${y} cm`]:[`${two} = ${y} cm`,`${one} = ${x} cm`],P=[`${one}: ${x}`,`${two}: ${y}`];
 return MQ(T(hDat(D.join('<br>'))+hZig([20,16,22],nm.split(''),{no:1})),s,hOpt(s,[s+y>100?Math.abs(y-x)||s+2:s+y,s+10,s-10,s+1,s-1]),{why:`${two} = ${y} cm đã là tổng của hai đoạn rồi, chỉ cần cộng thêm đoạn ${one}. Độ dài đường gấp khúc ${nm} là: ${x} + ${y} = ${s} (cm).`,whyH:svgPart([P[1],P[0]],`${x} + ${y} = ${s} (cm)`),hint:`Gợi ý: đường ${nm} gồm ba đoạn ${S.join(', ')}. ${two} đã cho biết tổng hai đoạn, còn thiếu đoạn nào?`,hb:s+y>100?{}:{[s+y]:`${y} cm là tổng của cả hai đoạn rồi, không cộng ${y} hai lần nhé.`}})}
function gkQ(){const t=RN(0,12);if(t>9)return gkChu();
 if(t<2){const n=RN(2,5);return MQ(`<div class="qtxt">Đường gấp khúc này gồm mấy đoạn thẳng?</div>${hZig(Array(n).fill(0).map(()=>RN(14,26)),hAbc(n+1),{no:1})}`,n,shuffle([n,n+1,n-1,n+2]).map(String),{why:`Đếm từng đoạn nối hai điểm liền nhau: có ${n} đoạn. Có ${n+1} điểm nhưng chỉ có ${n} đoạn thôi.`,hint:'Gợi ý: đếm các đoạn thẳng, đừng đếm các điểm nhé.',hb:{[n+1]:`Có ${n+1} điểm, nhưng câu hỏi hỏi số đoạn thẳng. Con đếm lại các đoạn nhé.`}})}
 if(t<4){const a=RN(12,40),b=RN(12,40),s=a+b;return MQ(`<div class="qtxt story">Đường gấp khúc dài ${s} cm gồm hai đoạn thẳng. Một đoạn dài ${a} cm. Hỏi đoạn còn lại dài bao nhiêu xăng-ti-mét?</div>${hZig([a,0],null)}`,b,hOpt(b,[s+a,b+10,b-10,b+1,b-1]),{why:`Biết cả đường dài ${s} cm và một đoạn dài ${a} cm, tìm đoạn còn lại thì làm phép trừ: ${s} − ${a} = ${b} (cm).`,hint:'Gợi ý: biết tổng thể và một bộ phận, tìm bộ phận còn lại thì cộng hay trừ?',hb:{[s+a]:'Con vừa cộng thêm. Đoạn còn lại phải ngắn hơn cả đường gấp khúc chứ nhỉ?'}})}
 const eq=t===4,n=eq?RN(3,4):pk([2,3,3,4]),e=pk([2,5]),L=eq?Array(n).fill(e):Array(n).fill(0).map(()=>n===4?RN(14,24):n===3?RN(10,32):RN(15,48)),s=L.reduce((a,b)=>a+b,0),ant=t>7;
 const miss=L.slice(0,-1).reduce((a,b)=>a+b,0),m2=L.slice(1).reduce((a,b)=>a+b,0),hb={};if(n>2){hb[miss]=hb[m2]='Con còn quên một đoạn. Đường này có '+n+' đoạn, cộng đủ '+n+' số nhé.'}
 return MQ(ant?`<div class="qtxt story">Con kiến bò theo đường gấp khúc để đến chỗ viên kẹo. Hỏi con kiến phải bò bao nhiêu xăng-ti-mét?</div>${hZig(L,null,{e:['🐜','🍬']})}`:`<div class="qtxt">Đường gấp khúc này dài bao nhiêu xăng-ti-mét?</div>${hZig(L,hAbc(n+1))}`,s,hOpt(s,[miss,s+10,s-10,s+1,s-1,s+2]),{why:`Độ dài đường gấp khúc bằng tổng độ dài các đoạn: ${L.join(' + ')} = ${s} (cm).`+(eq?` Các đoạn bằng nhau nên làm phép nhân cũng được: ${e} × ${n} = ${s}.`:''),hint:GKH,hb})}
/* đáp án số, luôn có lỗi hay gặp (phần tử đầu) */
function hOpt(a,c){const l=[a,c[0]].filter((x,i,r)=>x>0&&r.indexOf(x)===i);shuffle(c.slice(1).concat([a+3,a+4])).forEach(x=>{if(l.length<4&&x>0&&!l.includes(x))l.push(x)});return shuffle(l).map(fmtN)}

/* 4. đếm đoạn thẳng, đếm hình */
/* hình phong bì: mái tam giác, chữ nhật, đường chéo, đoạn nối tới đường chéo */
const PB=[
 {roof:1,e:1,n:4,s:10,sl:9,t:5,tw:'Hình đơn 1, 2, 3, 4 là 4 hình. Ghép 2 và 3 được thêm 1 hình. Tất cả: 4 + 1 = 5 hình tam giác.',q:3,qw:'Ghép 1 và 2; ghép 1, 2 và 3; ghép 2, 3 và 4 (hình chữ nhật). Tất cả có 3 hình tứ giác.'},
 {roof:1,e:0,n:3,s:7,t:3,tw:'Hình 1, hình 2 và hình 3 đều là hình tam giác. Tất cả có 3 hình tam giác.',q:2,qw:'Ghép 1 và 2; ghép 2 và 3 (hình chữ nhật). Tất cả có 2 hình tứ giác.'},
 {roof:0,e:1,n:3,s:8,sl:7,t:4,tw:'Hình đơn 1, 2, 3 là 3 hình. Ghép 1 và 2 được thêm 1 hình. Tất cả: 3 + 1 = 4 hình tam giác.',q:1,qw:'Các hình 1, 2, 3 đều là hình tam giác. Ghép cả ba lại được hình chữ nhật, là 1 hình tứ giác.'}];
function hPB(v,g,num){const X=x=>g.f?300-x:x,P=(x,y)=>[X(x),y],y1=v.roof?66:18,y2=v.roof?150:112,A=P(g.l,y1),B=P(g.r,y1),C=P(g.r,y2),D=P(g.l,y2),T=P((g.l+g.r)/2+g.a,12),E=[A[0]+(C[0]-A[0])*g.k,A[1]+(C[1]-A[1])*g.k];
 let b=(v.roof?hPath([A,T,B],{z:1,f:HF[0]}):'')+hPath([A,B,C,D],{z:1,f:HF[2]})+hPath([A,C])+(v.e?hPath([B,E]):'');
 if(num){const cen=(...p)=>[p.reduce((a,q)=>a+q[0],0)/p.length,p.reduce((a,q)=>a+q[1],0)/p.length],R=(v.roof?[cen(A,T,B)]:[]).concat(v.e?[cen(A,B,E),cen(B,E,C)]:[cen(A,B,C)],[cen(A,D,C)]);b+=R.map((q,i)=>TX(+q[0].toFixed(1),+(q[1]+5).toFixed(1),i+1,null,16)).join('')}
 return hSvg(v.roof?162:126,b)}
function pbQ(){const v=pk([PB[0],PB[0],PB[1],PB[2]]),g={f:Math.random()<.5,l:RN(38,56),r:RN(244,262),a:RN(-14,14),k:RN(42,58)/100},w=RN(0,2),num=hPB(v,g,1),Q=(q,a,c,ex)=>MQ(`<div class="qtxt">Trong hình có bao nhiêu ${q}?</div>${hPB(v,g)}`,a,hOpt(a,c),Object.assign({whyH:num},ex));
 if(w===0)return Q('đoạn thẳng',v.s,[v.s-1,v.s+1,v.s-2,v.s+2],{why:v.e?`Có ${v.sl} đoạn ngắn. Đường chéo bị chia làm hai đoạn ngắn, cả đường chéo dài cũng là 1 đoạn. Tất cả: ${v.sl} + 1 = ${v.s} đoạn thẳng.`:`Mái có 2 đoạn, hình chữ nhật có 4 đoạn, đường chéo là 1 đoạn. Tất cả: 2 + 4 + 1 = 7 đoạn thẳng.`,whyH:'',hint:'Gợi ý: đánh dấu từng đoạn đã đếm. Đoạn dài ghép từ hai đoạn ngắn cũng tính nhé.',hb:v.e?{[v.s-1]:'Gần đúng rồi! Còn đường chéo dài ghép từ hai đoạn ngắn nữa.'}:{}});
 if(w===1)return Q('hình tam giác',v.t,[v.t-1,v.t+1,v.t+2,v.t-2],{why:v.tw,hint:'Gợi ý: đánh số từng hình nhỏ rồi đếm. Sau đó ghép hai hình cạnh nhau xem có thêm hình tam giác không.',hb:v.e?{[v.t-1]:'Đó mới là các hình nhỏ. Ghép hai hình cạnh nhau còn được một hình tam giác nữa.'}:{}});
 return Q('hình tứ giác',v.q,[v.q===1?2:v.q-1,v.q+1,v.q+2],{why:v.qw,hint:'Gợi ý: hình nhỏ nào cũng là tam giác. Ghép các hình cạnh nhau rồi đếm xem hình ghép có đúng 4 cạnh không.'})}
function tenQ(){const n=4,nm=Math.random()<.4?['M','N','O','P']:hAbc(n),xs=[26,RN(90,115),RN(180,210),274],pr=[];for(let j=1;j<n;j++)for(let i=0;i+j<n;i++)pr.push(nm[i]+nm[i+j]);
 const x=Math.random()<.6?pr[pr.length-1]:pk(pr),li=pr.filter(p=>p!==x);const o=shuffle([x].concat(shuffle(li).slice(0,3)));
 return MQ(`<div class="qtxt">Bạn nhỏ kể tên các đoạn thẳng trong hình. Bạn còn thiếu đoạn nào?</div>${hSvg(70,hPath([[xs[0],44],[xs[n-1],44]])+xs.map((q,i)=>hDot(q,44,nm[i])).join(''))}${hDat(li.join(', '))}`,x,o,{why:`Bắt đầu từ từng điểm, nối với các điểm đứng sau: ${nm.slice(0,-1).map((a,i)=>nm.slice(i+1).map(b=>a+b).join(', ')).join('; ')}. Có tất cả ${pr.length} đoạn thẳng, bạn còn thiếu đoạn ${x}.`,hint:`Gợi ý: bắt đầu từ điểm ${nm[0]}, nối với từng điểm đứng sau. Rồi đến điểm ${nm[1]}. Đoạn nào chưa có tên?`})}
function demhQ(){const u=RN(0,9);if(u<4)return pbQ();if(u<5)return tenQ();const t=RN(0,9),F=()=>pk(HF),L4=(a)=>shuffle([a].concat(shuffle([a-1,a+1,a+2,a+3,a-2].filter(x=>x>0)).slice(0,3))).map(String);
 if(t<2){const n=pk([3,3,4]),nm=hAbc(n),y=50,xs=n===3?[30,RN(110,190),270]:[26,RN(90,115),RN(180,210),274],a=n*(n-1)/2,pr=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)pr.push([nm[i]+nm[j],j-i]);
  return MQ(`<div class="qtxt">Trong hình có bao nhiêu đoạn thẳng?</div>${hSvg(80,hPath([[xs[0],y],[xs[n-1],y]])+xs.map((x,i)=>hDot(x,y,nm[i])).join(''))}`,a,L4(a),{why:`Đoạn ngắn: ${pr.filter(p=>p[1]===1).map(p=>p[0]).join(', ')}. Đoạn dài hơn: ${pr.filter(p=>p[1]>1).map(p=>p[0]).join(', ')}. Tất cả có ${a} đoạn thẳng.`,hint:'Gợi ý: đếm các đoạn ngắn trước, rồi đếm cả đoạn dài ghép từ nhiều đoạn ngắn.',hb:{[n-1]:'Đó mới là các đoạn ngắn. Còn đoạn dài ghép từ nhiều đoạn ngắn nữa.'}})}
 if(t<4){const k=RN(0,2),q=[[60,RN(20,40)],[RN(210,235),RN(14,28)],[250,110],[RN(40,60),122]],p=k===0?[[RN(110,190),16],[250,118],[50,RN(100,118)]]:q,a=[3,4,5][k];
  return MQ(`<div class="qtxt">Trong hình có bao nhiêu đoạn thẳng?</div>${hSvg(134,hPath(p,{z:1,f:F()})+(k===2?hPath([p[0],p[2]]):'')+p.map(x=>hDot(x[0],x[1])).join(''))}`,a,L4(a),{why:k===2?'Có 4 đoạn bao quanh và 1 đoạn ở giữa: 4 + 1 = 5 đoạn thẳng.':`Mỗi cạnh của hình là một đoạn thẳng. Hình này có ${a} cạnh nên có ${a} đoạn thẳng.`,hint:'Gợi ý: mỗi nét thẳng nối hai điểm là một đoạn thẳng. Đánh dấu từng nét để không đếm sót.'})}
 const num=(x,y,i)=>TX(+x.toFixed(1),y,i,null,16);
 if(t<9){const tam=t<7,k=RN(2,3),a=k*(k+1)/2,w='hình '+(tam?'tam giác':'tứ giác');let b='',x0=RN(24,50),x1=RN(250,276),cs=k===2?[.5+RN(-10,10)/100]:[.33+RN(-4,4)/100,.67+RN(-4,4)/100];const X=[0].concat(cs,1);
  if(tam){const ap=[RN(110,190),14],B=X.map(f=>[x0+(x1-x0)*f,118]);b=hPath([ap,B[0],B[k]],{z:1,f:F()})+cs.map((_,i)=>hPath([ap,B[i+1]])).join('')+B.slice(1).map((q,i)=>num((q[0]+B[i][0])/2*.72+ap[0]*.28,104,i+1)).join('')}
  else{const sk=RN(0,28),T=X.map(f=>[x0+sk+(x1-x0-sk*2)*f,20]),B=X.map(f=>[x0+(x1-x0)*f,112]);b=hPath([T[0],T[k],B[k],B[0]],{z:1,f:F()})+cs.map((_,i)=>hPath([T[i+1],B[i+1]])).join('')+B.slice(1).map((q,i)=>num((q[0]+B[i][0]+T[i][0]+T[i+1][0])/4,72,i+1)).join('')}
  return MQ(`<div class="qtxt">Trong hình có bao nhiêu ${w}?</div>${hSvg(130,b)}`,a,L4(a),{why:k===2?`Hình 1, hình 2, và hình to ghép từ cả hai: 2 + 1 = 3 ${w}.`:`Hình nhỏ: 1, 2, 3 (3 hình). Ghép hai hình cạnh nhau: 1 và 2, 2 và 3 (2 hình). Ghép cả ba (1 hình). Tất cả: 3 + 2 + 1 = 6 ${w}.`,hint:'Gợi ý: đếm các hình nhỏ trước, rồi ghép 2 hình, 3 hình cạnh nhau xem có thêm hình nào không.',hb:{[k]:`Đó mới là ${k} hình nhỏ. Ghép các hình nhỏ lại còn được hình to nữa đấy.`}})}
 const ap=[RN(120,180),12],l=[RN(30,50),120],r=[RN(250,270),120],f=RN(45,60)/100,g=(p)=>[ap[0]+(p[0]-ap[0])*f,ap[1]+(p[1]-ap[1])*f],tam=Math.random()<.6,w=tam?'tam giác':'tứ giác',a=tam?2:1;
 return MQ(`<div class="qtxt">Trong hình có bao nhiêu hình ${w}?</div>${hSvg(132,hPath([ap,r,l],{z:1,f:F()})+hPath([g(l),g(r)])+num((ap[0]*2+g(l)[0]+g(r)[0])/4,54,1)+num((l[0]+r[0]+g(l)[0]+g(r)[0])/4,102,2))}`,a,['1','2','3','4'],{why:tam?'Hình 1 là hình tam giác nhỏ. Cả hình to ghép từ 1 và 2 cũng là hình tam giác. Tất cả có 2 hình tam giác.':'Hình 2 có 4 cạnh nên là hình tứ giác. Hình 1 và hình to đều là hình tam giác. Vậy chỉ có 1 hình tứ giác.',hint:'Gợi ý: xem từng hình nhỏ có mấy cạnh, rồi xem cả hình to có mấy cạnh.'})}

/* 5. khối trụ, khối cầu */
const KH={tru:'Khối trụ',cau:'Khối cầu',lp:'Khối lập phương',hop:'Khối hộp chữ nhật'};
const KHW={tru:'Khối trụ có hai đáy là hai hình tròn bằng nhau, thân tròn, giống lon nước.',cau:'Khối cầu tròn đều mọi phía, giống quả bóng.',lp:'Khối lập phương có các mặt đều là hình vuông, giống con xúc xắc.',hop:'Khối hộp chữ nhật có các mặt là hình chữ nhật, giống viên gạch.'};
function hKhoi(k,c){c=c||pk(HF);const s=`stroke="#1d1a14" stroke-width="2.5" stroke-linejoin="round"`;
 if(k==='cau')return `<circle r="33" fill="${c}" ${s}/><ellipse rx="33" ry="10" fill="none" stroke="#1d1a14" stroke-width="1.5" stroke-dasharray="4 3"/><ellipse cx="-12" cy="-16" rx="8" ry="5" fill="#fff" opacity=".8"/>`;
 if(k==='tru'){const nam=Math.random()<.35;return `<g${nam?' transform="rotate(90)"':''}><path d="M-22 -26V26A22 8 0 0 0 22 26V-26" fill="${c}" ${s}/><ellipse cy="-26" rx="22" ry="8" fill="#fff" ${s}/></g>`}
 const [w,h,d]=k==='lp'?[44,44,16]:pk([[66,30,16],[30,52,14]]),x=-(w+d)/2,y=-(h-d)/2;
 return `<path d="M${x} ${y}h${w}v${h}h${-w}Z" fill="${c}" ${s}/><path d="M${x} ${y}l${d} ${-d}h${w}l${-d} ${d}Z" fill="#fff" ${s}/><path d="M${x+w} ${y}l${d} ${-d}v${h}l${-d} ${d}Z" fill="${c}" ${s}/><path d="M${x+w} ${y}l${d} ${-d}v${h}l${-d} ${d}Z" fill="#0002"/>`}
const KVAT=[['⚽','Quả bóng đá','cau'],['🏀','Quả bóng rổ','cau'],['🌍','Quả địa cầu','cau'],['🎾','Quả bóng tennis','cau'],['🥫','Hộp sữa bột','tru'],['🔋','Cục pin tiểu','tru'],['🥁','Cái trống','tru'],['🕯️','Cây nến','tru'],['🎲','Con xúc xắc','lp'],['🧱','Viên gạch','hop']];
const KHH='Gợi ý: khối cầu tròn như quả bóng. Khối trụ có hai đầu là hình tròn, thân dài như lon nước.';
function khoiQ(){const t=RN(0,9),K=Object.keys(KH),k=pk(['tru','cau','tru','cau','lp','hop']),N=()=>shuffle(Object.values(KH));
 if(t<2)return MQ(`<div class="qtxt">Đây là khối gì?</div>${hSvg(116,`<g transform="translate(150 58) scale(1.4)">${hKhoi(k)}</g>`)}`,KH[k],N(),{why:KHW[k],hint:KHH});
 if(t<4){const j=pk(['tru','cau']),L=shuffle(K),i=L.indexOf(j);return MQ(`<div class="qtxt">Hình nào là ${KH[j].toLowerCase()}?</div>${hTiles(L.map(x=>hKhoi(x)))}`,'Hình '+(i+1),hPick(),{why:KHW[j],hint:KHH})}
 if(t<7){const v=pk(KVAT);return MQ(`<div class="qtxt">${v[1]} có dạng khối gì?</div><div class="qemoji">${v[0]}</div>`,KH[v[2]],N(),{why:KHW[v[2]],hint:KHH})}
 if(t<9){const j=pk(['tru','cau']),n=RN(1,5),o=K.filter(x=>x!==j),L=shuffle(Array(n).fill(j).concat(Array(6-n).fill(0).map(()=>pk(o))));return MQ(`<div class="qtxt">Có bao nhiêu ${KH[j].toLowerCase()}?</div>${hTiles(L.map(x=>hKhoi(x)),3)}`,n,shuffle([n].concat(shuffle([1,2,3,4,5,6].filter(x=>x!==n&&Math.abs(x-n)<4)).slice(0,3))).map(String),{why:`Có ${n} ${KH[j].toLowerCase()}. ${KHW[j]}`+(j==='tru'?' Khối trụ đặt nằm hay đặt đứng vẫn là khối trụ.':''),hint:KHH})}
 const j=Math.random()<.5;return MQ(`<div class="qtxt">${j?'Khối nào có hai đáy là hai hình tròn bằng nhau?':'Khối nào lăn được về mọi phía?'}</div>${hTiles(K.map(x=>hKhoi(x)))}`,KH[j?'tru':'cau'],N(),{why:j?KHW.tru:'Khối cầu tròn đều nên lăn được về mọi phía. Khối trụ chỉ lăn được khi đặt nằm.',hint:KHH})}

const hGo=k=>`<button class="btn" data-mqgo="2.${k}">Bắt đầu luyện tập</button></div>`;
const hCap=(k,b)=>`<b>${k}</b>${hSvg(90,`<g transform="translate(150 47)">${b}</g>`,k)}`;
const DUONGGUIDE=`<div class="ptg"><h2>Điểm, đoạn thẳng, đường thẳng, đường cong</h2>
${['doan','thang','cong','gk'].map(k=>`<div class="ptr">${hCap(LK[k],hLine(k,k==='doan'||k==='thang'?['A','B']:null))}<span>${LW[k]}</span></div>`).join('')}
<h3>Ba điểm thẳng hàng</h3>${hSvg(96,hPath([[14,50],[286,50]],{c:'#2bb673',w:3})+hDot(50,50,'A')+hDot(150,50,'B')+hDot(250,50,'C')+hDot(200,82,'D',18,5))}
<p class="ptw">A, B, C cùng nằm trên một đường thẳng nên là <b>ba điểm thẳng hàng</b>. D nằm ngoài nên A, B, D không thẳng hàng. Muốn biết chắc, con đặt thước vào thử.</p>${hGo('duong')}`;
const TGGUIDE=`<div class="ptg"><h2>Hình tứ giác</h2><p><b>Tứ</b> nghĩa là bốn. Hình tứ giác có <b>4 cạnh</b> thẳng và <b>4 đỉnh</b>.</p>
<h3>Đây đều là hình tứ giác</h3>${hTiles([0,1,2,3].map(i=>hPath(TG[i],{z:1,f:HF[i]})))}
<p class="ptw">Hình vuông (hình 2) và hình chữ nhật (hình 3) cũng có 4 cạnh, nên cũng là hình tứ giác.</p>
<h3>Đây không phải hình tứ giác</h3>${hTiles(['tam','nam','tron','cong'].map(k=>hNot(k)))}
<p>Hình 1 có 3 cạnh, hình 2 có 5 cạnh. Hình 3 là hình tròn. Hình 4 có một nét cong.</p>${hGo('tugiac')}`;
const GKGUIDE=`<div class="ptg"><h2>Độ dài đường gấp khúc</h2><p>Đường gấp khúc gồm nhiều đoạn thẳng nối tiếp nhau.</p>
<div class="ptr"><b>Độ dài đường gấp khúc</b> = tổng độ dài <b>tất cả</b> các đoạn</div>
<h3>Bài mẫu</h3><p>Tính độ dài đường gấp khúc ABCD.</p>${hZig([20,15,25],['A','B','C','D'],{fix:1})}
<div class="ptr pts"><i>Bài giải</i><span>Độ dài đường gấp khúc ABCD là:</span><b>20 + 15 + 25 = 60 (cm)</b><span>Đáp số: 60 cm</span></div>
<p class="ptw">⚠️ Đếm xem có mấy đoạn rồi cộng đủ bấy nhiêu số. Đường ABCD có 4 điểm nhưng chỉ có 3 đoạn.</p>
<h3>Đề cho sẵn tổng hai đoạn</h3><p>MN = 15 cm, NP + PQ = 27 cm. NP + PQ đã là tổng hai đoạn, chỉ cộng thêm MN:</p><div class="ptr"><b>15 + 27 = 42 (cm)</b></div>
<h3>Các đoạn bằng nhau</h3><p>AB = BC = CD = 21 cm nghĩa là đoạn nào cũng dài 21 cm:</p><div class="ptr"><b>21 + 21 + 21 = 63 (cm)</b></div>
<p class="ptw">Nếu biết cả đường và một đoạn, muốn tìm đoạn còn lại thì làm phép <b>trừ</b>.</p>${hGo('gk')}`;
const DHGUIDE=`<div class="ptg"><h2>Đếm hình không bị sót</h2><h3>1. Đánh số các hình nhỏ</h3>${hSvg(130,hPath([[150,14],[30,118],[270,118]],{z:1,f:HF[0]})+hPath([[150,14],[110,118]])+hPath([[150,14],[190,118]])+TX(95,106,1)+TX(150,106,2)+TX(205,106,3))}
<h3>2. Đếm theo thứ tự</h3><div class="ptr">Hình nhỏ: 1, 2, 3 → <b>3 hình</b></div><div class="ptr">Ghép 2 hình cạnh nhau: 1 và 2, 2 và 3 → <b>2 hình</b></div><div class="ptr">Ghép cả 3 hình → <b>1 hình</b></div><div class="ptr">Tất cả: 3 + 2 + 1 = <b>6 hình tam giác</b></div>
<p class="ptw">⚠️ Hay quên nhất là hình to ghép từ các hình nhỏ. Đếm đoạn thẳng cũng làm như vậy.</p>
<h3>3. Hình phong bì</h3>${hPB(PB[0],{l:46,r:254,a:0,k:.5},1)}
<div class="ptr"><b>Hình tam giác:</b> 1, 2, 3, 4 và ghép 2 với 3 → <b>5 hình</b></div><div class="ptr"><b>Hình tứ giác:</b> ghép 1, 2; ghép 1, 2, 3; ghép 2, 3, 4 → <b>3 hình</b></div><div class="ptr"><b>Đoạn thẳng:</b> 9 đoạn ngắn và cả đường chéo dài → <b>10 đoạn</b></div>
<h3>4. Kể tên đoạn thẳng</h3>${hSvg(64,hPath([[26,40],[274,40]])+[26,100,190,274].map((x,i)=>hDot(x,40,'MNOP'[i])).join(''))}<div class="ptr">Từ M: MN, MO, MP</div><div class="ptr">Từ N: NO, NP</div><div class="ptr">Từ O: OP → tất cả <b>6 đoạn</b></div>${hGo('demh')}`;
const KHOIGUIDE=`<div class="ptg"><h2>Khối trụ, khối cầu</h2>${['tru','cau','lp','hop'].map(k=>`<div class="ptr">${hCap(KH[k],hKhoi(k,HF[2]))}<span>${KHW[k]}</span></div>`).join('')}
<p class="ptw">Tìm quanh nhà: lon nước, cuộn giấy là khối trụ. Quả bóng, viên bi là khối cầu.</p>${hGo('khoi')}`;
/* ----- lớp 2: các bài bổ sung theo chương trình ----- */
const mT=x=>`<div class="qtxt">${x}</div>`,mS=x=>`<div class="qtxt story">${x}</div>`,mB=x=>`<div class="qbig" style="font-size:30px;padding:0">${x}</div>`;
const mPick=(a,c)=>optN(String(a),c.map(String));
const mNear=(a,c)=>{const l=[];c.concat([a+1,a-1,a+2,a+10,a+3]).forEach(x=>{if(x>=0&&x!==a&&!l.includes(x))l.push(x)});return shuffle([a].concat(l.slice(0,3))).map(String)};

/* số liền trước, liền sau, tia số */
function svgTia(L,hi){const X=i=>22+i*252/(L.length-1);return hSvg(64,`<path d="M8 24H290M282 18L292 24L282 30" fill="none" stroke="${HP}" stroke-width="3" stroke-linejoin="round"/>`+L.map((v,i)=>`<path d="M${X(i).toFixed(1)} 16V32" stroke="${HP}" stroke-width="3"/>`+TX(+X(i).toFixed(1),52,i===hi?'?':v,i===hi?'#c2185b':null,i===hi?20:14)).join(''),'Tia số')}
function lienQ(){const t=RN(0,9),n=Math.random()<.65?RN(1,98):RN(101,998),e=Math.random()<.4?Math.max(10,Math.floor(n/10)*10):n;
 if(t<6){const s=t<3,k=s?(e%10===0?e-1:e):e,a=s?k+1:k-1;return MQ(mT(`Số liền ${s?'sau':'trước'} của ${k} là số nào?`),String(a),mNear(a,[s?k-1:k+1,s?k+10:Math.abs(k-10),s?k+2:Math.abs(k-2)]),{why:`Số liền ${s?'sau thì lớn hơn 1 đơn vị':'trước thì bé hơn 1 đơn vị'}: ${k} ${s?'+':'−'} 1 = ${a}.`,whyH:svgTia([k-1,k,k+1]),hint:'Gợi ý: liền trước là đứng ngay phía trước, bớt 1. Liền sau là đứng ngay phía sau, thêm 1.',hb:{[s?k-1:k+1]:`Con nhầm chiều rồi. Đó là số liền ${s?'trước':'sau'}.`}})}
 if(t<9){const d=pk([1,1,2,5,10,100]),s=d===100?RN(0,3)*100:d===10?RN(0,30)*10:d===5?RN(0,18)*5:d===2?RN(0,40)*2:RN(0,90),L=[0,1,2,3,4,5].map(i=>s+i*d),h=RN(1,5),a=L[h];return MQ(mT('Số nào ở dấu hỏi trên tia số?')+svgTia(L,h),String(a),mNear(a,[a+d,a-d,L[h-1]+(d===1?3:1)]),{why:`Mỗi vạch hơn vạch trước ${d} đơn vị: ${L[h-1]} + ${d} = ${a}.`,whyH:svgTia(L),hint:'Gợi ý: xem hai số cạnh nhau trên tia số hơn kém nhau bao nhiêu.'})}
 const k=RN(2,97);return MQ(mT(`Số nào ở giữa ${k-1} và ${k+1}?`),String(k),mNear(k,[k-2,k+2,k+10]),{why:`Số liền sau của ${k-1} là ${k}, và ${k} cũng là số liền trước của ${k+1}.`,whyH:svgTia([k-1,k,k+1]),hint:'Gợi ý: đếm thêm 1 từ số bé.'})}
const LIENGUIDE=`<div class="ptg"><h2>Số liền trước, số liền sau</h2>${svgTia([47,48,49,50,51])}
<div class="ptr"><b>Số liền sau</b> = số đó <b>+ 1</b>. Số liền sau của 49 là 50.</div><div class="ptr"><b>Số liền trước</b> = số đó <b>− 1</b>. Số liền trước của 49 là 48.</div>
<h3>Tia số</h3><p>Trên tia số, càng đi về bên phải số càng lớn. Muốn tìm số còn thiếu, xem hai vạch cạnh nhau hơn kém nhau mấy đơn vị.</p>${svgTia([0,10,20,30,40,50])}
<p class="ptw">⚠️ Số 0 không có số liền trước ở lớp 2, vì 0 là số bé nhất.</p>${hGo('lien')}`;

/* tên gọi trong phép tính */
const TGO=[['+',['Số hạng','Số hạng','Tổng']],['−',['Số bị trừ','Số trừ','Hiệu']],['×',['Thừa số','Thừa số','Tích']],[':',['Số bị chia','Số chia','Thương']]];
const TGOW=['Trong phép cộng: số hạng + số hạng = tổng.','Trong phép trừ: số bị trừ − số trừ = hiệu.','Trong phép nhân: thừa số × thừa số = tích.','Trong phép chia: số bị chia : số chia = thương.'];
function tengoiQ(){const i=RN(0,3),[op,N]=TGO[i];let a,b,c;do{if(i===0){a=RN(11,60);b=RN(5,39);c=a+b}else if(i===1){a=RN(25,95);b=RN(5,a-6);c=a-b}else{const m=pk([2,5]),n=RN(3,9);if(i===2){a=m;b=n;c=m*n}else{a=m*n;b=m;c=n}}}while(new Set([a,b,c]).size<3);
 const T=[a,b,c],w=TGOW[i]+` Ở đây: ${a} ${op} ${b} = ${c}.`,h0='Gợi ý: '+['cộng thì có số hạng, tổng.','trừ thì số đứng trước là số bị trừ, số đứng sau là số trừ.','nhân thì có thừa số, tích.','chia thì số đứng trước là số bị chia, số đứng sau là số chia.'][i];
 if(Math.random()<.6){const j=RN(0,2),all=shuffle(['Số hạng','Tổng','Số bị trừ','Số trừ','Hiệu','Thừa số','Tích','Số bị chia','Số chia','Thương']);return MQ(mT(`Trong phép tính này, số ${T[j]} gọi là gì?`)+mB(`${a} ${op} ${b} = ${c}`),N[j],mPick(N[j],N.concat(all)),{why:w+` Số ${T[j]} là ${N[j].toLowerCase()}.`,hint:h0})}
 const q=[`Hai số hạng là ${a} và ${b}. Tổng là bao nhiêu?`,`Số bị trừ là ${a}, số trừ là ${b}. Hiệu là bao nhiêu?`,`Hai thừa số là ${a} và ${b}. Tích là bao nhiêu?`,`Số bị chia là ${a}, số chia là ${b}. Thương là bao nhiêu?`][i],bad=[Math.abs(a-b),a+b,a+b,a-b][i];
 return MQ(mT(q),String(c),mNear(c,[bad,c+1,c-1]),{why:w,hint:'Gợi ý: '+['tổng là kết quả của phép cộng.','hiệu là kết quả của phép trừ.','tích là kết quả của phép nhân.','thương là kết quả của phép chia.'][i]})}
const TGOGUIDE=`<div class="ptg"><h2>Tên gọi trong phép tính</h2>${[['12 + 5 = 17','số hạng + số hạng = tổng'],['17 − 5 = 12','số bị trừ − số trừ = hiệu'],['5 × 3 = 15','thừa số × thừa số = tích'],['15 : 5 = 3','số bị chia : số chia = thương']].map(x=>`<div class="ptr"><b>${x[0]}</b><br>${x[1]}</div>`).join('')}
<p class="ptw">Cách nhớ: “số <b>bị</b> trừ”, “số <b>bị</b> chia” luôn đứng trước, vì nó <b>bị</b> bớt đi, <b>bị</b> chia ra.</p>${hGo('tengoi')}`;

/* tính có hai dấu cộng, trừ */
function haidauQ(){let a,b,c,p,q,m,r;do{a=RN(8,70);b=RN(3,40);c=RN(3,30);p=Math.random()<.5;q=Math.random()<.5;m=p?a+b:a-b;r=q?m+c:m-c}while(m<1||r<0||m>100||r>100||(!p&&!q&&Math.random()<.3));
 const w=p===q?(q?null:a-(b-c)):(p?null:a-(b+c)),x=w!=null&&w>=0&&w!==r?w:null,s=p=>p?'+':'−';
 return MQ(mT('Tính:')+mB(`${a} ${s(p)} ${b} ${s(q)} ${c} = ?`),String(r),mNear(r,(x!=null?[x]:[]).concat([m,r+10,Math.abs(r-10)])),{why:`Tính lần lượt từ trái sang phải: ${a} ${s(p)} ${b} = ${m}, rồi ${m} ${s(q)} ${c} = ${r}.`,hint:'Gợi ý: làm phép tính bên trái trước, được bao nhiêu thì làm tiếp với số thứ ba.',hb:Object.assign(x!=null?{[x]:'Con tính phần bên phải trước rồi. Phải làm từ trái sang phải nhé.'}:{},{[m]:'Con mới làm xong phép tính đầu. Còn một phép tính nữa.'})})}
const HDGUIDE=`<div class="ptg"><h2>Tính có hai dấu cộng, trừ</h2><p>Làm <b>từ trái sang phải</b>, từng phép tính một.</p>
<h3>Bài mẫu</h3><div class="ptr pts"><b>45 − 12 + 7</b><span>Bước 1: 45 − 12 = 33</span><span>Bước 2: 33 + 7 = 40</span><span>Vậy 45 − 12 + 7 = <b>40</b></span></div>
<p class="ptw">⚠️ Đừng làm 12 + 7 trước. Nếu làm thế sẽ ra 26, là sai.</p>${hGo('haidau')}`;

/* ki-lô-gam, lít */
const KGV=[['🍉','Quả dưa hấu',2,8],['🎃','Quả bí ngô',2,9],['🎒','Chiếc cặp',2,5],['🐇','Con thỏ',1,4],['🐈','Con mèo',2,6],['🌾','Túi gạo',1,15]];
function svgCan(em,R,Lx){const box=(x,y,t)=>{const s=26+t;return `<rect x="${(x-s/2).toFixed(1)}" y="${(y-s).toFixed(1)}" width="${s.toFixed(1)}" height="${s.toFixed(1)}" rx="4" fill="#ffd84d" stroke="#1d1a14" stroke-width="1.5"/>${TX(x,+(y-s/2+5).toFixed(1),t+'kg',null,12)}`},row=(A,cx)=>A.map((t,i)=>box(cx+(i-(A.length-1)/2)*34,74,t)).join('');
 return hSvg(124,`<path d="M150 118V52M110 118H190" stroke="#555" stroke-width="5" stroke-linecap="round"/><path d="M76 88H224" stroke="${HP}" stroke-width="5" stroke-linecap="round"/><path d="M150 52V88" stroke="#555" stroke-width="5"/><path d="M18 76H134Q126 90 76 90Q26 90 18 76ZM166 76H282Q274 90 224 90Q174 90 166 76Z" fill="#b5dcff" stroke="${HP}" stroke-width="2"/>${TX(Lx?50:76,70,em,null,40)}${Lx?box(108,74,Lx):''}${row(R,224)}`,'Cân thăng bằng')}
const KGU=[['Muốn biết con mèo nặng bao nhiêu, ta dùng đơn vị nào?',0],['Muốn biết túi gạo nặng bao nhiêu, ta dùng đơn vị nào?',0],['Muốn biết xô đựng được bao nhiêu nước, ta dùng đơn vị nào?',1],['Muốn biết chai đựng được bao nhiêu dầu ăn, ta dùng đơn vị nào?',1],['Muốn biết quyển vở dài bao nhiêu, ta dùng đơn vị nào?',2]],KGO=['Ki-lô-gam','Lít','Xăng-ti-mét','Giờ'];
function kgQ(){const t=RN(0,9);
 if(t<5){const n=RN(1,3),R=Array(n).fill(0).map(()=>pk([1,2,5])).sort((a,b)=>b-a),s=R.reduce((a,b)=>a+b,0),Lx=t<2&&s>2?pk([1,2]):0,a=s-Lx,v=pk(KGV.filter(x=>a>=x[2]&&a<=x[3])),o=mNear(a,[Lx?s:s+1,s+2,Lx?s+Lx:R[0]]).map(x=>x+' kg');
  return MQ(mT(`${v[1]} nặng bao nhiêu ki-lô-gam?`)+svgCan(v[0],R,Lx),a+' kg',o,{why:`Cân thăng bằng nên hai bên nặng bằng nhau. Bên phải có ${R.join(' + ')}${n>1?' = '+s:''} (kg).`+(Lx?` Bên trái có thêm quả cân ${Lx} kg nên bớt đi: ${s} − ${Lx} = ${a} (kg).`:''),hint:Lx?'Gợi ý: bên trái có cả quả cân nữa, nhớ bớt ra nhé.':'Gợi ý: cộng các quả cân ở bên kia.',hb:Lx?{[s+' kg']:'Đó là cả đồ vật và quả cân ở bên trái. Con bớt quả cân ra nhé.'}:{}})}
 if(t<6){const u=pk(KGU);return MQ(mT(u[0]),KGO[u[1]],shuffle(KGO),{why:'Ki-lô-gam đo nặng nhẹ. Lít đo lượng nước, sữa, dầu trong đồ đựng. Xăng-ti-mét đo dài ngắn.',hint:'Gợi ý: đang đo nặng nhẹ, đo nước hay đo dài ngắn?'})}
 if(t<8){const u=pk(['kg','l']),p=Math.random()<.5,a=p?RN(12,60):RN(25,90),b=p?RN(5,35):RN(6,a-5),r=p?a+b:a-b;return MQ(mT('Tính:')+mB(`${a} ${u} ${p?'+':'−'} ${b} ${u} = ?`),r+' '+u,mNear(r,[r+10,Math.abs(r-10),p?Math.abs(a-b):a+b]).map(x=>x+' '+u),{why:`${a} ${p?'+':'−'} ${b} = ${r}, rồi viết thêm đơn vị ${u==='l'?'lít (l)':'ki-lô-gam (kg)'}: ${r} ${u}.`,hint:'Gợi ý: tính như số bình thường, rồi viết đơn vị vào sau.'})}
 const p=t===8,x=RN(12,40),y=RN(3,x-4),r=p?x+y:x-y;return MQ(mS(p?`Can to có ${x} lít nước, can bé có ${y} lít nước. Hỏi cả hai can có bao nhiêu lít nước?`:`Thùng có ${x} lít nước, đã lấy ra ${y} lít. Hỏi trong thùng còn bao nhiêu lít nước?`),r+' l',mNear(r,[p?x-y:x+y,r+10,Math.abs(r-10)]).map(q=>q+' l'),{why:p?`Tìm cả hai can thì làm phép cộng: ${x} + ${y} = ${r} (l).`:`Lấy ra thì còn ít đi, làm phép trừ: ${x} − ${y} = ${r} (l).`,hint:p?'Gợi ý: “cả hai” là gộp lại.':'Gợi ý: “lấy ra” là bớt đi.'})}
const KGGUIDE=`<div class="ptg"><h2>Ki-lô-gam và lít</h2><div class="ptr"><b>Ki-lô-gam (kg)</b> đo nặng nhẹ. Quả dưa hấu nặng khoảng 3 kg.</div><div class="ptr"><b>Lít (l)</b> đo lượng nước, sữa, dầu. Chai nước to đựng khoảng 1 l hoặc 2 l.</div>
<h3>Đọc cân thăng bằng</h3>${svgCan('🍉',[2,1])}<p>Cân thăng bằng thì hai bên nặng bằng nhau. Dưa hấu nặng 2 + 1 = <b>3 kg</b>.</p>
<h3>Có quả cân ở cả hai bên</h3>${svgCan('🎃',[5,2],1)}<p>Bên phải 5 + 2 = 7 (kg). Bớt quả cân 1 kg ở bên trái: 7 − 1 = <b>6 kg</b>.</p>${hGo('kg')}`;

/* trăm, chục, đơn vị */
function svgTCD(h,t,u){let x=6,o='';for(let i=0;i<h;i++){o+=`<rect x="${x}" y="14" width="36" height="36" fill="#b5dcff" stroke="${HP}" stroke-width="1.5"/><path d="${[1,2,3,4,5,6,7,8,9].map(k=>`M${(x+k*3.6).toFixed(1)} 14v36M${x} ${(14+k*3.6).toFixed(1)}h36`).join('')}" stroke="${HP}" stroke-width=".5"/>`;x+=40}x+=6;
 for(let i=0;i<t;i++){o+=`<rect x="${x}" y="14" width="6" height="36" fill="#a9ecc4" stroke="#1d7a4a" stroke-width="1"/>`;x+=9}x+=8;
 for(let i=0;i<u;i++)o+=`<rect x="${x+(i%3)*11}" y="${14+Math.floor(i/3)*12}" width="8" height="8" fill="#ffc6ad" stroke="#c2185b" stroke-width="1"/>`;return hSvg(60,o,'Các ô trăm, chục, đơn vị')}
function tramQ(){const t=RN(0,9),h=RN(1,t<3?4:9),c=RN(t<5?0:1,9),u=RN(t<5?0:1,9),n=h*100+c*10+u,alt=[h*100+u*10+c,c*100+h*10+u,u*100+c*10+h,h*100+c*10+(u+1)%10,h*100+(c+1)%10*10+u].filter(x=>x>99&&x!==n),W=`${n} gồm ${h} trăm, ${c} chục và ${u} đơn vị.`,H='Gợi ý: hàng trăm đứng trước, rồi đến hàng chục, cuối cùng là hàng đơn vị.';
 if(t<3)return MQ(mT('Hình vẽ biểu diễn số nào?')+svgTCD(h,c,u),String(n),mPick(n,shuffle([...new Set(alt)]).concat([n+100,n+10,n+1])),{why:`Mỗi ô vuông to là 1 trăm, mỗi thanh là 1 chục, mỗi ô bé là 1 đơn vị. ${W}`,hint:H});
 if(t<5)return MQ(mT(`Số gồm ${h} trăm, ${c} chục và ${u} đơn vị là số nào?`),String(n),mPick(n,shuffle([...new Set(alt)]).concat([n+100,n+10,n+1])),{why:W+` Viết lần lượt: ${h}, ${c}, ${u}.`,hint:H});
 if(t<8){const P=[h*100,c*10,u],i=RN(0,2),d=[h,c,u][i],S=P.map((x,j)=>j===i?'?':x);return MQ(mT('Số nào điền vào dấu hỏi?')+mB(`${n} = ${S.join(' + ')}`),String(P[i]),mPick(P[i],[d,d*10,d*100,P[i]+(i===0?100:i===1?10:1),d+1,d*10+10]),{why:`${W} Vậy ${n} = ${P.join(' + ')}.`,whyH:h<5?svgTCD(h,c,u):'',hint:'Gợi ý: đọc số thành trăm, chục, đơn vị. Còn thiếu phần nào?'})}
 let a=h,b=c,e=u;while(new Set([a,b,e]).size<3){a=RN(1,9);b=RN(1,9);e=RN(1,9)}const i=RN(0,2),N=['Hàng trăm','Hàng chục','Hàng đơn vị'],m=a*100+b*10+e;return MQ(mT(`Trong số ${m}, chữ số ${[a,b,e][i]} đứng ở hàng nào?`),N[i],N.slice(),{why:`${m} gồm ${a} trăm, ${b} chục và ${e} đơn vị. Chữ số ${[a,b,e][i]} ở ${N[i].toLowerCase()}.`,hint:H})}
const TRAMGUIDE=`<div class="ptg"><h2>Trăm, chục, đơn vị</h2>${svgTCD(2,4,5)}<p>2 ô vuông to là 2 trăm, 4 thanh là 4 chục, 5 ô bé là 5 đơn vị.</p><div class="ptr"><b>245 = 200 + 40 + 5</b></div>
<div class="ptr">Hàng trăm: 2, hàng chục: 4, hàng đơn vị: 5</div>
<p class="ptw">⚠️ Nếu không có chục nào thì viết số 0 ở giữa: 3 trăm, 0 chục, 6 đơn vị là <b>306</b>.</p>${hGo('tram')}`;

/* xếp thứ tự */
function xepQ(){const t=RN(0,9),big=Math.random()<.55;let L;do{const b=big?RN(1,8)*100:RN(1,7)*10;L=[];while(L.length<4){const x=big?(Math.random()<.6?b+RN(0,99):RN(100,999)):(Math.random()<.5?b+RN(0,9):RN(10,99));if(!L.includes(x))L.push(x)}}while(0);
 const S=L.slice().sort((a,b)=>a-b),H='Gợi ý: so sánh hàng trăm trước (nếu có), rồi đến hàng chục, rồi hàng đơn vị.';
 if(t<5){const g=Math.random()<.5,a=g?S[3]:S[0];return MQ(mT(`Số nào ${g?'lớn nhất':'bé nhất'}?`),String(a),L.map(String),{why:`Xếp từ bé đến lớn: ${S.join(', ')}. Số ${g?'lớn nhất':'bé nhất'} là ${a}.`,hint:H,hb:{[g?S[0]:S[3]]:`Đó là số ${g?'bé nhất':'lớn nhất'} rồi. Con đọc lại câu hỏi nhé.`}})}
 const T=S.slice(0,3),up=Math.random()<.5,[a,b,c]=T,j=x=>x.join(', '),k=up?[a,b,c]:[c,b,a],o=[k,k.slice().reverse(),[b,a,c],[a,c,b],[b,c,a]];
 return MQ(mT(`Dãy số nào xếp từ ${up?'bé đến lớn':'lớn đến bé'}?`),j(k),optN(j(k),[j(o[1])].concat(shuffle(o.slice(2).map(j)))),{why:`${up?'Từ bé đến lớn':'Từ lớn đến bé'}: ${k.join(up?' < ':' > ')}.`,hint:H,hb:{[j(o[1])]:`Dãy này xếp từ ${up?'lớn đến bé':'bé đến lớn'}, ngược với câu hỏi rồi.`}})}
const XEPGUIDE=`<div class="ptg"><h2>Xếp thứ tự các số</h2><p>So sánh từng hàng, bắt đầu từ hàng lớn nhất.</p><div class="ptr">So hàng trăm: <b>3</b>12 &gt; <b>2</b>98, vì 3 trăm lớn hơn 2 trăm</div><div class="ptr">Trăm bằng nhau thì so hàng chục: 3<b>4</b>1 &gt; 3<b>1</b>2</div><div class="ptr">Chục cũng bằng nhau thì so hàng đơn vị: 31<b>7</b> &gt; 31<b>2</b></div>
<div class="ptr">Từ bé đến lớn: <b>298, 312, 317, 341</b></div><p class="ptw">⚠️ Đọc kỹ đề: “từ bé đến lớn” hay “từ lớn đến bé”?</p>${hGo('xep')}`;

/* tiền Việt Nam */
const TIC={100:'#d8c3a5',200:'#e9b8a0',500:'#f3a6b8',1000:'#b9d3f0'},dg=n=>n+' đồng';
function svgTien(L){return hSvg(Math.ceil(L.length/3)*54+2,L.map((v,i)=>{const x=2+(i%3)*100,y=2+Math.floor(i/3)*54;return `<rect x="${x}" y="${y}" width="94" height="48" rx="6" fill="${TIC[v]}" stroke="#555" stroke-width="1.5"/><rect x="${x+5}" y="${y+5}" width="84" height="38" rx="4" fill="none" stroke="#fff" stroke-width="1.5"/>${TX(x+47,y+25,v,null,18)}${TX(x+47,y+38,'đồng',null,11)}`}).join(''),'Các tờ tiền')}
const TIV=[['cái kẹo','🍬'],['cái bút chì','✏️'],['cục tẩy','🧽'],['quả bóng bay','🎈'],['cái nhãn vở','🏷️']];
function tienQ(){const t=RN(0,9);
 if(t<4){let L,s;do{L=Array(RN(2,5)).fill(0).map(()=>pk([100,100,200,200,500]));s=L.reduce((a,b)=>a+b,0)}while(s>1000);L.sort((a,b)=>b-a);return MQ(mT('Có tất cả bao nhiêu tiền?')+svgTien(L),dg(s),mNear2(s),{why:`Cộng giá trị các tờ tiền: ${L.join(' + ')} = ${s} (đồng).`,hint:'Gợi ý: đọc số trên từng tờ tiền rồi cộng lại. Đừng đếm số tờ nhé.'})}
 if(t<6){const [A,v]=pk([[1000,500],[1000,200],[1000,100],[500,100],[200,100]]),a=A/v;return MQ(mT(`Đổi một tờ ${A} đồng được mấy tờ ${v} đồng?`)+svgTien([A]),a+' tờ',mNear(a,[a===2?5:2,a+1,a===10?5:10]).map(x=>x+' tờ'),{why:`Cộng các tờ ${v} đồng đến khi đủ ${A}: ${Array(a).fill(v).join(' + ')} = ${A}. Vậy được ${a} tờ.`,hint:`Gợi ý: đếm thêm ${v} mỗi lần cho đến khi được ${A}.`})}
 const v=pk(TIV),p=RN(1,8)*100;if(t<8){const m=p<500&&Math.random()<.5?500:1000;return MQ(mS(`Mua một ${v[0]} giá ${p} đồng, đưa tờ ${m} đồng. Hỏi được trả lại bao nhiêu tiền?`)+svgTien([m]),dg(m-p),mNear2(m-p,p),{why:`Tiền trả lại = tiền đưa − giá tiền: ${m} − ${p} = ${m-p} (đồng).`,hint:'Gợi ý: đưa nhiều hơn giá tiền thì được trả lại phần thừa.'})}
 const w=pk(TIV.filter(x=>x!==v)),q=RN(1,10-p/100)*100;return MQ(mS(`Một ${v[0]} giá ${p} đồng, một ${w[0]} giá ${q} đồng. Hỏi mua cả hai hết bao nhiêu tiền?`),dg(p+q),mNear2(p+q,Math.abs(p-q)),{why:`Mua cả hai thì cộng lại: ${p} + ${q} = ${p+q} (đồng).`,hint:'Gợi ý: “cả hai” là gộp lại, làm phép cộng.'})}
function mNear2(a,x){const l=[a];(x&&x!==a?[x]:[]).concat(shuffle([a+100,a-100,a+200,a-200]),[a+300,a+400]).forEach(v=>{if(l.length<4&&v>0&&!l.includes(v))l.push(v)});return shuffle(l).map(dg)}
const TIENGUIDE=`<div class="ptg"><h2>Tiền Việt Nam</h2>${svgTien([100,200,500,1000])}<h3>Đổi tiền</h3><div class="ptr">200 đồng = 2 tờ 100 đồng</div><div class="ptr">500 đồng = 5 tờ 100 đồng</div><div class="ptr">1000 đồng = 2 tờ 500 đồng = 5 tờ 200 đồng = 10 tờ 100 đồng</div>
<h3>Mua hàng</h3><div class="ptr"><b>Tiền trả lại</b> = tiền đưa <b>−</b> giá tiền</div><p>Mua bút chì 700 đồng, đưa 1000 đồng: 1000 − 700 = 300 (đồng).</p>
<p class="ptw">Đây là các tờ tiền trong sách lớp 2. Khi đi mua hàng thật, bố mẹ có thể cho con làm quen thêm tờ 5 nghìn, 10 nghìn đồng.</p>${hGo('tien')}`;

/* kiểm đếm, biểu đồ tranh */
const BDS=[{n:'con vật',v:[['🐶','con chó'],['🐱','con mèo'],['🐟','con cá'],['🐔','con gà']]},{n:'quả',v:[['🍎','quả táo'],['🍌','quả chuối'],['🍊','quả cam'],['🍓','quả dâu']]},{n:'bông hoa',v:[['🌹','hoa hồng'],['🌻','hoa hướng dương'],['🌷','hoa tuy líp']]}];
function svgBD(R){return hSvg(R.length*32+2,R.map((r,i)=>`<rect x="1" y="${i*32+1}" width="298" height="32" fill="${i%2?'#fff':'#fffdf5'}" stroke="#d9d2bd"/>${TX(6,i*32+22,cap(r[1]),null,r[1].length>10?10.5:13,'start')}<path d="M98 ${i*32+1}v32" stroke="#d9d2bd"/>`+Array(r[2]).fill(0).map((_,j)=>TX(111+j*21,i*32+23,r[0],null,17)).join('')).join(''),'Biểu đồ tranh')}
function svgVach(n){let x=14,o='';for(let i=1;i<=n;i++){if(i%5===0){o+=`<path d="M${x-34} 40L${x-4} 10" stroke="#c2185b" stroke-width="3" stroke-linecap="round"/>`;x+=16}else{o+=`<path d="M${x} 8V42" stroke="${HP}" stroke-width="3" stroke-linecap="round"/>`;x+=8}}return hSvg(50,o,'Các vạch kiểm đếm')}
function bieudoQ(){const t=RN(0,9);
 if(t<2){const n=RN(6,19);return MQ(mT('Mỗi vạch là một bạn. Có tất cả bao nhiêu bạn?')+svgVach(n),String(n),mNear(n,[n+1,n-1,n+5]),{why:`Mỗi nhóm có 5 vạch. Có ${Math.floor(n/5)} nhóm là ${Math.floor(n/5)*5}${n%5?`, thêm ${n%5} vạch lẻ là ${n}`:''}.`,hint:'Gợi ý: vạch gạch chéo cũng tính. Mỗi nhóm có 5 vạch, đếm 5, 10, 15 rồi đếm vạch lẻ.'})}
 const B=pk(BDS);let R;do{R=shuffle(B.v).slice(0,RN(3,4)).map(v=>v.concat(RN(2,9)))}while(new Set(R.map(r=>r[2])).size<R.length);const S=R.slice().sort((a,b)=>b[2]-a[2]);
 if(t<4){const r=pk(R),all=shuffle([].concat(...R.map(z=>Array(z[2]>6?z[2]-3:z[2]).fill(z)))).slice(0,18),n=all.filter(z=>z===r).length;if(n)return MQ(mT(`Đếm xem có bao nhiêu ${r[1]}?`)+`<div class="qpics">${all.map(z=>z[0]).join('')}</div>`,String(n),mNear(n,[n+1,n-1,n+2]),{why:`Có ${n} ${r[1]}. Khi đếm, con gạch một vạch cho mỗi hình để không đếm sót.`,hint:'Gợi ý: đếm từng hàng, chỉ tay vào từng hình đúng loại.'})}
 const G=svgBD(R),V=R.map(r=>`${r[1]} ${r[2]}`).join(', ');
 if(t<6){const r=pk(R);return MQ(mT(`Trong biểu đồ có bao nhiêu ${r[1]}?`)+G,String(r[2]),mNear(r[2],R.filter(x=>x!==r).map(x=>x[2])),{why:`Nhìn hàng ${r[1]} và đếm số hình: có ${r[2]}.`,hint:'Gợi ý: tìm đúng hàng trước, rồi đếm số hình trong hàng đó.'})}
 if(t<8){const g=Math.random()<.5,r=g?S[0]:S[S.length-1];return MQ(mT(`Loại nào ${g?'nhiều nhất':'ít nhất'}?`)+G,cap(r[1]),shuffle(R.map(x=>cap(x[1]))),{why:`Đếm từng hàng: ${V}. ${g?'Nhiều nhất':'Ít nhất'} là ${r[1]}.`,hint:`Gợi ý: hàng nào ${g?'dài':'ngắn'} nhất?`})}
 if(t<9){const [a,b]=shuffle(R).slice(0,2).sort((x,y)=>y[2]-x[2]),d=a[2]-b[2];return MQ(mT(`Số ${a[1]} nhiều hơn số ${b[1]} bao nhiêu?`)+G,String(d),mNear(d,[a[2]+b[2],a[2],b[2]]),{why:`Có ${a[2]} ${a[1]} và ${b[2]} ${b[1]}. Hỏi hơn bao nhiêu thì làm phép trừ: ${a[2]} − ${b[2]} = ${d}.`,hint:'Gợi ý: đếm hai hàng, rồi lấy số lớn trừ số bé.'})}
 const s=R.reduce((a,r)=>a+r[2],0);return MQ(mT(`Trong biểu đồ có tất cả bao nhiêu ${B.n}?`)+G,String(s),mNear(s,[s+1,s-1,s-S[S.length-1][2]]),{why:`Cộng tất cả các hàng: ${R.map(r=>r[2]).join(' + ')} = ${s}.`,hint:'Gợi ý: đếm từng hàng rồi cộng lại, đừng quên hàng nào.'})}
const BDGUIDE=`<div class="ptg"><h2>Kiểm đếm và biểu đồ tranh</h2><h3>1. Kiểm đếm bằng vạch</h3><p>Mỗi lần đếm một vật, gạch một vạch. Vạch thứ 5 gạch chéo để dễ đếm.</p>${svgVach(13)}<div class="ptr">5 + 5 + 3 = <b>13</b></div>
<h3>2. Đọc biểu đồ tranh</h3>${svgBD([['🐶','con chó',5],['🐱','con mèo',7],['🐟','con cá',3]])}<div class="ptr">Hàng dài nhất → nhiều nhất: <b>con mèo</b></div><div class="ptr">Mèo nhiều hơn cá: 7 − 3 = <b>4</b></div><div class="ptr">Tất cả: 5 + 7 + 3 = <b>15 con vật</b></div>${hGo('bieudo')}`;

/* chắc chắn, có thể, không thể */
const KNM={'đỏ':'#e5484d','xanh':'#3a86ff','vàng':'#ffd21f'},KNO=['Chắc chắn','Có thể','Không thể'];
function svgHopB(L){return hSvg(112,`<path d="M60 14V104H240V14" fill="#fff7e0" stroke="#8a5a2b" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`+L.map((c,i)=>{const r=Math.floor(i/4);return `<circle cx="${87+(i%4)*42}" cy="${84-r*38}" r="16" fill="${KNM[c]}" stroke="#1d1a14" stroke-width="2"/>`}).join(''),'Hộp bóng')}
function khanangQ(){const t=RN(0,9),W={0:'Lúc nào cũng xảy ra thì là chắc chắn.',1:'Có khi xảy ra, có khi không thì là có thể.',2:'Không bao giờ xảy ra thì là không thể.'},H='Gợi ý: lúc nào cũng xảy ra là chắc chắn. Lúc có lúc không là có thể. Không bao giờ xảy ra là không thể.';
 if(t<8){const [a,b,c]=shuffle(Object.keys(KNM)),k=RN(0,2),n=RN(4,8);let L;if(k===0)L=Array(n).fill(a);else{const m=k===1?[a,Math.random()<.5?b:c]:Math.random()<.4?[b]:[b,c];L=shuffle(m.concat(Array(n-m.length).fill(0).map(()=>pk(m))))}
  const cnt=x=>L.filter(y=>y===x).length,Ls=[...new Set(L)].map(x=>`${cnt(x)} quả ${x}`).join(', ');
  return MQ(mT(`Nhắm mắt lấy một quả bóng trong hộp. Lấy được bóng màu ${a} là khả năng nào?`)+svgHopB(L),KNO[k],KNO.slice(),{why:`Trong hộp có ${Ls}. `+(k===0?`Quả nào cũng màu ${a}. `:k===1?`Có thể lấy trúng bóng ${a}, cũng có thể trúng màu khác. `:`Không có quả nào màu ${a}. `)+W[k],hint:H})}
 const E=pk([['Gieo một con xúc xắc, mặt trên có 7 chấm là khả năng nào?',2,'Xúc xắc chỉ có từ 1 đến 6 chấm. '],['Gieo một con xúc xắc, mặt trên có 6 chấm là khả năng nào?',1,'Mặt trên có thể là 1, 2, 3, 4, 5 hoặc 6 chấm. '],['Gieo một con xúc xắc, mặt trên có ít hơn 7 chấm là khả năng nào?',0,'Mặt nào cũng chỉ có từ 1 đến 6 chấm. ']]);
 return MQ(mT(E[0])+'<div class="qemoji">🎲</div>',KNO[E[1]],KNO.slice(),{why:E[2]+W[E[1]],hint:H})}
const KNGUIDE=`<div class="ptg"><h2>Chắc chắn, có thể, không thể</h2><p>Nhắm mắt lấy một quả bóng. Lấy được bóng <b>đỏ</b> là khả năng nào?</p>
${[[['đỏ','đỏ','đỏ','đỏ'],'Chắc chắn','quả nào cũng đỏ'],[['đỏ','xanh','vàng','đỏ'],'Có thể','có quả đỏ, có quả màu khác'],[['xanh','vàng','xanh','vàng'],'Không thể','không có quả đỏ nào']].map(x=>`<div class="ptr">${svgHopB(x[0])}<b>${x[1]}</b>: ${x[2]}</div>`).join('')}${hGo('khanang')}`;

/* cộng, trừ phạm vi 1000: nhớ không quá một lượt */
function nho(a,b,sub){let k=0,c=0;for(let i=0;i<3;i++){const x=a%10,y=b%10;a=Math.floor(a/10);b=Math.floor(b/10);c=sub?(x-y-c<0?1:0):(x+y+c>9?1:0);k+=c}return k}
function c1000Q(){const p=Math.random()<.5,w=Math.random()<.65?1:0;let a,b;do{a=p?RN(100,880):RN(200,999);b=p?RN(10,999-a):RN(10,a-100)}while(nho(a,b,!p)!==w);
 const r=p?a+b:a-b;return MQ(qx(a,p?'+':'−',b),r,optN(fmtN(r),shuffle([r+10,r-10,r+100,r-100,r+1,r-1]).filter(x=>x>0&&x<1000).map(fmtN)))}
const GUIDES={pt:PTGUIDE,kt:KTGUIDE,tuan:TUGUIDE,duong:DUONGGUIDE,tugiac:TGGUIDE,gk:GKGUIDE,demh:DHGUIDE,khoi:KHOIGUIDE,lien:LIENGUIDE,tengoi:TGOGUIDE,haidau:HDGUIDE,kg:KGGUIDE,tram:TRAMGUIDE,xep:XEPGUIDE,tien:TIENGUIDE,bieudo:BDGUIDE,khanang:KNGUIDE};
const MATH={
1:[
 {k:'c10',e:'➕',n:'Cộng trong phạm vi 10',g:()=>{const a=RN(0,9),b=RN(0,10-a);return MQ(qx(a,'+',b),a+b,nOpts(a+b,3))}},
 {k:'t10',e:'➖',n:'Trừ trong phạm vi 10',g:()=>{const a=RN(1,10),b=RN(0,a);return MQ(qx(a,'−',b),a-b,nOpts(a-b,3))}},
 {k:'dem',e:'🍎',n:'Đếm hình',g:()=>{const n=RN(3,10),em=pk(['🍎','⭐','🐟','🌸','🚗','🎈']);return MQ(`<div class="qtxt">Có bao nhiêu hình?</div><div class="qpics">${em.repeat(n)}</div>`,n,nOpts(n,2))}},
 {k:'c20k',e:'🧮',n:'Cộng, trừ phạm vi 20 (không nhớ)',g:()=>{if(Math.random()<.5){const a=RN(10,15),b=RN(1,19-a);return MQ(qx(a,'+',b),a+b,nOpts(a+b,3))}const a=RN(12,19),b=RN(1,a-10);return MQ(qx(a,'−',b),a-b,nOpts(a-b,3))}},
 {k:'c100k',e:'💯',n:'Cộng, trừ phạm vi 100 (không nhớ)',g:()=>{const at=RN(1,8),au=RN(0,8);if(Math.random()<.5){const bt=RN(0,9-at),bu=RN(0,9-au),a=at*10+au,b=bt*10+bu;return MQ(qx(a,'+',b),a+b,nOpts(a+b,10))}const bt=RN(0,at),bu=RN(0,au),a=at*10+au,b=bt*10+bu;return MQ(qx(a,'−',b),a-b,nOpts(a-b,10))}},
 {k:'ss100',e:'⚖️',n:'So sánh số đến 100',g:()=>{const a=RN(10,99),b=Math.random()<.2?a:RN(Math.max(10,a-12),Math.min(99,a+12));return MQ(`<div class="qbig">${a} ? ${b}</div>`,a>b?'>':a<b?'<':'=',['>','<','='])}},
 {k:'gio1',e:'🕐',n:'Xem giờ đúng',g:()=>{const h=RN(1,12),s=new Set([h]);while(s.size<4)s.add(RN(1,12));return MQ(`<div class="qtxt">Đồng hồ chỉ mấy giờ?</div>${clockSvg(h,0)}`,tLbl(h,0),shuffle([...s]).map(x=>tLbl(x,0)))}}],
2:[
 {k:'lien',e:'👣',n:'Số liền trước, số liền sau, tia số',guide:1,g:lienQ},
 {k:'tengoi',e:'🏷️',n:'Tên gọi trong phép tính: tổng, hiệu, tích, thương',guide:1,g:tengoiQ},
 {k:'c20',e:'➕',n:'Cộng qua 10 trong phạm vi 20',g:()=>{const a=RN(2,9),b=RN(Math.max(2,11-a),9);return MQ(qx(a,'+',b),a+b,nOpts(a+b,3))}},
 {k:'t20',e:'➖',n:'Trừ qua 10 trong phạm vi 20',g:()=>{const a=RN(11,18),b=RN(Math.max(a-9,a%10+1),9);return MQ(qx(a,'−',b),a-b,nOpts(a-b,3))}},
 {k:'haidau',e:'➰',n:'Tính có hai dấu cộng, trừ',guide:1,g:haidauQ},
 {k:'kg',e:'🏋️',n:'Ki-lô-gam và lít',guide:1,g:kgQ},
 {k:'c100',e:'🧮',n:'Cộng có nhớ trong phạm vi 100',g:()=>{let a,b;do{a=RN(11,79);const au=a%10;if(!au)continue;const bu=RN(10-au,9),bt=RN(0,Math.floor((100-a-bu)/10));b=bt*10+bu}while(!b||a+b>100);return MQ(qx(a,'+',b),a+b,nOpts(a+b,10))}},
 {k:'t100',e:'🧾',n:'Trừ có nhớ trong phạm vi 100',g:()=>{let a,b;do{a=RN(21,98);const au=a%10;if(au>8)continue;const bu=RN(au+1,9),bt=RN(0,Math.floor(a/10)-1);b=bt*10+bu}while(!b);return MQ(qx(a,'−',b),a-b,nOpts(a-b,10))}},
 {k:'duong',e:'📐',n:'Điểm, đoạn thẳng, đường thẳng, ba điểm thẳng hàng',guide:1,g:duongQ},
 {k:'tugiac',e:'🔷',n:'Nhận biết hình tứ giác',guide:1,g:tugiacQ},
 {k:'gk',e:'📈',n:'Đường gấp khúc và độ dài đường gấp khúc',guide:1,g:gkQ},
 {k:'demh',e:'🔺',n:'Đếm đoạn thẳng, đếm hình',guide:1,g:demhQ},
 {k:'nhan',e:'✖️',n:'Bảng nhân 2, bảng nhân 5',g:()=>{const m=pk([2,5]),n=RN(1,10);return MQ(qx(m,'×',n),m*n,nOpts(m*n,m))}},
 {k:'chia',e:'➗',n:'Bảng chia 2, bảng chia 5',g:()=>{const m=pk([2,5]),n=RN(1,10);return MQ(qx(m*n,':',m),n,nOpts(n,3))}},
 {k:'khoi',e:'⚽',n:'Khối trụ, khối cầu',guide:1,g:khoiQ},
 {k:'doc',e:'🔤',n:'Đọc, viết số có ba chữ số',g:()=>{const n=RN(100,999),h=Math.floor(n/100),t=Math.floor(n%100/10),u=n%10,s=new Set([n]);
  [h*100+u*10+t,t*100+h*10+u,h*100+t,h*100+u*10,u*100+t*10+h,h*100+(t+1)%10*10+u].forEach(x=>{if(s.size<4&&x>=100&&x<=999)s.add(x)});while(s.size<4)s.add(RN(100,999));
  return MQ(`<div class="qtxt">Số nào đọc là:</div><div class="qword">${viNum(n)}</div>`,n,shuffle([...s]).map(String))}},
 {k:'tram',e:'🧱',n:'Trăm, chục, đơn vị',guide:1,g:tramQ},
 {k:'ss',e:'⚖️',n:'So sánh số có ba chữ số',g:()=>{const a=RN(100,999),r=Math.random(),b=r<.2?a:r<.6?Math.floor(a/10)*10+RN(0,9):RN(Math.max(100,a-60),Math.min(999,a+60));return MQ(`<div class="qbig">${a} ? ${b}</div>`,a>b?'>':a<b?'<':'=',['>','<','='])}},
 {k:'xep',e:'📶',n:'Xếp thứ tự, số lớn nhất, số bé nhất',guide:1,g:xepQ},
 {k:'tim',e:'🔍',n:'Tìm số còn thiếu',g:()=>{const t=RN(0,2);if(t===0){const a=RN(5,60),b=RN(5,39);return MQ(`<div class="qbig">? + ${b} = ${a+b}</div>`,a,nOpts(a,6))}
  if(t===1){const a=RN(5,60),b=RN(5,39);return MQ(`<div class="qbig">${a} + ? = ${a+b}</div>`,b,nOpts(b,6))}const c=RN(5,50),b=RN(5,40);return MQ(`<div class="qbig">? − ${b} = ${c}</div>`,b+c,nOpts(b+c,6))}},
 {k:'gio',e:'🕒',n:'Xem đồng hồ',g:()=>{const h=RN(1,12),m=pk([0,15,30]),s=new Set([tLbl(h,m)]);while(s.size<4)s.add(tLbl(Math.random()<.5?h:RN(1,12),pk([0,15,30])));return MQ(`<div class="qtxt">Đồng hồ chỉ mấy giờ?</div>${clockSvg(h,m)}`,tLbl(h,m),shuffle([...s]))}},
 {k:'kt',e:'⏳',n:'Tính khoảng thời gian: đi hết mấy giờ?',guide:1,g:ktQ},
 {k:'tuan',e:'📅',n:'Tuần trước, tuần sau: ngày mấy, thứ mấy?',guide:1,g:tuQ},
 {k:'dv',e:'📏',n:'Đơn vị đo: cm, dm, m, km',g:()=>{const n=RN(2,9),t=pk([['1 dm','cm',10],[n+' dm','cm',n*10],['1 m','dm',10],['1 m','cm',100],[n+' m','dm',n*10],['1 km','m',1000],[n*10+' cm','dm',n]]);
  return MQ(`<div class="qbig">${t[0]} = ? ${t[1]}</div>`,t[2],oSet(t[2],[t[2]*10,t[2]/10,t[2]+n,t[2]+1]))}},
 {k:'tien',e:'💵',n:'Tiền Việt Nam',guide:1,g:tienQ},
 {k:'pt',e:'🤔',n:'Chọn phép tính cho bài toán có lời văn',guide:1,g:ptQ},
 {k:'loi',e:'📝',n:'Giải bài toán có lời văn',g:()=>{const A=pk(NAMES),B=pk(NAMES.filter(x=>x!==A)),t=RN(0,4);let q,a;
  if(t===0){const x=RN(12,60),y=RN(5,30);q=`${A} có ${x} bông hoa, ${B} có nhiều hơn ${A} ${y} bông hoa. Hỏi ${B} có bao nhiêu bông hoa?`;a=x+y}
  else if(t===1){const x=RN(30,90),y=RN(5,25);q=`Thùng thứ nhất có ${x} lít nước, thùng thứ hai ít hơn thùng thứ nhất ${y} lít. Hỏi thùng thứ hai có bao nhiêu lít nước?`;a=x-y}
  else if(t===2){const n=RN(3,10);q=`Mỗi con gà có 2 chân. Hỏi ${n} con gà có bao nhiêu chân?`;a=2*n}
  else if(t===3){const n=RN(2,10);q=`Có ${n*5} cái bánh chia đều vào 5 hộp. Hỏi mỗi hộp có mấy cái bánh?`;a=n}
  else{const x=RN(40,95),y=RN(8,35);q=`Một sợi dây dài ${x} cm, ${A} cắt đi ${y} cm. Hỏi sợi dây còn lại dài bao nhiêu xăng-ti-mét?`;a=x-y}
  return MQ(`<div class="qtxt story">${q}</div>`,a,nOpts(a,8))}},
 {k:'c1000',e:'🔢',n:'Cộng, trừ trong phạm vi 1000',g:c1000Q},
 {k:'bieudo',e:'📊',n:'Kiểm đếm, biểu đồ tranh',guide:1,g:bieudoQ},
 {k:'khanang',e:'🎱',n:'Chắc chắn, có thể, không thể',guide:1,g:khanangQ}],
3:[
 {k:'nhan39',e:'✖️',n:'Bảng nhân 3 đến 9',g:()=>{const m=RN(3,9),n=RN(1,10);return MQ(qx(m,'×',n),m*n,nOpts(m*n,m))}},
 {k:'chia39',e:'➗',n:'Bảng chia 3 đến 9',g:()=>{const m=RN(3,9),n=RN(1,10);return MQ(qx(m*n,':',m),n,nOpts(n,3))}},
 {k:'n21',e:'🧮',n:'Nhân số có hai chữ số với số có một chữ số',g:()=>{const a=RN(11,49),b=RN(2,5);return MQ(qx(a,'×',b),a*b,nOpts(a*b,12))}},
 {k:'chiadu',e:'🍬',n:'Phép chia có dư',g:()=>{const b=RN(3,9),q=RN(2,9),r=RN(1,b-1),a=b*q+r,s=new Set([q+' dư '+r]);while(s.size<4)s.add(RN(Math.max(1,q-1),q+1)+' dư '+RN(0,b));return MQ(qx(a,':',b),q+' dư '+r,shuffle([...s]))}},
 {k:'gap',e:'🔁',n:'Gấp lên, giảm đi một số lần',g:()=>{const n=RN(2,6),x=RN(2,9);return Math.random()<.5?MQ(`<div class="qtxt">Gấp ${x} lên ${n} lần được?</div>`,x*n,nOpts(x*n,4)):MQ(`<div class="qtxt">Giảm ${x*n} đi ${n} lần được?</div>`,x,nOpts(x,3))}},
 {k:'cv',e:'📐',n:'Chu vi hình chữ nhật, hình vuông',g:()=>{if(Math.random()<.5){const a=RN(3,20);return MQ(`<div class="qtxt">Hình vuông cạnh ${a} cm. Chu vi bằng bao nhiêu xăng-ti-mét?</div>`,4*a,nOpts(4*a,6))}const a=RN(5,20),b=RN(2,a-1);return MQ(`<div class="qtxt">Hình chữ nhật dài ${a} cm, rộng ${b} cm. Chu vi bằng bao nhiêu xăng-ti-mét?</div>`,2*(a+b),nOpts(2*(a+b),6))}},
 {k:'c10k',e:'🔢',n:'Cộng, trừ trong phạm vi 10 000',g:()=>{if(Math.random()<.5){const a=RN(1000,7999),b=RN(100,9999-a);return MQ(qx(fmtN(a),'+',fmtN(b)),a+b,nOpts(a+b,200))}const a=RN(2000,9999),b=RN(100,a-1000);return MQ(qx(fmtN(a),'−',fmtN(b)),a-b,nOpts(a-b,200))}},
 {k:'dv3',e:'⚖️',n:'Đơn vị: mm, g, kg, ml, l',g:()=>{const n=RN(2,9),t=pk([['1 cm','mm',10],[n+' cm','mm',n*10],['1 kg','g',1000],[n+' kg','g',n*1000],['1 l','ml',1000],[n+' l','ml',n*1000],['1 m','mm',1000]]);return MQ(`<div class="qbig">${t[0]} = ? ${t[1]}</div>`,t[2],oSet(t[2],[t[2]*10,t[2]/10,t[2]+n,t[2]*100]))}}],
4:[
 {k:'nhan2',e:'✖️',n:'Nhân với số có hai chữ số',g:()=>{const a=RN(12,99),b=RN(11,29);return MQ(qx(a,'×',b),a*b,nOpts(a*b,40))}},
 {k:'chia1',e:'➗',n:'Chia cho số có một chữ số',g:()=>{const b=RN(2,9),q=RN(102,999);return MQ(qx(fmtN(b*q),':',b),q,nOpts(q,15))}},
 {k:'tbc',e:'📊',n:'Tìm số trung bình cộng',g:()=>{const n=RN(3,4),m=RN(10,60),xs=[];let s=0;for(let i=0;i<n-1;i++){const v=m+RN(-8,8);xs.push(v);s+=v}xs.push(m*n-s);return MQ(`<div class="qtxt">Trung bình cộng của ${xs.join('; ')} là?</div>`,m,nOpts(m,5))}},
 {k:'pscm',e:'🍕',n:'Cộng, trừ phân số cùng mẫu',g:()=>{const d=RN(3,12),a=RN(1,d-1),b=RN(1,d-1),add=Math.random()<.5||a<b,r=add?a+b:a-b,f=x=>`<sup>${x}</sup>⁄<sub>${d}</sub>`;
  return MQ(`<div class="qbig">${f(a)} ${add?'+':'−'} ${f(b)} = ?</div>`,r+'/'+d,oSet(r+'/'+d,[(r+1)+'/'+d,r>1?(r-1)+'/'+d:'',(add?Math.abs(a-b):a+b)+'/'+d,r+'/'+(d*2)].filter(Boolean)))}},
 {k:'ssps',e:'⚖️',n:'So sánh phân số',g:()=>{const d=RN(3,12),a=RN(1,d),b=RN(1,d),f=x=>`<sup>${x}</sup>⁄<sub>${d}</sub>`;return MQ(`<div class="qbig">${f(a)} ? ${f(b)}</div>`,a>b?'>':a<b?'<':'=',['>','<','='])}},
 {k:'dv4',e:'🏋️',n:'Đơn vị: yến, tạ, tấn, giây, thế kỉ',g:()=>{const n=RN(2,9),t=pk([['1 yến','kg',10],['1 tạ','kg',100],['1 tấn','kg',1000],[n+' tạ','kg',n*100],[n+' tấn','tạ',n*10],['1 phút','giây',60],[n+' phút','giây',n*60],['1 thế kỉ','năm',100]]);return MQ(`<div class="qbig">${t[0]} = ? ${t[1]}</div>`,t[2],oSet(t[2],[t[2]*10,t[2]/10,t[2]+n*10,t[2]+10]))}},
 {k:'tron',e:'🎯',n:'Làm tròn số đến hàng trăm nghìn',g:()=>{const n=RN(100000,9999999),r=Math.round(n/100000)*100000;return MQ(`<div class="qtxt">Làm tròn ${fmtN(n)} đến hàng trăm nghìn</div>`,r,oSet(r,[r+100000,r-100000,Math.round(n/10000)*10000,r+1000000]))}}],
5:[
 {k:'stp',e:'🔢',n:'Cộng, trừ số thập phân',g:()=>{const a=RN(10,999)/10,b=RN(10,999)/100;return Math.random()<.5?MQ(qx(fmtN(a),'+',fmtN(b)),fmtN(a+b),nOpts(Math.round((a+b)*100)/100,9,10)):MQ(qx(fmtN(a+b),'−',fmtN(b)),fmtN(a),nOpts(a,9,10))}},
 {k:'stp10',e:'🔟',n:'Nhân, chia số thập phân với 10, 100',g:()=>{const a=RN(11,9999)/100,m=pk([10,100]);return Math.random()<.5?MQ(qx(fmtN(a),'×',m),a*m,oSet(a*m,[a*m/10,a*m*10,a/m])):MQ(qx(fmtN(a),':',m),a/m,oSet(a/m,[a/m/10,a/m*10,a*m]))}},
 {k:'pt',e:'💯',n:'Tỉ số phần trăm',g:()=>{const p=pk([10,20,25,50,75]),b=RN(2,20)*20;return MQ(`<div class="qtxt">${p}% của ${b} là bao nhiêu?</div>`,b*p/100,nOpts(b*p/100,8))}},
 {k:'dttg',e:'🔺',n:'Diện tích hình tam giác',g:()=>{const a=RN(2,20)*2,h=RN(3,15);return MQ(`<div class="qtxt">Tam giác có đáy ${a} cm, chiều cao ${h} cm. Diện tích bằng bao nhiêu xăng-ti-mét vuông?</div>`,a*h/2,nOpts(a*h/2,10))}},
 {k:'vt',e:'🚗',n:'Vận tốc, quãng đường, thời gian',g:()=>{const v=RN(3,12)*5,t=RN(2,5);return Math.random()<.5?MQ(`<div class="qtxt">Một ô tô đi với vận tốc ${v} km/giờ trong ${t} giờ. Ô tô đi được bao nhiêu ki-lô-mét?</div>`,v*t,nOpts(v*t,15)):MQ(`<div class="qtxt">Quãng đường ${v*t} km, đi hết ${t} giờ. Vận tốc là bao nhiêu km/giờ?</div>`,v,nOpts(v,8))}},
 {k:'dv5',e:'📦',n:'Đơn vị diện tích, thể tích',g:()=>{const n=RN(2,9),t=pk([['1 m²','dm²',100],[n+' m²','dm²',n*100],['1 dm²','cm²',100],['1 ha','m²',10000],['1 m³','dm³',1000],['1 dm³','cm³',1000],[n+' dm³','cm³',n*1000]]);return MQ(`<div class="qbig">${t[0]} = ? ${t[1]}</div>`,t[2],oSet(t[2],[t[2]*10,t[2]/10,t[2]*100,t[2]+n]))}}]};

/* ----- Tiếng Anh ----- */
function enSay(w){playClip('en/'+enSlug(w)+'.mp3').catch(()=>{try{const u=new SpeechSynthesisUtterance(w);u.lang='en-US';u.rate=.8;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}})}
function enQ(T){const W=T.w,w=pk(W),others=shuffle(W.filter(x=>x!==w&&x[1]!==w[1])).slice(0,3),all=shuffle([w].concat(others)),t=RN(0,2);
 if(t===0)return {q:`<div class="qtxt">Nghe và chọn hình đúng</div><button class="qsay" data-en="${esc(w[0])}" aria-label="Nghe lại">🔊</button>`,a:w[1],o:all.map(x=>x[1]),pic:true,en:w[0],auto:true};
 if(t===1)return {q:`<div class="qtxt">Đây là gì?</div><div class="qemoji">${w[1]}</div>`,a:w[0],o:all.map(x=>x[0]),en:w[0]};
 return {q:`<div class="qtxt">“${esc(w[2])}” trong tiếng Anh là?</div>`,a:w[0],o:all.map(x=>x[0]),en:w[0]}}

/* ----- lớp phủ làm bài ----- */
const QZ={tok:0};
function qzOpen(title,body){$('#qzT').textContent=title;$('#qzP').textContent='';$('#qzB').innerHTML=body||'';$('#qz').hidden=false;document.body.classList.add('qzon');$('#qz').scrollTop=0}
function qzClose(){$('#qz').hidden=true;document.body.classList.remove('qzon');QZ.tok=(QZ.tok||0)+1;AEL.onended=null;try{AEL.pause()}catch(e){}thRender()}
/* đọc to đề Toán lớp 1, 2 */
const MU={kg:'ki-lô-gam',l:'lít',km:'ki-lô-mét',dm:'đề-xi-mét',cm:'xăng-ti-mét',m:'mét'};
function mSay(q){const d=document.createElement('div');d.innerHTML=q.q;const big=d.querySelector('.qbig'),tx=d.querySelector('.qtxt'),w=d.querySelector('.qword');let s='';
 if(tx)s+=tx.textContent.trim()+' ';if(w)s+=q.a;
 if(big){const b=big.textContent.trim();if(/^\d+ \? \d+$/.test(b)){const m=b.split(' ? ');s+='So sánh '+m[0]+' và '+m[1]}
  else s+=b.replace(/\s*=\s*\?\s*$/,' bằng mấy').replace(/\?/g,'mấy').replace(/=/g,' bằng ').replace(/\+/g,' cộng ').replace(/−/g,' trừ ').replace(/×/g,' nhân ').replace(/:/g,' chia ')}
 return s.replace(/(^|[\d\s])(kg|km|dm|cm|m|l)(?=[\s,.?]|$)/g,(x,p,u)=>p+MU[u]).replace(/\s+/g,' ').trim()}
function mHash(t){let h=5381;for(let i=0;i<t.length;i++)h=(h*33+t.charCodeAt(i))>>>0;return h.toString(36)}
function mSeg(t){const L=[];t.split(/(\d+)/).forEach(x=>{if(/^\d+$/.test(x)){L.push('so/'+(+x)+'.mp3');return}
 x.split(/(Lan|Minh|Hoa|Nam|Mai|Bình|Linh|An)(?=[\s,.?]|$)/).forEach(y=>{y=y.trim().replace(/^[,.]\s*/,'');if(/\p{L}/u.test(y))L.push('mt/'+mHash(y)+'.mp3')})});return L}
function mSegT(t){const L=[];t.split(/(\d+)/).forEach(x=>{if(/^\d+$/.test(x)){L.push(['so/'+(+x)+'.mp3',x]);return}
 x.split(/(Lan|Minh|Hoa|Nam|Mai|Bình|Linh|An)(?=[\s,.?]|$)/).forEach(y=>{y=y.trim().replace(/^[,.]\s*/,'');if(/\p{L}/u.test(y))L.push(['mt/'+mHash(y)+'.mp3',y])})});return L}
function mPlay(q){const tok=++QZ.tok,L=mSeg(mSay(q));let i=0;const go=()=>{if(QZ.tok!==tok||i>=L.length){if(QZ.tok===tok)AEL.onended=null;return}const f=L[i++];AEL.onended=()=>setTimeout(go,40);const p=playClip(f);if(p&&p.catch)p.catch(()=>{AEL.onended=null;setTimeout(go,40)})};go()}
function quiz(title,key,gen,n,rev){Object.assign(QZ,{title,key,gen,i:0,ok:0,n:n||10,lock:false,wrong:[],revOf:rev||null,read:/^(toan\.[12]|tv\.2)\./.test(key||rev||'')});QZ.tok=(QZ.tok||0)+1;qzOpen(title);qzNext()}
function qzNext(){$('#qz').scrollTop=0;if(QZ.i>=QZ.n)return qzEnd();let q;for(let t=0;t<20;t++){q=QZ.gen();if(!QZ.last||q.q!==QZ.last)break}QZ.last=q.q;QZ.cur=q;QZ.lock=false;
 $('#qzP').innerHTML=`Câu ${QZ.i+1}/${QZ.n} · ⭐ ${QZ.ok}`;
 $('#qzB').innerHTML=`<div class="qcard${QZ.read?' rd2':''}">${QZ.read?'<button class="qsay" id="qzSay" aria-label="Nghe đề">🔊</button>':''}${q.q}</div><div class="qopts${q.pic?' pic':''}${q.o.length===3?' three':''}">${q.o.map(o=>`<button data-qo="${esc(o)}">${esc(o)}</button>`).join('')}</div><div class="qhint" aria-live="polite"></div><div class="qbarp"><i style="width:${QZ.i*10}%"></i></div>`;
 if(q.auto)setTimeout(()=>enSay(q.en),250);if(QZ.read){const tk=QZ.tok;setTimeout(()=>{if(QZ.tok===tk&&QZ.cur===q)mPlay(q)},350)}}
function qzAns(b){if(QZ.lock||b.classList.contains('bad'))return;if(QZ.read){QZ.tok++;AEL.onended=null}const q=QZ.cur,ok=b.dataset.qo===q.a;b.classList.add(ok?'ok':'bad');
 if(!ok){q.miss=(q.miss||0)+1;chime(false);if(q.miss===1)QZ.wrong.push(q);
  if(q.miss>=2){QZ.lock=true;$('#qzB').querySelectorAll('[data-qo]').forEach(x=>{if(x.dataset.qo===q.a)x.classList.add('ok')});qzWhy(q);QZ.i++;q.why?qzWait():setTimeout(qzNext,2200)}
  else{const h=$('#qzB .qhint');if(h)h.textContent=(q.hb&&q.hb[b.dataset.qo])||q.hint||'Chưa đúng, bé thử lại nhé!';if(h)h.scrollIntoView({block:'nearest'});say('Chưa đúng, thử lại nhé')}return}
 QZ.lock=true;if(!q.miss)QZ.ok++;chime(true);setTimeout(()=>{if(q.en)enSay(q.en);else say('Giỏi quá!')},350);QZ.i++;if(q.why){qzWhy(q);qzWait()}else setTimeout(qzNext,1400)}
function qzWhy(q){tvShow(q);const h=$('#qzB .qhint');if(h&&q.why){h.classList.add('why');h.innerHTML='💡 '+esc(q.why)+(q.whyH||'')}}
function qzWait(){const h=$('#qzB .qhint');if(h)h.insertAdjacentHTML('afterend','<button class="btn qnext" id="qzNx">Câu tiếp theo ›</button>')}
function qzReview(){const L=QZ.wrong.map(q=>Object.assign({},q,{miss:0,o:shuffle(q.o.slice())}));let j=0;const k=QZ.key;quiz('Ôn lại câu sai',null,()=>L[j++%L.length],L.length,k);}
function qzEnd(){if(!QZ.key){const all=QZ.ok===QZ.n;$('#qzP').textContent='';$('#qzB').innerHTML=`<div class="qend"><div class="qstars">${all?'🌟':'💪'}</div><h2>${all?'Bé đã sửa hết câu sai!':'Gần được rồi!'}</h2><p>Đúng ${QZ.ok}/${QZ.n} câu ôn lại</p><div class="qendb">${QZ.wrong.length?'<button class="btn" id="qzRev">🔁 Ôn tiếp '+QZ.wrong.length+' câu</button>':''}<button class="btn ghost" id="qzDone">Xong</button></div></div>`;if(all){chime(true);say('Giỏi quá!')}return}
 const st=QZ.ok>=9?3:QZ.ok>=7?2:QZ.ok>=5?1:0;if(st>(H[QZ.key]||0)){H[QZ.key]=st;hSave()}const sj=QZ.key.split('.')[0];dayMark(sj);const earn=QZ.ok?petEarn(QZ.ok+st*2,sj==='en'?'Tiếng Anh':sj==='tv'?'Tiếng Việt':'Toán',null,0,st>=2):0;
 $('#qzP').textContent='';$('#qzB').innerHTML=`<div class="qend"><div class="qstars">${'⭐'.repeat(st)||'💪'}</div><h2>${st===3?'Xuất sắc!':st===2?'Giỏi lắm!':st===1?'Khá lắm!':'Cố lên nào!'}</h2><p>Đúng ${QZ.ok}/${QZ.n} câu${earn?` · <b>+${earn} 🪙</b>`:''}</p>${PT.sp&&earn?`<p><a href="#thu-cung" id="qzPet">${ptEmoji()} Cho ${esc(PT.name)} ăn</a></p>`:''}
 ${QZ.wrong.length?`<div class="qrev"><b>Câu bé làm sai, đáp án đúng:</b>${QZ.wrong.slice(0,10).map(q=>`<div><span>${q.q}</span><i>${esc(q.a)}</i></div>`).join('')}</div>`:''}
 <div class="qendb">${QZ.wrong.length?'<button class="btn" id="qzRev">🔁 Ôn lại '+QZ.wrong.length+' câu sai</button>':''}<button class="btn${QZ.wrong.length?' ghost':''}" id="qzAgain">Làm lại</button><button class="btn ghost" id="qzDone">Xong</button></div></div>`;if(st)chime(true)}
function flash(T){qzOpen(T.e+' '+T.n,`<div class="fctop"><button class="btn" id="fcAll">▶ Nghe tất cả</button><button class="btn ghost" data-enq="${T.k}">✏️ Luyện tập</button></div><div class="fcs">${T.w.map(w=>`<button class="fc" data-en="${esc(w[0])}"><span class="fe">${w[1]}</span><b>${esc(w[0])}</b><small>${esc(w[2])}</small></button>`).join('')}</div>`)}
function fcAll(){const tok=QZ.tok,bs=[...$('#qzB').querySelectorAll('.fc')];let i=0;const go=()=>{if(QZ.tok!==tok||i>=bs.length){bs.forEach(b=>b.classList.remove('on'));AEL.onended=null;return}
 bs.forEach(b=>b.classList.remove('on'));const b=bs[i++];b.classList.add('on');b.scrollIntoView({block:'nearest',behavior:'smooth'});AEL.onended=()=>setTimeout(go,500);enSay(b.dataset.en)};go()}
/* ----- truyện, đồng dao ----- */
function readOpen(it,rh){H['tr.'+it.k]=1;hSave();setTimeout(()=>{petEarn(3,rh?'Đồng dao':'Truyện','tr'+it.k,0);dayMark('tr')},1500);qzOpen(it.e+' '+it.n,`<div class="rd${rh?' rh':''}"><div class="rdtop"><span class="rde">${it.e}</span><h2>${esc(it.n)}</h2><button class="btn" id="rdPlay">▶ Nghe ${rh?'đồng dao':'kể chuyện'}</button></div>
 ${it.p.map((p,i)=>`<p data-rp="${i}">${esc(p)}</p>`).join('')}<p class="mut rdh">Chạm vào một đoạn để nghe lại đoạn đó.</p></div>`);QZ.rd=it;QZ.tok++}
function readPlay(from){const it=QZ.rd,tok=++QZ.tok,ps=[...$('#qzB').querySelectorAll('[data-rp]')];let i=from==null?-1:from;$('#rdPlay').textContent='⏸ Dừng';$('#rdPlay').dataset.on='1';
 const stop=()=>{ps.forEach(p=>p.classList.remove('on'));const b=$('#rdPlay');if(b){b.textContent='▶ Nghe lại';delete b.dataset.on}AEL.onended=null};
 const go=()=>{if(QZ.tok!==tok)return;if(i>=it.p.length)return stop();ps.forEach(p=>p.classList.remove('on'));
  const f=i<0?`tr/${it.k}-t.mp3`:`tr/${it.k}-${i}.mp3`,txt=i<0?it.n:it.p[i];if(i>=0){ps[i].classList.add('on');ps[i].scrollIntoView({block:'center',behavior:'smooth'})}
  i++;AEL.onended=()=>setTimeout(go,i===0||it.rh?250:450);playClip(f).catch(()=>{AEL.onended=null;sayDev(txt);setTimeout(go,Math.max(2500,txt.length*90))})};go()}
let trTab='tr';
function trCards(){const L=trTab==='tr'?STORIES:RHYMES;return L.map(it=>`<button class="trc${H['tr.'+it.k]?' seen':''}" data-tr="${it.k}"><span class="fe">${it.e}</span><b>${esc(it.n)}</b><small>${trTab==='tr'?it.p.length+' đoạn':it.p.length+' câu'}${H['tr.'+it.k]?' · đã nghe':''}</small></button>`).join('')}
/* ----- các màn hình ----- */
let thG=KID.grade||2;
function nextSkill(g){return MATH[g].find(x=>(H['toan.'+g+'.'+x.k]||0)<2)||MATH[g].find(x=>(H['toan.'+g+'.'+x.k]||0)<3)||MATH[g][new Date().getDate()%MATH[g].length]}
const stars=n=>'<span class="st">'+'★'.repeat(n||0)+'<i>'+'★'.repeat(3-(n||0))+'</i></span>';
function dayPick(list,key){const d=new Date(),seed=d.getFullYear()*400+d.getMonth()*31+d.getDate();const todo=list.filter(x=>(H[key(x)]||0)<3);const l=todo.length?todo:list;return l[seed%l.length]}
function thRender(){
 $('#toanG').innerHTML=[1,2,3,4,5].map(g=>`<button data-tg="${g}"${g===thG?' class="on"':''}>Lớp ${g}</button>`).join('');
 const nx=nextSkill(thG);$('#toanList').innerHTML=MATH[thG].map(m=>`<div class="sk${m===nx?' nx':''}">${m===nx?'<em class="nxb">👉 Bài tiếp theo</em>':''}<span class="fe">${m.e}</span><div><b>${esc(m.n)}</b>${stars(H['toan.'+thG+'.'+m.k])}${m.guide?`<button class="lnk" data-mg="${m.k}">📘 Xem cách làm</button>`:''}</div><button class="btn" data-mq="${thG}.${m.k}">Làm bài</button></div>`).join('');
 tvRender();$('#enList').innerHTML=ENT.map(T=>`<div class="sk"><span class="fe">${T.e}</span><div><b>${esc(T.n)}</b><small class="mut">${T.w.length} từ</small>${stars(H['en.'+T.k])}</div><div class="skb"><button class="btn ghost" data-fc="${T.k}">🃏 Thẻ từ</button><button class="btn" data-enq="${T.k}">✏️ Luyện</button></div></div>`).join('');
 $('#trTabs').innerHTML=[['tr','📖 Truyện kể'],['dd','🎵 Đồng dao']].map(([k,n])=>`<button data-trt="${k}"${k===trTab?' class="on"':''}>${n}</button>`).join('');
 $('#trList').innerHTML=trCards();
 if(!KTH)return;
 const g=KID.grade||2,m=nextSkill(g),T=dayPick(ENT,x=>'en.'+x.k),st=dayPick(STORIES.concat(RHYMES),x=>'tr.'+x.k);
 let tot=0;for(const k in H)if(/^(toan|tv|en)\./.test(k))tot+=H[k];
 $('#thHi').innerHTML=`${avHtml(KID)} Chào ${esc(KID.name||'bé')}!`;$('#thSub').textContent=`Lớp ${g} · Đã có ${tot} ⭐`;
 $('#thToday').innerHTML=`<a class="thc" href="#thu-cung" style="--c:#9b5de5;text-decoration:none;color:inherit"><span class="fe">${PT.sp?ptEmoji():'🥚'}</span><small>Thú cưng</small><b>${PT.sp?esc(PT.name)+' · '+PT.coin+' 🪙':'Nhận nuôi một bạn thú cưng'}</b><span class="mut">${PT.sp?(PT.food<30?'Đang đói, học bài để mua đồ ăn nhé!':PT.joy<30?'Đang buồn, chơi với bạn ấy nhé!':'Học bài để có xu nuôi bạn ấy'):'Học bài được xu để nuôi'}</span><span class="btn ghost">Thăm ${PT.sp?'bạn ấy':'ngay'}</span></a>
 <div class="thc" style="--c:#3a86ff"><span class="fe">🔢</span><small>Bài Toán tiếp theo</small><b>${esc(m.n)}</b>${stars(H['toan.'+g+'.'+m.k])}<button class="btn" data-mq="${g}.${m.k}">Làm 10 câu</button></div>
 <div class="thc" style="--c:#e8457c"><span class="fe">${T.e}</span><small>Tiếng Anh hôm nay</small><b>${esc(T.n)}</b>${stars(H['en.'+T.k])}<div class="skb"><button class="btn ghost" data-fc="${T.k}">🃏 Thẻ từ</button><button class="btn" data-enq="${T.k}">✏️ Luyện</button></div></div>
 <div class="thc" style="--c:#2bb673"><span class="fe">${st.e}</span><small>${RHYMES.includes(st)?'Đồng dao':'Truyện'} hôm nay</small><b>${esc(st.n)}</b><button class="btn" data-tr="${st.k}">▶ Nghe</button></div>
 <a class="thc" href="#video" style="--c:#f2a900;text-decoration:none;color:inherit"><span class="fe">🎬</span><small>Xem</small><b>Video học Toán, Tiếng Anh, Khoa học</b><span class="btn ghost">Mở video</span></a>`;tvHome(g)}
document.addEventListener('click',e=>{const t=e.target;let b;
 if(b=t.closest('[data-tg]')){thG=+b.dataset.tg;thRender();return}
 if(b=t.closest('[data-mq]')){const [g,k]=b.dataset.mq.split('.'),m=MATH[g].find(x=>x.k===k);if(m.guide&&!H['toan.'+g+'.'+k]&&!H['seen.g'+k]){H['seen.g'+k]=1;hSave();qzOpen('📘 Cách làm',GUIDES[k]);return}quiz('Toán lớp '+g+' · '+m.n,'toan.'+g+'.'+k,m.g);return}
 if(b=t.closest('[data-enq]')){const T=ENT.find(x=>x.k===b.dataset.enq);quiz('Tiếng Anh · '+T.n,'en.'+T.k,()=>enQ(T));return}
 if(b=t.closest('[data-fc]')){flash(ENT.find(x=>x.k===b.dataset.fc));return}
 if(b=t.closest('[data-qo]')){qzAns(b);return}
 if(b=t.closest('[data-en]')){enSay(b.dataset.en);return}
 if(t.closest('#fcAll')){fcAll();return}
 if(b=t.closest('[data-trt]')){trTab=b.dataset.trt;thRender();return}
 if(b=t.closest('[data-tr]')){const k=b.dataset.tr,it=STORIES.find(x=>x.k===k)||RHYMES.find(x=>x.k===k);it.rh=RHYMES.includes(it);readOpen(it,it.rh);return}
 if(b=t.closest('#rdPlay')){if(b.dataset.on){QZ.tok++;try{AEL.pause()}catch(x){}AEL.onended=null;b.textContent='▶ Nghe tiếp';delete b.dataset.on;$('#qzB').querySelectorAll('[data-rp]').forEach(p=>p.classList.remove('on'))}else readPlay();return}
 if(b=t.closest('[data-rp]')){readPlay(+b.dataset.rp);return}
 if(t.closest('#qzRev')){qzReview();return}
 if(t.closest('#qzNx')){qzNext();return}
 if(b=t.closest('[data-mqgo]')){const [g,k]=b.dataset.mqgo.split('.'),m=MATH[g].find(x=>x.k===k);quiz('Toán lớp '+g+' · '+m.n,'toan.'+g+'.'+k,m.g);return}
 if(b=t.closest('[data-mg]')){qzOpen('📘 Cách làm',GUIDES[b.dataset.mg]);return}
 if(t.closest('#qzSay')){mPlay(QZ.cur);return}
 if(t.closest('#qzAgain')){quiz(QZ.title,QZ.key,QZ.gen);return}
 if(t.closest('#qzX,#qzDone,#qzPet')){qzClose();return}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#qz').hidden)qzClose()});
let kwSk='';try{kwSk=localStorage.getItem('be-kw-skip')||''}catch(x){}
if(KR.list.length===1&&!KID.name&&!KID.birth&&!kwSk)setTimeout(()=>kwOpen('first'),300);
pfSync();kidsRender();window.__th={mSay,mSegT,QZ,MATH,TV2,enQ,ENT};
