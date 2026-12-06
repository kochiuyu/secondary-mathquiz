// Run the existing browser workflows or booklet geometry in isolated headless Chrome.
// No user browser profile, production learner data, remote debugging or external service.
import http from 'node:http';
import {automaticChecks} from '../qa/core.mjs';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawn} from 'node:child_process';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const site=path.resolve(fileURLToPath(new URL('..',import.meta.url)));
const kind=process.argv.includes('--print')?'print':'workflow';
const browserBudgetMs=kind==='workflow'?180000:90000;
const contextRun=process.argv.includes('--inequality-contexts');
const solvingRun=process.argv.includes('--inequality-solving');
const inequalityRun=process.argv.includes('--inequality-concepts');
const constructionRun=process.argv.includes('--construction'),surdRun=process.argv.includes('--surds'),sampleDir=contextRun?'inequality-contexts':solvingRun?'inequality-solving':inequalityRun?'inequality-concepts':constructionRun?'construction':surdRun?'surds':'rational';
const chrome=process.env.MATHQUIZ_CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe';
if(!fs.existsSync(chrome))throw Error('Set MATHQUIZ_CHROME to an installed Chrome executable.');
const driverCandidate=process.env.MATHQUIZ_CHROMEDRIVER||(process.env.CHROMEWEBDRIVER?path.join(process.env.CHROMEWEBDRIVER,process.platform==='win32'?'chromedriver.exe':'chromedriver'):'');
const driverBinary=driverCandidate&&fs.existsSync(driverCandidate)?driverCandidate:null;
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'secondary-mathquiz-headless-'));
const sourceHash=createHash('sha256').update(fs.readFileSync(path.join(site,'index.html'))).digest('hex');
const mime={'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8'};
const reportNode="document.querySelector('#headless-evidence')";
const printScript=`
import {identity as computePaperIdentity} from '../src/papers/paper.mjs';
const files=['en_Student','en_Solutions','zh_Student','zh_Solutions'];
const results=[];let failure=null;
const generation=await (await fetch('../samples/${sampleDir}/generation.json')).json();
try {
 for(const file of files){
  const frame=document.createElement('iframe');frame.width='1280';frame.height='900';document.body.append(frame);
  await new Promise((resolve,reject)=>{frame.onload=resolve;frame.onerror=reject;frame.src='../samples/${sampleDir}/'+file+'.html';});
  await frame.contentDocument.fonts.ready;
  const doc=frame.contentDocument,key=file.endsWith('Solutions'),spec=await (await fetch('../samples/${sampleDir}/'+file.slice(0,2)+'_Specification.json')).json();
  const fingerprint=await computePaperIdentity(spec);
  const pages=[...doc.querySelectorAll('.paper-page')],questions=[...doc.querySelectorAll('.paper-question')];
  const measurements=pages.map((page,index)=>{
   const box=page.getBoundingClientRect(),footer=page.querySelector('.paper-footer').getBoundingClientRect();
   const content=[...page.querySelectorAll('.paper-question')].map(q=>({bottom:q.getBoundingClientRect().bottom-box.top,footerClearance:footer.top-q.getBoundingClientRect().bottom}));
   return {page:index+1,width:box.width,height:box.height,footer:footer.top-box.top,content,pass:Math.abs(box.width-210*96/25.4)<2&&Math.abs(box.height-297*96/25.4)<2&&content.every(q=>q.footerClearance>=3)};
  });
  const numbering=questions.map(q=>Number(q.querySelector('h2').textContent.match(/^([0-9]+)\\./)?.[1]));
  const marks=doc.querySelectorAll('.solution').length,working=doc.querySelectorAll('.paper-work').length;
  const math=[...doc.querySelectorAll(${inequalityRun||solvingRun||contextRun}? 'math':'msqrt,mroot,mover')].map(e=>{const r=e.getBoundingClientRect();return {tag:e.tagName,width:r.width,height:r.height};});
  const graphs=[...doc.querySelectorAll('.inequality-line')].map(g=>{const r=g.getBoundingClientRect();return {width:r.width,height:r.height,direction:g.dataset.direction,included:g.dataset.included,boundary:g.dataset.boundary,accessible:!!g.getAttribute('aria-label')};});
  const identity=[...doc.querySelectorAll('.paper-footer')].map(e=>e.textContent.trim());
  const expectedPages=generation.results.find(r=>r.lang===file.slice(0,2)&&r.document===(key?'Solutions':'Student')).pages;
  const graphPass=!${inequalityRun}||(graphs.length===8&&graphs.every(g=>g.width>0&&g.height>0&&g.accessible)&&graphs.filter(g=>g.included==='true').length===4&&graphs.filter(g=>g.direction==='left').length===4);
  const solvingPass=!${solvingRun}||(graphs.length===(key?8:0)&&doc.querySelectorAll('.inequality-sketch-space').length===(key?0:8)&&(!key||graphs.every(g=>g.accessible&&g.width>0&&g.height>0)));
  const contextPass=!${contextRun}||(graphs.length===0&&doc.querySelectorAll('.inequality-sketch-space').length===0);
  const pass=contextPass&&solvingPass&&graphPass&&pages.length===expectedPages&&questions.length===spec.items.length&&numbering.every((n,i)=>n===i+1)&&marks===(key?spec.items.length:0)&&working===(key?0:spec.items.reduce((n,i)=>n+i.lines,0))&&identity.every(s=>s.startsWith(fingerprint.slice(0,12)))&&measurements.every(p=>p.pass)&&math.length>0&&math.every(m=>m.width>0&&m.height>0)&&(${constructionRun}?doc.querySelectorAll('.construction-space').length===(key?0:1)&&doc.querySelectorAll('[data-phase="worked"]').length===(key?1:0):true);
  results.push({file:file+'.html',fingerprint,pages:pages.length,questions:questions.length,solutionBlocks:marks,workingLines:working,numbering,identity,math,graphs,measurements,pass});frame.remove();
 }
}catch(e){failure=String(e.message||e);}
${reportNode}.textContent=JSON.stringify({kind:'secondary-mathquiz-${sampleDir}-print-layout',mode:'headless Chrome HTML geometry; no physical-print claim',sourceHash:${JSON.stringify(sourceHash)},results,failure,pass:!failure&&results.length===4&&results.every(r=>r.pass),actualPDF:false,physicalPrint:false});
`;
const server=http.createServer((req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost');let decoded=decodeURIComponent(url.pathname);
  if(decoded==='/qa/headless.html'){
   let html=fs.readFileSync(path.join(site,'qa/index.html'),'utf8');
   // The interactive runner's frame follows its long results list. Keep that
   // frame on-screen in this test copy so native animation-frame checks paint.
   html=html.replace(/src="runner\.mjs(?:\?v=[^"]*)?"/,'src="headless-runner.mjs"').replace('</head>','<style>#application{position:fixed;top:0;left:0;background:white;z-index:10}</style></head>').replace('</body>','<pre id="headless-evidence"></pre></body>');
   res.writeHead(200,{'Content-Type':mime['.html']});res.end(html);return;
  }
  if(decoded==='/qa/headless-print.html'){
   res.writeHead(200,{'Content-Type':mime['.html']});res.end('<!doctype html><meta charset="utf-8"><pre id="headless-evidence"></pre><script type="module" src="headless-print.mjs"></script>');return;
  }
  if(decoded==='/qa/headless-print.mjs'){res.writeHead(200,{'Content-Type':mime['.mjs']});res.end(printScript);return;}
  if(decoded==='/qa/headless-runner.mjs'){
   let code=fs.readFileSync(path.join(site,'qa/runner.mjs'),'utf8'),anchor='finally{setBusy(false);drawResults();summary();}';
   if(!code.includes(anchor))throw Error('Workflow completion hook changed.');
   // Keep a partial snapshot too: dump-dom may exhaust virtual time before the
   // whole interactive suite finishes. Pending rows must not disappear silently.
   code=code.replace('function summary(){','function summary(){if(run)'+reportNode+'.textContent=JSON.stringify({...report(),headlessComplete:false});');
   code=code.replace(anchor,anchor.slice(0,-1)+reportNode+'.textContent=JSON.stringify({...report(),headlessComplete:true});}');
   code+='\ndocument.querySelector("#run").click();\n';res.writeHead(200,{'Content-Type':mime['.mjs']});res.end(code);return;
  }
  const target=path.resolve(site,'.'+decoded+(decoded.endsWith('/')?'index.html':''));
  if(!target.startsWith(site+path.sep)){res.writeHead(403);res.end();return;}
  if(!fs.existsSync(target)||!fs.statSync(target).isFile()){res.writeHead(404);res.end();return;}
  res.writeHead(200,{'Content-Type':mime[path.extname(target)]||'text/plain; charset=utf-8','Cache-Control':'no-store'});fs.createReadStream(target).pipe(res);
 }catch(e){res.writeHead(500);res.end(String(e.message));}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url='http://127.0.0.1:'+server.address().port+'/qa/'+(kind==='print'?'headless-print.html':'headless.html');
