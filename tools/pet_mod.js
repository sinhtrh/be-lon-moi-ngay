/* ---------- thú cưng: học để nuôi ---------- */
const PLS='be-pet'+KS;let PT={};try{PT=JSON.parse(localStorage.getItem(PLS)||'{}')||{}}catch(e){}
PT=Object.assign({sp:'',name:'',xp:0,coin:0,food:70,joy:70,t:Date.now(),own:[],wear:'',bg:'vuon',stk:{},got:{},streak:{d:'',n:0},buy:{},log:[]},PT);
const ptSave=()=>{try{localStorage.setItem(PLS,JSON.stringify(PT))}catch(e){}};
const SP=[{k:'meo',n:'Mèo',e:'🐱'},{k:'cho',n:'Cún',e:'🐶'},{k:'tho',n:'Thỏ',e:'🐰'},{k:'panda',n:'Gấu trúc',e:'🐼'},{k:'rong',n:'Rồng',e:'🐲'},{k:'kylan',n:'Kỳ lân',e:'🦄'},{k:'ga',n:'Gà con',e:'🐥'},{k:'canhcut',n:'Cánh cụt',e:'🐧'}];
const STG=[{x:0,n:'Quả trứng'},{x:10,n:'Em bé'},{x:60,n:'Lớn dần'},{x:200,n:'Trưởng thành'},{x:500,n:'Siêu sao'}];
const SHOP={
 an:[{k:'tao',e:'🍎',n:'Táo',c:3,f:15},{k:'carot',e:'🥕',n:'Cà rốt',c:3,f:15},{k:'ca',e:'🐟',n:'Cá',c:6,f:30},{k:'com',e:'🍙',n:'Cơm nắm',c:6,f:30},{k:'sua',e:'🥛',n:'Sữa',c:5,f:25},{k:'banh',e:'🍰',n:'Bánh kem',c:10,f:40,j:15}],
 choi:[{k:'bong',e:'⚽',n:'Quả bóng',c:4,j:20},{k:'bay',e:'🎈',n:'Bóng bay',c:5,j:25},{k:'yoyo',e:'🪀',n:'Yo-yo',c:7,j:30},{k:'gau',e:'🧸',n:'Gấu bông',c:8,j:35},{k:'dieu',e:'🪁',n:'Thả diều',c:10,j:45}],
 mac:[{k:'no',e:'🎀',n:'Nơ xinh',c:20},{k:'luoi',e:'🧢',n:'Mũ lưỡi trai',c:25},{k:'kinh',e:'🕶️',n:'Kính râm',c:25},{k:'aothuat',e:'🎩',n:'Mũ ảo thuật',c:30},{k:'hoa',e:'🌼',n:'Hoa cài',c:15},{k:'totnghiep',e:'🎓',n:'Mũ tốt nghiệp',c:50,s:2},{k:'vuongmien',e:'👑',n:'Vương miện',c:60,s:3}],
 nen:[{k:'vuon',e:'🌳',n:'Khu vườn',c:0,d:['🌳','🌷','🦋']},{k:'bien',e:'🏖️',n:'Bãi biển',c:30,d:['🌴','🐚','⛵']},{k:'tuyet',e:'⛄',n:'Xứ tuyết',c:30,d:['⛄','❄️','🌲']},{k:'vutru',e:'🚀',n:'Vũ trụ',c:50,d:['🪐','⭐','🚀']},{k:'laudai',e:'🏰',n:'Lâu đài',c:60,d:['🏰','🌈','✨']}]};
const ALB=[{k:'dv',n:'Động vật',s:['🦁','🐯','🐘','🦒','🦓','🐒','🐧','🐢','🦋','🐙','🦈','🦜']},{k:'xe',n:'Xe cộ',s:['🚗','🚕','🚌','🚑','🚒','🚓','🚜','🛵','🚲','🚂','🛩️','🚁']},
 {k:'an',n:'Đồ ăn',s:['🍌','🍉','🍇','🍓','🍕','🍔','🍦','🍩','🍪','🧁','🍭','🥝']},{k:'vt',n:'Vũ trụ, thời tiết',s:['🌞','🌙','⭐','🪐','☄️','🌍','🛸','👽','🌈','⚡','❄️','🔥']}];
const STKN=ALB.reduce((n,a)=>n+a.s.length,0);
function ymdOf(t){return ymd(new Date(t))}
function ptStage(){let i=0;STG.forEach((s,j)=>{if(PT.xp>=s.x)i=j});return i}
function ptDecay(){const now=Date.now(),h=Math.max(0,(now-PT.t)/36e5);if(h>.05){PT.food=Math.max(5,PT.food-h*3);PT.joy=Math.max(5,PT.joy-h*2);PT.t=now}
 const td=today();for(const k in PT.got)if(k.slice(0,10)!==td)delete PT.got[k];for(const k in PT.buy)if(k!==td)delete PT.buy[k]}
