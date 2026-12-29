/* ---------- Tiếng Việt lớp 2: dấu câu, từ chỉ hoạt động ---------- */
/* {.} hết câu kể · {?từ hỏi} hết câu hỏi · {,l} liệt kê · {,t} sau phần chỉ thời gian, nơi chốn · {,g} sau lời gọi · {,v} giữa hai vế · | xuống dòng */
const TVD=[
'Sáng chủ nhật{,t} cả nhà em ra vườn{.} Bố tưới cây{,v} mẹ nhặt cỏ{.}|- Bố ơi{,g} bao giờ cây ra quả{?bao giờ}',
'Thỏ và Rùa là đôi bạn thân{.} Hằng ngày{,t} hai bạn cùng học{,l} cùng chơi và cùng về nhà{.}|- Rùa ơi{,g} bạn có muốn đi xem hội không{?không}',
'Trong vườn{,t} hoa hồng{,l} hoa cúc và hoa lan đua nhau nở{.} Ong bướm bay đến rất đông{.}',
'Giờ ra chơi{,t} sân trường thật nhộn nhịp{.} Các bạn nhảy dây{,l} đá cầu và đọc truyện{.}',
'- Mẹ ơi{,g} hôm nay nhà mình ăn món gì{?gì}|- Hôm nay mẹ nấu canh cua{.}',
'Mùa xuân{,t} cây cối đâm chồi nảy lộc{.} Chim én bay về{.} Trẻ em được mặc áo mới{,l} được nhận lì xì{.}',
'Cặp của em có sách{,l} vở{,l} bút và thước kẻ{.} Em luôn giữ cặp sạch sẽ{.}',
'Bà ngoại em năm nay bảy mươi tuổi{.} Tóc bà bạc trắng{,v} lưng bà hơi còng{.} Em rất yêu bà{.}',
'- Bạn ơi{,g} thư viện ở đâu{?ở đâu}|- Thư viện ở cuối dãy nhà này{.}',
'Buổi tối{,t} cả nhà quây quần bên nhau{.} Ông đọc báo{,v} bà kể chuyện cho em nghe{.}',
'Con mèo nhà em có bộ lông trắng{,l} đôi mắt xanh và cái đuôi dài{.} Nó rất thích nằm sưởi nắng{.}',
'Gà mẹ hỏi gà con:|- Các con đã ăn no chưa{?chưa}|Gà con đáp:|- Chúng con no rồi{.}',
'Trên bầu trời{,t} những đám mây trắng trôi nhẹ nhàng{.} Đàn chim bay về tổ{.}',
'- Vì sao hôm nay bạn đi học muộn{?vì sao}|- Vì sáng nay trời mưa rất to{.}',
'Chợ quê bán rau{,l} cá{,l} trứng và rất nhiều quả ngon{.} Ai cũng vui vẻ{.}',
'- Thưa cô{,g} em đã làm xong bài tập{.}|- Em có cần cô giúp gì nữa không{?không}',
'Mùa hè{,t} em được về quê thăm ông bà{.} Em cùng các bạn thả diều{,l} hái quả và câu cá{.}',
'Nhà em có bốn người{.} Đó là bố{,l} mẹ{,l} anh trai và em{.}',
'Sáng nay{,t} trời trở lạnh{.} Mẹ nhắc em mặc áo ấm{,l} quàng khăn và đi tất{.}',
'- Ai đã trồng cây bàng này{?ai}|- Các anh chị lớp trước đã trồng cây bàng này{.}',
'Kiến Vàng bé nhỏ nhưng rất chăm chỉ{.} Mỗi ngày{,t} bạn ấy tha mồi về tổ từ sáng sớm{.}',
'- Con đang làm gì đấy{?gì}|- Con đang vẽ tranh tặng bà{.}',
'Hổ gầm lên một tiếng{.} Thỏ{,l} nai và sóc sợ quá chạy mất{.}',
'- Bạn thích mùa nào nhất{?nào}|- Mình thích mùa thu{.} Mùa thu trời mát{,v} lá vàng rơi đầy sân{.}'];
const TVN={'.':'Dấu chấm',',':'Dấu phẩy','?':'Dấu chấm hỏi'};
/* mỗi loại một bộ bài xáo sẵn, dùng hết mới lặp lại */
const TVK={};
function tvDeal(k,all){if(!TVK[k]||!TVK[k].length)TVK[k]=shuffle(all.slice());return TVK[k].pop()}
function dauQ(){const c=pk(['.','.',',',',','?']),all=[];
 TVD.forEach((s,i)=>s.replace(/\{([.,?])([^}]*)\}/g,(m,d,x,at)=>{if(d===c)all.push([i,at])}));
 const [i,at]=tvDeal(c,all),s=TVD[i],x=/^\{.([^}]*)\}/.exec(s.slice(at))[1],bare=t=>t.replace(/\{(.)[^}]*\}/g,'$1');
 const bf=bare(s.slice(0,at)),af=s.slice(at).replace(/^\{[^}]*\}/,''),op=bf.split(/[.?|]/).pop().replace(/^[\s-]+/,'');
 const why=c==='?'?`Câu này dùng để hỏi, có từ hỏi “${x}”, nên cuối câu đặt dấu chấm hỏi.`
  :c==='.'?'Đây là câu kể, đến đây đã hết ý'+(/^ /.test(af)?', chữ đứng sau lại viết hoa':'')+', nên đặt dấu chấm.'
  :x==='l'?'Câu đang kể ra nhiều thứ hoặc nhiều việc. Giữa những thứ kể ra ta đặt dấu phẩy.'
  :x==='t'?`“${op}” cho biết khi nào hoặc ở đâu. Sau phần mở đầu ấy ta đặt dấu phẩy.`
  :x==='g'?`“${op}” là lời gọi. Sau lời gọi ta đặt dấu phẩy.`
  :'Câu chưa hết, chữ đứng sau không viết hoa. Hai phần của câu ngăn cách nhau bằng dấu phẩy.';
 return MQ(`<div class="qtxt">Điền dấu nào vào ô trống?</div><div class="tvp">${(esc(bf)+'<span class="tvb" role="img" aria-label="ô trống"></span>'+esc(bare(af))).replace(/\|/g,'<br>')}</div>`,TVN[c],[TVN['.'],TVN[','],TVN['?']],{why,tvm:c,
  hint:'Gợi ý: con đọc to cả câu. Câu đã hết chưa? Nếu hết rồi thì đó là câu hỏi hay câu kể?'})}

