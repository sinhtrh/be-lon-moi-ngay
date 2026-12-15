const {JSDOM,VirtualConsole}=require('/home/user/jd/node_modules/jsdom');const fs=require('fs');
const dir=process.argv[2];let html=fs.readFileSync(dir+'/index.html','utf8');
html=html.replace('<script src="videos.js"></script>','<script>'+fs.readFileSync(dir+'/videos.js','utf8')+'</script>').replace(/<script src="aud.js"><\/script>/,'');
const vc=new VirtualConsole();vc.on('jsdomError',e=>console.error('ERR',e.message.slice(0,200)));
const dom=new JSDOM(html,{runScripts:'dangerously',url:'http://localhost/',virtualConsole:vc,pretendToBeVisual:true,beforeParse(w){w.matchMedia=()=>({matches:false,addEventListener(){},addListener(){}});w.HTMLCanvasElement.prototype.getContext=()=>null;w.ResizeObserver=class{observe(){}};w.IntersectionObserver=class{observe(){}};w.scrollTo=()=>{}}});
setTimeout(()=>{const f=dom.window.__phrases;if(!f){console.error('no phrases');process.exit(1)}fs.writeFileSync(process.argv[3],JSON.stringify(f(),null,0));console.log('n',f().length);process.exit(0)},500);