function ptToast(h){let t=$('#ptToast');if(!t){t=document.createElement('div');t.id='ptToast';document.body.appendChild(t)}t.innerHTML=h;t.classList.remove('on');void t.offsetWidth;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),3200)}
function newSticker(){const left=[];ALB.forEach(a=>a.s.forEach(s=>{if(!PT.stk[s])left.push([a,s])}));if(!left.length)return '';const [a,s]=pk(left);PT.stk[s]=today();
 if(a.s.every(x=>PT.stk[x])){PT.coin+=30;return s+' · Đủ bộ '+a.n+' +30 🪙'}return s}
/* n xu cho việc học; key chống tính trùng trong ngày; cap tối đa số lần/ngày cho cùng loại */
function petEarn(n,why,key,cap,stk){const td=today();ptDecay();
 if(key){const k=td+':'+key;if(PT.got[k])return 0;PT.got[k]=1}
 if(cap){const c=td+'#'+why;PT.got[c]=(PT.got[c]||0)+1;if(PT.got[c]>cap)return 0}
 const st0=ptStage();let extra='',bonus=0;
 if(PT.streak.d!==td){const y=ymdOf(Date.now()-864e5);PT.streak.n=PT.streak.d===y?PT.streak.n+1:1;PT.streak.d=td;
  const B={3:10,7:25,14:50,30:100}[PT.streak.n];if(B){bonus+=B;extra+=` · 🔥 ${PT.streak.n} ngày liên tục +${B}`}
  const s=newSticker();if(s)extra+=' · Sticker mới '+s}
 else if(stk){const s=newSticker();if(s)extra+=' · Sticker mới '+s}
 PT.coin+=n+bonus;PT.xp+=n;PT.joy=Math.min(100,PT.joy+3);PT.log.unshift([Date.now(),why,n+bonus]);PT.log=PT.log.slice(0,30);ptSave();
 const st=ptStage();if(PT.sp)ptToast(`<b>+${n+bonus} 🪙</b> ${esc(why)}${extra}${st>st0?`<br>🎉 ${esc(PT.name||'Thú cưng')} đã lớn: ${STG[st].n}!`:''}`);
 ptChip();if(location.hash==='#thu-cung')petRender();return n+bonus}