/* [từ chỉ hoạt động] · (đi kèm, chạm vào cũng không tính sai) · dấu _ nối các tiếng của một từ */
const TVH=[
'Mỗi sáng, mẹ [nấu] (cơm), [quét] (nhà) rồi [giặt] (quần_áo).',
'Bố [tưới] (cây), em [nhặt] (lá) ngoài vườn.',
'Chú_mèo [rình] rồi [bắt] (chuột) trong góc bếp.',
'Cô_giáo [giảng] (bài), chúng_em [lắng_nghe].',
'Trên sân_trường, các bạn [nhảy] (dây), [đá] (cầu) và [kéo] (co).',
'Đàn chim [bay] (qua) cánh_đồng, [hót] líu_lo.',
'Bà [kể] (chuyện) (cho) em [nghe].',
'Em [rửa] (tay) sạch_sẽ trước khi [ăn] (cơm).',
'Bác nông_dân [cày] (ruộng), [gieo] (hạt) và [gặt] (lúa).',
'Bé [vẽ] một bông hoa đỏ rồi [tô] (màu).',
'Con chó [chạy] (ra) cổng, [vẫy] (đuôi) rối_rít.',
'Chị em [gấp] (chăn), [xếp] (gối) gọn_gàng.',
'Ông [đọc] (báo), bà [đan] (khăn) bên cửa_sổ.',
'Buổi_tối, em [học] (bài), [viết] (chữ) thật đẹp.',
'Gà mẹ [bới] (đất), [tìm] (giun) (cho) đàn gà con.',
'Các bạn nhỏ [hát] và [múa] trên sân_khấu.',
'Chú công_nhân [xây] (nhà) cao giữa trời nắng.',
'Bạn Minh [mở] (sách), [đọc] to (cho) cả lớp [nghe].',
'Ve [kêu] râm_ran, trẻ_em [thả] (diều) trên đê.',
'Mẹ [gội] (đầu), [tắm] và [thay] (áo) (cho) em_bé.',
'Con khỉ [leo] (cây), [hái] (quả) chín.',
'Cả nhà [lau] (lá_dong), [gói] (bánh_chưng) và [trang_trí] (cây_đào).'];
const TVW={h:['chạy','nhảy','hát','múa','vẽ','viết','đọc','nấu','quét','giặt','bơi','leo','rửa bát','đá bóng','tưới cây','kể chuyện'],
 s:['bàn ghế','quyển vở','con mèo','bông hoa','cô giáo','cái trống','dòng sông','ngôi nhà','chiếc thuyền','đám mây','bác sĩ','quả cam'],
 d:['xanh biếc','cao lớn','hiền lành','trắng tinh','ngọt lịm','tròn xoe','nhỏ xíu','mềm mại','vàng óng','thơm ngát']};
