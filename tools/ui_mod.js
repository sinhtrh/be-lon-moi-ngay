/* ---------- xem kiểu YouTube Kids: từng hàng theo chủ đề ---------- */
let SHL=[];
function shelfHtml(groups){return groups.filter(g=>g.items.length).map(g=>`<section class="shelf"><div class="shh"><h3>${esc(g.t)}</h3>${g.more?`<button class="shmore" ${g.more}>Xem tất cả ›</button>`:''}</div>
 <div class="vrow srow">${g.items.slice(0,12).map(it=>{SHL.push(Object.assign({src:g.src},it));return `<button class="vt" data-shv="${SHL.length-1}">${thumb(it.id)}<span>${esc(String(it.t||'Video').split(/\s[|♫★]\s?/)[0])}</span></button>`}).join('')}</div></section>`).join('')}
function shelfV(){const l=hocItems(),by={},ord=[];
 if(!KTH){l.forEach(v=>{const k=v.sec||'Gợi ý cho bé';if(!by[k]){by[k]=[];ord.push(k)}by[k].push(v)});SHL=SHL.filter(x=>x.src!=='hoc');
  $('#vGrid').innerHTML=shelfHtml(ord.map(k=>({t:k,items:by[k],src:'hoc'})))+shelfHtml(VCATS.map(c=>({t:c.n,items:catItems(c.k).slice(0,12),src:'hoc',more:`data-vcat="${c.k}"`}))).replace(/^/,'<h2 class="shsep">Theo chủ đề</h2>');}
 else $('#vGrid').innerHTML=shelfHtml(VCATS.map(c=>({t:c.n,items:catItems(c.k).slice(0,12),src:'hoc',more:`data-vcat="${c.k}"`})))}
function shelfP(){const all=phimAll(),seed=curMonth()+new Date().getDate(),by={};mix(all,seed).forEach(x=>(by[x[1]]=by[x[1]]||[]).push({id:x[0],t:x[4]}));
 const shows=Object.keys(by).sort((a,b)=>(PVI.includes(b)?1:0)-(PVI.includes(a)?1:0)||by[b].length-by[a].length);
 $('#pGrid').innerHTML=shelfHtml(shows.map(k=>({t:(PVI.includes(k)?'🇻🇳 ':'')+(LCH[k]||k),items:by[k],src:'phim',more:`data-pcat="${k}"`})))}
function shelfS(){const seed=new Date().getDate();$('#sGrid').innerHTML=shelfHtml(VSCAT.map(c=>({t:c[1],items:mix(VSONG.filter(x=>x[3].split(',').includes(c[0])&&!V.bad[x[0]]),seed).map(x=>({id:x[0],t:x[2],song:x[3]})),src:'song',more:`data-scat="${c[0]}"`})))}
const _rV=renderVideos;renderVideos=function(){_rV();$('#vGrid').classList.toggle('shv',!vCat);if(!vCat){SHL=[];shelfV()}};
const _rP=renderPhim;renderPhim=function(){_rP();$('#pGrid').classList.toggle('shv',!pCat);if(!pCat){SHL=SHL.filter(x=>x.src!=='phim');shelfP()}};
const _rS=renderSongs;renderSongs=function(){_rS();$('#sGrid').classList.toggle('shv',!sCat);if(!sCat){SHL=SHL.filter(x=>x.src!=='song');shelfS()}};
document.addEventListener('click',e=>{const t=e.target;let b;if(t.closest('[data-sv]')&&LOCAL)dayMark('bh');
 if(b=t.closest('[data-shv]')){const it=SHL[+b.dataset.shv];if(!it)return;if(!LOCAL)return;vSrc=it.src==='song'?'song':it.src;if(it.src==='song')dayMark('bh');startPlay('video',it);return}
 if(b=t.closest('[data-vcat]')){vCat=b.dataset.vcat;vShown=VPG;renderVideos();checkThumbs();$('#vCats').scrollIntoView({block:'start'});return}
 if(b=t.closest('[data-pcat]')){pCat=b.dataset.pcat;pShown=VPG;renderPhim();$('#pCats').scrollIntoView({block:'start'});return}});
renderSongs();

/* ---------- nhiệm vụ hôm nay ---------- */
const DAYK=()=>'day.'+today();
const MISS=KTH?[['toan','🔢','Làm 1 bài Toán','#toan'],['en','🔤','Luyện 1 chủ đề Tiếng Anh','#tieng-anh'],['tr','📖','Nghe 1 truyện hoặc đồng dao','#truyen']]
 :[['tr','📖','Nghe 1 truyện hoặc đồng dao','#truyen'],['bh','🎵','Hát theo 1 bài hát','#bai-hat'],['hd','🤸','Làm 1 hoạt động cùng bố mẹ','#hoat-dong']];
function dayMark(k){const d=H[DAYK()]||{};if(d[k])return;d[k]=1;H[DAYK()]=d;for(const x in H)if(x.indexOf('day.')===0&&x!==DAYK())delete H[x];hSave();
 if(MISS.every(m=>d[m[0]]))setTimeout(()=>petEarn(10,'Xong nhiệm vụ hôm nay 🎉','miss',0,true),1800);renderMiss()}
function renderMiss(){const d=H[DAYK()]||{},n=MISS.filter(m=>d[m[0]]).length;document.querySelectorAll('.miss').forEach(el=>{el.innerHTML=`<div class="mh"><b>${n===MISS.length?'🎉 Bé đã xong nhiệm vụ hôm nay!':'⭐ Nhiệm vụ hôm nay'}</b><span>${n}/${MISS.length}</span></div>
 <div class="mpath">${MISS.map(m=>`<a href="${m[3]}" class="mstep${d[m[0]]?' ok':''}"><span class="mi">${d[m[0]]?'✅':m[1]}</span><span>${m[2]}</span></a>`).join('')}</div>${n<MISS.length?'<small class="mut">Xong cả 3 việc được thưởng 10 xu và 1 sticker cho thú cưng.</small>':''}`})}
{const box=document.createElement('div');box.className='miss';(KTH?$('#v-th-hom-nay .head'):$('#v-hom-nay .home')).insertAdjacentElement(KTH?'afterend':'beforebegin',box);renderMiss()}