function ptEmoji(){const s=SP.find(x=>x.k===PT.sp);return ptStage()===0?'🥚':s?s.e:'🥚'}
function ptChip(){const c=$('#petChip');if(!c)return;c.innerHTML=PT.sp?`<span>${ptEmoji()}</span><b>${PT.coin}</b>🪙${PT.food<30||PT.joy<30?'<i class="ptalert">!</i>':''}`:'<span>🥚</span><b>Nuôi thú cưng</b>'}
const LINES=['Học giỏi quá! Mình thương bé lắm!','Hôm nay mình học gì thế?','Mình thích được bé chơi cùng!','Bé làm bài Toán đi, mình cổ vũ nè!','Yêu bé nhiều!','Mình muốn nghe truyện cơ!'];
function ptSay(){const st=ptStage();if(st===0)return `Bé học thêm ${10-PT.xp} xu nữa là trứng nở nhé!`;if(PT.food<30)return 'Mình đói bụng quá! Bé học bài để mua đồ ăn cho mình nhé.';if(PT.joy<30)return 'Mình hơi buồn, bé chơi với mình đi!';return pk(LINES)}
let ptTab='an',ptPend='';
function petRender(){ptDecay();ptSave();ptChip();const box=$('#petBox');if(!box)return;
 if(!PT.sp){box.innerHTML=`<div class="adopt"><h2>Chọn một bạn thú cưng</h2><p class="mut">Bé học bài, làm đúng sẽ được xu 🪙. Dùng xu mua đồ ăn, đồ chơi, quần áo cho bạn ấy. Bạn ấy sẽ lớn dần theo từng bài bé học.</p>
  <div class="spgrid">${SP.map(s=>`<button data-sp="${s.k}"${ptPend===s.k?' class="on"':''}><span>${s.e}</span>${s.n}</button>`).join('')}</div>
  <div class="adbar"><label>Đặt tên cho bạn ấy<input id="ptName" maxlength="20" placeholder="Ví dụ: Mochi"></label><button class="btn" id="ptAdopt"${ptPend?'':' disabled'}>${ptPend?'🥚 Nhận nuôi '+esc(SP.find(x=>x.k===ptPend).n):'👆 Chọn một bạn ở trên'}</button></div></div>`;return}
 const st=ptStage(),nx=STG[st+1],bg=SHOP.nen.find(x=>x.k===PT.bg)||SHOP.nen[0],w=SHOP.mac.find(x=>x.k===PT.wear),nS=Object.keys(PT.stk).length,td=today();
 const bar=(l,v,c)=>`<div class="pbar2"><span>${l}</span><div><i style="width:${Math.round(v)}%;background:${c}"></i></div></div>`;
 const items=ptTab==='stk'||ptTab==='qua'?'':SHOP[ptTab].map(it=>{const own=PT.own.includes(it.k)||it.c===0,on=PT.wear===it.k||PT.bg===it.k,lock=it.s&&st<it.s,perm=ptTab==='mac'||ptTab==='nen';
  return `<button class="shop${on?' on':''}" data-buy="${ptTab}.${it.k}"${lock?' disabled':''}><span class="fe">${it.e}</span><b>${esc(it.n)}</b><small>${lock?'🔒 Khi '+STG[it.s].n.toLowerCase():perm&&own?(on?(ptTab==='mac'?'Đang đội · chạm để bỏ':'Đang dùng'):'Đã có · chạm để dùng'):`${it.c} 🪙 · ${it.f?'+'+it.f+' no':''}${it.f&&it.j?', ':''}${it.j?'+'+it.j+' vui':''}${perm?'':''}`}</small></button>`}).join('');
 const alb=ALB.map(a=>`<div class="alb"><b>${a.n} <small>${a.s.filter(s=>PT.stk[s]).length}/${a.s.length}</small></b><div>${a.s.map(s=>`<span class="${PT.stk[s]?'got':''}">${PT.stk[s]?s:'?'}</span>`).join('')}</div></div>`).join('');
 const nb=2-(PT.buy[td]||0);
 box.innerHTML=`<div class="phome"><div class="pstage bg-${bg.k}"><div class="pdec">${bg.d.map((d,i)=>`<span style="--i:${i}">${d}</span>`).join('')}</div>
  <div class="pbub" id="ptBub">${esc(ptSay())}</div><button class="petb st${st}${PT.food<30||PT.joy<30?' sad':''}" id="ptTap" aria-label="Chạm vào thú cưng"><span class="pe">${ptEmoji()}</span>${w&&st>0?`<span class="pw">${w.e}</span>`:''}${st>=4?'<span class="paura">✨</span>':''}</button><span class="pfly" id="ptFly"></span></div>
  <div class="pinfo"><div class="pname"><b>${esc(PT.name||'Thú cưng')}</b><span class="mut">${STG[st].n}</span></div>
   ${bar('🍖 No bụng',PT.food,'#ff7a45')}${bar('😊 Vui vẻ',PT.joy,'#e8457c')}${bar(nx?'⭐ Lớn lên':'⭐ Đã lớn hết cỡ',nx?(PT.xp-STG[st].x)/(nx.x-STG[st].x)*100:100,'#2bb673')}
   <div class="pstat"><span>🪙 <b>${PT.coin}</b> xu</span><span>🔥 <b>${PT.streak.d===td||PT.streak.d===ymdOf(Date.now()-864e5)?PT.streak.n:0}</b> ngày</span><span>📒 <b>${nS}</b>/${STKN}</span></div>
   ${nx?`<p class="mut pnx">Còn ${nx.x-PT.xp} xu học tập nữa để ${esc(PT.name||'bạn ấy')} thành “${nx.n}”.</p>`:''}</div></div>
  <div class="subnav ptabs">${[['an','🍎 Đồ ăn'],['choi','⚽ Đồ chơi'],['mac','🎀 Trang phục'],['nen','🖼️ Phông nền'],['stk','📒 Sticker'],['qua','🎁 Đổi quà']].map(([k,n])=>`<button data-ptt="${k}"${k===ptTab?' class="on"':''}>${n}</button>`).join('')}</div>
  <div class="ptab-body">${ptTab==='qua'?rwdHtml():ptTab==='stk'?`<div class="albs">${alb}</div><p class="mut">Mỗi ngày học đầu tiên và mỗi bài được từ 2 sao trở lên sẽ nhận 1 sticker. Đủ một bộ được thưởng 30 xu.</p>`:`<div class="shops">${items}</div>`}</div>
  <details class="more pearn"><summary>Cách kiếm xu và luật nuôi</summary><ul>
   <li>Bài Toán, Tiếng Anh: mỗi câu đúng 1 xu, thêm 2 xu cho mỗi sao.</li><li>Nghe một truyện hoặc đồng dao: 3 xu. Bài học mầm non đánh dấu đã học: 10 xu. Hoạt động cùng bố mẹ: 5 xu. Chơi trò chơi từ 1 phút: 2 xu (tối đa 5 lần một ngày).</li>
   <li>Học liên tục 3, 7, 14, 30 ngày được thưởng thêm 10, 25, 50, 100 xu.</li><li>Lâu không học, bạn ấy sẽ đói và buồn dần nhưng không bao giờ bị ốm hay mất đi.</li>
   <li>Khi hết giờ chơi trên máy, bé có thể đổi 15 xu lấy thêm 5 phút, tối đa 2 lần một ngày${nb<2?` (hôm nay còn ${Math.max(0,nb)} lần)`:''}. Bố mẹ đặt giờ chơi ở mục Trò chơi.</li></ul>
   ${PT.log.length?`<b>Gần đây</b><ul class="plog">${PT.log.slice(0,8).map(l=>`<li>${new Date(l[0]).toLocaleDateString('vi-VN')} · ${esc(l[1])} · +${l[2]} 🪙</li>`).join('')}</ul>`:''}</details>`}
