/* ---------- thói quen, cảm xúc, hành trình tuần, đổi quà, tổng quan tuần ---------- */
document.body.appendChild($('#pinDlg'));
const parentGate=f=>{if(unlocked)f();else{pinThen=f;pinDlg()}};
const HAB=KTH?[['rang','🪥','Đánh răng sáng, tối'],['sach','📚','Đọc sách 15 phút'],['bai','✏️','Soạn sách vở, cặp'],['nha','🧹','Giúp việc nhà'],['ngu','😴','Đi ngủ đúng giờ']]
 :[['rang','🪥','Đánh răng'],['tay','🧼','Rửa tay trước khi ăn'],['dochoi','🧸','Cất đồ chơi'],['an','🥦','Ăn hết suất, ăn rau'],['ngu','😴','Đi ngủ đúng giờ']];
const MOODS=[['😄','Rất vui'],['🙂','Vui'],['😐','Bình thường'],['😢','Buồn'],['😠','Tức giận']];
function weekDays(off){const n=new Date();const d0=new Date(n.getFullYear(),n.getMonth(),n.getDate()-((n.getDay()+6)%7)-7*(off||0));return Array.from({length:7},(_,i)=>ymd(new Date(d0.getFullYear(),d0.getMonth(),d0.getDate()+i)))}
const WDN=['T2','T3','T4','T5','T6','T7','CN'];
function habRender(){const td=today(),h=H['hab.'+td]||{},m=H['mood.'+td];
 document.querySelectorAll('.habbox').forEach(el=>{el.innerHTML=`<div class="mh"><b>🌱 Thói quen tốt hôm nay</b><span>${HAB.filter(x=>h[x[0]]).length}/${HAB.length}</span></div>
  <div class="habs">${HAB.map(x=>`<button class="hab${h[x[0]]?' ok':''}" data-hab="${x[0]}" aria-pressed="${h[x[0]]?'true':'false'}"><span>${h[x[0]]?'✅':x[1]}</span>${esc(x[2])}</button>`).join('')}</div>
  <div class="mh" style="margin-top:6px"><b>💭 Hôm nay con thấy thế nào?</b></div><div class="moods">${MOODS.map((x,i)=>`<button data-mood="${i}"${m===i?' class="on"':''} aria-label="${x[1]}"><span>${x[0]}</span><small>${x[1]}</small></button>`).join('')}</div>`})}
function journey(){const d=weekDays(0),td=today();return `<div class="jw">${d.map((x,i)=>{const r=H['day.'+x]||{},n=MISS.filter(m=>r[m[0]]).length;return `<div class="jd${x===td?' now':''}${x>td?' fut':''}"><i class="jc j${n}">${n===MISS.length?'⭐':n?n:''}</i><small>${WDN[i]}</small></div>`}).join('')}</div>`}
const _rM=renderMiss;renderMiss=function(){_rM();document.querySelectorAll('.miss').forEach(el=>{if(!el.querySelector('.jw'))el.insertAdjacentHTML('beforeend','<div class="jwrap"></div>');el.querySelector('.jwrap').innerHTML='<b class="jt">🚀 Hành trình tuần này</b>'+journey()})};
{const box=document.createElement('div');box.className='habbox';$('.miss').insertAdjacentElement('afterend',box);habRender();renderMiss()}
document.addEventListener('click',e=>{const t=e.target;let b;
 if(b=t.closest('[data-hab]')){const td=today(),k='hab.'+td,h=H[k]||{};h[b.dataset.hab]=h[b.dataset.hab]?0:1;H[k]=h;hSave();if(h[b.dataset.hab]){chime(true);petEarn(2,'Thói quen tốt','h'+b.dataset.hab,0)}habRender();return}
 if(b=t.closest('[data-mood]')){H['mood.'+today()]=+b.dataset.mood;hSave();habRender();chime(true);return}});
/* dọn dữ liệu ngày cũ hơn 60 ngày */
{const lim=ymd(new Date(Date.now()-60*864e5));let ch=0;for(const k in H)if(/^(day|hab|mood)\.\d{4}/.test(k)&&k.slice(k.indexOf('.')+1)<lim){delete H[k];ch=1}if(ch)hSave()}