const TVHH='Gợi ý: con thử thêm chữ “đang” ở trước. “Đang nấu” nghe được, còn “đang bàn ghế” thì không.';
function hdQ(){const t=RN(0,9);
 if(t<6){const s=tvDeal('hd',TVH),A=[];
  const w=s.split(' ').map(x=>{const m=/^([[(]?)([^\])]+?)[\])]?([,.]?)$/.exec(x),v=m[2].replace(/_/g,' ');if(m[1]==='[')A.push(v);
   return `<button type="button" class="tvw" data-tw="${m[1]==='['?1:m[1]==='('?2:0}" aria-pressed="false">${esc(v)}</button>${m[3]}`}).join(' ');
  return MQ(`<div class="qtxt">Chạm vào các từ chỉ hoạt động để gạch chân.</div><div class="tvp tvs">${w}</div><button type="button" class="btn tvck" id="tvCk">Kiểm tra</button>`,A.join(', '),[],{tap:A.length,
   why:`Từ chỉ hoạt động trả lời câu hỏi “làm gì?”. Câu này có ${A.length} từ: ${A.map(x=>'“'+x+'”').join(', ')}.`})}
 const no=t>7,kind=x=>TVW.s.includes(x)?'chỉ sự vật':'chỉ đặc điểm',H3=shuffle(TVW.h.slice()),O3=shuffle(TVW.s.concat(TVW.d)),a=no?O3[0]:H3[0],o=no?H3.slice(0,3):O3.slice(0,3);
 return MQ(`<div class="qtxt">Từ nào ${no?'không ':''}chỉ hoạt động?</div>`,a,shuffle([a].concat(o)),{hint:TVHH,
  why:no?`“${a}” là từ ${kind(a)}. Ba từ kia đều là việc làm: đang ${o.join(', đang ')}.`:`“${a}” là một việc làm: đang ${a}. Còn `+o.map(x=>`“${x}” là từ ${kind(x)}`).join(', ')+'.'})}
/* câu chạm từ: chấm bài rồi chuyển cho qzAns như các câu khác */
function tvCheck(){const q=QZ.cur;if(QZ.lock||!q||!q.tap)return;const on=[...$('#qzB').querySelectorAll('.qcard .tvw.on')],h=$('#qzB .qhint');
 if(!on.length){h.textContent='Con chạm vào từ chỉ hoạt động trước, rồi bấm Kiểm tra nhé.';return}
 const bad=on.filter(x=>x.dataset.tw==='0'),n=on.filter(x=>x.dataset.tw==='1').length,b=document.createElement('button');
 bad.forEach(x=>{x.classList.remove('on');x.setAttribute('aria-pressed','false')});
 q.hb={x:(bad.length?bad.map(x=>'“'+x.textContent+'”').join(', ')+' không phải từ chỉ hoạt động. ':'')+(n<q.tap?`Con còn thiếu ${q.tap-n} từ. Hãy hỏi: “làm gì?”`:'Các từ còn lại đúng rồi, con bấm Kiểm tra lại nhé.')};
 b.dataset.qo=!bad.length&&n===q.tap?q.a:'x';qzAns(b)}
/* khi đã có đáp án: điền dấu vào ô, gạch chân đủ các từ */
function tvShow(q){const c=$('#qzB .qcard');if(!c)return;const b=c.querySelector('.tvb');if(b&&q.tvm){b.textContent=q.tvm;b.classList.add('ok');b.setAttribute('aria-label',q.a)}
 if(q.tap){c.querySelectorAll('.tvw').forEach(w=>{w.disabled=true;w.classList.toggle('ok',w.dataset.tw==='1');w.classList.remove('on')});const k=c.querySelector('.tvck');if(k)k.remove()}}