function ptAnim(e){const f=$('#ptFly');if(!f)return;f.textContent=e;f.classList.remove('go');void f.offsetWidth;f.classList.add('go');const p=$('#ptTap');if(p){p.classList.remove('hop');void p.offsetWidth;p.classList.add('hop')}}
function ptBuy(id){const [t,k]=id.split('.'),it=SHOP[t].find(x=>x.k===k);if(!it)return;const perm=t==='mac'||t==='nen',own=PT.own.includes(k)||it.c===0;
 if(perm&&own){if(t==='mac')PT.wear=PT.wear===k?'':k;else PT.bg=k;ptSave();petRender();chime(true);return}
 if(ptStage()===0&&!perm){$('#ptBub').textContent='Mình còn trong trứng! Bé học thêm để mình nở nhé.';return}
 if(PT.coin<it.c){$('#ptBub').textContent=`Cần ${it.c} xu, bé đang có ${PT.coin} xu. Làm thêm một bài nhé!`;chime(false);return}
 PT.coin-=it.c;if(perm){PT.own.push(k);if(t==='mac')PT.wear=k;else PT.bg=k}else{PT.food=Math.min(100,PT.food+(it.f||0));PT.joy=Math.min(100,PT.joy+(it.j||0))}
 ptSave();petRender();chime(true);if(!perm){ptAnim(it.e);$('#ptBub').textContent=it.f?'Ngon quá! Cảm ơn bé!':'Vui quá! Chơi nữa đi!'}}
document.addEventListener('click',e=>{const t=e.target;let b;
 if(b=t.closest('[data-sp]')){ptPend=b.dataset.sp;const nm=$('#ptName')?$('#ptName').value:'';petRender();$('#ptName').value=nm;return}
 if(t.closest('#ptAdopt')){if(!ptPend)return;PT.sp=ptPend;PT.name=($('#ptName').value||'').trim()||SP.find(x=>x.k===ptPend).n;PT.t=Date.now();ptSave();petRender();chime(true);return}
 if(b=t.closest('[data-ptt]')){ptTab=b.dataset.ptt;petRender();return}
 if(b=t.closest('[data-buy]')){ptBuy(b.dataset.buy);return}
 if(t.closest('#ptTap')){const p=$('#ptTap');p.classList.remove('hop');void p.offsetWidth;p.classList.add('hop');$('#ptBub').textContent=ptSay();PT.joy=Math.min(100,PT.joy+1);ptSave();return}
 if(t.closest('#restBuy')){const td=today();if(PT.coin<15||(PT.buy[td]||0)>=2)return;PT.coin-=15;PT.buy[td]=(PT.buy[td]||0)+1;ptSave();ptChip();
  $('#rest').classList.remove('on');startPlay(P.g,P.vid);P.left=300;$('#clock').textContent=fmt(300);return}});
function petRest(){const b=$('#restBuy');if(!b)return;const td=today(),n=2-(PT.buy[td]||0);b.hidden=!PT.sp||n<=0;b.disabled=PT.coin<15;b.innerHTML=`🪙 Đổi 15 xu lấy thêm 5 phút <small>(${PT.coin} xu · còn ${n} lần)</small>`}
setInterval(()=>{if(!document.hidden&&location.hash==='#thu-cung'){ptDecay();ptSave()}},6e4);
window.addEventListener('hashchange',()=>{if(location.hash==='#thu-cung')petRender()});
petRender();thRender();
