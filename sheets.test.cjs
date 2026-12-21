const test=require('node:test'), assert=require('node:assert/strict');
const crypto=require('node:crypto'),vm=require('node:vm'),fs=require('node:fs');
const {execFileSync}=require('node:child_process');

test('Signed Apps Script sync verifies target, handles replays and clears removed records',()=>{
 const props={key:crypto.randomBytes(32).toString('hex'),id:'temporary-sheet-for-testing'};
 const tabs={};
 function sheet(name,header){
  const rows=[header.split('|')];
  return tabs[name]={rows,getMaxRows:()=>1000,getLastRow:()=>rows.length,
   getRange:(line,col,n,width)=>({
    getValues:()=>[rows[line-1]],
    setValues:values=>values.forEach((v,i)=>{(rows[line+i-1]??=[]).splice(col-1,width,...v)}),
    clearContent:()=>rows.splice(line-1,n),setNumberFormat:()=>{}
   })}
 }
 const accounts=sheet('계정 레벨','명단|학생 코드|누적 순위|계정 레벨|누적 경험치|누적 승리|누적 패배|최고 게임 레벨');
 sheet('월간 랭크','기록 월|명단|학생 코드|월간 순위|한 게임 최다 승|승리|패배|승률|최고 게임 레벨');
 sheet('사용 안내','미토체스|수업 기록 안내');
 const ctx={
  ContentService:{MimeType:{JSON:1},createTextOutput:text=>({setMimeType:()=>JSON.parse(text)})},
  PropertiesService:{getScriptProperties:()=>({getProperty:k=>props[k],setProperty:(k,v)=>props[k]=v})},
  SpreadsheetApp:{openById:id=>({getSheetByName:k=>tabs[k]}),flush:()=>{}},
  LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock:()=>{}})},
  Utilities:{formatDate:()=>'',Charset:{UTF_8:1},computeHmacSha256Signature:(t,k)=>Array.from(crypto.createHmac('sha256',k).update(t).digest())}
 };
 vm.runInNewContext(fs.readFileSync('Mito.gs','utf8'),ctx);
 const sign=m=>execFileSync(process.platform==='win32'?'python':'python3',['-c',
  'import sys,json,sheet_sync; print(sheet_sync.signed(*json.load(sys.stdin)).decode())'],{input:JSON.stringify([props.key,m])}).toString();
 const send=contents=>ctx.doPost({postData:{contents}});
 const packet={id:props.id,at:Date.now(),nonce:'test',accounts:[['C0001','M00001',1,1,10,1,0,3]],months:[]};
 const ok=sign(packet);
 assert.ok(!send(ok.replace('M00001','M10001')).proof);
 assert.ok(!send(sign({...packet,id:'different'})).proof);
 assert.equal(accounts.rows.length,1);
 assert.equal(send(ok).proof,crypto.createHmac('sha256',props.key).update('test|'+props.id).digest('hex'));
 assert.equal(accounts.rows.length,2);
 assert.ok(!send(ok).proof);
 assert.ok(send(sign({...packet,accounts:[],at:Date.now()+1000})).proof);
 assert.equal(accounts.rows.length,1)
});