const TVGO=k=>`<button class="btn" data-tvgo="${k}">Bắt đầu luyện tập</button></div>`;
const TV2=[
{k:'dau',e:'✍️',n:'Điền dấu chấm, dấu phẩy, dấu chấm hỏi',g:dauQ,guide:`<div class="ptg"><h2>Dùng dấu câu nào?</h2>
<h3>Dấu chấm <span class="tvb ok">.</span></h3><div class="ptr">Đặt ở cuối câu kể, khi đã nói hết ý. Chữ đầu câu sau phải viết hoa.<br><i>Em đi học<b>.</b> Trời hôm nay rất đẹp<b>.</b></i></div>
<h3>Dấu chấm hỏi <span class="tvb ok">?</span></h3><div class="ptr">Đặt ở cuối câu hỏi. Câu hỏi hay có các từ: ai, gì, nào, đâu, bao giờ, vì sao, không, chưa.<br><i>Bạn có thích đọc truyện không<b>?</b></i></div>
<h3>Dấu phẩy <span class="tvb ok">,</span></h3><div class="ptr">Đặt ở giữa câu, chỗ nghỉ hơi ngắn:</div>
<div class="ptr">Khi kể ra nhiều thứ, nhiều việc<br><i>Mẹ mua cam<b>,</b> táo và nho.</i></div>
<div class="ptr">Sau phần mở đầu cho biết khi nào, ở đâu<br><i>Một hôm<b>,</b> trời mưa to.</i></div>
<div class="ptr">Sau lời gọi<br><i>Mẹ ơi<b>,</b> con đói rồi.</i></div>
<p class="ptw">⚠️ Nhìn chữ đứng ngay sau ô trống. Chữ ấy viết hoa thì thường câu trước đã hết. Chữ ấy không viết hoa thì thường là dấu phẩy.</p>
`+TVGO('dau')},
{k:'hd',e:'🏃',n:'Tìm từ chỉ hoạt động',g:hdQ,guide:`<div class="ptg"><h2>Từ chỉ hoạt động</h2>
<p>Từ chỉ hoạt động cho biết người, con vật <b>làm gì</b>.</p>
<div class="ptr"><b>Người:</b> đọc, viết, nấu, quét, hát</div><div class="ptr"><b>Con vật:</b> bay, hót, chạy, gáy, bơi</div>
<h3>Mẹo tìm</h3><div class="ptr">1. Hỏi “<b>làm gì?</b>”: <i>Mẹ làm gì? Mẹ <u>nấu</u> cơm.</i></div>
<div class="ptr">2. Thêm chữ “<b>đang</b>”: <i>đang nấu</i> nghe được, <i>đang cái nồi</i> thì không.</div>
<h3>Bài mẫu</h3><div class="ptr"><i>Sáng sớm, bà <u>nhóm</u> bếp, <u>nấu</u> xôi rồi <u>gọi</u> cả nhà.</i></div>
<p class="ptw">⚠️ Một câu có thể có nhiều từ chỉ hoạt động. Tìm được một từ rồi, con đọc tiếp đến hết câu nhé.</p>
<p class="ptw">Đừng nhầm với từ chỉ sự vật (bếp, xôi, bà) và từ chỉ đặc điểm (thơm, nóng, đẹp).</p>
`+TVGO('hd')}];
function tvNext(){return TV2.find(x=>(H['tv.2.'+x.k]||0)<2)||TV2.find(x=>(H['tv.2.'+x.k]||0)<3)||TV2[new Date().getDate()%TV2.length]}
function tvRender(){const nx=tvNext();$('#tvList').innerHTML=TV2.map(m=>`<div class="sk${m===nx?' nx':''}">${m===nx?'<em class="nxb">👉 Bài tiếp theo</em>':''}<span class="fe">${m.e}</span><div><b>${esc(m.n)}</b>${stars(H['tv.2.'+m.k])}<button class="lnk" data-tvg="${m.k}">📘 Xem cách làm</button></div><button class="btn" data-tvq="${m.k}">Làm bài</button></div>`).join('')}
/* thẻ ở trang Hôm nay, chỉ cho bé lớp 2 */
function tvHome(g){if(g!==2)return;const m=tvNext(),c=$('#thToday').children[1];if(c)c.insertAdjacentHTML('afterend',`<div class="thc" style="--c:#ff7a45"><span class="fe">📝</span><small>Bài Tiếng Việt tiếp theo</small><b>${esc(m.n)}</b>${stars(H['tv.2.'+m.k])}<button class="btn" data-tvq="${m.k}">Làm 10 câu</button></div>`)}
document.addEventListener('click',e=>{const t=e.target;let b;const go=m=>quiz('Tiếng Việt lớp 2 · '+m.n,'tv.2.'+m.k,m.g),by=k=>TV2.find(x=>x.k===k);
 if(b=t.closest('.qcard [data-tw]')){if(QZ.lock)return;b.setAttribute('aria-pressed',b.classList.toggle('on')?'true':'false');return}
 if(t.closest('#tvCk')){tvCheck();return}
 if(b=t.closest('[data-tvg]')){qzOpen('📘 Cách làm',by(b.dataset.tvg).guide);return}
 if(b=t.closest('[data-tvgo]')){go(by(b.dataset.tvgo));return}
 if(b=t.closest('[data-tvq]')){const m=by(b.dataset.tvq);if(!H['tv.2.'+m.k]&&!H['seen.tv'+m.k]){H['seen.tv'+m.k]=1;hSave();qzOpen('📘 Cách làm',m.guide);return}go(m)}});
