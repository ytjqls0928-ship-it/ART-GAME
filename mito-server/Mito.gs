// 미토체스 기록표에 연결된 Apps Script에서 setupMito를 한 번 실행하세요.
function setupMito() {
  const ss = SpreadsheetApp.getActiveSpreadsheet()
  checkTabs_(ss)
  const props = PropertiesService.getScriptProperties()
  const secret = props.getProperty('key') || (Utilities.getUuid()+Utilities.getUuid()).replace(/-/g,'')
  props.setProperties({key:secret,id:ss.getId()})
  SpreadsheetApp.getUi().alert('교사 관리실의 연결 키 칸에 아래 값을 붙여 넣으세요. 학생에게 공유하지 마세요.\n\n'+secret)
}

function checkTabs_(ss) {
  const expected = [
    ['계정 레벨','명단|학생 코드|누적 순위|계정 레벨|누적 경험치|누적 승리|누적 패배|최고 게임 레벨'],
    ['월간 랭크','기록 월|명단|학생 코드|월간 순위|한 게임 최다 승|승리|패배|승률|최고 게임 레벨'],
    ['사용 안내','미토체스|수업 기록 안내']
  ]
  return expected.map(([name,text])=>{
    const sheet=ss.getSheetByName(name)
    if(!sheet || sheet.getRange(1,1,1,text.split('|').length).getValues()[0].join('|')!==text)
      throw Error('미토체스 기록표의 탭과 첫 행을 확인하세요.')
    return sheet
  })
}

function sign_(text,key) {
  return Utilities.computeHmacSha256Signature(text,key,Utilities.Charset.UTF_8)
    .map(b=>('0'+(b&255).toString(16)).slice(-2)).join('')
}

function writeRows_(tab,rows,width) {
  const old=tab.getLastRow()-1
  const grow=rows.length+1-tab.getMaxRows()
  if(grow>0)tab.insertRowsAfter(tab.getMaxRows(),grow)
  if(rows.length)tab.getRange(2,1,rows.length,width).setValues(rows)
  if(old>rows.length)tab.getRange(2+rows.length,1,old-rows.length,width).clearContent()
}

function doPost(e) {
  const reply=value=>ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON)
  try {
    const {data,mac}=JSON.parse(e.postData.contents)
    const props=PropertiesService.getScriptProperties(), key=props.getProperty('key')
    if(!key || typeof data!=='string' || sign_(data,key)!==mac)return reply({})
    const m=JSON.parse(data)
    if(m.id!==props.getProperty('id') || !Number.isSafeInteger(m.at) || Math.abs(Date.now()-m.at)>300000)return reply({})
    const lock=LockService.getScriptLock()
    if(!lock.tryLock(5000))return reply({})
    try {
      const tabs=checkTabs_(SpreadsheetApp.openById(m.id))
      if(!m.probe){
        if(m.at<=Number(props.getProperty('last')||0))return reply({})
        for(const [rows,width] of [[m.accounts,8],[m.months,9]]){
          if(!Array.isArray(rows) || !rows.every(row=>Array.isArray(row) && row.length===width &&
             row.every(v=>Number.isFinite(v) || typeof v==='string' && /^(?:[CM]\d+|\d{4}-\d{2})?$/.test(v))))return reply({})
        }
        writeRows_(tabs[0],m.accounts,8)
        writeRows_(tabs[1],m.months,9)
        if(m.months.length)tabs[1].getRange(2,8,m.months.length,1).setNumberFormat('0.0%')
        const stamp=Utilities.formatDate(new Date(m.at),'Asia/Seoul','yyyy-MM-dd HH:mm:ss')
        tabs[2].getRange(2,2,2,1).setValues([['전송 완료'],[stamp+' (한국 시간)']])
        SpreadsheetApp.flush()
        props.setProperty('last',String(m.at))
      }
      return reply({proof:sign_(m.nonce+'|'+m.id,key)})
    } finally { lock.releaseLock() }
  } catch(err) { return reply({}) }
}
