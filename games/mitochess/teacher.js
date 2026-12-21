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
  el('sheetOpen').removeAttribute('href');el('sheetStatus').textContent='';el('instructions').open=false;
  for(const id of ['list','preview','batch','active','summary'])el(id).replaceChildren();
  for(const f of document.forms)f.reset();
 }
}
async function api(path,data={}){
 if(path==='preview'&&data instanceof File)data={label:el('label').value.trim(),rows:await readRoster(data,el('grade').value)};
 const headers={'X-Mito-Class':'1','Content-Type':'application/json'};
 const resp=await fetch('/api/mitochess/teacher/'+path,{method:'POST',headers,body:JSON.stringify(data)});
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
  if(q&&![row.number,row.name,row.nick,row.code].some(x=>x?.toLowerCase().includes(q)))continue;
  const tr=fillRow(table,[row.place,row.number,row.name,row.nick,row.code,'Lv.'+row.accountLevel+' · '+row.xp+' XP',row.careerRank,row.monthlyPeak,row.n?row.best+'승':null,
    row.n?row.wins+'승 '+(row.n-row.wins)+'패':null,row.n?(100*row.wins/row.n).toFixed(1)+'%':null]);
  const actions=tr.insertCell();
  const action=(name,label,message)=>{
   const button=document.createElement('button');
   button.className=name==='delete'?'danger':'';
   button.textContent=label;
   button.onclick=async()=>{
    if(!confirm(row.number+' '+row.name+' 학생의 '+message))return;
    button.disabled=true;
    try{
     const data={id:row.id,month:model.month,batch:model.batch};
     if(name==='reset-nick')data.nick=row.nick;
     await api(name,data);await refresh();
     notice(name==='reset-nick'?'별명을 초기화했습니다. 다음 입장 때 새 별명을 입력해 주세요.':'처리했습니다.')
    }
    catch(e){notice(e.message,true)}
    finally{button.disabled=false}
   };
   actions.append(button)
  };
  if(model.batch===model.active&&row.nick)action('reset-nick','별명 초기화','별명 ‘'+row.nick+'’을 초기화할까요? 다음 입장 때 학생이 새 별명을 정할 수 있습니다. 진행 중인 게임과 랭크 기록은 유지됩니다.');
  if(row.n)action('delete','랭크 삭제',model.month+' 전적을 모두 삭제할까요? 누적 경험치와 레벨도 다시 계산됩니다. 복구할 수 없으며 이번 달 기록을 지우면 접속도 종료됩니다.');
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
 el('codeHint').hidden=!!active;el('code').disabled=!active;
 const st=data.sheet,link=el('sheetOpen');
 link.hidden=!st.target;
 if(st.target){
  link.href='https://docs.google.com/spreadsheets/d/'+st.target+'/edit';
  if(!el('sheetUrl').value)el('sheetUrl').value=link.href
 }else link.removeAttribute('href');
 el('sheetControls').hidden=!st.configured;
 el('sheetStatus').textContent=!st.configured?'연결 전 · 서버에만 저장 중':st.failed?'전송 실패 · 주소와 연결 키, 웹 앱 배포 권한을 확인하세요. 30초마다 재시도합니다.':st.pending?'연결 확인 및 전송 대기 중':'마지막 전송 '+st.synced+' (한국 시간) · 30초마다 변경 확인';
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
async function unlock(file,password){
 if(!file||file.size>131072)throw Error('교사용 이전 파일을 선택하세요.');
 try{
  const data=new Uint8Array(await file.arrayBuffer());
  const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveKey']);
  const key=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:data.slice(0,16),iterations:600000},material,{name:'AES-GCM',length:256},false,['decrypt']);
  const clear=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(16,28)},key,data.slice(28));
  return JSON.parse(new TextDecoder().decode(clear))
 }catch{throw Error('이전 파일과 기존 교사 비밀번호를 확인하세요.')}
}
bind('login',async()=>{
 if(!el('activation').hidden){
  const password=el('password').value;
  const backup=await unlock(el('transfer').files[0],password);
  const ok=confirm(backup.label+' · '+backup.rows.length+'명과 교사 설정을 현재 사이트에 등록할까요?');
  if(!ok)return;
  await api('initialize',{password,backup});
  el('activation').hidden=true;el('loginButton').textContent='로그인'
 }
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
api('check').then(s=>{
 if(s.loggedIn)return open(s);
 panel('gate');el('activation').hidden=!s.initial;
 if(s.initial)el('loginButton').textContent='설정 이전 및 로그인'
}).catch(()=>panel('gate'));

bind('copyScript',async()=>{
 const {script}=await api('sheet-script');
 try{await navigator.clipboard.writeText(script);notice('스크립트를 복사했습니다. Apps Script에 붙여 넣으세요.')}
 catch{const area=el('scriptText');area.hidden=false;area.value=script;area.focus();area.select();notice('선택된 코드를 복사하세요.')}
});
bind('sheetForm',async()=>{
 const url=new URL(el('sheetUrl').value.trim());
 const target=url.pathname.match(/^\/spreadsheets\/d\/([\w-]+)(?:\/|$)/)?.[1];
 if(url.origin!=='https://docs.google.com'||!target)throw Error('구글 기록표 주소를 확인하세요.');
 if(!confirm('기록표의 기존 레벨과 월간 전적을 서버 기록으로 교체할까요?'))return;
 await api('sheet-connect',{target,secret:el('sheetKey').value.trim(),url:el('sheetApp').value.trim()});
 el('sheetForm').reset();el('instructions').open=false;await refresh();notice('전송을 요청했습니다. 잠시 후 마지막 전송 시각을 확인하세요.')
});
bind('sheetPush',async()=>{await api('sheet-push');await refresh()});
bind('sheetStop',async()=>{
 if(!confirm('새 전송을 중지할까요? 진행 중인 전송과 이미 저장된 시트 기록은 유지됩니다.'))return;
 await api('sheet-unlink');el('sheetForm').reset();await refresh()
});
