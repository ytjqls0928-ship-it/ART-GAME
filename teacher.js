'use strict';
const el=id=>document.getElementById(id);
let model,preview,refreshTimer,noticeTimer;
function notice(message='',error=false){
 const box=el('feedback');
 box.textContent=message;box.hidden=!message;box.className=error?'error':'';
 clearTimeout(noticeTimer);
 if(!error)noticeTimer=setTimeout(()=>box.hidden=true,5500);
}
function panel(name){
 clearTimeout(refreshTimer);
 for(const id of ['gate','settings','console'])el(id).hidden=id!==name;
 el('logout').hidden=name==='gate';
 if(name==='gate'){
  el('review').close();model=preview=null;
  for(const id of ['list','preview','batch','active','summary'])el(id).replaceChildren();
  for(const f of document.forms)f.reset();
 }
}
async function api(path,data={}){
 const file=path==='preview';
 const headers={'X-Mito-Class':'1','Content-Type':file?'application/octet-stream':'application/json'};
 if(file)headers['X-Mito-Label']=encodeURIComponent(el('label').value.trim());
 const resp=await fetch('/api/teacher/'+path,{method:'POST',headers,body:file?data:JSON.stringify(data)});
 if(resp.status===401)panel('gate');
 const result=await resp.json();
 if(!resp.ok)throw Error(result.error);
 return result
}
function bind(id,fn){
 const node=el(id),submit=node.tagName==='FORM';
 node.addEventListener(submit?'submit':'click',async e=>{
  e.preventDefault();
  const b=submit?node.querySelector('button'):node;
  if(b.disabled)return;
  b.disabled=true;notice();
  try{await fn()}catch(e){notice(e.message,true)}
  finally{b.disabled=id==='close'&&!model?.enabled}
 })
}
function fillRow(body,values){
 const tr=body.insertRow();
 for(const v of values)tr.insertCell().textContent=v??'—';
 return tr
}
function rows(){
 const table=el('list'),q=el('filter').value.trim().toLowerCase();
 table.replaceChildren();
 for(const row of model.rows){
  if(q&&![row.number,row.name,row.nick].some(x=>x?.toLowerCase().includes(q)))continue;
  const tr=fillRow(table,[row.place,row.number,row.name,row.nick,row.n?row.best+'승':null,
    row.n?row.wins+'승 '+(row.n-row.wins)+'패':null,row.n?(100*row.wins/row.n).toFixed(1)+'%':null]);
  const actions=tr.insertCell();
  const action=(name,label,message)=>{
   const button=document.createElement('button');
   button.className=name==='delete'?'danger':'';
   button.textContent=label;
   button.onclick=async()=>{
    if(!confirm(row.number+' '+row.name+' 학생의 '+message))return;
    try{await api(name,{id:row.id,month:model.month,batch:model.batch});await refresh();notice('처리했습니다.')}
    catch(e){notice(e.message,true)}
   };
   actions.append(button)
  };
  if(row.n)action('delete','랭크 삭제',model.month+' 전적을 모두 삭제할까요? 복구할 수 없으며 이번 달 기록을 지우면 접속도 종료됩니다.');
  if(row.live)action('kick','접속 해제','접속을 종료할까요?');
  if(!actions.childNodes.length)actions.textContent='—'
 }
 el('caption').textContent=!model.rows.length?'명단을 등록하면 이곳에 학생이 표시됩니다.':table.rows.length+'명 표시 · 전체 '+model.rows.length+'명 · 지난 35초 이내 응답 기준, 15초마다 갱신';
}
let version=0;
async function refresh(reset=false){
 const serial=++version;
 clearTimeout(refreshTimer);
 const data=await api('status',reset?{}:{batch:+el('batch').value,month:el('month').value});
 if(serial!==version||el('console').hidden)return;
 model=data;
 const active=data.batches.find(b=>b.id===data.active);
 el('active').textContent=active?active.label:'미등록';
 el('open').textContent=data.enabled?'열림':'닫힘';
 el('open').className=data.enabled?'on':'';
 el('live').textContent=data.batch===data.active?data.rows.filter(r=>r.live).length+'명':'보관 명단 조회 중';
 el('close').disabled=!data.enabled;el('setCode').disabled=!active;
 el('batch').replaceChildren(...data.batches.map(b=>new Option(b.label+' · '+(b.id===data.active?'현재':'보관')+' #'+b.id,b.id)));
 el('batch').value=data.batch||'';el('month').value=data.month;
 el('purge').hidden=!data.batch||data.batch===data.active;
 rows();
 refreshTimer=setTimeout(()=>refresh().catch(e=>notice(e.message,true)),15000)
}
function password(first){
 panel('settings');el('first').hidden=!first;
 el('cancel').hidden=first;
 el('current').focus()
}
async function open(result){
 if(result.initial)return password(true);
 panel('console');await refresh(true)
}
bind('login',async()=>{
 const result=await api('login',{password:el('password').value});
 el('login').reset();await open(result)
});
bind('logout',async()=>{await api('logout');location.reload()});
bind('change',()=>password(false));
bind('cancel',()=>{el('security').reset();return open({})});
bind('security',async()=>{
 if(el('new').value!==el('again').value)throw Error('새 비밀번호가 일치하지 않습니다.');
 await api('password',{current:el('current').value,new:el('new').value});
 el('security').reset();await open({});notice('교사 비밀번호를 변경했습니다.')
});
bind('upload',async()=>{
 const f=el('file').files[0];
 if(f.size>2097152||!f.name.toLowerCase().endsWith('.xlsx'))throw Error('2MB 이하의 .xlsx 파일을 선택하세요.');
 preview=await api('preview',f);
 el('summary').textContent=preview.label+' · '+preview.rows.length+'명';
 el('preview').replaceChildren();
 for(const row of preview.rows)fillRow(el('preview'),row);
 el('review').showModal();el('review').querySelector('.scroll').scrollTop=0
});
bind('abort',()=>el('review').close());
bind('apply',async()=>{
 el('review').close();
 await api('apply',{token:preview.token});preview=null;el('preview').replaceChildren();
 el('filter').value='';el('upload').reset();await refresh(true);
 notice('새 명단을 등록했습니다. 새 입장코드를 설정하세요.')
});
bind('access',async()=>{
 if(!model.active||model.enabled&&!confirm('학생 접속을 모두 종료하고 새 코드로 열까요?'))return;
 await api('code',{code:el('code').value,batch:model.active});
 el('access').reset();await refresh(true);notice('입장을 열었습니다. 학생에게 코드를 알려 주세요.')
});
bind('close',async()=>{
 if(confirm('학생 접속과 진행 중인 게임이 종료됩니다. 입장을 닫을까요?')){
  await api('close');await refresh();notice('입장을 닫았습니다.')
 }
});
bind('purge',async()=>{
 const batch=model.batch;
 if(prompt('선택한 보관 명단과 모든 월의 전적이 영구 삭제됩니다. 진행하려면 삭제를 입력하세요.')!=='삭제')return;
 await api('purge',{batch});await refresh(true);notice('보관 명단을 삭제했습니다.')
});
bind('refresh',()=>refresh());
el('batch').onchange=el('month').onchange=()=>refresh().catch(e=>notice(e.message,true));
el('filter').oninput=rows;
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
api('check').then(s=>s.loggedIn?open(s):panel('gate')).catch(()=>panel('gate'));
