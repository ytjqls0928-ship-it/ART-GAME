// Four-screen browser check with a FAKE API: never touches real students, ranks or the live server.
// node mito-server/tools/ui.cjs <screenshot folder>   (exit code 0 = passed)
// `extra` is the part to rewrite for the feature you changed. window.__t is injected by this fake server only.
const out=process.argv[2]||require('os').tmpdir();
const extra=async(p,w,errs)=>{
 // Offers glow only when two pieces on the board (not the bench) share their main synergy.
 const o=[],put=(ids,from)=>p.evaluate(([ids,from])=>{const m=__t.me();m.level=5;m.units.fill(null);ids.forEach((id,j)=>m.units[from+j]={id,star:1,gear:-1,items:[]});__t.draw()},[ids,from]);
 const look=()=>p.evaluate(()=>[...document.querySelectorAll('.offer')].map(b=>({mains:Atelier.painters.find(q=>q.name===b.querySelector('b').textContent).tags.filter(t=>Atelier.painters.some(q=>!q.retired&&q.tags[0]===t)),kin:b.classList.contains('kin'),glow:getComputedStyle(b).boxShadow.includes('255, 2')})));
 const check=async(name,mains)=>{const l=await look(),ok=l.length>0&&l.every(x=>x.kin===x.mains.some(t=>mains.includes(t))&&x.glow===x.kin);o.push(name+' '+l.filter(x=>x.kin).length+'/'+l.length+(ok?' 맞음':' 틀림'));if(!ok)errs.push(name+' '+JSON.stringify(l))};
 await put([],0);const main=(await look())[0].mains[0];
 const [id,mate]=await p.evaluate(t=>Atelier.painters.map((q,i)=>i).filter(i=>i!==29&&!Atelier.painters[i].retired&&Atelier.painters[i].tags[0]===t),main);
 await check('빈 판',[]);await put([id,mate],28);await check('대기석 2',[]);await put([id],27);await check('전투판 1',[]);await put([id,mate],27);await check('전투판 1+대기석 1',[]);
 await put([29,await p.evaluate(()=>Atelier.painters.findIndex((q,i)=>i!==29&&!q.retired&&q.tags[0]==='사실주의'))],16);await check('마네+사실주의',['사실주의']);await put([id,mate],16);await check('전투판 2',[main]);
 await p.waitForTimeout(300);await p.locator('#dock').screenshot({path:out+'/kin_'+w+'.png'});
 await p.evaluate(()=>document.documentElement.classList.add('simpleEffects'));
 o.push('간소화 '+await p.evaluate(()=>getComputedStyle(document.querySelector('.offer.kin')).animationName));
 console.log(w,o.join(' | '),errs);
};
const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const root=path.join(__dirname,'../..'),mt={'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{const u=new URL(q.url,'http://x').pathname;
 if(u.startsWith('/api/')){const a=u.split('/').pop();r.setHeader('content-type','application/json');
  return r.end(JSON.stringify(a==='login'?{nick:'테스트'}:a==='ranks'?{month:'2026-12',rows:[],accountLevel:1,xp:0}:a==='start'?{key:'testkey1234567',first:0,season:'2026-12'}:{peers:[]}))}
 const f=path.join(root,u.endsWith('/')?u+'index.html':u);fs.readFile(f,(e,b)=>{if(e){r.statusCode=404;return r.end()}r.setHeader('content-type',mt[path.extname(f)]||'application/octet-stream');if(u.endsWith('board.js'))b=Buffer.from(b.toString().replace('function unlock(){','window.__t={q:()=>quest,me:()=>me,goals:()=>goals(),draw:()=>draw(),unlock:()=>unlock()};\nfunction unlock(){'));if(u.endsWith('artists.js'))b=Buffer.from(b.toString().replace('{hp:48,max:48,atk:11','{hp:1500,max:1500,atk:3'));r.end(b)})}).listen(0,async()=>{
 const base='http://127.0.0.1:'+srv.address().port,b=await chromium.launch();let bad=0;
 await Promise.all([[1280,800],[1024,768],[844,390],[390,844]].map(async([w,h])=>{const p=await b.newPage({viewport:{width:w,height:h}});p.setDefaultTimeout(15000);const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>{errs.push('dialog '+d.message());d.dismiss()});
  try{await p.goto(base+'/games/mitochess/?embedded=1');
  await p.evaluate(()=>show(true));const n=await p.locator('form input').count();for(let i=0;i<n;i++)await p.locator('form input').nth(i).fill('1');
  await p.evaluate(()=>form.requestSubmit());await p.waitForFunction(()=>!picker.hidden);await p.evaluate(()=>{confirmBtn.click()});await p.waitForFunction(()=>!hall.hidden);
  const menu=await p.evaluate(()=>{document.querySelector('#visit').click();const v=[...document.querySelector('#movement').options].map(o=>o.value);document.querySelector('#collection').close();return v.includes('판화가')});
  await p.evaluate(()=>document.querySelector('#practice').click());await p.waitForFunction(()=>!board.hidden);await p.waitForTimeout(1500);
  const r=await p.evaluate(()=>{const $=q=>document.querySelector(q),dlg=()=>[...document.querySelectorAll('dialog[open]')].pop();
   const offers=[...document.querySelectorAll('.offer')].map(o=>[...o.querySelectorAll('.labels span')].map(x=>x.textContent).join('/'));
   $('#library').click();const lib=dlg().innerText.includes('로트레크'),count=dlg().querySelectorAll('.roster:last-of-type [data-info]').length;
   const tag=id=>{dlg().querySelector('[data-info="'+id+'"]').click();const t=[...dlg().querySelectorAll('[data-tag]')].map(x=>x.dataset.tag).join('/');$('#prev,[data-list]').click();if(!dlg().querySelector('[data-info="6"]'))$('#library').click();return t};
   const out={다빈치:tag(6),라파엘로:tag(7),브루넬레스키:tag(13),마네:tag(29)};dlg().close();return {offers,lib,count,out}});
  const before=await p.evaluate(()=>document.querySelectorAll('.fighter,.unit,[data-unit]').length);await p.screenshot({path:`${out}/ui_${w}.png`});
  console.log(w+'x'+h,JSON.stringify(r),'도감에 판화가 사조',menu,'오류',errs);await extra(p,w,errs);if(errs.length)bad++}catch(e){bad++;console.log(w,'FAIL',e.message.slice(0,300),errs)}}));
 await b.close();srv.close();process.exit(bad)});