/* ----- đổi quà thật ----- */
const RWD_DEF=[['🍿','15 phút xem hoạt hình',30],['🍕','Được chọn món ăn tối',50],['🎲','Chơi trò chơi cùng bố mẹ',40],['🏞️','Đi chơi công viên',100],['🧸','Một món đồ chơi nhỏ',200]];
function rwdList(){return PT.rwd||RWD_DEF}
function rwdHtml(){const L=rwdList();return `<div class="rwds">${L.map((r,i)=>`<div class="rwd"><span class="fe">${esc(r[0])}</span><div><b>${esc(r[1])}</b><small>${r[2]} 🪙</small></div><button class="btn" data-rwd="${i}"${PT.coin<r[2]?' disabled':''}>${PT.coin<r[2]?'Còn thiếu '+(r[2]-PT.coin):'Đổi'}</button></div>`).join('')}</div>
 <p class="mut">Bé đổi quà thì bố mẹ nhập mã PIN để xác nhận, rồi thực hiện lời hứa nhé.</p><button class="btn ghost" id="rwdEdit">✏️ Bố mẹ sửa danh sách quà</button>
 ${(PT.redeem||[]).length?`<b>Quà đã đổi</b><ul class="plog">${PT.redeem.slice(0,10).map(r=>`<li>${new Date(r[0]).toLocaleDateString('vi-VN')} · ${esc(r[1])} · −${r[2]} 🪙</li>`).join('')}</ul>`:''}`}
function rwdEditor(){const L=rwdList();$('#petBox').querySelector('.ptab-body').innerHTML=`<div class="rwded">${L.map((r,i)=>`<div class="rwdrow"><input value="${esc(r[0])}" maxlength="4" data-re="${i}.0" aria-label="Hình"><input value="${esc(r[1])}" maxlength="40" data-re="${i}.1" aria-label="Tên quà"><input type="number" min="1" max="9999" value="${r[2]}" data-re="${i}.2" aria-label="Số xu"><button class="btn ghost" data-rdel="${i}" aria-label="Xoá">✕</button></div>`).join('')}
 <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn ghost" id="rwdAdd">➕ Thêm quà</button><button class="btn" id="rwdSave">Lưu</button><button class="btn ghost" id="rwdReset">Dùng mẫu</button></div></div>`}
function rwdRead(){const L=[];document.querySelectorAll('.rwdrow').forEach(r=>{const v=[...r.querySelectorAll('input')].map(x=>x.value.trim());if(v[1])L.push([v[0]||'🎁',v[1],Math.max(1,+v[2]||10)])});return L}
document.addEventListener('click',e=>{const t=e.target;let b;
 if(b=t.closest('[data-rwd]')){const r=rwdList()[+b.dataset.rwd];if(!r||PT.coin<r[2])return;parentGate(()=>{PT.coin-=r[2];PT.redeem=[[Date.now(),r[0]+' '+r[1],r[2]]].concat(PT.redeem||[]).slice(0,50);PT.log.unshift([Date.now(),'Đổi quà: '+r[1],-r[2]]);ptSave();chime(true);ptToast(`🎁 Đã đổi: <b>${esc(r[1])}</b>`);petRender()});return}
 if(t.closest('#rwdEdit')){parentGate(rwdEditor);return}
 if(t.closest('#rwdAdd')){const L=rwdRead();L.push(['🎁','',20]);PT.rwd=L;rwdEditor();return}
 if(b=t.closest('[data-rdel]')){const L=rwdRead();L.splice(+b.dataset.rdel,1);PT.rwd=L;rwdEditor();return}
 if(t.closest('#rwdSave')){PT.rwd=rwdRead();ptSave();petRender();return}
 if(t.closest('#rwdReset')){delete PT.rwd;ptSave();rwdEditor();return}});