// Chromium's test-only switch skips the crash-dump helper, which cannot launch in
// some managed Windows runners. It does not disable the browser sandbox.
const browserArgs=['--headless=new',...(process.platform==='win32'?['--disable-crashpad-for-testing']:[]),'--disable-gpu','--no-first-run','--no-default-browser-check','--disable-background-networking','--user-data-dir='+profile,'--window-size=1400,1100'];
async function webdriverDOM(){
 // WebDriver keeps the real compositor clock running for requestAnimationFrame
 // checks; virtual-time dump-dom can stall those checks. The driver listens only
 // on loopback and controls a fresh, disposable browser profile.
 const reservation=http.createServer();await new Promise(resolve=>reservation.listen(0,'127.0.0.1',resolve));
 const port=reservation.address().port;await new Promise(resolve=>reservation.close(resolve));
 const driver=spawn(driverBinary,['--port='+port,'--allowed-ips=127.0.0.1'],{windowsHide:true,stdio:['ignore','pipe','pipe']});
 let diagnostics='',launchError=null,session=null;driver.stdout.on('data',b=>diagnostics+=b);driver.stderr.on('data',b=>diagnostics+=b);driver.on('error',e=>launchError=e);
 const base='http://127.0.0.1:'+port;
 async function command(method,endpoint,payload,timeoutMs=15000){
  const res=await fetch(base+endpoint,{method,headers:{'Content-Type':'application/json'},...(payload===undefined?{}:{body:JSON.stringify(payload)}),signal:AbortSignal.timeout(timeoutMs)});
  const data=await res.json();if(!res.ok||data.value?.error)throw Error(data.value?.message||'WebDriver request failed');return data.value;
 }
 try{
  let ready=false;for(let i=0;i<100;i++){
   if(launchError)throw launchError;
   try{await command('GET','/status');ready=true;break;}catch{await new Promise(resolve=>setTimeout(resolve,100));}
  }
  if(!ready)throw Error('ChromeDriver did not start. '+diagnostics.slice(-1000));
  // The first Chrome start may build the newly installed CJK font cache.
  const value=await command('POST','/session',{capabilities:{alwaysMatch:{browserName:'chrome','goog:chromeOptions':{binary:chrome,args:browserArgs}}}},60000);session=value.sessionId;
  await command('POST','/session/'+session+'/url',{url});
  const deadline=Date.now()+browserBudgetMs;let completed=false;
  while(Date.now()<deadline){
   const text=await command('POST','/session/'+session+'/execute/sync',{script:'return document.querySelector("#headless-evidence")?.textContent || "";',args:[]});
   if(text){const r=JSON.parse(text);if(kind==='print'?typeof r.pass==='boolean':r.headlessComplete){completed=true;break;}}
   await new Promise(resolve=>setTimeout(resolve,150));
  }
  const dom=await command('POST','/session/'+session+'/execute/sync',{script:'return document.documentElement.outerHTML;',args:[]});
  return {output:dom,errors:diagnostics,code:completed?0:1,timedOut:!completed};
 }finally{if(session)try{await command('DELETE','/session/'+session);}catch{}driver.kill();}
}
let output='',errors='',timedOut=false,timer=null;
try{
 let code;
 if(driverBinary){({output,errors,code,timedOut}=await webdriverDOM());}
 else{
  const child=spawn(chrome,[...browserArgs,'--virtual-time-budget=180000','--dump-dom',url],{windowsHide:true,stdio:['ignore','pipe','pipe']});
  child.stdout.on('data',b=>output+=b);child.stderr.on('data',b=>errors+=b);
  timer=setTimeout(()=>{timedOut=true;child.kill();},browserBudgetMs);
  code=await new Promise((resolve,reject)=>{child.on('error',reject);child.on('close',resolve);});
 }
 const match=output.match(/<pre id="headless-evidence">([\s\S]*?)<\/pre>/);
 const decode=s=>s.replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
 if(!match?.[1]){fs.writeFileSync(path.join(profile,'failure-dom.html'),output);throw Error('No completed browser evidence; exit '+code+(timedOut?' (timeout)':'')+'. '+errors.slice(0,2500)+'\n'+errors.slice(-1000));}
 const report=JSON.parse(decode(match[1]));
 report.execution={date:new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Hong_Kong',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()),timezone:'Asia/Hong_Kong',mode:'isolated headless Chrome',transport:driverBinary?'WebDriver with real compositor clock':'CLI virtual-time dump-dom',processExit:code,source_sha256:sourceHash};
 const destination=path.join(site,'planning',kind==='print'?(contextRun?'inequality-contexts-print-layout.json':solvingRun?'inequality-solving-print-layout.json':inequalityRun?'inequality-concepts-print-layout.json':constructionRun?'construction-print-layout.json':surdRun?'surds-print-layout.json':'rational-print-layout.json'):(contextRun?'browser-inequality-contexts-run.json':solvingRun?'browser-inequality-solving-run.json':inequalityRun?'browser-inequality-concepts-run.json':constructionRun?'browser-construction-run.json':surdRun?'browser-surds-run.json':'browser-rational-foundation-run.json'));fs.writeFileSync(destination,JSON.stringify(report,null,2)+'\n');
 if(kind==='print'){console.log(JSON.stringify({evidence:path.basename(destination),pass:report.pass,pages:report.results.reduce((n,r)=>n+r.pages,0),failure:report.failure,failedDocuments:report.results.filter(r=>!r.pass).map(r=>r.file)}));process.exitCode=report.pass?0:1;}
 else{const counts={};for(const row of report.automatic)counts[row.status]=(counts[row.status]||0)+1;console.log(JSON.stringify({evidence:path.basename(destination),sourceHash:report.sourceHash,complete:report.headlessComplete,counts,failures:report.automatic.filter(r=>r.status!=='pass').map(({id,status,notes})=>({id,status,notes}))}));process.exitCode=report.headlessComplete&&report.automatic.length===automaticChecks.length&&report.automatic.every(r=>r.status==='pass')?0:1;}
}finally{clearTimeout(timer);server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}
