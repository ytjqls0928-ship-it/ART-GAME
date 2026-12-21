// Load only the installed game scripts. Student data enters as JSON, never as code.
const fs=require('node:fs'),vm=require('node:vm');
for(const file of ['artists.js','combat.js','stock.js','match.js'])vm.runInThisContext(fs.readFileSync(file,'utf8'),{filename:file});
require('node:readline').createInterface({input:process.stdin}).on('line',line=>{
 try{
  const {p,seed}=JSON.parse(line);
  console.log(JSON.stringify(p.check?{valid:Match.validDraft(p.check)}:p.pair?Match.pairing(p.pair,seed):Match.score(p,seed)))
 }catch(e){console.log('null')}
});