/* ----- tổng quan tuần cho bố mẹ ----- */
function kidData(k){const sfx=k.id==='k1'?'':'@'+k.id;let h={},p={};try{h=JSON.parse(localStorage.getItem('be-lon-moi-ngay-hoc-v1'+sfx)||'{}')||{}}catch(e){}try{p=JSON.parse(localStorage.getItem('be-pet'+sfx)||'{}')||{}}catch(e){}return {h,p}}
function ring(v,c,lbl){const r=26,C=2*Math.PI*r;return `<div class="ring"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="${r}" fill="none" stroke="#ece3c8" stroke-width="8"/><circle cx="32" cy="32" r="${r}" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${(C*v/100).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 32 32)"/><text x="32" y="37" text-anchor="middle" font-size="15" font-weight="800">${Math.round(v)}%</text></svg><small>${lbl}</small></div>`}
function renderWeek(){const days=weekDays(0),past=days.filter(d=>d<=today()).length||1;
 $('#wkBox').innerHTML=KR.list.map(k=>{const {h,p}=kidData(k),th=k.lv==='th',nm=3,nh=5;let mi=0,hb=0,act=0;const moods=[];
  days.forEach(d=>{const r=h['day.'+d]||{};mi+=Object.values(r).filter(Boolean).length;const hh=h['hab.'+d]||{};hb+=Object.values(hh).filter(Boolean).length;moods.push(h['mood.'+d])});
  const t0=new Date(days[0]+'T00:00:00').getTime();(p.log||[]).forEach(l=>{if(l[0]>=t0&&l[2]>0)act++});
  return `<div class="wk"><div class="wkh">${avHtml(k)}<b>${esc(k.name||'Bé')}</b><span class="mut">${kidLbl(k)}</span></div>
  <div class="wkr">${ring(Math.min(100,mi/(nm*past)*100),'#3a86ff','Nhiệm vụ')}${ring(Math.min(100,hb/(nh*past)*100),'#2bb673','Thói quen')}
   <div class="wkn"><span>🪙 <b>${p.coin||0}</b> xu</span><span>📚 <b>${act}</b> lần học, chơi</span><span>🔥 <b>${(p.streak||{}).n||0}</b> ngày liền</span>${p.sp?`<span>${p.name?esc(p.name):'Thú cưng'}: ${(p.food||0)<30?'đang đói':'khỏe'}</span>`:''}</div></div>
  <div class="wkm"><small>Cảm xúc 7 ngày</small><div>${moods.map((m,i)=>`<span title="${WDN[i]}">${m==null?'·':MOODS[m][0]}<i>${WDN[i]}</i></span>`).join('')}</div></div></div>`}).join('')}
window.addEventListener('hashchange',()=>{if(location.hash==='#tong-quan')renderWeek()});

/* ----- lịch của con ----- */
const LLS='be-lich'+KS;let LC=[];try{LC=JSON.parse(localStorage.getItem(LLS)||'[]')||[]}catch(e){}
const lcSave=()=>{try{localStorage.setItem(LLS,JSON.stringify(LC))}catch(e){}};
const LCI=['🏫','🏊','🎹','🎨','⚽','📖','🩺','🎂','🚌','⭐'];
let lcOff=0,lcSel=today(),lcEdit=null;
function lcOn(d){const wd=(new Date(d+'T12:00:00').getDay()+6)%7;return LC.filter(e=>e.rep?e.wd.includes(wd):e.d===d).sort((a,b)=>(a.t||'').localeCompare(b.t||''))}
function lcItem(e){return `<div class="lci"><span class="fe">${esc(e.i||'⭐')}</span><div><b>${esc(e.n)}</b><small>${esc([e.t&&(e.t+(e.t2?'–'+e.t2:'')),e.dua&&'Đưa: '+e.dua,e.don&&'Đón: '+e.don,e.o].filter(Boolean).join(' · '))}</small></div><button class="linkbtn" data-lce="${e.id}">Sửa</button></div>`}
function renderLich(){const days=weekDays(-lcOff);if(!days.includes(lcSel))lcSel=days.includes(today())?today():days[0];
 $('#lcWeek').innerHTML=`<button class="btn ghost lcnav" data-lcw="1" aria-label="Tuần trước">‹</button>${days.map((d,i)=>`<button class="lcd${d===lcSel?' on':''}${d===today()?' now':''}" data-lcd="${d}"><small>${WDN[i]}</small><b>${+d.slice(8)}</b>${lcOn(d).length?'<i></i>':''}</button>`).join('')}<button class="btn ghost lcnav" data-lcw="-1" aria-label="Tuần sau">›</button>`;
 const l=lcOn(lcSel);$('#lcList').innerHTML=`<h3>${WDN[(new Date(lcSel+'T12:00:00').getDay()+6)%7]==='CN'?'Chủ nhật':'Thứ '+(((new Date(lcSel+'T12:00:00').getDay()+6)%7)+2)} ${fmtD?fmtD(lcSel):lcSel}</h3>${l.length?l.map(lcItem).join(''):'<p class="mut">Chưa có lịch ngày này.</p>'}`;lcToday()}
function lcToday(){document.querySelectorAll('.lctoday').forEach(el=>{const l=lcOn(today());el.hidden=!l.length;el.innerHTML=l.length?'<b>📅 Lịch hôm nay</b>'+l.map(e=>`<div class="lcs"><span>${esc(e.i||'⭐')}</span>${esc(e.t||'')} ${esc(e.n)}${e.don?` <small>· ${esc(e.don)} đón</small>`:''}</div>`).join(''):''})}
function lcForm(e){lcEdit=e||{id:'e'+Date.now().toString(36),n:'',i:'🏫',t:'',t2:'',rep:true,wd:[(new Date(lcSel+'T12:00:00').getDay()+6)%7],d:lcSel,dua:'',don:'',o:''};const x=lcEdit;
 $('#lcForm').hidden=false;$('#lcForm').innerHTML=`<h3>${e?'Sửa lịch':'Thêm lịch'}</h3><div class="lcic">${LCI.map(i=>`<button type="button" data-lci="${i}"${x.i===i?' class="on"':''}>${i}</button>`).join('')}</div>
 <label>Việc gì<input id="lfN" maxlength="40" value="${esc(x.n)}" placeholder="Ví dụ: Học bơi"></label>
 <div class="lc2"><label>Từ<input type="time" id="lfT" value="${esc(x.t)}"></label><label>Đến<input type="time" id="lfT2" value="${esc(x.t2||'')}"></label></div>
 <label class="lcck"><input type="checkbox" id="lfR"${x.rep?' checked':''}> Lặp lại hằng tuần</label>
 <div class="lcwd"${x.rep?'':' hidden'}>${WDN.map((w,i)=>`<button type="button" data-lwd="${i}"${x.wd.includes(i)?' class="on"':''}>${w}</button>`).join('')}</div>
 <label class="lcdd"${x.rep?' hidden':''}>Ngày<input type="date" id="lfD" value="${esc(x.d||lcSel)}"></label>
 <div class="lc2"><label>Ai đưa<input id="lfDua" maxlength="20" value="${esc(x.dua||'')}" placeholder="Bố"></label><label>Ai đón<input id="lfDon" maxlength="20" value="${esc(x.don||'')}" placeholder="Mẹ"></label></div>
 <label>Ghi chú<input id="lfO" maxlength="60" value="${esc(x.o||'')}" placeholder="Mang đồ bơi"></label>
 <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="lfSave" type="button">Lưu</button><button class="btn ghost" id="lfX" type="button">Huỷ</button>${e?'<button class="btn ghost" id="lfDel" type="button">🗑️ Xoá</button>':''}</div>`;$('#lcForm').scrollIntoView({block:'nearest'})}
document.addEventListener('click',e=>{const t=e.target;let b;if(!t.closest('#v-lich')&&!t.closest('.lctoday'))return;
 if(b=t.closest('[data-lcw]')){lcOff+=+b.dataset.lcw;renderLich();return}
 if(b=t.closest('[data-lcd]')){lcSel=b.dataset.lcd;renderLich();return}
 if(t.closest('#lcAdd')){lcForm();return}
 if(b=t.closest('[data-lce]')){lcForm(LC.find(x=>x.id===b.dataset.lce));return}
 if(b=t.closest('[data-lci]')){lcEdit.i=b.dataset.lci;document.querySelectorAll('[data-lci]').forEach(x=>x.classList.toggle('on',x===b));return}
 if(b=t.closest('[data-lwd]')){const i=+b.dataset.lwd,w=lcEdit.wd;if(w.includes(i))w.splice(w.indexOf(i),1);else w.push(i);b.classList.toggle('on');return}
 if(t.id==='lfR'){const r=t.checked;document.querySelector('.lcwd').hidden=!r;document.querySelector('.lcdd').hidden=r;return}
 if(t.closest('#lfX')){$('#lcForm').hidden=true;return}
 if(t.closest('#lfDel')){LC=LC.filter(x=>x.id!==lcEdit.id);lcSave();$('#lcForm').hidden=true;renderLich();return}
 if(t.closest('#lfSave')){const x=lcEdit;x.n=$('#lfN').value.trim();if(!x.n){$('#lfN').focus();return}x.t=$('#lfT').value;x.t2=$('#lfT2').value;x.rep=$('#lfR').checked;x.d=$('#lfD').value||lcSel;x.dua=$('#lfDua').value.trim();x.don=$('#lfDon').value.trim();x.o=$('#lfO').value.trim();
  if(x.rep&&!x.wd.length)x.wd=[(new Date(lcSel+'T12:00:00').getDay()+6)%7];LC=LC.filter(y=>y.id!==x.id).concat([x]);lcSave();$('#lcForm').hidden=true;renderLich()}});
{const box=document.createElement('div');box.className='lctoday note';$('.miss').insertAdjacentElement('beforebegin',box);}
renderLich();
renderWeek();
