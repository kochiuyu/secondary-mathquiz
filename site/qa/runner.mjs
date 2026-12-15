import {recordedInequalityExamples} from '../src/lessons/inequalities.mjs';
import {investigationsLessons,investigationsTitles} from '../src/lessons/investigations.mjs';
import {fieldworkLessons,fieldworkTitles} from '../src/lessons/fieldwork.mjs';
import {simultaneousLessons,simultaneousTitles} from '../src/lessons/simultaneous.mjs';
import {identitiesLessons,identitiesTitles} from '../src/lessons/identities.mjs';
import {polynomialsLessons,polynomialsTitles} from '../src/lessons/polynomials.mjs';
import {probabilityLessons,probabilityTitles} from '../src/lessons/probability.mjs';
import {centresLessons,centresTitles} from '../src/lessons/centres.mjs';
import {mensurationLessons,mensurationTitles} from '../src/lessons/mensuration.mjs';
import {trigonometryLessons,trigonometryTitles} from '../src/lessons/trigonometry.mjs';
import {frequencyLessons,frequencyTitles} from '../src/lessons/frequency.mjs';
import {sectionLessons,sectionTitles} from '../src/lessons/section.mjs';
import {changesLessons,changesTitles} from '../src/lessons/changes.mjs';
import {expectationLessons,expectationTitles} from '../src/lessons/expectation.mjs';
import {formulaeLessons,formulaeTitles} from '../src/lessons/formulae.mjs';
import {quadLessons,quadTitles} from '../src/lessons/quad.mjs';
import {similarLessons,similarTitles} from '../src/lessons/similar.mjs';
import {sectorLessons,sectorTitles} from '../src/lessons/sectors.mjs';
import {groupedLessons,groupedTitles} from '../src/lessons/grouped.mjs';
import {pythagorasLessons,pythagorasPaperTitles} from '../src/lessons/pythagoras.mjs';
import {congruentLessons,congruentPaperTitles} from '../src/lessons/congruent.mjs';
import {solidLessons,solidPaperTitles} from '../src/lessons/solids.mjs';
import {automaticChecks,manualChecks,acceptancePrefix,acceptanceReport} from './core.mjs?v=e2e9310cc97d';
import {createPaper,identity} from '../src/papers/paper.mjs';
import {angleFamilies} from '../src/math/angles.mjs';
import {angleUnitTitle} from '../src/lessons/angles.mjs';
import {inquiryLessons,inquiryUnitTitle} from '../src/lessons/inquiry.mjs';
import {measurementFoundationTitle,measurementLessons} from '../src/lessons/measurement.mjs';
import {centralLessons,centralUnitTitle} from '../src/lessons/central-tendency.mjs';
import {presentationLessons,presentationUnitTitle} from '../src/lessons/presentation.mjs';
import {organisationLessons, organisationUnitTitle} from '../src/lessons/organisation.mjs';
import {coordinateLessons, coordinateUnitTitle} from '../src/lessons/coordinates.mjs';
import {polygonLessons, polygonPaperTitles} from '../src/lessons/polygons.mjs';
import {printableDocument} from '../src/papers/render.mjs';

const frame=document.querySelector('#application'),results=document.querySelector('#results'),manual=document.querySelector('#manual');
let run='',prefix='',sourceHash='',busy=false,automatic=automaticChecks.map(([id])=>({id,status:'pending',notes:''}));
const served=['http:','https:'].includes(location.protocol);
class Blocked extends Error{}
const assert=(ok,message)=>{if(!ok)throw new Error(message);};
function appDocument(){try{return frame.contentDocument;}catch{throw new Blocked('The application frame is not accessible from this origin. Serve the extracted folder with the included server.');}}
async function waitFor(predicate,message,timeout=7000){
 const end=performance.now()+timeout;
 while(true){
  const value=predicate();if(value)return value;
  if(performance.now()>=end)break;
  await new Promise(resolve=>setTimeout(resolve,40));
 }
 throw new Error('Timed out: '+message);
}
function waitForAppNavigation(navigate,message,selector='.workspace',retryType='navigate'){
 let previous=appDocument();
 navigate();
 // A cold bundled page can take longer than a same-document UI update.
 // Require the new document so a previous successful run cannot satisfy this wait.
 return waitFor(()=>{
  const current=appDocument();
  if(!current||current===previous||current.readyState!=='complete')return false;
  const rendered=current.querySelector(selector);
  if(rendered)return rendered;
  // A stopped iframe load can report 'complete' before parsing finishes or the
  // app module runs. Retry that specific navigation once, on a new browser task.
  const navigation=current.defaultView.performance.getEntriesByType('navigation')[0];
  if(retryType&&current.URL!=='about:blank'&&navigation?.type===retryType&&navigation.domComplete>0&&navigation.domInteractive===0){
   retryType=null;previous=current;setTimeout(navigate,0);
  }
  return false;
 },message,45000);
}
async function reloadApplication(){
 // Give an immediately preceding route or language change its own browser task.
 await new Promise(resolve=>setTimeout(resolve,0));
 return waitForAppNavigation(()=>frame.contentWindow.location.reload(),'application reload','.workspace','reload');
}
function el(selector){const element=appDocument()?.querySelector(selector);assert(element,'Missing application control: '+selector);return element;}
function click(selector){const element=el(selector);assert(!element.disabled,'Disabled application control: '+selector);element.click();}
function input(selector,value){const element=el(selector);element.value=value;element.dispatchEvent(new frame.contentWindow.Event('input',{bubbles:true}));}
function change(selector,value){const element=el(selector);element.value=value;element.dispatchEvent(new frame.contentWindow.Event('change',{bubbles:true}));}
async function go(route,selector){frame.contentWindow.location.hash=route;await waitFor(()=>appDocument()?.querySelector(selector),'route '+route);}
function stored(key){try{return JSON.parse(localStorage.getItem(prefix+key));}catch{throw new Blocked('Browser storage is unavailable. Persistence checks need a browser origin with local saving enabled.');}}
function currentProfile(){const registry=stored('profiles'),profile=stored(registry?.active||'learner-1');if(!profile)throw new Blocked('The test profile was not saved. Inspect the application saving notice.');return profile;}
function latestSession(){return currentProfile().sessions.at(-1);}
async function startSession(ids,mode='practice',count=4){
 await go('setup/'+mode,'#session-setup');const form=el('#session-setup');
 form.querySelectorAll('[name="family"]').forEach(x=>x.checked=ids.includes(x.value));form.querySelector('[name="count"]').value=String(count);
 const previous=currentProfileSafe()?.sessions.length||0,previousId=currentProfileSafe()?.sessions.at(-1)?.id;form.requestSubmit();
 await waitFor(()=>{
  const doc=appDocument(),session=currentProfileSafe()?.sessions.at(-1),language=doc?.documentElement.lang==='zh-Hant'?'zh':'en';
  return session&&session.id!==previousId&&doc?.querySelector('#answer-form')&&doc.querySelector('.question-card h1')?.textContent===session.items[0].prompt[language];
 },'new session question');assert(currentProfile().sessions.length===previous+1,'A new session was not retained.');
}
function currentProfileSafe(){const registry=stored('profiles');return stored(registry?.active||'learner-1');}
function checkAnswer(value,reason=''){
 if(appDocument().querySelector('#answer-input'))input('#answer-input',value);else click('input[name="answer"][value="'+value+'"]');
 if(appDocument().querySelector('#reason-input'))input('#reason-input',reason);el('#answer-form').requestSubmit();
}
function drawResults(){
 results.replaceChildren();for(const [id,title] of automaticChecks){const item=automatic.find(x=>x.id===id),li=document.createElement('li'),strong=document.createElement('span'),small=document.createElement('small');li.dataset.status=item.status;strong.className='status';strong.textContent=id+' · '+title+' — '+item.status;small.textContent=item.notes;li.append(strong,small);results.append(li);}
}
function readManual(){return manualChecks.map(([id])=>({id,status:document.querySelector('#status-'+id).value,notes:document.querySelector('#notes-'+id).value}));}
function report(){return acceptanceReport({run,automatic,manual:readManual(),sourceHash,environment:{userAgent:navigator.userAgent,language:navigator.language,runnerViewport:{width:innerWidth,height:innerHeight},applicationViewport:{width:frame.clientWidth,height:frame.clientHeight},basePath:new URL('.',location.href).pathname}});}
function summary(){
 if(!run)return;const passed=automatic.filter(x=>x.status==='pass').length,failed=automatic.filter(x=>x.status==='fail').length,blocked=automatic.filter(x=>x.status==='blocked').length;
 document.querySelector('#summary').textContent=`Workflow checks: ${passed}/${automatic.length} passed; ${failed} failed; ${blocked} blocked. Acceptance record: ${report().status}. Manual observations are separate.`;
}
async function step(id,action){const result=automatic.find(x=>x.id===id);result.notes='Running…';drawResults();try{result.notes=String(await action()||'Observed expected application behaviour.');result.status='pass';}catch(error){result.status=error instanceof Blocked?'blocked':'fail';result.notes=error.message;}drawResults();summary();return result.status==='pass';}
function setBusy(value){busy=value;document.querySelectorAll('.controls button,.controls select').forEach(x=>x.disabled=value);document.querySelector('#run').disabled=value||!served;}
function clearOwnStorage(){
 if(!prefix)return;assert(prefix===acceptancePrefix(run),'Test storage prefix mismatch.');
 const keys=[];for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(key?.startsWith(prefix))keys.push(key);}for(const key of keys)localStorage.removeItem(key);
}
for(const [id,title] of manualChecks){
 const row=document.createElement('div'),label=document.createElement('label'),select=document.createElement('select'),notes=document.createElement('textarea');row.className='manual-row';label.htmlFor='status-'+id;label.textContent=id+' · '+title;select.id='status-'+id;
 for(const state of ['pending','pass','fail','blocked']){const option=document.createElement('option');option.value=state;option.textContent=state;select.append(option);}
 notes.id='notes-'+id;notes.maxLength=4000;notes.setAttribute('aria-label',title+' observation notes');notes.placeholder='Observed result, browser/zoom/print settings, and any defects. A pass requires a note.';
 row.append(label,select,notes);manual.append(row);select.addEventListener('change',summary);notes.addEventListener('input',summary);
}
drawResults();
document.querySelector('#connection').textContent=served?'Ready. Run workflow checks to open a fresh isolated application. Re-running replaces this page’s previous test run.':'This page requires HTTP. Run node tools/serve.mjs in the extracted project, then open http://127.0.0.1:5174/qa/index.html.';
setBusy(false);
document.querySelector('#run').addEventListener('click',async()=>{
 if(busy||!served)return;setBusy(true);
 try{
  frame.src='about:blank';try{clearOwnStorage();}catch{/* The next run will report unavailable storage. */}
  run=crypto.randomUUID();prefix=acceptancePrefix(run);automatic=automaticChecks.map(([id])=>({id,status:'pending',notes:''}));
  // Manual observations belong to the current run, never carry a pass into a rerun.
  for(const [id] of manualChecks){document.querySelector('#status-'+id).value='pending';document.querySelector('#notes-'+id).value='';}
  try{sourceHash=(await (await fetch('build.json',{cache:'no-store'})).json()).sourceHash||'';}catch{sourceHash='';}
  const loaded=await step('A01',async()=>{
   await waitForAppNavigation(()=>{frame.src=new URL('app.html?run='+run,location.href).href;},'lesson library','.home-hero');
   const doc=appDocument();
   assert(doc.documentElement.lang==='en','Expected English on a fresh run.');
   assert(doc.querySelectorAll('nav [aria-current="page"]').length===1,'Expected one current navigation item.');
   assert(doc.documentElement.scrollWidth<=doc.documentElement.clientWidth+2,'The lesson library overflows the viewport.');
   change('#study-year','S1');
   assert(doc.querySelectorAll('.study-topic').length===15,'Expected all 15 S1 topics.');
   input('#study-query','第１５單元');
   assert(doc.querySelectorAll('.study-topic').length===1&&el('.study-topic').hash==='#measurement','Unit number did not find the exact topic.');
   click('[data-action="language"]');
   assert(el('#study-year').value==='S1'&&el('.study-topic').textContent.includes('量度'),'Switching language lost the year or search.');
   input('#study-query','Where is zero?');
   assert(el('.study-lesson-links a').hash==='#lesson/SN-L1','Cross-language search did not find the individual lesson.');
   input('#study-query','zzzz');
   assert(doc.querySelector('.study-empty')&&el('#study-result-count').textContent.includes('0'),'No-match state missing.');
   click('[data-action="clear-lessons"]');
   assert(doc.querySelectorAll('.study-topic').length===39&&doc.activeElement===el('#study-query'),'Clear did not restore the topics and keyboard focus.');
   click('[data-action="language"]');
   return 'Full library, S1 filter, unit number, bilingual lesson search, clear and viewport width checked.';
  });
  if(!loaded)return;
  await step('A02',async()=>{await go('catalogue','#catalogue-search');assert(el('#catalogue-count').textContent.includes('52'),'Expected all 52 mapped topics.');input('#catalogue-search','JS8.1');assert(el('#catalogue-grid').querySelectorAll('.topic-card').length===1,'Official-reference search did not isolate one topic.');click('[data-action="clear-filters"]');assert(!new URL(frame.contentWindow.location.href).searchParams.has('q'),'Cleared search remains in the URL.');assert(el('#catalogue-grid').querySelectorAll('.topic-card').length===52,'Clear filters did not restore the topics.');});
  await step('A03',async()=>{
   await startSession(['signed'],'check');const id=latestSession().id;input('#answer-input','5/2');click('[data-action="language"]');assert(appDocument().documentElement.lang==='zh-Hant','Language did not switch.');assert(el('#answer-input').value==='5/2','Draft changed during language switch.');
   await reloadApplication();await waitFor(()=>appDocument()?.querySelector('#answer-input')&&appDocument().documentElement.lang==='zh-Hant','saved Chinese session after reload');assert(latestSession().id===id&&el('#answer-input').value==='5/2','Reload did not preserve the exact draft.');click('[data-action="language"]');
   const q=latestSession().items[0];checkAnswer(q.math);assert(latestSession().responses[0].attempts.at(-1).status==='wrong-form','Copied calculation received an unexpected result.');checkAnswer(q.answer);assert(latestSession().responses[0].attempts.at(-1).status==='correct','Final numerical answer was not accepted.');assert(appDocument().activeElement?.classList.contains('feedback'),'Submitted feedback did not receive focus.');
   click('[data-action="next"]');assert(latestSession().index===1,'Next question was not retained.');return 'English/Chinese draft, reload, requested answer form and feedback focus checked.';
  });
  await step('A04',async()=>{await startSession(['angle']);const q=latestSession().items[0];checkAnswer(q.answer,'Adjacent angles on a straight line total 180 degrees.');click('[data-action="solution"]');click('[data-action="self-review"]');assert(latestSession().responses[0].manualReview==='self','Self-review was not retained.');input('#reason-input','Revised reason');assert(latestSession().responses[0].manualReview===null,'Edited reason retained its review.');assert(el('#reason-review-status').textContent.includes('needs review'),'Review feedback did not update immediately.');});
  await step('A05',async()=>{const original=currentProfile(),count=original.sessions.length;await go('progress','#profile-form');el('#profile-form [name="name"]').value='Acceptance learner';el('#profile-form').requestSubmit();await waitFor(()=>appDocument()?.querySelector('#profile-select')?.value!==original.id,'second learner');assert(currentProfile().sessions.length===0,'New learner inherited another learner’s sessions.');change('#profile-select',original.id);await waitFor(()=>appDocument()?.querySelector('.home-hero'),'original learner overview');assert(currentProfile().id===original.id&&currentProfile().sessions.length===count,'Original learner work was not restored.');});
  await step('A06',async()=>{
   await go('paper','#paper-setup');
   change('[data-picker="scope"]','S1');
   const s1Topics=new Set([...el('#paper-setup').querySelectorAll('[name="family"]:checked')].map(box=>box.closest('label').dataset.familyTopic));
   assert(s1Topics.size===15&&!s1Topics.has('js-4'),'S1 mixed practice did not use the 15 S1 topics.');
   change('[data-picker="scope"]','js-15');
   assert(!el('.type-picker').open,'Individual question types should start collapsed.');
   assert(el('[data-action="build-paper"]').getBoundingClientRect().top<frame.contentWindow.innerHeight,'Worksheet action starts below the fold.');
   assert([...el('#paper-setup').querySelectorAll('[name="family"]:checked')].every(box=>box.closest('label').dataset.familyTopic==='js-15'),'Another topic remained selected.');
   el('.type-picker').open=true;
   click('[data-action="picker-none"]');
   assert(el('[data-action="build-paper"]').disabled,'Empty selection allowed worksheet creation.');
   click('[data-action="picker-suggested"]');
   const selectedCount=el('#paper-setup').querySelectorAll(':checked[name="family"]').length;
   assert(selectedCount>0&&!el('[data-action="build-paper"]').disabled,'Suggested questions were not restored.');
   click('[data-action="language"]');
   assert(el('.type-picker').open&&el('[data-picker="scope"]').value==='js-15'&&el('#paper-setup').querySelectorAll(':checked[name="family"]').length===selectedCount,'Language change lost the question selection.');
   click('[data-action="language"]');
   change('[data-picker="scope"]','all');
   const form=el('#paper-setup');form.querySelectorAll('[name="family"]').forEach(x=>x.checked=['signed','expression','equation','angle','choice','fraction'].includes(x.value));form.querySelector('[name="count"]').value='6';form.requestSubmit();await waitFor(()=>appDocument()?.querySelector('.paper-page'),'paper preview');const first=currentProfile().paper.items[0].question.id;click('[data-action="paper-down"][data-index="0"]');assert(currentProfile().paper.items[0].question.id!==first,'Question order did not change.');input('#paper-title','Acceptance paper');const saved=currentProfile().paper,hash=await identity(saved);await waitFor(()=>appDocument()?.querySelector('#paper-id')?.textContent===hash.slice(0,12),'matching edited paper ID');
   input('#paper-import',JSON.stringify(saved));click('[data-action="import-paper"]');await waitFor(()=>appDocument()?.querySelector('#paper-id')?.textContent===hash.slice(0,12),'reopened paper ID');assert(await identity(currentProfile().paper)===hash,'Reopening changed the saved paper.');return 'Order, edited preview identity and specification reopen checked; PDF output remains manual.';
  });
  await step('A07',async()=>{
   await go('progress','#progress-import');const before=currentProfile(),backup={kind:'secondary-mathquiz-progress',schema:1,profile:before};input('#progress-import',JSON.stringify(backup));click('[data-action="review-progress"]');assert(appDocument().querySelector('[data-action="confirm-progress"]'),'Valid import did not offer review confirmation.');click('[data-action="cancel-progress"]');assert(!appDocument().querySelector('[data-action="confirm-progress"]'),'Cancellation left a confirmation.');
   click('[data-action="review-progress"]');input('#progress-import','{');click('[data-action="review-progress"]');assert(!appDocument().querySelector('[data-action="confirm-progress"]'),'Failed review left a confirmation.');assert(JSON.stringify(currentProfile())===JSON.stringify(before),'Cancelled/failed review changed the saved learner.');
  });
  await step('A08',async()=>{
   frame.width='390';const measurements=[];for(const [route,selector] of [['home','.home-hero'],['catalogue','#catalogue-grid'],['setup/practice','#session-setup'],['paper','#paper-setup']]){await go(route,selector);await new Promise(resolve=>frame.contentWindow.requestAnimationFrame(()=>frame.contentWindow.requestAnimationFrame(resolve)));const doc=appDocument(),width=doc.documentElement.clientWidth,overflow=Math.max(doc.documentElement.scrollWidth,doc.body.scrollWidth)-width;measurements.push(route+': '+overflow+'px');assert(frame.contentWindow.innerWidth===390,'Frame did not provide a 390px layout viewport.');assert(overflow<=2,'Whole-page horizontal overflow on '+route+': '+overflow+'px.');}return measurements.join('; ')+'. Visual inspection and 200% zoom remain manual.';
  });
  frame.width=document.querySelector('#width').value;
  await step('A09',async()=>{await go('paper','#paper-setup');await waitFor(()=>appDocument()?.querySelector('mfrac'),'rendered paper fraction');const fraction=el('mfrac'),top=fraction.children[0].getBoundingClientRect(),bottom=fraction.children[1].getBoundingClientRect(),box=fraction.getBoundingClientRect();assert(top.width>0&&bottom.width>0&&top.top<bottom.top&&box.height>Math.max(top.height,bottom.height),'Fraction does not have stacked numerator/denominator geometry.');return 'Native fraction stacking measured on screen; print and assistive output remain manual.';});

  await step('A10',async()=>{
   const names={en:['Where is zero?','Moves, inverses and sign patterns','A change is not a final value'],'zh-Hant':['零在哪裏？','移動、逆運算與符號規律','變化不等於最後數值']};
   for(const language of ['en','zh-Hant']){
    if(appDocument().documentElement.lang!==language)click('[data-action="language"]');
    for(let i=0;i<3;i++){
     await go('lesson/SN-L'+(i+1),'.lesson-roadmap');await waitFor(()=>appDocument()?.querySelector('h1')?.textContent===names[language][i],'correct lesson title');
     assert(appDocument().querySelectorAll('.lesson-model').length===2,'Expected two worked models.');assert(appDocument().querySelectorAll('[aria-current="step"]').length===1,'Expected one current lesson.');
     frame.width='390';await new Promise(resolve=>frame.contentWindow.requestAnimationFrame(()=>frame.contentWindow.requestAnimationFrame(resolve)));
     const doc=appDocument(),overflow=Math.max(doc.body.scrollWidth,doc.documentElement.scrollWidth)-doc.documentElement.clientWidth;assert(overflow<=2,'Lesson horizontal overflow '+language+' '+i+': '+overflow);
    }
   }
   assert(['SN-L1','SN-L2','SN-L3'].every(id=>currentProfile().studied.includes('lesson:'+id+':v1')),'Study exposure was not retained.');
   click('[data-action="language"]');frame.width='1120';return 'All three lesson titles/models/routes checked in both languages; 390px overflow ≤2px; study exposure retained. Spoken accessibility and content review remain manual.';
  });
  await step('A11',async()=>{
   const ids=['SN01','SN02','SN03','SN04','SN05','SN06'];await startSession(ids,'check',6);input('#answer-input','-3/2');click('[data-action="language"]');await reloadApplication();await waitFor(()=>appDocument()?.querySelector('#answer-input'),'curriculum draft after reload');assert(el('#answer-input').value==='-3/2','Curriculum draft changed.');click('[data-action="language"]');
   for(let i=0;i<6;i++){
    const q=latestSession().items[i];assert(q.id===ids[i]&&q.version===1,'Wrong curriculum identity/version.');
    if(q.options){el('input[name="answer"][value="'+q.answer+'"]').click();el('#answer-form').requestSubmit();}else checkAnswer(q.answer,q.manualReason?'Final minus initial, with the sign interpreted as rise or fall.':'');
    assert(latestSession().responses[i].attempts.at(-1)?.status==='correct','Curriculum answer did not check.');
    if(q.manualReason){assert(el('#reason-review-status').textContent.includes('needs review'),'Reason was automatically verified.');click('[data-action="solution"]');click('[data-action="self-review"]');input('#reason-input','Changed explanation');assert(latestSession().responses[i].manualReview===null,'Edited curriculum reason retained review.');}
    click('[data-action="next"]');
   }
   assert(latestSession().completedAt,'Curriculum check not completed.');return 'All six version-1 curriculum families checked; bilingual draft/reload and independent/manual reason labels exercised.';
  });
  await step('A12',async()=>{
   await go('paper','#paper-setup');const form=el('#paper-setup');form.querySelectorAll('[name="family"]').forEach(x=>x.checked=/^SN0[1-6]$/.test(x.value));form.querySelector('[name="count"]').value='6';form.requestSubmit();await waitFor(()=>appDocument()?.querySelector('.paper-page'),'curriculum paper');
   assert(currentProfile().paper.items.every(i=>i.question.id.startsWith('SN')),'Development fixtures entered the curriculum paper.');assert(appDocument().querySelector('.signed-numberline'),'Missing paper number line.');
   change('#paper-lang','zh');
   const spec=currentProfile().paper,hash=await identity(spec);await waitFor(()=>appDocument()?.querySelector('#paper-id')?.textContent===hash.slice(0,12),'Chinese curriculum paper identity');click('[data-action="toggle-key"]');await waitFor(()=>appDocument()?.querySelector('.solution'),'Chinese curriculum key');assert(el('#paper-pages').textContent.includes('最後'),'Chinese contextual solution missing.');
   return 'Six curriculum snapshots, Chinese paper hash, number line and contextual solution key rendered. Actual PDF pagination remains a manual observation.';
  });

  await step('A13',async()=>{
   const names={en:['Say it, group it, write it','A pattern is a proposal','Follow the processing rule'],'zh-Hant':['說清、分組、寫成式','規律是一個有理由的提議','依規則處理輸入']};
   for(const language of ['en','zh-Hant']){
    if(appDocument().documentElement.lang!==language)click('[data-action="language"]');
    for(let i=0;i<3;i++){
     await go('lesson/EX-L'+(i+1),'.lesson-roadmap');await waitFor(()=>appDocument()?.querySelector('h1')?.textContent===names[language][i],'expression lesson title');assert(appDocument().querySelectorAll('.lesson-model').length===(i===0?4:3),'Expression model count mismatch.');
     frame.width='390';await new Promise(resolve=>frame.contentWindow.requestAnimationFrame(()=>frame.contentWindow.requestAnimationFrame(resolve)));const doc=appDocument();assert(Math.max(doc.body.scrollWidth,doc.documentElement.scrollWidth)-doc.documentElement.clientWidth<=2,'Expression lesson overflow '+language+' '+i);
    }
   }
   click('[data-action="language"]');frame.width='1120';return 'All three expression lessons, model counts and 390px reflow checked in English/Traditional Chinese.';
  });
  await step('A14',async()=>{
   await startSession(['EX01','EX02','EX03','EX04','EX05','EX06'],'check',6);
   for(let i=0;i<6;i++){
    const q=latestSession().items[i];if(q.options){el('input[name="answer"][value="'+q.answer+'"]').click();el('#answer-form').requestSubmit();}else checkAnswer(q.answer,q.manualReason?'A formula or rule that fits the stated quantities.':'');
    if(q.contract.type==='manual'){
     assert(latestSession().responses[i].attempts.at(-1).status==='manual','Manual response received an automatic correctness grade.');assert(el('.feedback').textContent.includes('not been automatically judged'),'Manual feedback missing.');
     click('[data-action="solution"]');click('[data-action="self-review"]');input('#answer-input','a revised proposal');assert(latestSession().responses[i].manualReview===null,'Answer editing retained self-review.');
     click('[data-action="language"]');await reloadApplication();await waitFor(()=>appDocument()?.querySelector('#answer-input'),'manual draft reload');assert(el('#answer-input').value==='a revised proposal','Manual draft lost across language/reload.');click('[data-action="language"]');
     click('[data-action="self-review"]');assert(el('#action-error').textContent.includes('current answer'),'Unrecorded edit was allowed to self-review.');checkAnswer(q.answer,'The recorded proposal is now ready for manual review.');
    }
    click('[data-action="next"]');
   }
   assert(latestSession().completedAt,'Expression check not completed.');assert(appDocument().querySelector('.result-grid .metric strong').textContent==='4 / 4','Manual responses entered the automatic denominator.');assert(appDocument().querySelector('#main').textContent.includes('excluded from the automatic-score denominator'),'Manual-score explanation missing.');
   return 'All six expression families exercised; manual responses stayed ungraded, bilingual drafts survived, edits invalidated self-review, and automatic result remained 4/4.';
  });
  await step('A15',async()=>{
   await go('expressions','[data-action="expressions-paper"]');click('[data-action="expressions-paper"]');await waitFor(()=>appDocument()?.querySelector('.paper-page'),'expression paper');assert(currentProfile().paper.items.every(i=>i.question.id.startsWith('EX')),'Wrong families in expression paper.');
   change('#paper-lang','zh');const spec=currentProfile().paper,hash=await identity(spec);await waitFor(()=>appDocument()?.querySelector('#paper-id')?.textContent===hash.slice(0,12),'Chinese expression paper ID');click('[data-action="toggle-key"]');await waitFor(()=>appDocument()?.querySelector('.solution'),'expression key');assert(el('#paper-pages').textContent.includes('人工評閱'),'Manual rubric missing.');assert(!el('#paper-pages').textContent.includes('[object Object]'),'Untranslated choice object printed.');assert(appDocument().querySelector('msub'),'Sequence subscript not rendered.');
   return 'Expression paper, translated choices, sequence subscript and Chinese manual rubrics rendered; actual PDF remains a separate observation.';
  });

  await step('A16',async()=>{
   const names={en:['What counts as a solution?','Keep every step equal','Model, solve, interpret'],'zh-Hant':['怎樣才算是方程的解？','每一步都保持相等','建模、求解、解釋']};
   for(const language of ['en','zh-Hant']){
    if(appDocument().documentElement.lang!==language)click('[data-action="language"]');
    for(let i=0;i<3;i++){
     await go('lesson/EQ-L'+(i+1),'.lesson-roadmap');await waitFor(()=>appDocument()?.querySelector('h1')?.textContent===names[language][i],'equation lesson title '+language+' '+i);assert(el('h1').textContent===names[language][i],'Equation lesson title mismatch.');assert(appDocument().querySelectorAll('.lesson-model').length===[2,3,4][i],'Unexpected equation lesson model count.');
     frame.width='390';await new Promise(resolve=>frame.contentWindow.requestAnimationFrame(()=>frame.contentWindow.requestAnimationFrame(resolve)));const doc=appDocument();assert(Math.max(doc.body.scrollWidth,doc.documentElement.scrollWidth)-doc.documentElement.clientWidth<=2,'Equation lesson horizontal overflow.');
    }
   }
   assert(['EQ-L1','EQ-L2','EQ-L3'].every(id=>currentProfile().studied.includes('lesson:'+id+':v2')),'Equation study exposure missing.');
   click('[data-action="language"]');frame.width='1120';return 'Three equation lessons, all nine models, English/Traditional Chinese titles and 390px reflow checked; study exposure retained.';
  });
  await step('A17',async()=>{
   const ids=['EQ01','EQ02','EQ03','EQ04','EQ05','EQ06'];await startSession(ids,'check',6);
   for(let i=0;i<6;i++){
    const q=latestSession().items[i];assert(q.id===ids[i]&&q.version===(q.id==='EQ04'?2:1),'Wrong equation identity/version.');
    if(i===1){input('#answer-input','-3/2');click('[data-action="language"]');await reloadApplication();await waitFor(()=>appDocument()?.querySelector('#answer-input'),'equation numeric draft reload');assert(el('#answer-input').value==='-3/2','Equation draft lost.');click('[data-action="language"]');}
    const reason='Substitute in the original, preserve equality and interpret the given units.';
    if(q.options){el('input[name="answer"][value="'+q.answer+'"]').click();if(q.manualReason)input('#reason-input',reason);el('#answer-form').requestSubmit();}else checkAnswer(q.answer,q.manualReason?reason:'');
    assert(latestSession().responses[i].attempts.at(-1)?.status==='correct','Equation answer did not check.');
    if(q.manualReason){assert(el('#reason-review-status').textContent.includes('needs review'),'Equation reasoning was automatically verified.');click('[data-action="solution"]');click('[data-action="self-review"]');assert(latestSession().responses[i].manualReview==='self','Equation self-review not retained.');input('#reason-input','Revised reasoning');assert(latestSession().responses[i].manualReview===null,'Edited equation reason retained self-review.');}
    click('[data-action="next"]');
   }
   assert(latestSession().completedAt,'Equation session not completed.');assert(el('.result-grid .metric strong').textContent==='6 / 6','Equation automatic score mismatch.');assert(el('#main').textContent.includes('Correct final answers do not verify written reasoning'),'Equation takeaway missing.');return 'Six equation families checked; bilingual numeric draft/reload, manual-reason labels and edit invalidation exercised; automatic answer score 6/6.';
  });
  await step('A18',async()=>{
   await go('equations','[data-action="equations-paper"]');click('[data-action="equations-paper"]');await waitFor(()=>appDocument()?.querySelector('.paper-page'),'equations paper');assert(currentProfile().paper.items.every(i=>i.question.id.startsWith('EQ')),'Non-equation family in paper.');
   change('#paper-lang','zh');const hash=await identity(currentProfile().paper);await waitFor(()=>appDocument()?.querySelector('#paper-id')?.textContent===hash.slice(0,12),'Chinese equation paper identity');if(!appDocument().querySelector('.solution'))click('[data-action="toggle-key"]');await waitFor(()=>appDocument()?.querySelector('.solution'),'equation key');assert(el('#paper-pages').textContent.includes('人工評閱'),'Equation reasoning rubric missing.');assert(appDocument().querySelector('.equation-panels'),'Equation panels absent.');assert(appDocument().querySelector('.expression-table'),'Context cost table absent.');assert(!el('#paper-pages').textContent.includes('[object Object]'),'Untranslated equation choice object.');return 'Nine equation snapshots, Chinese paper/key hash, substitution panels, fee tables and separate reasoning rubrics rendered; actual PDF remains pending.';
  });

  await step('A19',async()=>{
   const names={en:['Name the relation before calculating','Given parallel, or proving parallel?','From a diagram to a deduction'],'zh-Hant':['先辨關係，再作計算','已知平行，還是要判定平行？','由圖形走向演繹推論']};
   for(const language of ['en','zh-Hant']){
    if(appDocument().documentElement.lang!==language)click('[data-action="language"]');
    for(let i=0;i<3;i++){
     await go('lesson/GE-L'+(i+1),'.lesson-roadmap');await waitFor(()=>appDocument()?.querySelector('h1')?.textContent===names[language][i],'angle lesson title');assert(appDocument().querySelectorAll('.lesson-model').length===3,'Expected three geometry models.');assert(appDocument().querySelectorAll('.lesson-model > .angle-figure').length===3,'Geometry models missing.');frame.width='390';await new Promise(resolve=>frame.contentWindow.requestAnimationFrame(()=>frame.contentWindow.requestAnimationFrame(resolve)));const doc=appDocument();assert(Math.max(doc.body.scrollWidth,doc.documentElement.scrollWidth)-doc.documentElement.clientWidth<=2,'Geometry lesson horizontal overflow.');
    }
   }
   assert(['GE-L1','GE-L2','GE-L3'].every(id=>currentProfile().studied.includes('lesson:'+id+':v2')),'Geometry study exposure missing.');click('[data-action="language"]');frame.width='1120';return 'Three bilingual angle lessons, three geometry models each and 390px page reflow checked; content/diagram judgement remains manual.';
  });
  await step('A20',async()=>{
   const ids=['GE01','GE02','GE03','GE04','GE05','GE06','GE07','GE08','GE09'];
   await go('angles','[data-action="angles-check"]');click('[data-action="angles-check"]');
   await waitFor(()=>appDocument()?.querySelector('#answer-form')&&latestSession().items.map(q=>q.id).join()===ids.join(),'complete geometry check');
   for(let i=0;i<ids.length;i++){
    const q=latestSession().items[i];assert(q.id===ids[i]&&q.version===1,'Geometry identity/version mismatch.');const reason='I cite the given relation and justify each equality or deduction.';
    if(q.options){el('input[name="answer"][value="'+q.answer+'"]').click();if(q.manualReason)input('#reason-input',reason);el('#answer-form').requestSubmit();}else checkAnswer(q.answer,q.manualReason?reason:'');
    assert(latestSession().responses[i].attempts.at(-1)?.status===(q.id==='GE06'?'manual':'correct'),'Proof received an automatic grade or geometry answer failed.');
    if(q.manualReason){click('[data-action="solution"]');click('[data-action="self-review"]');input('#reason-input','Revised geometric reasoning');assert(latestSession().responses[i].manualReview===null,'Edited geometry reason retained review.');}
    if(q.id==='GE06'){
     assert(latestSession().responses[i].priorExposure,'A redrawn general proof counted as fresh.');input('#answer-input','A revised proof outline');click('[data-action="language"]');await reloadApplication();await waitFor(()=>appDocument()?.querySelector('#answer-input'),'proof draft reload');assert(el('#answer-input').value==='A revised proof outline','Proof draft lost.');click('[data-action="language"]');click('[data-action="self-review"]');assert(el('#action-error').textContent.includes('current answer'),'Unrecorded proof edit could be self-reviewed.');checkAnswer(q.answer,reason);
    }
    click('[data-action="next"]');
   }
   assert(el('.result-grid .metric strong').textContent==='8 / 8','Proof entered automatic score denominator.');assert(el('#main').textContent.includes('excluded from the automatic-score denominator'),'Manual proof score notice missing.');return 'Nine geometry families, 8/8 automatic answer score, wholly manual proof, redraw exposure, bilingual proof draft/reload and review invalidation checked.';
  });
  await step('A21',async()=>{
   await go('angles','[data-action="angles-paper"]');click('[data-action="angles-paper"]');await waitFor(()=>appDocument()?.querySelector('.paper-page'),'geometry paper');assert(currentProfile().paper.items.every(i=>i.question.id.startsWith('GE')),'Non-geometry family in paper.');change('#paper-lang','zh');const hash=await identity(currentProfile().paper);await waitFor(()=>appDocument()?.querySelector('#paper-id')?.textContent===hash.slice(0,12),'Chinese geometry paper identity');if(!appDocument().querySelector('.solution'))click('[data-action="toggle-key"]');await waitFor(()=>appDocument()?.querySelector('.solution'),'geometry key');assert(appDocument().querySelectorAll('.angle-geometry').length===9,'Expected nine paper diagrams.');assert(el('#paper-pages').textContent.includes('人工評閱'),'Proof review rubric missing.');assert(!el('#paper-pages').textContent.includes('[object Object]'),'Untranslated geometry choice.');assert(currentProfile().paper.items.find(i=>i.question.id==='GE06').question.contract.type==='manual','Proof contract changed.');return 'Nine versioned geometry snapshots, Chinese paper/key hash, diagrams and manually reviewed proof rubric rendered; actual PDF remains separate.';
  });
  await step('A22',async()=>{
   await startSession(['SN01'],'check',4);input('#answer-input','-17');
   for(const language of ['en','zh']){
    if(appDocument().documentElement.lang!==(language==='zh'?'zh-Hant':'en'))click('[data-action="language"]');
    const route=frame.contentWindow.location.hash,form=el('#answer-form'),before=JSON.stringify(currentProfile());
    click('a.skip');assert(frame.contentWindow.location.hash===route,'Skip link changed the route.');
    assert(el('#answer-form')===form,'Skip link rebuilt the answer form.');
    assert(el('#answer-input').value==='-17'&&JSON.stringify(currentProfile())===before,'Skip link changed the answer draft.');
    assert(appDocument().activeElement===el('#main'),'Skip link did not focus the main content.');
   }
   // A synchronous width read can precede the browser's resize event. Let the
   // mobile layout be reported before simulating a user who opens its menu.
   const viewport=frame.contentWindow;
   if(viewport.innerWidth!==390){
    let reachedMobile=false;
    const onResize=()=>{if(viewport.innerWidth===390)reachedMobile=true;};
    viewport.addEventListener('resize',onResize);
    try{frame.width='390';await waitFor(()=>reachedMobile,'mobile resize event');}
    finally{viewport.removeEventListener('resize',onResize);}
   }
   click('.mobile-menu');assert(el('.main-column').inert,'Background remains keyboard-active while the menu is open.');
   assert(el('.sidebar').getAttribute('aria-modal')==='true','Menu lacks modal semantics.');
   const controls=[...appDocument().querySelectorAll('.sidebar a[href], .sidebar button')].filter(x=>x.getClientRects().length&&!x.disabled);
   const first=controls[0],last=controls.at(-1),key=(value,shift=false)=>appDocument().activeElement.dispatchEvent(new frame.contentWindow.KeyboardEvent('keydown',{key:value,shiftKey:shift,bubbles:true,cancelable:true}));
   first.focus();key('Tab',true);assert(appDocument().activeElement===last,'Reverse Tab escaped the menu.');
   key('Tab');assert(appDocument().activeElement===first,'Forward Tab escaped the menu.');
   key('Escape');assert(!el('.main-column').inert&&!el('.sidebar').classList.contains('open'),'Escape did not restore the background.');
   assert(appDocument().activeElement===el('.mobile-menu'),'Escape did not return focus to the menu button.');
   click('.mobile-menu');frame.width='1120';await waitFor(()=>viewport.innerWidth===1120&&!el('.main-column').inert,'desktop resize releases the menu');
   return 'English/Chinese skip links preserved the route, answer form and draft; mobile focus boundaries, background isolation, Escape and desktop resize passed. Synthetic key events check handlers; native keyboard and spoken output remain separate.';
  });
  await step('A23',async()=>{
   if(appDocument().documentElement.lang!=='en')click('[data-action="language"]');
   await go('lesson/EX-L1','.lesson-model');
   const rectangle=el('[data-expression-family="EX03"] h3').textContent.includes('rectangle');
   const lessonText=el('[data-expression-family="EX03"] details').textContent;
   assert(lessonText.includes('Manual review of the whole response'),'Lesson review criteria missing.');
   const halfFactor=text=>/bh\s*\/\s*2/.test(text);
   assert(halfFactor(lessonText)===!rectangle,'Lesson review criteria do not match the area shape.');
   await startSession(['EX03'],'check',4);
   for(let i=0;i<4;i++){
    const q=latestSession().items[i],triangle=q.model.shape==='triangle';
    for(const language of ['en','zh']){
     if(appDocument().documentElement.lang!==(language==='zh'?'zh-Hant':'en'))click('[data-action="language"]');
     assert(halfFactor(el('#answer-form').textContent)===triangle,'Practice rubric does not match the retained area model in '+language+'.');
    }
    checkAnswer(triangle?'A = bh/2':'A = bh',triangle?'Two congruent triangles make a parallelogram; use square units.':'Multiply the perpendicular lengths; use square units.');
    assert(latestSession().responses[i].attempts.at(-1).status==='manual','Area formula was automatically graded.');click('[data-action="next"]');
   }
   const spec=await (await fetch('../samples/expressions/en_Specification.json',{cache:'no-store'})).json();
   assert(spec.items[2].question.model.shape==='rectangle','Expected retained rectangle sample.');
   await go('paper','#paper-import');input('#paper-import',JSON.stringify(spec));click('[data-action="import-paper"]');await waitFor(()=>appDocument()?.querySelector('.paper-page'),'imported marking paper');
   if(!appDocument().querySelector('.solution'))click('[data-action="toggle-key"]');
   for(const language of ['en','zh']){
    change('#paper-lang',language);const hash=await identity(currentProfile().paper);await waitFor(()=>appDocument()?.querySelector('#paper-id')?.textContent===hash.slice(0,12),'marking key language');
    const key=el('#paper-pages').textContent,area=el('#paper-pages').querySelectorAll('.paper-question')[2].querySelector('.solution').textContent;
    assert(!/(^|[^\d])0\s*(?:marks?|分)/.test(key),'Key contains zero-mark criteria.');
    assert(!area.includes('1/2')&&!area.includes(language==='zh'?'三角形':'triangle'),'Rectangle key requests triangle reasoning.');
   }
   const equations=await (await fetch('../samples/equations/en_Specification.json',{cache:'no-store'})).json();input('#paper-import',JSON.stringify(equations));click('[data-action="import-paper"]');await waitFor(()=>appDocument()?.querySelector('#paper-pages')?.textContent.includes('Linear equations'),'imported selection paper');
   change('[data-paper-index="0"][data-field="marks"]','1');const edited=await identity(currentProfile().paper);await waitFor(()=>appDocument()?.querySelector('#paper-id')?.textContent===edited.slice(0,12),'edited-mark key');
   const guide=el('#paper-pages .paper-question .solution').textContent;assert(guide.includes('Selection: 1 mark')&&guide.includes('no separate reason mark'),'One-mark choice guidance lost manual reason review.');
   return 'Lesson and English/Chinese practice criteria follow the actual area shape; retained rectangle paper/key and edited one-mark selection keep manual review without zero-mark criteria. Version-1 question snapshots remain valid.';
  });
  await step('A24',async()=>{
   const fixture=await (await fetch('../tests/fixtures/bundled-currency-v1.json',{cache:'no-store'})).json();
   await go('paper','#paper-import');const legacy=structuredClone(currentProfile().paper);legacy.title='Retained bundled fee snapshots';legacy.items=fixture.questions.map(question=>({question,marks:question.marks,lines:6}));
   input('#paper-import',JSON.stringify(legacy));click('[data-action="import-paper"]');await waitFor(()=>currentProfile().paper.title===legacy.title,'historical fee paper import');
   const before=JSON.stringify(currentProfile().paper);await reloadApplication();await waitFor(()=>appDocument()?.querySelector('.paper-page'),'historical fee paper reload');assert(JSON.stringify(currentProfile().paper)===before,'Historical fee snapshots were rewritten or lost.');
   await startSession(['EQ05','EQ06'],'check',6);
   for(const q of latestSession().items)for(const language of ['en','zh'])assert((q.prompt[language].match(/\$/g)||[]).length===3,'Bundled fee prompt lost a literal currency marker.');
   for(const language of ['en','zh']){
    if(appDocument().documentElement.lang!==(language==='zh'?'zh-Hant':'en'))click('[data-action="language"]');
    assert((el('.question-card h1').textContent.match(/\$/g)||[]).length===3,'Rendered fee prompt lost currency markers.');
   }
   return 'Published HTML preserves all three currency markers in both languages; exact historical bundled fee papers import and reload without changing retained snapshots. Modular/bundled parity and tamper rejection also have Node regressions.';
  });

  await step('A25',async()=>{
   for(const language of ['en','zh']){
    if(appDocument().documentElement.lang!==(language==='zh'?'zh-Hant':'en'))click('[data-action="language"]');
    await go('basic','[data-action="basic-check"]');assert(el('.lesson-grid').children.length===4,'Missing basic lessons.');
    frame.width='390';await waitFor(()=>frame.contentWindow.innerWidth===390,'basic mobile viewport');
    for(const id of ['BC-L1','BC-L2','BC-L4','BC-L3']){
     await go('lesson/'+id,'[data-action="basic-lesson-check"]');await waitFor(()=>appDocument()?.querySelector('.lesson-roadmap [aria-current="step"]')?.getAttribute('href')==='#lesson/'+id,'current basic lesson '+id);assert(el('.lesson-roadmap').querySelectorAll('a').length===4,'Missing basic roadmap.');assert(el('.lesson-explanation').textContent.length>60,'Brief basic explanation.');assert(appDocument().documentElement.scrollWidth<=frame.contentWindow.innerWidth+1,'Basic lesson overflows at 390px.');
     assert(currentProfile().studied.includes('lesson:'+id+':v1'),'Basic study exposure not retained.');
    }
   }
   frame.width='1120';return 'Four lessons in both languages, study exposure, roadmap and 390px reflow passed.';
  });
  await step('A26',async()=>{
   if(appDocument().documentElement.lang!=='en')click('[data-action="language"]');
   await go('basic','[data-action="basic-check"]');click('[data-action="basic-check"]');await waitFor(()=>appDocument()?.querySelector('#answer-form'),'eleven-family basic check');
   const s=latestSession();assert(s.items.length===11&&new Set(s.items.map(q=>q.id)).size===11,'Not all eleven families present.');
   click('input[name="answer"][value="yes"]');click('[data-action="language"]');await reloadApplication();await waitFor(()=>appDocument()?.querySelector('input[name="answer"][value="yes"]'),'basic draft reload');assert(el('input[name="answer"][value="yes"]').checked&&latestSession().responses[0].input==='yes'&&latestSession().id===s.id,'Basic draft changed on reload.');click('[data-action="language"]');
   for(let i=0;i<11;i++){
    const q=latestSession().items[i];checkAnswer(q.answer,q.manualReason?'Method and exponent choice need review.':'');assert(latestSession().responses[i].attempts.at(-1).status==='correct','Basic answer not accepted.');
    if(q.manualReason){assert(latestSession().responses[i].manualReview===null,'Reason automatically verified.');click('[data-action="solution"]');click('[data-action="self-review"]');input('#reason-input','Edited method');assert(latestSession().responses[i].manualReview===null,'Reason edit retained review.');}
    click('[data-action="next"]');
   }
   assert(el('.result-grid').textContent.includes('11 / 11'),'Basic automatic denominator wrong.');return 'All eleven families answered, bilingual draft reloaded, reasoning remained separate and edits invalidated review.';
  });
  await step('A27',async()=>{
   await go('basic','[data-action="basic-paper"]');click('[data-action="basic-paper"]');await waitFor(()=>appDocument()?.querySelector('.paper-page'),'basic paper');
   assert(currentProfile().paper.items.length===11,'Basic paper omitted a family.');const snapshot=JSON.stringify(currentProfile().paper);
   await reloadApplication();await waitFor(()=>appDocument()?.querySelector('.paper-page'),'basic paper reopen');assert(JSON.stringify(currentProfile().paper)===snapshot,'Basic paper snapshots changed on reload.');
   if(!appDocument().querySelector('.solution'))click('[data-action="toggle-key"]');
   for(const language of ['en','zh']){
    change('#paper-lang',language);const hash=await identity(currentProfile().paper);await waitFor(()=>appDocument()?.querySelector('#paper-id')?.textContent===hash.slice(0,12),'basic paper identity');
    assert(el('#paper-pages').querySelectorAll('.paper-question').length===11,'Basic question numbering changed.');assert(el('#paper-pages').querySelectorAll('.solution').length===11,'Basic key incomplete.');assert(!el('#paper-pages').textContent.includes('[object Object]'),'Choice labels not translated.');assert(el('#paper-pages').querySelectorAll('msup').length>=1,'Power exponent not rendered as a superscript.');
    const reason=el('#paper-pages .paper-question .solution').textContent;assert(reason.includes(language==='en'?'manual review':'人工'),'Basic reason lost manual status.');
   }
   return 'Eleven snapshots survived reload; language-sensitive identities, MathML powers, choice labels and manual criteria passed.';
  });
  await step('A28',async()=>{
   for(const language of ['en','zh']){
    if(appDocument().documentElement.lang!==(language==='zh'?'zh-Hant':'en'))click('[data-action="language"]');
    await go('percentages','[data-action="percentages-check"]');assert(el('.lesson-grid').children.length===4,'Missing percentages lessons.');
    frame.width='390';await waitFor(()=>frame.contentWindow.innerWidth===390,'percentages mobile viewport');
    for(const id of ['PC-L1','PC-L2','PC-L3','PC-L4']){
     await go('lesson/'+id,'[data-action="percentages-lesson-check"]');await waitFor(()=>appDocument()?.querySelector('.lesson-roadmap [aria-current="step"]')?.getAttribute('href')==='#lesson/'+id,'current percentages lesson '+id);assert(el('.lesson-roadmap').querySelectorAll('a').length===4,'Missing percentages roadmap.');assert(el('.lesson-explanation').textContent.length>60,'Brief percentages explanation.');assert(appDocument().documentElement.scrollWidth<=frame.contentWindow.innerWidth+1,'Percentage lesson overflows at 390px.');
     assert(currentProfile().studied.includes('lesson:'+id+':v1'),'Percentage study exposure not retained.');
    }
   }
   frame.width='1120';return 'Four lessons in both languages, study exposure, roadmap and 390px reflow passed.';
  });
  await step('A29',async()=>{
   if(appDocument().documentElement.lang!=='en')click('[data-action="language"]');
   await go('percentages','[data-action="percentages-check"]');click('[data-action="percentages-check"]');await waitFor(()=>appDocument()?.querySelector('#answer-form'),'eleven-family percentages check');
   const s=latestSession();assert(s.items.length===11&&new Set(s.items.map(q=>q.id)).size===11,'Not all eleven families present.');
   input('#answer-input','-50/3');click('[data-action="language"]');await reloadApplication();await waitFor(()=>appDocument()?.querySelector('#answer-input'),'percentages draft reload');assert(el('#answer-input').value==='-50/3'&&latestSession().responses[0].input==='-50/3'&&latestSession().id===s.id,'Percentage draft changed on reload.');click('[data-action="language"]');
   for(let i=0;i<11;i++){
    const q=latestSession().items[i];checkAnswer(q.answer,q.manualReason?'Base quantity and interpretation need review.':'');assert(latestSession().responses[i].attempts.at(-1).status==='correct','Percentage answer not accepted.');
    if(q.manualReason){assert(latestSession().responses[i].manualReview===null,'Reason automatically verified.');click('[data-action="solution"]');click('[data-action="self-review"]');input('#reason-input','Edited method');assert(latestSession().responses[i].manualReview===null,'Reason edit retained review.');}
    click('[data-action="next"]');
   }
   assert(el('.result-grid').textContent.includes('11 / 11'),'Percentage automatic denominator wrong.');return 'All eleven families answered, bilingual draft reloaded, reasoning remained separate and edits invalidated review.';
  });
  await step('A30',async()=>{
   await go('percentages','[data-action="percentages-paper"]');click('[data-action="percentages-paper"]');await waitFor(()=>appDocument()?.querySelector('.paper-page'),'percentages paper');
   assert(currentProfile().paper.items.length===11,'Percentage paper omitted a family.');const snapshot=JSON.stringify(currentProfile().paper);
   await reloadApplication();await waitFor(()=>appDocument()?.querySelector('.paper-page'),'percentages paper reopen');assert(JSON.stringify(currentProfile().paper)===snapshot,'Percentage paper snapshots changed on reload.');
   if(!appDocument().querySelector('.solution'))click('[data-action="toggle-key"]');
   for(const language of ['en','zh']){
    change('#paper-lang',language);const hash=await identity(currentProfile().paper);await waitFor(()=>appDocument()?.querySelector('#paper-id')?.textContent===hash.slice(0,12),'percentages paper identity');
    assert(el('#paper-pages').querySelectorAll('.paper-question').length===11,'Percentage question numbering changed.');assert(el('#paper-pages').querySelectorAll('.solution').length===11,'Percentage key incomplete.');assert(!el('#paper-pages').textContent.includes('[object Object]'),'Choice labels not translated.');assert(el('#paper-pages').querySelectorAll('.percentage-model').length>=1,'Percentage reference diagrams missing.');
    const reason=el('#paper-pages .paper-question .solution').textContent;assert(reason.includes(language==='en'?'manual review':'人工'),'Percentage reason lost manual status.');
   }
   return 'Eleven snapshots survived reload; language-sensitive identities, MathML reference diagrams, values and manual criteria passed.';
  });
  await step('A31',async()=>{
   for(const language of ['en','zh']){
    if(appDocument().documentElement.lang!==(language==='zh'?'zh-Hant':'en'))click('[data-action="language"]');
    await go('ratios','[data-action="ratios-check"]');assert(el('.lesson-grid').children.length===4,'Missing ratios lessons.');
    frame.width='390';await waitFor(()=>frame.contentWindow.innerWidth===390,'ratios mobile viewport');
    for(const id of ['RP-L1','RP-L2','RP-L3','RP-L4']){
     await go('lesson/'+id,'[data-action="ratios-lesson-check"]');await waitFor(()=>appDocument()?.querySelector('.lesson-roadmap [aria-current="step"]')?.getAttribute('href')==='#lesson/'+id,'current ratios lesson '+id);assert(el('.lesson-roadmap').querySelectorAll('a').length===4,'Missing ratios roadmap.');assert(el('.lesson-explanation').textContent.length>60,'Brief ratios explanation.');assert(appDocument().documentElement.scrollWidth<=frame.contentWindow.innerWidth+1,'Rate/ratio lesson overflows at 390px.');
     assert(currentProfile().studied.includes('lesson:'+id+':v1'),'Rate/ratio study exposure not retained.');
    }
   }
   frame.width='1120';return 'Four lessons in both languages, study exposure, roadmap and 390px reflow passed.';
  });
  await step('A32',async()=>{
   if(appDocument().documentElement.lang!=='en')click('[data-action="language"]');
   await go('ratios','[data-action="ratios-check"]');click('[data-action="ratios-check"]');await waitFor(()=>appDocument()?.querySelector('#answer-form'),'eleven-family ratios check');
   const s=latestSession();assert(s.responses[6].priorExposure===true,'Studied ratio rule was relabelled fresh.');assert(s.items.length===11&&new Set(s.items.map(q=>q.id)).size===11,'Not all eleven families present.');
   click('input[name="answer"][value="simplest"]');click('[data-action="language"]');await reloadApplication();await waitFor(()=>appDocument()?.querySelector('input[name="answer"][value="simplest"]'),'ratios draft reload');assert(el('input[name="answer"][value="simplest"]').checked&&latestSession().responses[0].input==='simplest'&&latestSession().id===s.id,'Rate/ratio draft changed on reload.');click('[data-action="language"]');
   for(let i=0;i<11;i++){
    const q=latestSession().items[i];checkAnswer(q.answer,q.manualReason?'Base quantity and interpretation need review.':'');assert(latestSession().responses[i].attempts.at(-1).status==='correct','Rate/ratio answer not accepted.');
    if(q.manualReason){assert(latestSession().responses[i].manualReview===null,'Reason automatically verified.');click('[data-action="solution"]');click('[data-action="self-review"]');input('#reason-input','Edited method');assert(latestSession().responses[i].manualReview===null,'Reason edit retained review.');}
    click('[data-action="next"]');
   }
   assert(el('.result-grid').textContent.includes('11 / 11'),'Rate/ratio automatic denominator wrong.');return 'All eleven families answered, bilingual draft reloaded, reasoning remained separate and edits invalidated review.';
  });
  await step('A33',async()=>{
   await go('ratios','[data-action="ratios-paper"]');click('[data-action="ratios-paper"]');await waitFor(()=>appDocument()?.querySelector('.paper-page'),'ratios paper');
   assert(currentProfile().paper.items.length===11,'Rate/ratio paper omitted a family.');const snapshot=JSON.stringify(currentProfile().paper);
   await reloadApplication();await waitFor(()=>appDocument()?.querySelector('.paper-page'),'ratios paper reopen');assert(JSON.stringify(currentProfile().paper)===snapshot,'Rate/ratio paper snapshots changed on reload.');
   if(!appDocument().querySelector('.solution'))click('[data-action="toggle-key"]');
   for(const language of ['en','zh']){
    change('#paper-lang',language);const hash=await identity(currentProfile().paper);await waitFor(()=>appDocument()?.querySelector('#paper-id')?.textContent===hash.slice(0,12),'ratios paper identity');
    assert(el('#paper-pages').querySelectorAll('.paper-question').length===11,'Rate/ratio question numbering changed.');assert(el('#paper-pages').querySelectorAll('.solution').length===11,'Rate/ratio key incomplete.');assert(!el('#paper-pages').textContent.includes('[object Object]'),'Choice labels not translated.');assert(el('#paper-pages').querySelectorAll('.ratio-model').length>=1,'Rate/ratio reference diagrams missing.');
    const reason=el('#paper-pages .paper-question .solution').textContent;assert(reason.includes(language==='en'?'manual review':'人工'),'Rate/ratio reason lost manual status.');
   }
   return 'Eleven snapshots survived reload; language-sensitive identities, MathML reference diagrams, values and manual criteria passed.';
  });
  await step('A34',async()=>{
   for(const language of ['en','zh']){
    if(appDocument().documentElement.lang!==(language==='zh'?'zh-Hant':'en'))click('[data-action="language"]');
    await go('estimation','[data-action="estimation-check"]');assert(el('.lesson-grid').children.length===4,'Missing estimation lessons.');
    frame.width='390';await waitFor(()=>frame.contentWindow.innerWidth===390,'estimation mobile viewport');
    for(const id of ['AP-L1','AP-L2','AP-L3','AP-L4']){
     await go('lesson/'+id,'[data-action="estimation-lesson-check"]');await waitFor(()=>appDocument()?.querySelector('.lesson-roadmap [aria-current="step"]')?.getAttribute('href')==='#lesson/'+id,'current estimation lesson '+id);assert(el('.lesson-roadmap').querySelectorAll('a').length===4,'Missing estimation roadmap.');assert(el('.lesson-explanation').textContent.length>60,'Brief estimation explanation.');assert(appDocument().documentElement.scrollWidth<=frame.contentWindow.innerWidth+1,'Estimation lesson overflows at 390px.');
     assert(currentProfile().studied.includes('lesson:'+id+':v1'),'Estimation study exposure not retained.');
    }
   }
   frame.width='1120';return 'Four lessons in both languages, study exposure, roadmap and 390px reflow passed.';
  });

  await step('A35',async()=>{
   if(appDocument().documentElement.lang!=='en')click('[data-action="language"]');
   await go('estimation','[data-action="estimation-check"]');click('[data-action="estimation-check"]');await waitFor(()=>appDocument()?.querySelector('#answer-form'),'nine core estimation questions');
   const core=latestSession();assert(core.items.length===9&&core.items.every(q=>q.id!=='AP08'),'Optional enrichment forced into core check.');
   assert(core.responses[0].priorExposure,'Studied report type became fresh after number renaming.');
   checkAnswer(core.items[0].answer,'The report type determines exactness.');click('[data-action="next"]');
   const q=latestSession().items[1],draft=q.answer;input('#answer-input',draft);click('[data-action="language"]');await reloadApplication();await waitFor(()=>appDocument()?.querySelector('#answer-input'),'rounding draft reload');assert(el('#answer-input').value===draft&&latestSession().id===core.id,'Precision zeros lost in draft reload.');click('[data-action="language"]');
   const extraZero=draft.includes('.')?draft+'0':draft+'.0';checkAnswer(extraZero,'Report precision');assert(latestSession().responses[1].attempts.at(-1).status==='wrong-form','Extra decimal place was accepted.');assert(el('.feedback').textContent.includes('precision'),'Precision feedback missing.');
   for(let i=1;i<9;i++){const item=latestSession().items[i];checkAnswer(item.answer,'Rounding direction, purpose and units');assert(latestSession().responses[i].attempts.at(-1).status==='correct','Core estimate rejected.');click('[data-action="solution"]');click('[data-action="self-review"]');input('#reason-input','Edited interpretation');assert(latestSession().responses[i].manualReview===null,'Edited explanation stayed reviewed.');click('[data-action="next"]');}
   assert(el('.result-grid').textContent.includes('9 / 9'),'Core score denominator wrong.');
   await go('lesson/AP-L4','[data-action="estimation-lesson-check"]');click('[data-action="estimation-lesson-check"]');await waitFor(()=>appDocument()?.querySelector('#answer-form'),'manual optional investigation');assert(latestSession().items.length===1&&latestSession().items[0].contract.type==='manual','Optional task is not one manual investigation.');
   checkAnswer('I choose a justified planning estimate.','State purpose, assumptions, alternative range and limitations.');assert(latestSession().responses[0].attempts.at(-1).status==='manual','Open strategy automatically judged.');click('[data-action="solution"]');click('[data-action="self-review"]');input('#reason-input','A revised limitation');assert(latestSession().responses[0].manualReview===null,'Edited investigation stayed reviewed.');click('[data-action="next"]');
   assert(el('.result-grid').textContent.includes('excluded')||el('#main').textContent.includes('excluded from'),'Manual-score exclusion missing.');
   return 'Nine core answers, precision-specific wrong form, trailing-zero draft reload, edited reasons and wholly manual optional investigation passed.';
  });
  await step('A36',async()=>{
   await go('estimation','[data-action="estimation-paper"]');click('[data-action="estimation-paper"]');await waitFor(()=>appDocument()?.querySelector('.paper-page'),'core estimation paper');assert(currentProfile().paper.items.length===9&&currentProfile().paper.items.every(i=>i.question.id!=='AP08'),'Optional task forced into core paper.');
   const snapshot=JSON.stringify(currentProfile().paper);await reloadApplication();await waitFor(()=>appDocument()?.querySelector('.paper-page'),'estimation paper reload');assert(JSON.stringify(currentProfile().paper)===snapshot,'Rounding snapshots changed on reload.');
   const mixed=structuredClone(currentProfile().paper);mixed.title='Core and optional estimation review';mixed.items.push({question:latestSession().items[0],marks:4,lines:6});
   input('#paper-import',JSON.stringify(mixed));click('[data-action="import-paper"]');await waitFor(()=>currentProfile().paper.items.length===10,'explicit optional paper import');if(!appDocument().querySelector('.solution'))click('[data-action="toggle-key"]');
   for(const language of ['en','zh']){change('#paper-lang',language);const hash=await identity(currentProfile().paper);await waitFor(()=>appDocument()?.querySelector('#paper-id')?.textContent===hash.slice(0,12),'estimation bilingual identity');assert(el('#paper-pages').querySelectorAll('.solution').length===10,'Estimation key incomplete.');assert(el('#paper-pages').textContent.includes(language==='en'?'All 4 marks require manual review':'全題 4 分需人工評閱'),'Optional key lost wholly manual marking.');assert(el('#paper-pages').querySelector('.estimation-model'),'Rounding model missing.');}
   return 'Nine-question core paper survived reload; optional investigation added explicitly; both languages kept all ten keys and wholly manual marking.';
  });

  await step('A37',async()=>{
   for(const language of ['en','zh']){
    if(appDocument().documentElement.lang!==(language==='zh'?'zh-Hant':'en'))click('[data-action="language"]');
    await go('rational','[data-action="rational-check"]');assert(el('.lesson-grid').children.length===2,'Missing foundation lessons.');
    frame.width='390';await waitFor(()=>frame.contentWindow.innerWidth===390,'roots mobile viewport');
    for(const id of ['RI-L1','RI-L2']){await go('lesson/'+id,'[data-action="rational-lesson-check"]');await waitFor(()=>appDocument()?.querySelector('.lesson-roadmap [aria-current="step"]')?.getAttribute('href')==='#lesson/'+id,'current root lesson');assert(el('.lesson-roadmap').querySelectorAll('a').length===5,'Root roadmap incomplete.');assert(appDocument().documentElement.scrollWidth<=frame.contentWindow.innerWidth+1,'Root lesson overflow.');assert(currentProfile().studied.includes('lesson:'+id+':v1'),'Root exposure lost.');}
   }
   frame.width='1120';return 'Both foundation lessons in both languages retained exposure and reflowed at 390px.';
  });
  await step('A38',async()=>{
   if(appDocument().documentElement.lang!=='en')click('[data-action="language"]');
   await go('rational','[data-action="rational-check"]');click('[data-action="rational-check"]');await waitFor(()=>appDocument()?.querySelector('#answer-form'),'four-family root check');
   const s=latestSession();assert(s.items.map(q=>q.id).join(',')==='RI01,RI02,RI03,RI04','Foundation check scope wrong.');assert(s.responses[2].priorExposure,'Read classification was relabelled fresh.');
   const draft=s.items[0].answer;input('#answer-input',draft);click('[data-action="language"]');await reloadApplication();await waitFor(()=>appDocument()?.querySelector('#answer-input'),'root draft reload');assert(el('#answer-input').value===draft&&latestSession().id===s.id,'Root draft changed.');click('[data-action="language"]');
   for(let i=0;i<4;i++){const q=latestSession().items[i];checkAnswer(q.answer,'Exact power, definition or square bounds.');assert(latestSession().responses[i].attempts.at(-1).status==='correct','Root answer rejected.');assert(latestSession().responses[i].manualReview===null,'Reason automatically reviewed.');click('[data-action="solution"]');click('[data-action="self-review"]');input('#reason-input','Edited justification');assert(latestSession().responses[i].manualReview===null,'Edited reason retained review.');click('[data-action="next"]');}
   assert(el('.result-grid').textContent.includes('4 / 4'),'Root denominator wrong.');return 'Four families answered with exact contracts; draft reload, prior exposure and manual review separation passed.';
  });
  await step('A39',async()=>{
   await go('rational','[data-action="rational-paper"]');click('[data-action="rational-paper"]');await waitFor(()=>appDocument()?.querySelector('.paper-page'),'root paper');
   const snapshot=JSON.stringify(currentProfile().paper);await reloadApplication();await waitFor(()=>appDocument()?.querySelector('.paper-page'),'root paper reload');assert(JSON.stringify(currentProfile().paper)===snapshot,'Root snapshots changed.');
   if(!appDocument().querySelector('.solution'))click('[data-action="toggle-key"]');
   for(const language of ['en','zh']){change('#paper-lang',language);const hash=await identity(currentProfile().paper);await waitFor(()=>appDocument()?.querySelector('#paper-id')?.textContent===hash.slice(0,12),'root paper identity');assert(el('#paper-pages').querySelectorAll('.solution').length===4,'Root key incomplete.');assert(el('#paper-pages').querySelector('msqrt,mroot'),'Native radical notation missing.');assert(el('#paper-pages').textContent.includes(language==='en'?'manual review':'自動核對'),'Root reason review missing.');}
   return 'Four snapshots reopened unchanged; both language identities, native roots and manual review keys passed.';
  });

  await step('A40',async()=>{
   for(const language of ['en','zh']){
    if(appDocument().documentElement.lang!==(language==='zh'?'zh-Hant':'en'))click('[data-action="language"]');
    await go('rational','[data-action="surds-check"]');assert(el('.surd-route').textContent.includes(language==='en'?'NON-FOUNDATION':'非基礎'),'Additional route lost its label.');
    frame.width='390';await waitFor(()=>frame.contentWindow.innerWidth===390,'surd mobile viewport');
    for(const id of ['RI-L3','RI-L4']){
     await go('lesson/'+id,'[data-action="rational-lesson-check"]');await waitFor(()=>el('.lesson-roadmap [aria-current="step"]').getAttribute('href')==='#lesson/'+id,'current surd lesson');
     assert(el('.lesson-roadmap').querySelectorAll('a').length===5,'Five-lesson roadmap missing.');
     assert(el('.page-heading').textContent.includes(language==='en'?'NON-FOUNDATION':'非基礎'),'Lesson scope missing.');
     assert(appDocument().documentElement.scrollWidth<=frame.contentWindow.innerWidth+1,'Surd lesson overflows at 390px.');
     assert(currentProfile().studied.includes('lesson:'+id+':v1'),'Surd exposure lost.');
     assert(el('.lesson-model').querySelector('msqrt'),'Surd model does not render a native root.');
    }
   }
   frame.width='1120';return 'Two additional lessons in both languages retain scope labels, native roots, exposure and 390px reflow.';
  });
  await step('A41',async()=>{
   if(appDocument().documentElement.lang!=='en')click('[data-action="language"]');
   await go('rational','[data-action="surds-check"]');click('[data-action="surds-check"]');await waitFor(()=>appDocument()?.querySelector('#answer-input'),'surd answer field');
   const s=latestSession();assert(s.items.map(q=>q.id).join(',')==='RI05,RI06,RI07,RI08','Additional check scope wrong.');
   input('#answer-input','');click('[data-action="key"][data-key="sqrt("]');assert(el('#answer-input').value==='sqrt()'&&el('#answer-input').selectionStart===5,'Root button did not insert at caret.');
   input('#answer-input','sqrt(12)');assert(el('#surd-preview').querySelector('msqrt'),'Input preview missing.');
   click('[data-action="language"]');await reloadApplication();await waitFor(()=>appDocument()?.querySelector('#answer-input'),'surd draft reload');assert(el('#answer-input').value==='sqrt(12)'&&latestSession().id===s.id,'Surd draft changed.');click('[data-action="language"]');
   checkAnswer('1/(1+sqrt(2))','Unsupported input must stay in the draft.');assert(latestSession().responses[0].attempts.length===0,'Unsupported expression counted as an attempt.');assert(el('#answer-input').value==='1/(1+sqrt(2))','Unsupported draft erased.');
   const q=s.items[0];checkAnswer('('+q.answer+')+0','Value is exact, but this has an unfinished product.');assert(latestSession().responses[0].attempts.at(-1).status==='wrong-form','Equivalent unsimplified form accepted.');assert(el('.feedback').textContent.includes('simplify'),'Surd-specific form feedback absent.');
   for(let i=0;i<4;i++){
    const item=latestSession().items[i];checkAnswer(item.answer,'Square factors, matching radicals and nonzero denominators.');assert(latestSession().responses[i].attempts.at(-1).status==='correct','Exact surd rejected.');assert(latestSession().responses[i].manualReview===null,'Reason automatically reviewed.');
    click('[data-action="solution"]');click('[data-action="self-review"]');assert(latestSession().responses[i].manualReview==='self','Surd self-review not recorded.');input('#answer-input',item.answer+'+0');assert(latestSession().responses[i].manualReview===null,'Edited answer retained review.');
    checkAnswer(item.answer,'Recheck each equality.');click('[data-action="self-review"]');input('#reason-input','A revised equality');assert(latestSession().responses[i].manualReview===null,'Edited reason retained review.');click('[data-action="next"]');
   }
   assert(el('.result-grid').textContent.includes('4 / 4'),'Surd denominator wrong.');
   await go('progress','#progress-import');const before=currentProfile();input('#progress-import',JSON.stringify({kind:'secondary-mathquiz-progress',schema:1,profile:before}));click('[data-action="review-progress"]');assert(appDocument().querySelector('[data-action="confirm-progress"]'),'Surd backup rejected.');click('[data-action="cancel-progress"]');assert(JSON.stringify(currentProfile())===JSON.stringify(before),'Backup review changed work.');
   return 'Exact values, requested form, root insertion, interpreted preview, unsupported draft retention, bilingual reload, review invalidation and backup validation passed.';
  });
  await step('A42',async()=>{
   await go('setup/practice','#session-setup');assert([...appDocument().querySelectorAll('[name="family"]')].filter(x=>/^RI0[5-8]$/.test(x.value)).every(x=>!x.checked),'Non-foundation families forced into generic practice defaults.');
   await go('paper','#paper-setup');assert([...appDocument().querySelectorAll('[name="family"]')].filter(x=>/^RI0[5-8]$/.test(x.value)).every(x=>!x.checked),'Non-foundation families forced into paper defaults.');
   await go('rational','[data-action="surds-paper"]');click('[data-action="surds-paper"]');await waitFor(()=>appDocument()?.querySelector('.paper-page'),'surd paper');
   const snapshot=JSON.stringify(currentProfile().paper);assert(currentProfile().paper.items.length===8&&currentProfile().paper.items.every(i=>/^RI0[5-8]$/.test(i.question.id)),'Surd paper scope wrong.');
   await reloadApplication();await waitFor(()=>appDocument()?.querySelector('.paper-page'),'surd paper reload');assert(JSON.stringify(currentProfile().paper)===snapshot,'Surd paper snapshots changed.');
   if(!appDocument().querySelector('.solution'))click('[data-action="toggle-key"]');
   for(const language of ['en','zh']){change('#paper-lang',language);const hash=await identity(currentProfile().paper);await waitFor(()=>el('#paper-id').textContent===hash.slice(0,12),'surd paper identity');assert(el('#paper-pages').querySelectorAll('.solution').length===8,'Surd review key incomplete.');assert(el('#paper-pages').querySelector('msqrt'),'Native surd notation absent.');}
   await go('rational','[data-action="rational-check"]');click('[data-action="rational-check"]');await waitFor(()=>appDocument()?.querySelector('#answer-form'),'foundation default check');assert(latestSession().items.map(q=>q.id).join(',')==='RI01,RI02,RI03,RI04','Surds leaked into foundation check.');
   return 'Generic defaults exclude the additional families; eight paper snapshots, bilingual identities and keys survived reload; foundation defaults still select four foundation families.';
  });

  await step('A43',async()=>{
   for(const language of ['en','zh']){
    if(appDocument().documentElement.lang!==(language==='zh'?'zh-Hant':'en'))click('[data-action="language"]');
    await go('rational','[data-action="construction-paper"]');assert(el('.construction-route').textContent.includes(language==='en'?'ALL MANUAL':'全部人手評閱'),'Optional manual route missing.');
    frame.width='390';await waitFor(()=>frame.contentWindow.innerWidth===390,'construction mobile viewport');
    await go('lesson/RI-L5','[data-action="rational-lesson-check"]');assert(el('.page-heading').textContent.includes(language==='en'?'OPTIONAL':'選修'),'Optional lesson label missing.');
    assert(el('.lesson-roadmap').querySelectorAll('a').length===5,'Five-lesson Unit 4 roadmap missing.');
    assert(appDocument().documentElement.scrollWidth<=frame.contentWindow.innerWidth+1,'Construction lesson overflows at 390px.');
    const model=el('.lesson-model');model.querySelector('details').open=true;assert(model.querySelector('[data-phase="worked"]'),'Worked construction missing.');
    const figure=model.querySelector('[data-phase="worked"] svg').getBoundingClientRect();assert(figure.width>0&&figure.height>0,'Worked diagram has no geometry.');
    assert(currentProfile().studied.includes('lesson:RI-L5:v1'),'Construction study exposure lost.');
   }
   frame.width='1120';return 'Optional lesson, actual tool/perpendicular/midpoint recaps, revealed figure, retained exposure and 390px reflow passed in both languages.';
  });
  await step('A44',async()=>{
   if(appDocument().documentElement.lang!=='en')click('[data-action="language"]');
   await go('lesson/RI-L5','[data-action="rational-lesson-check"]');click('[data-action="rational-lesson-check"]');await waitFor(()=>appDocument()?.querySelector('#answer-form'),'one manual construction activity');
   const s=latestSession();assert(s.items.length===1&&s.items[0].id==='RI09'&&s.items[0].contract.type==='manual','Construction activity is not one manual task.');assert(s.responses[0].priorExposure,'Studied construction relabelled fresh.');
   input('#answer-input','My labelled drawing is on paper.');input('#reason-input','Construct a midpoint and perpendicular, then use Pythagoras and transfer the diagonal.');click('[data-action="language"]');await reloadApplication();await waitFor(()=>appDocument()?.querySelector('#answer-input'),'construction draft reload');assert(latestSession().id===s.id&&el('#answer-input').value==='My labelled drawing is on paper.','Construction summary lost.');assert(el('#reason-input').value.includes('Pythagoras'),'Construction steps lost.');click('[data-action="language"]');
   checkAnswer('1.414','I retain the drawing and justify each exact construction.');assert(latestSession().responses[0].attempts.at(-1).status==='manual','A measured decimal was automatically judged.');
   assert(!appDocument().querySelector('[data-phase="worked"]'),'Worked construction revealed before solution.');click('[data-action="solution"]');assert(appDocument().querySelector('[data-phase="worked"]'),'Revealed construction diagram missing.');click('[data-action="self-review"]');assert(latestSession().responses[0].manualReview==='self','Construction review not retained.');
   input('#answer-input','Revised point labels');assert(latestSession().responses[0].manualReview===null,'Editing the construction summary retained review.');checkAnswer('Revised point labels','A labelled construction with justification.');click('[data-action="self-review"]');input('#reason-input','A changed compass radius');assert(latestSession().responses[0].manualReview===null,'Editing the construction method retained review.');click('[data-action="next"]');assert(el('#main').textContent.includes('excluded from the automatic-score denominator'),'Construction was not excluded from automatic scores.');
   await go('progress','#progress-import');const before=currentProfile();input('#progress-import',JSON.stringify({kind:'secondary-mathquiz-progress',schema:1,profile:before}));click('[data-action="review-progress"]');assert(appDocument().querySelector('[data-action="confirm-progress"]'),'Manual construction backup rejected.');click('[data-action="cancel-progress"]');assert(JSON.stringify(currentProfile())===JSON.stringify(before),'Backup review changed work.');
   return 'One wholly manual submission, summary/reason reload, measured-decimal manual state, reveal separation, edited-review invalidation, score exclusion and backup validation passed.';
  });
  await step('A45',async()=>{
   await go('setup/practice','#session-setup');assert(!el('[name="family"][value="RI09"]').checked,'Construction forced into generic practice.');
   await go('paper','#paper-setup');assert(!el('[name="family"][value="RI09"]').checked,'Construction forced into generic paper.');
   await go('rational','[data-action="construction-paper"]');click('[data-action="construction-paper"]');await waitFor(()=>appDocument()?.querySelector('.paper-page'),'construction worksheet');
   const snapshot=JSON.stringify(currentProfile().paper);assert(currentProfile().paper.items.length===1&&currentProfile().paper.items[0].question.id==='RI09','Worksheet does not contain one investigation.');await reloadApplication();await waitFor(()=>appDocument()?.querySelector('.paper-page'),'construction worksheet reload');assert(JSON.stringify(currentProfile().paper)===snapshot,'Construction paper snapshot changed.');
   for(const language of ['en','zh']){
    change('#paper-lang',language);const hash=await identity(currentProfile().paper);await waitFor(()=>el('#paper-id').textContent===hash.slice(0,12),'construction paper identity');
    if(appDocument().querySelector('.solution'))click('[data-action="toggle-key"]');await waitFor(()=>appDocument()?.querySelector('#paper-pages .construction-space'),'student construction preview');assert(!el('#paper-pages').querySelector('[data-phase="worked"]'),'Student paper leaks worked construction.');
    click('[data-action="toggle-key"]');await waitFor(()=>appDocument()?.querySelector('#paper-pages .solution'),'construction review guide');assert(el('#paper-pages').querySelector('[data-phase="worked"]'),'Worked diagram missing from key.');assert(!el('#paper-pages').querySelector('.construction-space'),'Key retains student drawing space.');
    assert(el('#paper-pages').textContent.includes(language==='en'?'All 5 marks require manual review':'5'),'Construction marking allocation missing.');
   }
   if(appDocument().documentElement.lang!=='en')click('[data-action="language"]');await go('topic/js-4','[data-action="start-topic"]');click('[data-action="start-topic"]');await waitFor(()=>appDocument()?.querySelector('#answer-form'),'default Unit 4 practice');assert(latestSession().items.map(q=>q.id).join(',')==='RI01,RI02,RI03,RI04','Optional construction leaked into topic defaults.');
   return 'One unchanged worksheet snapshot, bilingual identities, student drawing space, revealed all-manual review key and generic/topic default exclusion passed.';
  });
  await step('A46',async()=>{
   for(const language of ['en','zh']){
    if(appDocument().documentElement.lang!==(language==='zh'?'zh-Hant':'en'))click('[data-action="language"]');
    await go('inequalities','[data-action="inequalities-check"]');assert(el('#main').querySelectorAll('.lesson-card').length===4,'Four inequality lessons missing.');
    frame.width='390';await waitFor(()=>frame.contentWindow.innerWidth===390,'inequality mobile viewport');
    for(const id of ['LI-L1','LI-L2']){
     await go('lesson/'+id,'[data-lesson="'+id+'"][data-action="inequalities-lesson-check"]');assert(el('#main').querySelectorAll('.lesson-explanation').length>=4,'Inequality explanation sections missing.');assert(currentProfile().studied.includes('lesson:'+id+':v1'),'Inequality study exposure missing.');
     assert(appDocument().documentElement.scrollWidth<=frame.contentWindow.innerWidth+1,'Inequality lesson overflows at 390px.');
     if(id==='LI-L1'){
      const graphs=[...el('#main').querySelectorAll('.inequality-line')];assert(graphs.length===4,'Four number-line choices missing.');assert(new Set(graphs.map(g=>g.dataset.direction+g.dataset.included)).size===4,'Graph endpoint/direction choices collapsed.');
      assert(graphs.every(g=>g.getAttribute('role')==='img'&&g.getAttribute('aria-label')&&g.getBoundingClientRect().width>0&&g.getBoundingClientRect().height>0),'Accessible graph geometry missing.');assert(el('#main').querySelectorAll('math').length>=3,'Native inequality notation missing.');
     }
    }
   }
   frame.width='1120';return 'Both bilingual lessons, semantic graph alternatives, native notation, retained study exposure and 390px reflow passed.';
  });
  await step('A47',async()=>{
   if(appDocument().documentElement.lang!=='en')click('[data-action="language"]');
   await startSession(['LI02'],'practice',4);const s=latestSession(),q=s.items[0];click('input[name="answer"][value="'+q.answer+'"]');input('#reason-input','The endpoint and ray match the comparison.');click('[data-action="language"]');await reloadApplication();await waitFor(()=>appDocument()?.querySelector('#answer-form'),'inequality draft reload');
   assert(latestSession().id===s.id&&el('input[name="answer"]:checked').value===q.answer,'Inequality choice draft lost.');assert(el('#reason-input').value.includes('endpoint'),'Inequality reason draft lost.');assert(el('#main').querySelectorAll('.inequality-line').length===4,'Draft graph choices lost.');click('[data-action="language"]');
   checkAnswer(q.answer,'The endpoint and ray match the comparison.');assert(latestSession().responses[0].attempts.at(-1).status==='correct','Inequality choice was not checked.');assert(latestSession().responses[0].manualReview===null,'Reason automatically marked.');click('[data-action="solution"]');click('[data-action="self-review"]');assert(latestSession().responses[0].manualReview==='self','Reason review missing.');input('#reason-input','Revised direction explanation');assert(latestSession().responses[0].manualReview===null,'Edited inequality reason retained review.');
   await go('inequalities','[data-action="inequalities-check"]');click('[data-action="inequalities-check"]');await waitFor(()=>latestSession().id!==s.id&&appDocument()?.querySelector('#answer-form'),'separate inequality check');const fresh=latestSession();assert(fresh.mode==='check'&&fresh.items.map(q=>q.id).join(',')==='LI01,LI02,LI03,LI04','Separate check families incorrect.');
   const seen=new Set(recordedInequalityExamples(currentProfile().studied).map(q=>q.exposureKey));fresh.items.forEach((q,i)=>assert(!seen.has(q.exposureKey)||fresh.responses[i].priorExposure,'Studied inequality concept labelled fresh.'));
   await go('progress','#progress-import');const before=currentProfile();input('#progress-import',JSON.stringify({kind:'secondary-mathquiz-progress',schema:1,profile:before}));click('[data-action="review-progress"]');assert(appDocument().querySelector('[data-action="confirm-progress"]'),'Inequality backup rejected.');click('[data-action="cancel-progress"]');assert(JSON.stringify(currentProfile())===JSON.stringify(before),'Backup preview changed work.');
   return 'Radio/reason drafts survived bilingual reload; automatic choice and manual reason review remained separate, edited review cleared, exposure and backup validation passed.';
  });
  await step('A48',async()=>{
   await go('inequalities','[data-action="inequalities-paper"]');click('[data-action="inequalities-paper"]');await waitFor(()=>appDocument()?.querySelector('.paper-page'),'inequality paper');const snapshot=JSON.stringify(currentProfile().paper);assert(currentProfile().paper.items.length===8,'Eight inequality snapshots missing.');await reloadApplication();await waitFor(()=>appDocument()?.querySelector('.paper-page'),'inequality paper reload');assert(JSON.stringify(currentProfile().paper)===snapshot,'Inequality paper snapshot changed.');
   for(const language of ['en','zh']){
    change('#paper-lang',language);const hash=await identity(currentProfile().paper);await waitFor(()=>el('#paper-id').textContent===hash.slice(0,12),'inequality paper digest');
    if(appDocument().querySelector('.solution'))click('[data-action="toggle-key"]');await waitFor(()=>!appDocument()?.querySelector('.solution')&&appDocument()?.querySelectorAll('.paper-question').length===8,'inequality student paper');assert(el('#paper-pages').querySelectorAll('.inequality-line').length===8,'Student graph choices missing.');
    click('[data-action="toggle-key"]');await waitFor(()=>appDocument()?.querySelectorAll('.solution').length===8,'inequality solutions');assert(el('#paper-pages').querySelectorAll('.inequality-line').length===8,'Key graph choices changed.');assert([...el('#paper-pages').querySelectorAll('.paper-footer')].every(e=>e.textContent.includes(hash.slice(0,12))),'Inequality key identity mismatch.');
   }
   if(appDocument().documentElement.lang!=='en')click('[data-action="language"]');await go('topic/js-14','[data-action="start-topic"][data-topic="js-14"]');click('[data-action="start-topic"]');await waitFor(()=>appDocument()?.querySelector('#answer-form'),'Unit 14 defaults');assert(latestSession().items.map(q=>q.id).join(',')==='LI01,LI02,LI03,LI04,LI05,LI06,LI07,LI08','Unit 14 default omits an implemented family.');
   return 'Eight retained snapshots, bilingual identities, matching graph choices, manual reason keys and four-family Unit 14 defaults passed.';
  });

  await step('A49',async()=>{
   for(const language of ['en','zh']){
    if(appDocument().documentElement.lang!==(language==='zh'?'zh-Hant':'en'))click('[data-action="language"]');
    frame.width='390';await waitFor(()=>frame.contentWindow.innerWidth===390,'solving mobile viewport');
    await go('lesson/LI-L3','[data-action="inequalities-lesson-check"][data-lesson="LI-L3"]');
    assert(el('#main').querySelectorAll('.lesson-explanation').length===5,'Solving explanation sections missing.');
    assert(appDocument().documentElement.scrollWidth<=frame.contentWindow.innerWidth+1,'Solving lesson mobile overflow.');
   }
   frame.width='1120';if(appDocument().documentElement.lang!=='en')click('[data-action="language"]');
   await startSession(['LI05','LI06'],'check',4);const s=latestSession(),q=s.items[0];
   assert(s.responses.every(r=>r.priorExposure),'Studied solving method treated as fresh evidence.');
   assert(!appDocument().querySelector('.inequality-solution'),'Unrevealed solve task exposes reference ray.');
   input('#answer-input','2x < 6');assert(el('#inequality-preview').querySelector('math').getAttribute('aria-label')==='2x < 6','Preview solved or changed the entry.');
   checkAnswer(q.math,'Collect terms and check the divisor sign.');assert(latestSession().responses[0].attempts.at(-1).status==='wrong-form','Equivalent unsolved answer not distinguished.');assert(el('.feedback strong').textContent.includes('isolate'),'Wrong-form heading does not request isolation.');
   click('[data-action="language"]');assert(/[\u3400-\u9fff]/.test(el('.feedback p').textContent),'Inequality feedback did not change language.');
   input('#answer-input','x/0 < 2');el('#answer-form').requestSubmit();assert(latestSession().responses[0].attempts.length===1,'Invalid inequality counted as a submitted answer.');
   await reloadApplication();await waitFor(()=>appDocument()?.querySelector('#answer-form'),'solving draft reload');assert(latestSession().id===s.id&&el('#answer-input').value==='x/0 < 2','Unsupported draft was not retained.');assert(el('#reason-input').value.includes('divisor'),'Solving explanation draft lost.');
   click('[data-action="language"]');checkAnswer(q.answer,'Collect terms, check the divisor sign and label the endpoint; sketch kept on paper.');assert(latestSession().responses[0].attempts.at(-1).status==='correct','Exact inequality was not checked.');assert(latestSession().responses[0].manualReview===null,'Correct relation automatically certified reasoning.');
   click('[data-action="solution"]');assert(el('.inequality-solution .inequality-line').dataset.boundary===(q.contract.boundary.d==='1'?q.contract.boundary.n:q.contract.boundary.n+'/'+q.contract.boundary.d),'Revealed reference boundary differs.');click('[data-action="self-review"]');assert(latestSession().responses[0].manualReview==='self','Inequality reason review missing.');
   input('#answer-input',q.answer+' ');assert(latestSession().responses[0].manualReview===null,'Edited inequality retained review.');checkAnswer(q.answer,'Revised sign and drawing explanation');click('[data-action="self-review"]');input('#reason-input','Another reason edit');assert(latestSession().responses[0].manualReview===null,'Edited reason retained review.');
   await go('progress','#progress-import');const before=currentProfile();input('#progress-import',JSON.stringify({kind:'secondary-mathquiz-progress',schema:1,profile:before}));click('[data-action="review-progress"]');assert(appDocument().querySelector('[data-action="confirm-progress"]'),'Solving backup failed validation.');click('[data-action="cancel-progress"]');assert(JSON.stringify(currentProfile())===JSON.stringify(before),'Solving backup preview changed work.');
   return 'Bilingual mobile lesson, unsolved preview, exact/form feedback, invalid draft reload, manual review invalidation, exposure and backup validation passed.';
  });
  await step('A50',async()=>{
   await go('inequalities','[data-action="inequality-solving-paper"]');click('[data-action="inequality-solving-paper"]');await waitFor(()=>appDocument()?.querySelector('.paper-page'),'solving paper');
   const saved=JSON.stringify(currentProfile().paper);assert(currentProfile().paper.items.every(i=>['LI05','LI06'].includes(i.question.id)),'Solving paper includes wrong families.');await reloadApplication();await waitFor(()=>appDocument()?.querySelector('.paper-page'),'solving paper reload');assert(JSON.stringify(currentProfile().paper)===saved,'Solving paper changed on reload.');
   for(const language of ['en','zh']){
    change('#paper-lang',language);const hash=await identity(currentProfile().paper);await waitFor(()=>el('#paper-id').textContent===hash.slice(0,12),'solving paper digest');
    if(appDocument().querySelector('.solution'))click('[data-action="toggle-key"]');await waitFor(()=>!appDocument()?.querySelector('.solution')&&appDocument()?.querySelectorAll('.paper-question').length===8,'solving student paper');
    assert(el('#paper-pages').querySelectorAll('.inequality-sketch-space').length===8,'Student manual drawing spaces missing.');assert(!el('#paper-pages').querySelector('.inequality-line'),'Student sheet reveals solution ray.');
    click('[data-action="toggle-key"]');await waitFor(()=>appDocument()?.querySelectorAll('.solution').length===8,'solving key');assert(el('#paper-pages').querySelectorAll('.inequality-line').length===8,'Reference rays missing from key.');assert([...el('#paper-pages').querySelectorAll('.paper-footer')].every(e=>e.textContent.includes(hash.slice(0,12))),'Solving key identity mismatch.');
   }
   return 'Eight retained solving snapshots survived reload; bilingual student sheets hide solution rays and supply manual drawing space, while keys show matching exact rays and fingerprints.';
  });

  await step('A51',async()=>{
   for(const language of ['en','zh']){
    if(appDocument().documentElement.lang!==(language==='zh'?'zh-Hant':'en'))click('[data-action="language"]');
    frame.width='390';await waitFor(()=>frame.contentWindow.innerWidth===390,'context mobile viewport');
    await go('lesson/LI-L4','[data-action="inequalities-lesson-check"][data-lesson="LI-L4"]');assert(el('#main').querySelectorAll('.lesson-explanation').length===5,'Context explanation sections missing.');assert(el('.inequality-count-rules').querySelectorAll('tbody tr').length===4,'Integer decision comparisons missing.');assert(appDocument().documentElement.scrollWidth<=frame.contentWindow.innerWidth+1,'Context lesson mobile overflow.');
   }
   frame.width='1120';if(appDocument().documentElement.lang!=='en')click('[data-action="language"]');
   await startSession(['LI07','LI08'],'practice',4);const s=latestSession(),q=s.items[0];click('input[name="answer"][value="'+q.answer+'"]');input('#reason-input','I defined the unit and translated the stated limit directly.');click('[data-action="language"]');await reloadApplication();await waitFor(()=>appDocument()?.querySelector('#answer-form'),'context choice reload');assert(latestSession().id===s.id&&el('input[name="answer"]:checked').value===q.answer,'Context model draft lost.');assert(el('#reason-input').value.includes('unit'),'Model explanation draft lost.');click('[data-action="language"]');
   checkAnswer(q.answer,'I defined the unit and translated the stated limit directly.');assert(latestSession().responses[0].attempts.at(-1).status==='correct','Context model not checked.');assert(latestSession().responses[0].manualReview===null,'Model explanation automatically certified.');click('[data-action="solution"]');click('[data-action="self-review"]');const other=q.options.find(o=>o.id!==q.answer);click('input[name="answer"][value="'+other.id+'"]');assert(latestSession().responses[0].manualReview===null,'Edited model selection retained self-review.');
   await startSession(['LI08'],'check',4);const countSession=latestSession(),countQuestion=countSession.items[0];assert(countSession.responses.every(r=>r.priorExposure),'Studied contextual method labelled fresh.');input('#answer-input',countQuestion.answer);input('#reason-input','The limiting whole count satisfies the original constraint; its neighbor fails or is negative.');click('[data-action="language"]');await reloadApplication();await waitFor(()=>appDocument()?.querySelector('#answer-form'),'count draft reload');assert(latestSession().id===countSession.id&&el('#answer-input').value===countQuestion.answer,'Final count draft lost.');click('[data-action="language"]');checkAnswer(countQuestion.answer,'The limiting whole count satisfies the original constraint; its neighbor fails or is negative.');assert(latestSession().responses[0].attempts.at(-1).status==='correct','Exact count not checked.');assert(latestSession().responses[0].manualReview===null,'Count correctness certified modelling.');click('[data-action="solution"]');click('[data-action="self-review"]');input('#reason-input','Revised adjacent-count check');assert(latestSession().responses[0].manualReview===null,'Edited count explanation retained review.');
   await go('progress','#progress-import');const before=currentProfile();input('#progress-import',JSON.stringify({kind:'secondary-mathquiz-progress',schema:1,profile:before}));click('[data-action="review-progress"]');assert(appDocument().querySelector('[data-action="confirm-progress"]'),'Context backup failed validation.');click('[data-action="cancel-progress"]');assert(JSON.stringify(currentProfile())===JSON.stringify(before),'Context backup preview changed work.');
   return 'Bilingual 390px contextual lesson/table, model and final-count drafts through reload, manual review separation/invalidation, exposure and backups passed.';
  });
  await step('A52',async()=>{
   await go('inequalities','[data-action="inequality-context-paper"]');click('[data-action="inequality-context-paper"]');await waitFor(()=>appDocument()?.querySelector('.paper-page'),'context paper');const saved=JSON.stringify(currentProfile().paper);assert(currentProfile().paper.items.every(i=>['LI07','LI08'].includes(i.question.id)),'Wrong context paper family.');await reloadApplication();await waitFor(()=>appDocument()?.querySelector('.paper-page'),'context paper reload');assert(JSON.stringify(currentProfile().paper)===saved,'Context paper snapshot changed.');
   for(const language of ['en','zh']){change('#paper-lang',language);const hash=await identity(currentProfile().paper);await waitFor(()=>el('#paper-id').textContent===hash.slice(0,12),'context paper digest');if(appDocument().querySelector('.solution'))click('[data-action="toggle-key"]');await waitFor(()=>!appDocument()?.querySelector('.solution')&&appDocument()?.querySelectorAll('.paper-question').length===8,'context student paper');assert(!el('#paper-pages').querySelector('.inequality-line'),'Context count silently presented as real ray.');click('[data-action="toggle-key"]');await waitFor(()=>appDocument()?.querySelectorAll('.solution').length===8,'context answer key');assert([...el('#paper-pages').querySelectorAll('.paper-footer')].every(e=>e.textContent.includes(hash.slice(0,12))),'Context key identity mismatch.');}
   if(appDocument().documentElement.lang!=='en')click('[data-action="language"]');await go('inequalities','[data-action="inequality-unit-check"]');click('[data-action="inequality-unit-check"]');await waitFor(()=>appDocument()?.querySelector('#answer-form'),'whole inequality unit review');assert(latestSession().items.map(q=>q.id).join(',')==='LI01,LI02,LI03,LI04,LI05,LI06,LI07,LI08','Whole-unit check omits a family.');assert(latestSession().mode==='check','Whole-unit review has wrong mode.');
   return 'Eight contextual paper snapshots survived reload; bilingual student/key fingerprints and whole-unit eight-family review passed.';
  });
  await step('A53',async()=>{
   frame.width='390';await waitFor(()=>frame.contentWindow.innerWidth===390,'scientific mobile viewport');
   for(const language of ['en','zh']){
    if(appDocument().documentElement.lang!==(language==='en'?'en':'zh-Hant'))click('[data-action="language"]');
    await go('lesson/IX-L4','[data-lesson="IX-L4"][data-action="indices-lesson-practice"]');
    assert(el('h1').textContent===(language==='en'?'Scientific notation and scale':'科學記數法與大小'),'Scientific-notation lesson missing.');
    assert(el('.index-place-table tbody').rows.length===2,'Place-value comparison table missing.');
    assert(el('#main').querySelectorAll('msup').length>=5,'Powers not rendered structurally.');
    assert(appDocument().documentElement.scrollWidth<=frame.contentWindow.innerWidth+1,'Scientific lesson overflows on mobile.');
   }
   frame.width='1120';
   return 'Bilingual 390px lesson and accessible place-value table.';
  });
  await step('A54',async()=>{
   if(appDocument().documentElement.lang!=='en')click('[data-action="language"]');
   await startSession(['IX05'],'practice',4);
   const s=latestSession(),q=s.items[0],p=q.contract;
   input('#sci-coefficient',p.coefficient);
   await reloadApplication();await waitFor(()=>appDocument()?.querySelector('#sci-exponent'),'partial exponent reload');
   assert(latestSession().id===s.id&&el('#sci-coefficient').value===p.coefficient&&el('#sci-exponent').value==='','Partial draft lost.');
   el('#answer-form').requestSubmit();
   assert(latestSession().responses[0].attempts.length===0,'Malformed answer counted as an attempt.');
   input('#sci-coefficient',String(Math.round(Number(p.coefficient)*10000)/1000));input('#sci-exponent',String(p.exponent-1));
   el('#answer-form').requestSubmit();
   assert(latestSession().responses[0].attempts.at(-1).status==='wrong-form','Equal non-normalised value not detected.');
   click('[data-action="language"]');assert(/[㐀-鿿]/.test(el('.feedback p').textContent),'Scientific feedback not localised.');
   input('#sci-coefficient',p.coefficient);input('#sci-exponent',String(p.exponent));el('#answer-form').requestSubmit();
   assert(latestSession().responses[0].attempts.at(-1).status==='correct','Structured entry failed.');
   el('#answer-input').closest('details').open=true;
   input('#answer-input',p.coefficient+'e'+p.exponent);el('#answer-form').requestSubmit();
   assert(latestSession().responses[0].attempts.length===2,'E notation counted as an attempt.');
   await reloadApplication();await waitFor(()=>appDocument()?.querySelector('#answer-input'),'single-field draft reload');
   assert(el('#answer-input').value===p.coefficient+'e'+p.exponent&&el('#answer-input').closest('details').open,'Single-field draft lost.');
   frame.width='390';await waitFor(()=>frame.contentWindow.innerWidth===390,'scientific input mobile viewport');
    const wide=text=>String(text).replace(/[0-9.+-]/g,c=>String.fromCharCode(c.charCodeAt(0)+0xFEE0));
    const coeff=wide(p.coefficient),expo=wide(p.exponent),raw=coeff+'＊１０＾'+expo;
    input('#answer-input',raw);
    const assertFullDraft=()=>assert(latestSession().id===s.id&&latestSession().responses[0].input===raw&&
     el('#answer-input').value===raw&&el('#sci-coefficient').value===coeff&&el('#sci-exponent').value===expo,
     'Full-width draft or its split fields did not survive.');
    assertFullDraft();click('[data-action="language"]');assertFullDraft();
    assert(el('#input-help').textContent.includes('integer exponent (negative, zero or positive)'), 'English wording excludes negative exponents.');
    await reloadApplication();await waitFor(()=>appDocument()?.querySelector('#sci-exponent'),'full-width scientific draft reload');
    assertFullDraft();
    input('#sci-exponent','－');
    assert(el('#sci-coefficient').value===coeff&&el('#answer-input').value===coeff+' × 10^－','Exponent edit replaced the full-width coefficient.');
    el('#answer-form').requestSubmit();assert(latestSession().responses[0].attempts.length===2,'Partial full-width exponent counted as an attempt.');
    assert(el('.feedback p').textContent.includes('integer exponent'), 'Invalid-exponent guidance still excludes negative exponents.');
    input('#sci-exponent',expo);el('#answer-form').requestSubmit();
    assert(latestSession().responses[0].attempts.at(-1).status==='correct','Edited full-width answer was not marked correct.');
    frame.width='1120';
    return 'Structured grading, wrong form, both draft modes, and full-width edits through language switch and reload at 390px passed.';
  });
  await step('A55',async()=>{
   await go('indices','[data-action="indices-paper"]');click('[data-action="indices-paper"]');
   await waitFor(()=>appDocument()?.querySelector('.paper-page'),'scientific worksheet');
   const paper=currentProfile().paper, ids=new Set(paper.items.map(x=>x.question.id));
   assert(['IX05','IX06','IX07'].every(x=>ids.has(x))&&[...ids].every(x=>/^IX0[1-7]$/.test(x)),'Foundation worksheet routes incomplete.');
   for(const language of ['en','zh']){
    change('#paper-lang',language);const hash=await identity(currentProfile().paper);
    await waitFor(()=>el('#paper-id').textContent===hash.slice(0,12),'scientific paper identity');
    if(appDocument().querySelector('.solution'))click('[data-action="toggle-key"]');
    await waitFor(()=>!appDocument()?.querySelector('.solution'),'scientific student no key');
    click('[data-action="toggle-key"]');
    await waitFor(()=>appDocument()?.querySelectorAll('.solution').length===8,'scientific key');
    const solutions=el('#paper-pages').textContent;
    assert(solutions.includes(paper.items.find(x=>x.question.id==='IX05').question.answer),'Scientific key missing expected answer.');
   }
   return 'Scientific forms appear in bilingual keys, not student answers; the Foundation route excludes other bases.';
  });
  await step('A56',async()=>{
   for(const mode of ['learn','practice','check']){
    await go('setup/'+mode,'#session-setup');
    for(const id of ['IX08','IX09']){
     const field=el('input[name="family"][value="'+id+'"]');
     assert(!field.checked&&/Non-foundation|非基礎/.test(field.closest('label').textContent),'Binary default or badge incorrect.');
    }
   }
   await go('paper','#paper-setup');
   assert(['IX08','IX09'].every(id=>!el('#paper-setup [value="'+id+'"]').checked),'Binary paper default selected.');
   await go('topic/js-10','[data-action="start-topic"]');
   click('[data-action="start-topic"]');await waitFor(()=>appDocument()?.querySelector('#answer-form'),'Foundation topic start');
   assert(latestSession().items.every(q=>/^IX0[1-7]$/.test(q.id)),'Topic start included binary by default.');
   await go('indices','a[href="#lesson/IX-L5"]');
   click('a[href="#lesson/IX-L5"]');await waitFor(()=>appDocument()?.querySelector('[data-lesson="IX-L5"]'),'explicit binary lesson');
   click('[data-lesson="IX-L5"][data-action="indices-lesson-check"]');
   await waitFor(()=>appDocument()?.querySelector('#answer-form'),'explicit binary check');
   assert(latestSession().mode==='check'&&new Set(latestSession().items.map(q=>q.id)).size===2&&latestSession().items.every(q=>/^IX0[89]$/.test(q.id)),'Explicit lesson did not select only both binary families.');
   return 'Binary is off in default setup, paper and topic entry, with an explicit two-family lesson check.';
  });
  await step('A57',async()=>{
   frame.width='390';await waitFor(()=>frame.contentWindow.innerWidth===390,'binary mobile viewport');
   for(const language of ['en','zh']){
    if(appDocument().documentElement.lang!==(language==='en'?'en':'zh-Hant'))click('[data-action="language"]');
    await go('lesson/IX-L5','[data-lesson="IX-L5"][data-action="indices-lesson-practice"]');
    assert(el('h1').textContent===(language==='en'?'Binary and denary':'二進制與十進制'),'Wrong lesson heading.');
    assert(el('.index-place-table tbody').rows.length===2&&el('#main').querySelectorAll('msub').length>=6,'Place-value table or base subscripts missing.');
    assert(appDocument().documentElement.scrollWidth<=frame.contentWindow.innerWidth+1,'Binary lesson overflows on mobile.');
   }
   frame.width='1120';await startSession(['IX09'],'practice',4);
   const s=latestSession(),q=s.items[0],raw='00'+q.answer;
   assert(el('#answer-input').inputMode==='numeric','Whole-number mobile input missing.');
   input('#answer-input','102');el('#answer-form').requestSubmit();
   assert(latestSession().responses[0].attempts.length===0,'An invalid binary digit counted as an attempt.');
   input('#answer-input',raw);
   assert(el('#radix-preview msub mn').textContent===raw,'Preview lost leading zeros.');
   await reloadApplication();await waitFor(()=>appDocument()?.querySelector('#answer-input'),'binary draft reload');
   assert(el('#answer-input').value===raw,'Binary draft did not survive reload.');
   click('[data-action="language"]');assert(el('#answer-input').value===raw,'Binary draft changed across language.');
   el('#answer-form').requestSubmit();
   assert(latestSession().responses[0].attempts.at(-1).status==='correct'&&latestSession().responses[0].manualReview===null,'Exact binary marking or reason separation failed.');
   return 'Bilingual mobile lesson, base labels, invalid digits, leading zeros and draft retention passed.';
  });
  await step('A58',async()=>{
   await go('lesson/IX-L5','[data-action="binary-paper"]');click('[data-action="binary-paper"]');
   await waitFor(()=>appDocument()?.querySelector('.paper-page'),'binary worksheet');
   const p=currentProfile().paper;
   assert(p.items.length===6&&p.items.every(x=>/^IX0[89]$/.test(x.question.id)),'Wrong binary paper families.');
   const saved=JSON.stringify(p);await reloadApplication();await waitFor(()=>appDocument()?.querySelector('.paper-page'),'binary paper reload');
   assert(JSON.stringify(currentProfile().paper)===saved,'Paper snapshot changed.');
   for(const language of ['en','zh']){
    change('#paper-lang',language);const hash=await identity(currentProfile().paper);
    await waitFor(()=>el('#paper-id').textContent===hash.slice(0,12),'binary paper identity');
    if(appDocument().querySelector('.solution'))click('[data-action="toggle-key"]');
    await waitFor(()=>appDocument()?.querySelectorAll('#paper-pages .paper-question').length===6&&!appDocument()?.querySelector('.solution'),'six student questions without answers');
    assert(el('#paper-pages').querySelectorAll('msub').length===6,'Base subscripts missing from student paper.');
    click('[data-action="toggle-key"]');
    await waitFor(()=>appDocument()?.querySelectorAll('.solution').length===6,'six binary solutions');
    assert([...el('#paper-pages').querySelectorAll('.paper-footer')].every(e=>e.textContent.includes(hash.slice(0,12))),'Binary key does not match paper.');
   }
   return 'Both language editions preserved all six question snapshots, labeled bases and matching keys.';
  });
  await step('A59',async()=>{
   for(const mode of ['learn','practice','check']){
    await go('setup/'+mode,'#session-setup');
    const x=el('#session-setup [value="IX10"]');assert(!x.checked&&/enrichment|選修增潤/i.test(x.closest('label').textContent),'Enrichment was selected or not labeled.');
   }
   await go('paper','#paper-setup');assert(!el('#paper-setup [value="IX10"]').checked,'Hex paper is selected by default.');
   frame.width='390';await waitFor(()=>frame.contentWindow.innerWidth===390,'hex mobile viewport');
   for(const language of ['en','zh']){
    if(appDocument().documentElement.lang!==(language==='en'?'en':'zh-Hant'))click('[data-action="language"]');
    await go('lesson/IX-L6','[data-lesson="IX-L6"][data-action="indices-lesson-check"]');
    assert(el('h1').textContent===(language==='en'?'Explore hexadecimal':'探索十六進制'),'Hex lesson not localized.');
    assert(el('.index-place-table tbody').textContent.includes('15')&&el('#main').querySelectorAll('msub').length>=6,'Missing digit legend or subscripts.');
    assert(appDocument().documentElement.scrollWidth<=391,'Hex lesson overflows on mobile.');
   }
   frame.width='1120';click('[data-lesson="IX-L6"][data-action="indices-lesson-check"]');
   await waitFor(()=>appDocument()?.querySelector('#answer-form'),'explicit hex check');
   const s=latestSession();assert(s.mode==='check'&&s.items.every(q=>q.id==='IX10')&&s.items.map(q=>q.contract.outputBase).join(',')==='10,16,10,16','Hex check did not include both directions.');
   input('#answer-input',s.items[0].answer);el('#answer-form').requestSubmit();click('[data-action="next"]');
   const q=latestSession().items[1];assert(el('#answer-input').inputMode==='text','Hex answer must allow letters.');
   input('#answer-input','0xF');el('#answer-form').requestSubmit();assert(latestSession().responses[1].attempts.length===0,'Prefix counted as an attempt.');
   const raw='00'+q.answer.toLowerCase();input('#answer-input',raw);await reloadApplication();await waitFor(()=>appDocument()?.querySelector('#radix-preview msub'),'hex draft reload');
   assert(el('#answer-input').value===raw,'Hexadecimal draft lost after reload.');
   el('#answer-form').requestSubmit();assert(latestSession().responses[1].attempts.at(-1).status==='correct','Hex equivalent digits not accepted.');
   return 'Explicit enrichment only; 390px lesson in both languages and exact input, rejected prefixes and durable raw drafts verified.';
  });
  await step('A60',async()=>{
   await go('lesson/IX-L6','[data-action="hex-paper"]');click('[data-action="hex-paper"]');
   await waitFor(()=>appDocument()?.querySelector('.paper-page'),'hex worksheet');
   const p=currentProfile().paper;
   assert(p.items.length===6&&p.items.every(x=>x.question.id==='IX10')&&new Set(p.items.map(x=>x.question.contract.inputBase)).size===2,'Both conversion directions are required.');
   for(const language of ['en','zh']){
    change('#paper-lang',language);const hash=await identity(currentProfile().paper);
    await waitFor(()=>el('#paper-id').textContent===hash.slice(0,12),'hex paper identity');
    if(appDocument().querySelector('.solution'))click('[data-action="toggle-key"]');
    await waitFor(()=>appDocument()?.querySelectorAll('#paper-pages .paper-question').length===6&&!appDocument()?.querySelector('.solution'),'six student questions without answers');
    assert(el('#paper-pages').querySelectorAll('msub').length===6,'Base subscripts missing from hexadecimal student paper.');
    click('[data-action="toggle-key"]');await waitFor(()=>appDocument()?.querySelectorAll('.solution').length===6,'six hexadecimal key answers');
    assert([...el('#paper-pages').querySelectorAll('.paper-footer')].every(e=>e.textContent.includes(hash.slice(0,12))),'Hex paper and key do not match.');
   }
   return 'Six explicitly chosen questions in both directions, matching bilingual student and key fingerprints.';
  });
  await step('A61', async () => {
   await go('year/S1', '#catalogue-grid [href="#topic/js-20"]');
   click('#catalogue-grid [href="#topic/js-20"]');
   await waitFor(() => appDocument()?.querySelector('#main a[href="#polygons"]'), 'S1 polygon lessons');
   click('#main a[href="#polygons"]');
   await waitFor(() => appDocument()?.querySelector('#main a[href="#lesson/PG-L1"]'), 'polygon topic hub');
   frame.width = '390';
   await waitFor(() => frame.contentWindow.innerWidth === 390, 'mobile polygon viewport');
   for (const lang of ['en','zh']) {
    if (appDocument().documentElement.lang !== (lang === 'en' ? 'en' : 'zh-Hant')) click('[data-action="language"]');
    for (let i = 1; i <= 6; i++) {
     const id = 'PG-L' + i;
     await go('lesson/' + id, `[data-action="polygons-check"][data-lesson="${id}"]`);
     const heading = el('h1').textContent;
     assert(lang === 'zh' ? /[\u3400-\u9fff]/u.test(heading) : /[a-z]/i.test(heading), 'Untranslated lesson ' + id);
     assert(el('.lesson-roadmap [aria-current="step"]').getAttribute('href') === '#lesson/' + id, 'Wrong lesson in roadmap');
     for (const details of el('#main').querySelectorAll('details')) details.open = true;
     assert(appDocument().documentElement.scrollWidth <= 391, 'Polygon lesson overflows at 390px: ' + id);
     assert(el('#main').querySelectorAll('figure svg:not([aria-label])').length === 0, 'Unlabelled figure');
    }
   }
   frame.width = '1120';
   click('[data-action="polygons-check"][data-lesson="PG-L6"]');
   await waitFor(() => appDocument()?.querySelector('#answer-input'), 'pentagon activity');
   assert(latestSession().items.length === 1 && latestSession().items[0].id === 'PG09', 'Wrong enrichment activity');
   input('#answer-input', 'See my compass drawing.');
   input('#reason-input', 'I transferred the chord around the circle.');
   await reloadApplication();
   assert(el('#answer-input').value === 'See my compass drawing.', 'Construction draft lost after reload');
   el('#answer-form').requestSubmit();
   assert(latestSession().responses[0].attempts.at(-1).status === 'manual', 'Automatic credit for drawing');
   await go('topic/js-20', '[data-action="start-topic"][data-topic="js-20"]');
   click('[data-action="start-topic"]');
   await waitFor(() => appDocument()?.querySelector('#answer-form'), 'polygon Foundation practice');
   assert(latestSession().items.map(q => q.id).join() === 'PG01,PG02,PG03,PG04,PG10,PG11,PG12', 'An extension entered Foundation practice');
   const classify = latestSession().items[0];
   checkAnswer(classify.answer, 'I compared both the sides and angles.');
   click('[data-action="next"]');
   const sum = latestSession().items[1];
   checkAnswer(String(sum.model.n - 2), '');
   assert(el('.feedback').textContent.includes('三角形數目'), 'Triangle count was mistaken for an angle sum');
   checkAnswer(sum.answer, 'Each triangle contributes 180 degrees.');
   assert(latestSession().responses[1].attempts.at(-1).status === 'correct', 'Polygon angle answer was rejected');
   return 'Six bilingual lessons at 390px, S1 entry, Foundation angle feedback and a saved manual construction.';
  });
  await step('A62', async () => {
   await go('paper', '#paper-setup');
   const boxes = [...el('#paper-setup').querySelectorAll('[name="family"]')];
   for (const box of boxes.filter(b => b.value.startsWith('PG'))) {
    assert(box.checked === ['PG01','PG02','PG03','PG04','PG10','PG11','PG12'].includes(box.value), 'Incorrect paper default for ' + box.value);
   }
   for (const box of boxes) box.checked = box.value.startsWith('PG');
   change('#paper-setup [name="count"]', '12');
   el('#paper-setup').requestSubmit();
   await waitFor(() => currentProfile().paper?.items.length === 12 && !!appDocument().querySelector('#paper-lang'), 'twelve polygon families on paper');
   let measured = 0;
   for (const lang of ['en','zh']) {
    change('#paper-lang', lang);
    const spec = currentProfile().paper, digest = await identity(spec);
    await waitFor(() => appDocument()?.querySelector('#paper-id')?.textContent === digest.slice(0,12), 'polygon paper identity');
    for (const key of [false,true]) {
     if (!!appDocument().querySelector('#paper-pages .solution') !== key) click('[data-action="toggle-key"]');
     await waitFor(() => {
      const pages = appDocument()?.querySelector('#paper-pages');
      return pages?.querySelectorAll('.paper-question').length === 12 && pages.querySelectorAll('.solution').length === (key ? 12 : 0);
     }, 'polygon preview mode');
     assert(el('#paper-pages').querySelectorAll('.polygon-drawing-space').length === (key ? 0 : 4), 'Polygon drawing spaces');
     const pageFrame = document.createElement('iframe');
     pageFrame.style.cssText = 'position:absolute;left:-3000px;width:1100px;height:1000px;border:0';
     pageFrame.srcdoc = printableDocument(spec, digest, key);
     try {
      document.body.append(pageFrame);
      await waitFor(() => pageFrame.contentDocument?.querySelector('.paper-footer'), 'polygon printable document');
      const doc = pageFrame.contentDocument;
      await doc.fonts.ready;
      assert(doc.querySelectorAll('.paper-question').length === 12, 'Missing printed question');
      if (!key) {
       const spaces = [...doc.querySelectorAll('.polygon-drawing-space')];
       assert(spaces.length === 4 && spaces.every(box => Math.abs(box.getBoundingClientRect().height * 25.4 / 96 - 72) < 0.5), 'Polygon construction space must be 72 mm high');
      }
      for (const svg of doc.querySelectorAll('.polygon-figure svg')) {
       for (const letter of svg.querySelectorAll('text')) {
        const box = letter.getBBox(), view = svg.viewBox.baseVal;
        assert(box.x >= 0 && box.y >= 0 && box.x + box.width <= view.width && box.y + box.height <= view.height, 'Clipped polygon label ' + letter.textContent);
        for (const edge of svg.querySelectorAll('path,polygon,circle')) {
         const length = edge.getTotalLength();
         for (let d = 0; d <= length; d += 1) {
          const p = edge.getPointAtLength(d);
          assert(!(p.x > box.x + 0.7 && p.x < box.x + box.width - 0.7 && p.y > box.y + 1 && p.y < box.y + box.height - 1), 'Construction crosses polygon label ' + letter.textContent);
         }
        }
       }
      }
      for (const page of doc.querySelectorAll('.paper-page')) {
       const rect = page.getBoundingClientRect(), footer = page.querySelector('.paper-footer');
       assert(Math.abs(rect.height - 297 * 96 / 25.4) < 2 && Math.abs(rect.width - 210 * 96 / 25.4) < 2, 'Polygon page grew outside A4');
       assert(page.scrollWidth <= page.clientWidth + 1 && footer.textContent.includes(digest.slice(0,12)), 'Overflow or wrong worksheet key');
       for (const question of page.querySelectorAll('.paper-question')) assert(footer.getBoundingClientRect().top - question.getBoundingClientRect().bottom >= 3, 'Polygon question touches the footer');
       measured++;
      }
     } finally { pageFrame.remove(); }
    }
   }
   return 'All twelve families with matching student and key documents in both languages. ' + measured + ' A4 HTML pages measured.';
  });
  await step('A63', async () => {
   await go('year/S3','#catalogue-grid [href="#topic/js-26"]');
   const unitCard='#catalogue-grid [href="#topic/js-26"]';
   await waitFor(()=>appDocument()?.querySelector('#year-filter')?.value==='S3' && /Pilot draft|試點初稿/.test(el(unitCard+' .pill').textContent),'S3 coordinate practice available');
   assert(el(unitCard+' .topic-bottom').textContent.includes('6'),'S3 coordinate objective count');
   await go('year/S1','#catalogue-grid [href="#topic/js-26"]');
   await waitFor(()=>appDocument()?.querySelector('#year-filter')?.value==='S1' && /Pilot draft|試點初稿/.test(el(unitCard+' .pill').textContent),'S1 coordinate practice available');
   assert(el(unitCard+' .topic-bottom').textContent.includes('4'),'S1 coordinate objective count');
   click(unitCard);
   await waitFor(()=>appDocument()?.querySelector('#main a[href="#coordinates"]'),'S1 coordinate lessons');
   click('#main a[href="#coordinates"]');
   await waitFor(()=>appDocument()?.querySelector('#main a[href="#lesson/RC-L1"]'),'coordinate topic hub');
   frame.width='390';
   await waitFor(()=>frame.contentWindow.innerWidth===390,'mobile coordinate viewport');
   for(const lang of ['en','zh']){
    if(appDocument().documentElement.lang!==(lang==='en'?'en':'zh-Hant'))click('[data-action="language"]');
    for(let i=1;i<=6;i++){
     const id='RC-L'+i;
     await go('lesson/'+id,`[data-action="coordinates-check"][data-lesson="${id}"]`);
     assert(el('.lesson-roadmap [aria-current="step"]').hash==='#lesson/'+id,'Wrong coordinate lesson');
     assert(lang==='zh'?/[\u3400-\u9fff]/u.test(el('h1').textContent):/[a-z]/i.test(el('h1').textContent),'Untranslated coordinate title');
     for(const d of el('#main').querySelectorAll('details'))d.open=true;
     assert(el('#main').querySelectorAll('svg.coordinate-plane[aria-label]').length>=2,'Missing coordinate diagrams');
     assert(appDocument().documentElement.scrollWidth<=391,'Coordinate lesson overflows at 390px: '+id);
    }
   }
   await go('coordinates','[data-action="coordinates-check"]:not([data-lesson])');
   click('[data-action="coordinates-check"]');
   await waitFor(()=>appDocument()?.querySelector('#answer-input')&&latestSession().items[0].id==='RC01','eleven coordinate families');
   assert(latestSession().items.map(q=>q.id).join()==='RC01,RC02,RC03,RC04,RC05,RC06,RC07,RC08,RC09,RC10,RC11','S1 coordinate check has incorrect scope');
   const reading=latestSession().items[0];
   checkAnswer('（2，）');
   assert(el('.feedback').textContent.includes('逗號')&&!latestSession().responses[0].attempts.length,'Invalid ordered pair counted or feedback untranslated');
   checkAnswer(reading.answer,'先看橫坐標，再看縱坐標。');
   click('[data-action="next"]');
   const plot=latestSession().items[1], tick=plot.diagram.tick, field='.rc-plot [name="answer"]';
   assert(el(field).value==='' && el('[data-rc-selection]').getAttribute('visibility')==='hidden','Point appeared before selection');
   el('#answer-form').requestSubmit();
   assert(!latestSession().responses[1].attempts.length,'Empty plot earned an attempt');
   const surface=el('[data-rc-surface]');
   surface.focus();
   surface.dispatchEvent(new frame.contentWindow.KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true,cancelable:true}));
   assert(el(field).value===`(${-tick}, 0)`,'Left arrow did not place a point one grid interval away');
   click('[data-rc-move="up"]');
   assert(el(field).value===`(${-tick}, ${tick})`,'Direction button ignored grid scale');
   click('[data-action="language"]');
   await reloadApplication();
   assert(el(field).value===`(${-tick}, ${tick})`&&el('#rc-plot-status').textContent.includes('P plotted'),'Plot draft did not survive language change and reload');
   click('[data-rc-move="origin"]');
   assert(el(field).value==='(0, 0)','Origin must be explicitly selectable');
   const svg=el('[data-rc-surface] svg'), [x,y]=plot.contract.point;
   const tickLabels=[...svg.querySelectorAll('.rc-ticks text')];
   const xLabel=tickLabels.filter((_,i)=>i%2===0).find(t=>Number(t.textContent)===x);
   const yLabel=tickLabels.filter((_,i)=>i%2===1).find(t=>Number(t.textContent)===y);
   const local=new frame.contentWindow.DOMPoint(Number(xLabel.getAttribute('x')),Number(yLabel.getAttribute('y'))-4);
   const screen=local.matrixTransform(svg.getScreenCTM());
   svg.dispatchEvent(new frame.contentWindow.MouseEvent('click',{bubbles:true,clientX:screen.x,clientY:screen.y}));
   assert(el(field).value===plot.answer,'Pointer plotted a different intersection');
   input('#reason-input','I used the scale and moved horizontally first.');
   el('#answer-form').requestSubmit();
   assert(latestSession().responses[1].attempts.at(-1).status==='correct','Plotted point was rejected');
   assert(appDocument().documentElement.scrollWidth<=391,'Plot controls overflow at 390px');
   for(let i=2;i<11;i++){
    click('[data-action="next"]');
    const q=latestSession().items[i];
    if(q.id==='RC09'){
     assert(el(field).value==='' && el('[data-rc-label="A"]'), 'Given endpoint or blank answer missing');
     click('[data-rc-move="origin"]');
     for(const [axis,value] of q.contract.point.entries()){
      const direction=axis===0?(value<0?'left':'right'):(value<0?'down':'up');
      for(let j=0;j<Math.abs(value/q.diagram.tick);j++)click('[data-rc-move="'+direction+'"]');
     }
     click('[data-action="language"]');
     await reloadApplication();
     assert(el(field).value===q.answer && el('#rc-plot-status').textContent.includes('已標示 B'), 'Endpoint draft lost its scale or label');
     click('[data-action="language"]');
     input('#reason-input','I converted the distance to grid intervals.');
     el('#answer-form').requestSubmit();
     assert(latestSession().responses[i].attempts.at(-1).status==='correct','Plotted endpoint was rejected');
     continue;
    }
    const value=q.contract.type==='ordered-pair'?q.answer.replace('(','（').replace(',','，').replace(')','）'):q.answer;
    checkAnswer(value,'I used the labelled grid.');
    assert(latestSession().responses[i].attempts.at(-1).status==='correct','Rejected coordinate answer '+q.id);
   }
   click('[data-action="next"]');
   await waitFor(()=>appDocument()?.querySelector('#main a[href="#coordinates"]')&&!!latestSession().completedAt,'coordinate results');
   assert(el('.metric').textContent.includes('11 / 11'),'Incorrect coordinate total');
   frame.width='1120';
   return 'Six bilingual mobile lessons and eleven submitted families, including ordered-pair feedback, arrow and pointer plotting, persistence and results.';
  });
  await step('A64', async () => {
   await go('coordinates','[data-action="coordinates-paper"]:not([data-lesson])');
   click('[data-action="coordinates-paper"]');
   await waitFor(()=>currentProfile().paper?.items[0]?.question.id==='RC01'&&!!appDocument()?.querySelector('#paper-lang'),'coordinate paper');
   let measured=0;
   for(const lang of ['en','zh']){
    change('#paper-lang',lang);
    const spec=currentProfile().paper, digest=await identity(spec);
    await waitFor(()=>appDocument()?.querySelector('#paper-id')?.textContent===digest.slice(0,12),'coordinate paper identity');
    for(const key of [false,true]){
     if(!!appDocument().querySelector('#paper-pages .solution')!==key)click('[data-action="toggle-key"]');
     await waitFor(()=>appDocument()?.querySelectorAll('#paper-pages .coordinate-figure').length===11 && appDocument().querySelectorAll('#paper-pages .solution').length===(key?11:0),'coordinate preview mode');
     const printFrame=document.createElement('iframe');
     printFrame.style.cssText='position:absolute;left:-3000px;width:1100px;height:1000px;border:0';
     printFrame.srcdoc=printableDocument(spec,digest,key);
     try{
      document.body.append(printFrame);
      await waitFor(()=>printFrame.contentDocument?.querySelector('.paper-footer'),'coordinate printable document');
      const doc=printFrame.contentDocument;
      await doc.fonts.ready;
      assert(doc.querySelectorAll('.coordinate-figure').length===11,'Printed coordinate question missing');
      assert(!!doc.querySelector('[data-kind="plot"] [data-rc-label="P"]')===key,'Student/key plotting grid incorrect');
      const labels = kind => [...doc.querySelectorAll('[data-kind="'+kind+'"] [data-rc-label]')].map(e=>e.dataset.rcLabel).join(',');
      assert(labels('endpoint')===(key?'A,B':'A'),'Endpoint B appears on the wrong sheet');
      assert(labels('enclosed-area')===(key?'A,B,C,K,L,M':'A,B,C'),'Enclosing rectangle appears on the wrong sheet');
      const translation=spec.items.find(i=>i.question.id==='RC11').question.model;
      assert(labels('infer-translation')===(key?'A,A′,B,B′':translation.inverse?'A,A′,B′':'A,A′,B'),'Inferred translation gives away or omits a point');
      for(const page of doc.querySelectorAll('.paper-page')){
       const rect=page.getBoundingClientRect(), footer=page.querySelector('.paper-footer');
       assert(Math.abs(rect.height-297*96/25.4)<2 && Math.abs(rect.width-210*96/25.4)<2,'Coordinate page grew outside A4');
       assert(page.scrollWidth<=page.clientWidth+1 && footer.textContent.includes(digest.slice(0,12)),'Overflow or mismatched coordinate key');
       for(const question of page.querySelectorAll('.paper-question')){
        const grid=question.querySelector('svg.coordinate-plane').getBoundingClientRect();
        assert(grid.width>=220 && grid.height>=220,'Printed grid too small to mark');
        assert(footer.getBoundingClientRect().top-question.getBoundingClientRect().bottom>=3,'Coordinate question touches footer');
       }
       measured++;
      }
     } finally {printFrame.remove();}
    }
   }
   return 'Eleven matched questions with student plotting grids and worked keys in English and Traditional Chinese. '+measured+' A4 HTML pages measured.';
  });
await step('A65', async () => {
   const card='#catalogue-grid [href="#topic/js-28"]';
   await go('year/S1',card);
   click(card);
   await waitFor(()=>appDocument()?.querySelector('#main a[href="#organisation"]'),'S1 Organisation of data entry');
   click('#main a[href="#organisation"]');
   await waitFor(()=>appDocument()?.querySelector('#main a[href="#lesson/OD-L1"]'),'data organisation hub');
   frame.width='390';
   try {
    await waitFor(()=>frame.contentWindow.innerWidth===390,'mobile frequency table viewport');
    for(const lang of ['en','zh']){
     if(appDocument().documentElement.lang!==(lang==='en'?'en':'zh-Hant'))click('[data-action="language"]');
     for(let i=1;i<=4;i++){
      const id='OD-L'+i;
      await go('lesson/'+id,`[data-action="organisation-check"][data-lesson="${id}"]`);
      assert(el('.lesson-roadmap [aria-current="step"]').hash==='#lesson/'+id,'Wrong data organisation lesson');
      assert(lang==='zh'?/[\u3400-\u9fff]/u.test(el('h1').textContent):/[a-z]/i.test(el('h1').textContent),'Lesson title language');
      for(const d of el('#main').querySelectorAll('details'))d.open=true;
      assert(appDocument().documentElement.scrollWidth<=391,'Lesson overflows the mobile screen '+id);
     }
     for(const width of [2,3,6]){
      change('#od-group-width',String(width));
      const grouped=el('#od-group-result table');
      assert(grouped.tBodies[0].rows.length===12/width&&grouped.tFoot.rows[0].cells[1].textContent==='18','Width change lost a class or observation');
     }
     click('[data-action="language"]');
     assert(el('#od-group-width').value==='6'&&el('#od-group-result tbody').rows.length===2,'Changing language reset the comparison');
     click('[data-action="language"]');
    }
    await go('organisation','[data-action="organisation-check"]:not([data-lesson])');
    click('[data-action="organisation-check"]');
    await waitFor(()=>latestSession().items[0].id==='OD01'&&appDocument()?.querySelector('#answer-form'),'new data organisation check');
    assert(latestSession().items.map(q=>q.id).join()==='OD01,OD02,OD03,OD04,OD05,OD06,OD07,OD08,OD09,OD10,OD11','Wrong check families');
    const reason='I checked the classes and the total.';
    const rowSelector=i=>`[data-od-row="${i}"]`;
    for(let i=0;i<11;i++){
     const q=latestSession().items[i];
     if(q.contract.type==='frequency-table'||q.contract.type==='class-plan'){
      const box=el('.od-entry');
      assert(box.querySelectorAll('input[data-od-row]').length===q.contract.counts.length,'Missing editable frequency');
      assert([...box.querySelectorAll('input[data-od-row]')].every(field=>field.labels[0]?.textContent.trim()),'Unlabelled table cell');
      if(i===1){
       el('#answer-form').requestSubmit();
       assert(el('.feedback').textContent.includes('在各行')&&!latestSession().responses[i].attempts.length,'Blank table marked as attempted');
       input(rowSelector(0),'０');
       el('#answer-form').requestSubmit();
       assert(el('.feedback').textContent.includes('非負整數')&&!latestSession().responses[i].attempts.length,'Partial table recorded as a marked attempt');
       click('[data-action="language"]');
       await reloadApplication();
       assert(el(rowSelector(0)).value==='０'&&el(rowSelector(1)).value===''&&el('[data-od-subtotal]').textContent==='0','Table draft lost a zero or blank');
       q.contract.counts.forEach((n,j)=>input(rowSelector(j),String(n+(j===0?1:0))));
       el('#answer-form').requestSubmit();
       assert(latestSession().responses[i].attempts.at(-1).status==='incorrect'&&el('.feedback').textContent.includes('add to'),'Wrong-total feedback missing');
       input(rowSelector(1),String(q.contract.counts[1]-1));
       el('#answer-form').requestSubmit();
       assert(el('.feedback').textContent.includes('Recheck the row'),'Misplaced counts with correct total were not diagnosed');
      }
      if(q.id==='OD11'){
       assert(!box.querySelector('tbody th').textContent.includes('≤'),'Class limits reveal the correct width in advance');
       input('[data-od-width]',String(q.contract.width-1));
       q.contract.counts.forEach((n,j)=>input(rowSelector(j),String(n)));
       el('#answer-form').requestSubmit();
       assert(el('.feedback').textContent.includes('upper limit'),'Missing excluded-endpoint feedback');
       input('[data-od-width]',String(q.contract.width).replace(/\d/g,d=>String.fromCharCode(0xff10+Number(d))));
       assert(el('.od-entry tbody th').textContent.includes('≤'),'Class limits did not update with the width');
       input(rowSelector(0),'０');click('[data-action="language"]');await reloadApplication();
       assert(el(rowSelector(0)).value==='０' && el('[data-od-width]').value.normalize('NFKC')===String(q.contract.width),'Class width or frequency lost after reload');
       click('[data-action="language"]');
      }
      q.contract.counts.forEach((n,j)=>input(rowSelector(j),String(n).replace(/\d/g,d=>String.fromCharCode(0xff10+Number(d)))));
      assert(Number(el('[data-od-subtotal]').textContent)===q.model.values.length,'Entered subtotal does not agree with observations');
      input('#reason-input',reason);
      el('#answer-form').requestSubmit();
     }else checkAnswer(q.answer,reason);
     assert(latestSession().responses[i].attempts.at(-1).status==='correct','Rejected valid answer for '+q.id);
     assert(appDocument().documentElement.scrollWidth<=391,'Mobile answer form overflow for '+q.id);
     click('[data-action="next"]');
    }
    await waitFor(()=>appDocument()?.querySelector('#main a[href="#organisation"]')&&latestSession().completedAt,'frequency table results');
    assert(el('.metric').textContent.includes('11 / 11'),'Incorrect final answers total');
    assert(!el('#main').textContent.includes('["'),'Results show a serialised table response');
   } finally {frame.width='1120';}
   return 'Four bilingual mobile lessons, all three class widths, labelled table cells, partial drafts after reload, two types of feedback, and eleven submitted answers.';
  });
  await step('A66', async () => {
   await go('organisation','[data-action="organisation-paper"]:not([data-lesson])');
   click('[data-action="organisation-paper"]');
   await waitFor(()=>currentProfile().paper?.items[0]?.question.id==='OD01'&&appDocument()?.querySelector('#paper-lang'),'data organisation worksheet');
   for(let i=0;i<11;i++)change(`[data-paper-index="${i}"][data-field="lines"]`,'6');
   assert(currentProfile().paper.items.every(item=>item.lines===6),'Maximum working lines did not persist');
   let measured=0;
   for(const lang of ['en','zh']){
    change('#paper-lang',lang);
    const spec=currentProfile().paper,digest=await identity(spec);
    await waitFor(()=>appDocument()?.querySelector('#paper-id')?.textContent===digest.slice(0,12),'worksheet identity');
    const blanks=spec.items.reduce((n,item)=>n+(item.question.contract.counts?.length||0),0);
    function checkSheet(doc,key){
     const questions=doc.querySelectorAll('.paper-question');
     assert(questions.length===11&&doc.querySelectorAll('.solution').length===(key?11:0),'Wrong worksheet questions or solutions');
     assert(doc.querySelectorAll('.od-blank').length===(key?0:blanks)&&doc.querySelectorAll('.od-missing').length===(key?0:1),'Student/key missing counts incorrect');
     assert(doc.querySelectorAll('.paper-work').length===(key?0:66),'Writing space does not match the selected line count');
     assert(doc.querySelectorAll('.od-values').length===5&&!doc.querySelector('input[data-od-row]'),'Raw example records or printed answer cells incorrect');
     for(const table of doc.querySelectorAll('.od-table'))assert(table.caption?.textContent&&table.querySelector('th[scope="row"]')&&table.querySelector('th[scope="col"]'),'Missing caption or headers');
     assert(questions[8].querySelectorAll('.paper-reading-choices li').length===4,'Paired variables need four visible choices');
     assert(questions[9].querySelectorAll('table').length===2,'Original and corrected tables required');
     const plan=questions[10].querySelector('.od-table');
     assert(plan.tHead.rows[0].cells.length===2 && plan.tBodies[0].rows[0].cells[0].textContent.includes('≤')===key,'Class limits leaked or missing');
     for(const j of [6,7])assert(questions[j].querySelectorAll('.od-table').length===2,'Regrouping requires both tables');
     for(const [i,question] of [...questions].entries())assert(question.textContent.includes(spec.items[i].question.prompt[lang]),'Wrong question language or seed');
    }
    for(const key of [false,true]){
     if(!!appDocument().querySelector('#paper-pages .solution')!==key)click('[data-action="toggle-key"]');
     await waitFor(()=>appDocument()?.querySelectorAll('#paper-pages .od-table').length===10&&appDocument().querySelectorAll('#paper-pages .solution').length===(key?11:0),'worksheet mode');
     checkSheet(el('#paper-pages'),key);
     const printFrame=document.createElement('iframe');
     printFrame.style.cssText='position:absolute;left:-3000px;width:1100px;height:1000px;border:0';
     printFrame.srcdoc=printableDocument(spec,digest,key);
     try{
      document.body.append(printFrame);
      await waitFor(()=>printFrame.contentDocument?.querySelector('.paper-footer'),'printable data worksheet');
      const doc=printFrame.contentDocument;
      await doc.fonts.ready;
      checkSheet(doc,key);
      for(const page of doc.querySelectorAll('.paper-page')){
       const rect=page.getBoundingClientRect(),footer=page.querySelector('.paper-footer');
       assert(Math.abs(rect.height-297*96/25.4)<2&&Math.abs(rect.width-210*96/25.4)<2,'Printed page exceeds A4');
       assert(page.scrollWidth<=page.clientWidth+1&&footer.textContent.includes(digest.slice(0,12)),'Overflow or mismatched key');
       for(const question of page.querySelectorAll('.paper-question'))assert(footer.getBoundingClientRect().top-question.getBoundingClientRect().bottom>=3,'Frequency question touches its footer');
       measured++;
      }
     } finally {printFrame.remove();}
    }
   }
   return 'Eleven matched questions with blank pupil tables, six working lines, complete worked keys and original records in both languages. '+measured+' A4 HTML pages measured.';
  });
await step('A67',async()=>{
   const card='#catalogue-grid [href="#topic/js-30"]';
   for(const [year,objectiveCount] of [['S3',1],['S2',3],['S1',3]]){
    await go('year/'+year,card);
    await waitFor(()=>appDocument()?.querySelector('#year-filter')?.value===year&&
      /Pilot draft|試點初稿/.test(el(card+' .pill').textContent),'correct Unit 30 year scope');
    assert(el(card+' .topic-bottom').textContent.includes(String(objectiveCount)),'Unit 30 year scope includes the wrong objectives');
   }
   click(card);
   await waitFor(()=>appDocument()?.querySelector('#main a[href="#central-tendency"]'),'Unit 30 topic');
   click('#main a[href="#central-tendency"]');
   await waitFor(()=>appDocument()?.querySelector('#main a[href="#lesson/CT-L1"]'),'central tendency hub');
   frame.width='390';
   try{
    await waitFor(()=>frame.contentWindow.innerWidth===390,'mobile averages viewport');
    for(const lang of ['en','zh']){
     if(appDocument().documentElement.lang!==(lang==='en'?'en':'zh-Hant'))click('[data-action="language"]');
     for(let i=1;i<=4;i++){
      const id='CT-L'+i;
      await go('lesson/'+id,`[data-action="central-tendency-check"][data-lesson="${id}"]`);
      assert(el('.lesson-roadmap [aria-current="step"]').hash==='#lesson/'+id,'Wrong central tendency lesson');
      assert(lang==='zh'?/[\u3400-\u9fff]/u.test(el('h1').textContent):/[a-z]/i.test(el('h1').textContent),'Untranslated lesson heading');
      for(const details of el('#main').querySelectorAll('details'))details.open=true;
      assert(el('#main').querySelectorAll('.ct-material').length>=2,'Worked records missing');
      assert(appDocument().documentElement.scrollWidth<=391,'Central tendency lesson overflows at 390px');
     }
     for(const [wait,mean,median] of [[37,'10','4'],[1,'2.8','3'],[3,'3.2','3']]){
      change('#ct-last-wait',String(wait));
      assert(el('[data-ct-stat="revised-mean"]').textContent===mean&&el('[data-ct-stat="revised-median"]').textContent===median,'Changing one observation produced wrong measures');
      assert(el('[data-ct-stat="original-mean"]').textContent==='4','Original records changed');
     }
     click('[data-action="language"]');
     assert(el('#ct-last-wait').value==='3'&&/3[,、] ?4/.test(el('[data-ct-stat="revised-modes"]').textContent),'Tied modes or selected wait lost at language switch');
     click('[data-action="language"]');
    }
    await go('central-tendency','[data-action="central-tendency-check"]:not([data-lesson])');
    click('[data-action="central-tendency-check"]');
    await waitFor(()=>latestSession().items[0].id==='CT01'&&!!appDocument()?.querySelector('#answer-input'),'eleven-family averages check');
    assert(latestSession().items.map(q=>q.id).join()==='CT01,CT02,CT03,CT04,CT05,CT06,CT07,CT08,CT09,CT10,CT11','Unexpected S1 check scope');
    const reason='I checked the ordered positions or frequencies.';
    for(let i=0;i<11;i++){
     const q=latestSession().items[i];
     if(q.id==='CT05'){
      el('#answer-form').requestSubmit();
      assert(!latestSession().responses[i].attempts.length,'Blank modes counted as an attempt');
      checkAnswer('２、２');
      assert(!latestSession().responses[i].attempts.length&&el('.feedback').textContent.includes('列出一次'),'Duplicate modes were accepted or the feedback was untranslated');
      click('[data-action="no-mode"]');
      assert(el('#answer-input').value==='∅','No-mode action did not produce an explicit answer');
      click('[data-action="language"]');
      await reloadApplication();
      assert(el('#answer-input').value==='∅'&&latestSession().responses[i].input==='∅','Explicit no-mode draft lost across reload or language switch');
      const typed=[...q.contract.modes].reverse().map(n=>String(n).replace(/\d/g,d=>String.fromCharCode(0xff10+Number(d)))).join('、');
      checkAnswer(typed||'∅',reason);
     }else if(q.id==='CT10'){
      const entered=q.answer.split(',').reverse().map(v=>v.trim()).join('、');
      checkAnswer(entered,reason);
     }else if(q.id==='CT11'){
      const alternative=q.answer.split(',').map(v=>2*q.contract.mean-Number(v)).reverse();
      const entered=alternative.join('、').replace(/\d/g,d=>String.fromCharCode(0xff10+Number(d)));
      input('#answer-input',entered);input('#reason-input',reason);
      click('[data-action="language"]');
      await reloadApplication();
      assert(el('#answer-input').value===entered&&el('#reason-input').value===reason,'Pupil example or written reason was lost');
      el('#answer-form').requestSubmit();
      const median=q.contract.mean+(q.contract.count===4?0.5:1);
      assert(el('.feedback').textContent.includes(String(median)),'Feedback omitted the pupil’s own median');
     }else checkAnswer(q.answer,reason);
     assert(latestSession().responses[i].attempts.at(-1).status==='correct','Rejected correct answer for '+q.id);
     assert(appDocument().documentElement.scrollWidth<=391,'Mobile answer form overflow for '+q.id);
     click('[data-action="next"]');
    }
    await waitFor(()=>appDocument()?.querySelector('#main a[href="#central-tendency"]')&&latestSession().completedAt,'central tendency check results');
    assert(el('.metric').textContent.includes('11 / 11'),'Unexpected checked result total');
   }finally{frame.width='1120';}
   return 'Four bilingual lessons at 390px, changes to one wait, explicit and tied modes, retained drafts and all eleven submitted families.';
  });
  await step('A68',async()=>{
   await go('central-tendency','[data-action="central-tendency-paper"]:not([data-lesson])');
   click('[data-action="central-tendency-paper"]');
   await waitFor(()=>currentProfile().paper?.items[0]?.question.id==='CT01'&&appDocument()?.querySelector('#paper-lang'),'central tendency worksheet');
   for(let i=0;i<11;i++)change(`[data-paper-index="${i}"][data-field="lines"]`,'6');
   let measured=0;
   for(const lang of ['en','zh']){
    change('#paper-lang',lang);
    const spec=currentProfile().paper,digest=await identity(spec);
    await waitFor(()=>appDocument()?.querySelector('#paper-id')?.textContent===digest.slice(0,12),'central tendency paper identity');
    function checkSheet(doc,key){
     const questions=doc.querySelectorAll('.paper-question');
     assert(questions.length===11&&doc.querySelectorAll('.ct-material').length===11,'Wrong number of questions or data displays');
     assert(doc.querySelectorAll('.solution').length===(key?11:0)&&doc.querySelectorAll('.paper-work').length===(key?0:66),'Wrong solutions or working space');
     assert(doc.querySelectorAll('.ct-missing').length===(key?0:1),'Missing observation revealed or left unresolved');
     assert(!!questions[2].querySelector('.ct-middle')===key,'Median positions leaked or missing');
     assert(questions[3].querySelectorAll('thead th').length===(key?3:2),'Ungrouped rank guidance missing or leaked');
     assert(!!questions[4].querySelector('.ct-table')===key,'Mode frequencies leaked or missing');
     assert(!!questions[9].querySelector('[data-ct="trials"]')===key,'Candidate trials were omitted or revealed');
     assert(questions[10].querySelectorAll('.ct-records').length===(key?3:1),'Second-group example missing or revealed');
     for(const [i,node] of [...questions].entries())assert(node.textContent.includes(spec.items[i].question.prompt[lang]),'Language or question snapshot mismatch');
    }
    for(const key of [false,true]){
     if(!!appDocument().querySelector('#paper-pages .solution')!==key)click('[data-action="toggle-key"]');
     await waitFor(()=>appDocument()?.querySelectorAll('#paper-pages .ct-material').length===11&&appDocument().querySelectorAll('#paper-pages .solution').length===(key?11:0),'central tendency preview mode');
     checkSheet(el('#paper-pages'),key);
     const printFrame=document.createElement('iframe');
     printFrame.style.cssText='position:absolute;left:-3000px;width:1100px;height:1000px;border:0';
     printFrame.srcdoc=printableDocument(spec,digest,key);
     try{
      document.body.append(printFrame);
      await waitFor(()=>printFrame.contentDocument?.querySelector('.paper-footer'),'printable central tendency paper');
      const doc=printFrame.contentDocument;await doc.fonts.ready;checkSheet(doc,key);
      if(key)assert(doc.querySelector('.ct-middle .sr-only').getBoundingClientRect().width<=1,'Screen-reader annotation occupies printed working space');
      for(const page of doc.querySelectorAll('.paper-page')){
       const rect=page.getBoundingClientRect(),footer=page.querySelector('.paper-footer');
       assert(Math.abs(rect.height-297*96/25.4)<2&&Math.abs(rect.width-210*96/25.4)<2,'Averages worksheet exceeds A4');
       assert(page.scrollWidth<=page.clientWidth+1&&footer.textContent.includes(digest.slice(0,12)),'Worksheet overflow or wrong identity');
       for(const question of page.querySelectorAll('.paper-question'))assert(footer.getBoundingClientRect().top-question.getBoundingClientRect().bottom>=3,'Question overlaps the footer');
       measured++;
      }
     }finally{printFrame.remove();}
    }
   }
   return 'Matched English and Traditional Chinese pupil sheets and worked keys, checked with six working lines. '+measured+' A4 HTML pages measured.';
  });
  await step('A69',async()=>{
   const card='#catalogue-grid a[href="#topic/js-15"]';
   await go('year/S1',card);
   assert(/Pilot draft|試點初稿/.test(el(card+' .pill').textContent),'Unit 15 is missing from the S1 route');
   click(card);
   await waitFor(()=>appDocument()?.querySelector('#main a[href="#measurement"]'),'Unit 15 lesson link');
   click('#main a[href="#measurement"]');
   await waitFor(()=>appDocument()?.querySelector('#main a[href="#lesson/ME-L1"]'),'measurement hub');
   frame.width='390';
   try{
    await waitFor(()=>frame.contentWindow.innerWidth===390,'mobile measurement viewport');
    for(const lang of ['en','zh']){
     if(appDocument().documentElement.lang!==(lang==='en'?'en':'zh-Hant'))click('[data-action="language"]');
     for(let i=1;i<=4;i++){
      const id='ME-L'+i;
      await go('lesson/'+id,`[data-action="measurement-check"][data-lesson="${id}"]`);
      assert(el('.lesson-roadmap [aria-current="step"]').hash==='#lesson/'+id,'Wrong measurement lesson');
      assert(lang==='zh'?/[\u3400-\u9fff]/u.test(el('h1').textContent):/[a-z]/i.test(el('h1').textContent),'Untranslated measurement lesson');
      for(const details of el('#main').querySelectorAll('details'))details.open=true;
      assert(el('#main').querySelectorAll('.me-material').length>=2,'Worked measurement records missing');
      if(i===1){
       for(const [spacing,range] of [[100,'29.95 ≤ x < 30.05'],[1000,'29.5 ≤ x < 30.5'],[10000,'25 ≤ x < 35']]){
        change('#me-graduation',String(spacing));assert(el('#me-graduation-result').textContent.includes(range),'Incorrect graduation interval');
       }
      }
      if(i===4){
       for(const [count,expected] of [[1,'0.5 ÷ 1 = 0.5'],[10,'0.5 ÷ 10 = 0.05'],[50,'0.5 ÷ 50 = 0.01']]){
        change('#me-stack-count',String(count));assert(el('#me-stack-result').textContent.includes(expected),'Incorrect per-sheet allowance');
       }
       click('[data-action="language"]');
       assert(el('#me-stack-count').value==='50'&&el('#me-stack-result').textContent.includes('48 ÷ 50 = 0.96'),'Stack choice lost after changing language');
       click('[data-action="language"]');
      }
      assert(appDocument().documentElement.scrollWidth<=391,'Measurement lesson overflows at 390px');
     }
    }
    await go('setup/check','#session-setup');
    assert(el('input[name="family"][value="ME08"]').checked&&!el('input[name="family"][value="ME09"]').checked&&!el('input[name="family"][value="ME10"]').checked,'Enrichment entered the default selection');
    await go('measurement','[data-action="measurement-check"]:not([data-lesson])');click('[data-action="measurement-check"]');
    await waitFor(()=>latestSession().items[0].id==='ME01'&&appDocument()?.querySelector('#answer-form'),'measurement check launched');
    assert(latestSession().items.map(q=>q.id).join()==='ME01,ME02,ME03,ME04,ME05,ME06,ME07,ME08','Unexpected Foundation check');
    for(const [i,q] of latestSession().items.entries()){
     const value=q.id==='ME05'?q.answer+'％':q.answer,reason='I used the reading and its graduation.';
     if(q.id==='ME05'){
      input('#answer-input',value);input('#reason-input',reason);click('[data-action="language"]');
      await reloadApplication();
      assert(el('#answer-input').value===value&&el('#reason-input').value===reason,'Percentage draft or reason was lost');
     }
     checkAnswer(value,reason);
     assert(latestSession().responses[i].attempts.at(-1).status==='correct','Rejected correct response for '+q.id);
     assert(appDocument().documentElement.scrollWidth<=391,'Mobile measurement form overflow for '+q.id);
     click('[data-action="next"]');
    }
    await waitFor(()=>appDocument()?.querySelector('#main a[href="#measurement"]')&&latestSession().completedAt,'measurement results');
    assert(el('.metric').textContent.includes('8 / 8'),'Unexpected Foundation score');
    await go('lesson/ME-L4','[data-action="measurement-check"][data-lesson="ME-L4"]');
    click('[data-action="measurement-check"][data-lesson="ME-L4"]');
    await waitFor(()=>latestSession().items[0].id==='ME09'&&appDocument()?.querySelector('#answer-input'),'enrichment check');
    assert(latestSession().items.map(q=>q.id).join()==='ME09,ME10','Incorrect enrichment families');
    checkAnswer(latestSession().items[0].answer,'Divide the total by the count.');click('[data-action="next"]');
    checkAnswer('Measure a counted batch.', 'Compare one item with the reference range, then measure another batch.');
    assert(latestSession().responses[1].attempts.at(-1).status==='manual','Open strategy was automatically marked');
    click('[data-action="next"]');
    await waitFor(()=>appDocument()?.querySelector('#main a[href="#measurement"]')&&latestSession().completedAt,'enrichment results');
    assert(el('.metric').textContent.includes('1 / 1'),'Manual response entered the automatic score');
   }finally{frame.width='1120';}
   return 'Four bilingual lessons at 390px, exact ruler intervals, stack estimates, retained percentage entry and separate Foundation/enrichment scoring.';
  });
  await step('A70',async()=>{
   let measured=0;
   for(const optional of [false,true]){
    const route=optional?'lesson/ME-L4':'measurement',selector=optional?'[data-action="measurement-paper"][data-lesson="ME-L4"]':'[data-action="measurement-paper"]:not([data-lesson])';
    const count=optional?2:8;
    await go(route,selector);click(selector);
    await waitFor(()=>currentProfile().paper?.items[0]?.question.id===(optional?'ME09':'ME01')&&appDocument()?.querySelector('#paper-lang'),'measurement worksheet');
    for(let i=0;i<count;i++)change(`[data-paper-index="${i}"][data-field="lines"]`,'6');
    for(const lang of ['en','zh']){
     change('#paper-lang',lang);
     const spec=currentProfile().paper,digest=await identity(spec);
     const title=(optional?measurementLessons[3].paperTitle:measurementFoundationTitle)[lang];
     assert(spec.title===title&&el('#paper-title').value===title,'Wrong measurement worksheet title');
     await waitFor(()=>appDocument()?.querySelector('#paper-id')?.textContent===digest.slice(0,12),'measurement worksheet identity');
     function checkSheet(doc,key){
      const questions=doc.querySelectorAll('.paper-question');
      assert([...doc.querySelectorAll('.paper-header h1')].every(h=>h.textContent===title),'Wrong printed measurement title');
      assert(questions.length===count&&doc.querySelectorAll('.me-material').length===count,'Wrong question or measurement count');
      assert(doc.querySelectorAll('.solution').length===(key?count:0)&&doc.querySelectorAll('.paper-work').length===(key?0:count*6),'Wrong key or working-space mode');
      if(!optional){
       assert(!!questions[0].querySelector('.me-interval')===key,'Rounding interval leaked or missing');
       assert(!!questions[7].querySelector('.me-rectangle')&&!!questions[7].querySelector('.me-table')===key,'Rectangle drawing or worked side limits are wrong');
       const rectEdge=questions[7].querySelector('rect').getBoundingClientRect().right;
       assert(questions[7].querySelector('.me-side-label').getBoundingClientRect().left>rectEdge,'Width label covers the rectangle');
      }else if(key)assert(questions[1].querySelector('.solution').textContent.includes(lang==='zh'?'全題 4 分需人工評閱':'All 4 marks require manual review'),'Enrichment key missing manual marking guidance');
      for(const [i,node] of [...questions].entries()){
       const q=spec.items[i].question;
       assert(node.textContent.includes(q.prompt[lang]),'Language or supplied prompt changed');
       if(q.options){
        assert(node.querySelector('ol[type="1"]')?.children.length===q.options.length,'Missing numbered measurement choices');
        const index=q.options.findIndex(option=>option.id===q.answer);
        if(key)assert(node.querySelector('.solution').textContent.includes((index+1)+' · '+q.options[index].label[lang]),'Wrong measurement choice in the key');
       }
       if(!key&&q.answerUnit)assert(node.querySelector('.paper-answer').textContent.includes('____ '+q.answerUnit[lang]),'Missing answer unit');
       if(!key&&q.contract.type==='manual')assert(node.querySelector('.paper-answer').textContent.includes(lang==='zh'?'覆核方法':'repeat check'),'Missing investigation conclusion');
      }
     }
     for(const key of [false,true]){
      if(!!appDocument().querySelector('#paper-pages .solution')!==key)click('[data-action="toggle-key"]');
      await waitFor(()=>appDocument()?.querySelectorAll('#paper-pages .me-material').length===count&&appDocument().querySelectorAll('#paper-pages .solution').length===(key?count:0),'measurement preview mode');
      checkSheet(el('#paper-pages'),key);
      const printFrame=document.createElement('iframe');
      printFrame.style.cssText='position:absolute;left:-3000px;width:1100px;height:1000px;border:0';
      printFrame.srcdoc=printableDocument(spec,digest,key);
      try{
       document.body.append(printFrame);await waitFor(()=>printFrame.contentDocument?.querySelector('.paper-footer'),'printable measurement paper');
       const doc=printFrame.contentDocument;await doc.fonts.ready;checkSheet(doc,key);
       for(const page of doc.querySelectorAll('.paper-page')){
        const rect=page.getBoundingClientRect(),footer=page.querySelector('.paper-footer');
        assert(Math.abs(rect.height-297*96/25.4)<2&&Math.abs(rect.width-210*96/25.4)<2,'Measurement worksheet exceeds A4');
        assert(page.scrollWidth<=page.clientWidth+1&&footer.textContent.includes(digest.slice(0,12)),'Measurement paper overflow or wrong identity');
        for(const question of page.querySelectorAll('.paper-question'))assert(footer.getBoundingClientRect().top-question.getBoundingClientRect().bottom>=3,'A measurement question overlaps the footer');
        measured++;
       }
      }finally{printFrame.remove();}
     }
    }
   }
   for(const lesson of measurementLessons){
    const button=`[data-action="measurement-paper"][data-lesson="${lesson.id}"]`;
    await go('lesson/'+lesson.id,button);click(button);
    await waitFor(()=>currentProfile().paper?.items[0]?.question.id===lesson.families[0]&&appDocument()?.querySelector('#paper-title'),'measurement lesson worksheet');
    const authoredTitle=lesson.paperTitle||lesson.title;
    for(const lang of ['en','zh']){
     change('#paper-lang',lang);
     await waitFor(()=>appDocument()?.querySelector('.paper-header h1')?.textContent===authoredTitle[lang],'translated measurement lesson title');
     assert(currentProfile().paper.items.map(i=>i.question.id).join()===lesson.families.join(),'Repeated or missing measurement lesson question');
    }
   }
   input('#paper-title','Class 1 • measurement');
   change('#paper-lang','en');
   await waitFor(()=>appDocument()?.querySelector('.paper-header h1')?.textContent==='Class 1 • measurement','retained custom measurement title');
   return 'Four lesson worksheets, translated and teacher-edited titles, and separate Foundation and enrichment pupil sheets and keys. '+measured+' A4 HTML pages measured.';
  });
  await step('A71',async()=>{
   const routeCard='#catalogue-grid a[href="#topic/js-29"]';
   for(const [year,badge] of [['S3',/Pilot draft|試點初稿/],['S1',/Pilot draft|試點初稿/]]){
    await go('year/'+year,routeCard);
    await waitFor(()=>appDocument()?.querySelector('#year-filter')?.value===year&&badge.test(el(routeCard+' .pill').textContent),'Unit 29 status on '+year+' route');
   }
   click(routeCard);await waitFor(()=>appDocument()?.querySelector('#main a[href="#presentation"]'),'Unit 29 S1 lesson link');
   assert(el('.objective-list').textContent.includes('S1')&&el('.objective-list').textContent.includes('S3'),'Missing year labels on the mixed-year unit');
   click('#main a[href="#presentation"]');await waitFor(()=>appDocument()?.querySelector('a[href="#lesson/PD-L1"]'),'chart hub');
   frame.width='390';
   try{
    await waitFor(()=>frame.contentWindow.innerWidth===390,'mobile charts viewport');
    for(const lang of ['en','zh']){
     if(appDocument().documentElement.lang!==(lang==='en'?'en':'zh-Hant'))click('[data-action="language"]');
     for(let i=1;i<=5;i++){
      const id='PD-L'+i;
      await go('lesson/'+id,`[data-action="presentation-check"][data-lesson="${id}"]`);
      assert(el('.lesson-roadmap [aria-current="step"]').hash==='#lesson/'+id,'Wrong chart lesson');
      for(const details of el('#main').querySelectorAll('details'))details.open=true;
      assert(el('#main').querySelectorAll('.lesson-model .pd-material').length===presentationLessons[i-1].families.length,'Missing chart examples');
      if(i===1)assert(el('[data-chart="stem"] tbody').rows.length>=3,'Missing worked stems');
      if(i===2)assert(el('[data-chart="hist"]').querySelectorAll('.pd-bar').length===4,'Missing adjacent classes');
      if(i===3){
       const chart=el('[data-chart="weather"]');
       assert(chart.querySelectorAll('.pd-bar').length===4&&chart.querySelectorAll('.pd-point').length===4,'Missing series on mixed chart');
       assert(el('.pd-alternative table').tBodies[0].rows.length===4,'Data alternative is incomplete');
      }
      if(i===4){
       for(const choice of ['bar','pie']){
        change('#pd-votes',choice);assert(el(`#pd-votes-result [data-chart="${choice}"]`),'Missing chart after selection');
       }
       assert(el('#pd-votes-result').textContent.includes('50%'),'Half-circle share missing');
       click('[data-action="language"]');assert(el('#pd-votes').value==='pie','Chart choice lost on language change');click('[data-action="language"]');
      }
      if(i===5){
       for(const [v,ratio] of [['0',50/45],['40',2]]){
        change('#pd-baseline',v);const bars=el('#pd-baseline-result').querySelectorAll('.pd-bar');
        assert(Math.abs(bars[1].height.baseVal.value/bars[0].height.baseVal.value-ratio)<0.00001,'Baseline has incorrect geometric effect');
       }
      }
      assert(appDocument().documentElement.scrollWidth<=391,'Chart lesson overflows at 390px');
     }
    }
    await go('presentation','[data-action="presentation-check"]:not([data-lesson])');click('[data-action="presentation-check"]');
    await waitFor(()=>latestSession().items[0].id==='PD01'&&appDocument()?.querySelector('#answer-form'),'Unit 29 check');
    const items=latestSession().items;
    assert(items.map(q=>q.id).join()==='PD01,PD02,PD03,PD04,PD05,PD06,PD07,PD08,PD09,PD10,PD11,PD12,PD13','Unexpected chart check');
    for(const [i,q] of items.entries()){
     const manual=q.contract.type==='manual',value=manual?'Diagram on paper':q.answer,reason='I checked the plotted scale.';
     if(q.id==='PD05'){
      input('#answer-input',value);input('#reason-input',reason);click('[data-action="language"]');await reloadApplication();
      assert(el('#answer-input').value===value&&el('#reason-input').value===reason&&el('[data-chart="weather"]'),'Redirect, chart or response lost on reload');
     }
     if(q.id==='PD12'){
      click('input[name="answer"][value="'+value+'"]');input('#reason-input',reason);
      click('[data-action="language"]');await reloadApplication();
      assert(el('input[name="answer"]:checked').value===value&&el('#reason-input').value===reason,'Weather report choice or reason lost');
     }
     checkAnswer(value,reason);
     assert(latestSession().responses[i].attempts.at(-1).status===(manual?'manual':'correct'),'Incorrect marking for '+q.id);
     assert(appDocument().documentElement.scrollWidth<=391,'Chart question overflows at 390px');
     click('[data-action="next"]');
    }
    await waitFor(()=>appDocument()?.querySelector('#main a[href="#presentation"]')&&latestSession().completedAt,'chart check results');
    assert(el('.metric').textContent.includes('8 / 8'),'Paper drawings entered the automatic score');
   }finally{frame.width='1120';}
   return 'Five bilingual lessons at 390px, paired axes, alternate chart formats and baselines, saved response and eight automatic/five manual tasks.';
  });
  await step('A72',async()=>{
   await go('presentation','[data-action="presentation-paper"]:not([data-lesson])');click('[data-action="presentation-paper"]');
   await waitFor(()=>currentProfile().paper?.items[0]?.question.id==='PD01'&&appDocument()?.querySelector('#paper-lang'),'chart worksheet');
   for(let i=0;i<13;i++)change(`[data-paper-index="${i}"][data-field="lines"]`,'6');
   let measured=0;
   for(const lang of ['en','zh']){
    change('#paper-lang',lang);const spec=currentProfile().paper,digest=await identity(spec);
    await waitFor(()=>appDocument()?.querySelector('#paper-id')?.textContent===digest.slice(0,12),'chart worksheet identity');
    function checkSheet(doc,key){
     const qs=doc.querySelectorAll('.paper-question');assert(qs.length===13,'Wrong chart paper size');
     for(const [i,q] of [...qs].entries())assert(q.textContent.includes(spec.items[i].question.prompt[lang])&&!!q.querySelector('.solution')===key,'Paper/key mismatch');
     assert(doc.querySelectorAll('.paper-work').length===(key?0:78),'Wrong space for working');
     assert(qs[0].querySelector(`[data-chart="${key?'stem':'stem-frame'}"]`),'Incorrect stem drawing scaffold');
     assert(doc.querySelectorAll('[data-chart="blank"]').length===(key?0:4),'Drawing grid leaked or missing');
     assert(qs[2].querySelectorAll('.pd-bar').length===(key?4:0),'Histogram solution leaked or missing');
     assert(qs[4].querySelectorAll('.pd-point').length===4,'Missing temperature points');
     assert(!!qs[7].querySelector('[data-chart="pie"]')===key&&!!qs[9].querySelector('[data-chart="icons"]')===key,'A worked redraw is missing or exposed');
     assert(qs[10].querySelectorAll('.od-values li').length===spec.items[10].question.model.values.length,'Raw waiting records incomplete');
     assert(qs[10].querySelectorAll('.pd-bar').length===(key?4:0),'Worked tally or histogram appears on the wrong sheet');
     assert(qs[11].querySelector('[data-chart="weather"]')&&qs[12].querySelector('[data-chart="survey-pie"]'),'Missing survey or weather chart');
     assert(!!qs[12].querySelector('[data-chart="survey-bars"]')===key,'Survey percentages revealed or missing');
     if(key)assert(qs[2].querySelector('.solution').textContent.includes(lang==='zh'?'全題 4 分需人工評閱':'All 4 marks require manual review'),'Drawing rubric is missing');
    }
    for(const key of [false,true]){
     if(!!appDocument().querySelector('#paper-pages .solution')!==key)click('[data-action="toggle-key"]');
     await waitFor(()=>appDocument()?.querySelectorAll('#paper-pages .pd-material').length===13&&appDocument().querySelectorAll('#paper-pages .solution').length===(key?13:0),'chart paper mode');
     checkSheet(el('#paper-pages'),key);
     const printFrame=document.createElement('iframe');printFrame.style.cssText='position:absolute;left:-3000px;width:1100px;height:1000px;border:0';
     printFrame.srcdoc=printableDocument(spec,digest,key);
     try{
      document.body.append(printFrame);await waitFor(()=>printFrame.contentDocument?.querySelector('.paper-footer'),'printable chart paper');
      const doc=printFrame.contentDocument;await doc.fonts.ready;checkSheet(doc,key);
      for(const page of doc.querySelectorAll('.paper-page')){
       const box=page.getBoundingClientRect(),foot=page.querySelector('.paper-footer');
       assert(Math.abs(box.height-297*96/25.4)<2&&Math.abs(box.width-210*96/25.4)<2,'Chart paper exceeds A4');
       assert(page.scrollWidth<=page.clientWidth+1&&foot.textContent.includes(digest.slice(0,12)),'Chart paper overflow or identity mismatch');
       for(const q of page.querySelectorAll('.paper-question'))assert(foot.getBoundingClientRect().top-q.getBoundingClientRect().bottom>=3,'Chart question overlaps footer');
       for(const svg of page.querySelectorAll('.pd-plot')){
        const bounds=svg.getBoundingClientRect();assert(bounds.width>=230&&bounds.height>=90,'Printed chart too small');
        for(const label of svg.querySelectorAll('text')){
         const b=label.getBoundingClientRect();
         assert(b.left>=bounds.left-1&&b.right<=bounds.right+1&&b.top>=bounds.top-1&&b.bottom<=bounds.bottom+1,'A chart label lies outside the plot');
        }
       }
       measured++;
      }
     }finally{printFrame.remove();}
    }
   }
   return 'Two bilingual pupil/key pairs at six writing lines. Drawing grids, worked charts and label bounds verified across '+measured+' A4 HTML pages.';
  });
  await step('A73',async()=>{
   await go('year/S1','#class-filter');
   input('#catalogue-search','');change('#class-filter','integrated-statement');
   await waitFor(()=>appDocument()?.querySelector('#catalogue-grid a[href="#topic/js-32"]'),'shared statement in the S1 catalogue');
   for(const year of ['S1','S2','S3']){
    change('#year-filter',year);
    assert(el('#catalogue-grid a[href="#topic/js-32"] .pill').textContent.includes('S1')||el('#catalogue-grid a[href="#topic/js-32"] .pill').textContent.includes('中一'),'Wrong year on S1 draft badge');
   }
   change('#year-filter','S1');change('#class-filter','foundation');
   assert(el('#catalogue-grid a[href="#topic/js-32"]'),'Integrated activity missing from the Foundation route');
   change('#class-filter','non-foundation');
   assert(!appDocument().querySelector('#catalogue-grid a[href="#topic/js-32"]'),'Integrated statement wrongly listed as non-foundation');
   change('#class-filter','all');
   await go('topic/js-32','#main a.primary[href="#inquiry"]');click('#main a.primary[href="#inquiry"]');
   await waitFor(()=>appDocument()?.querySelector('#main a[href="#lesson/IQ-L1"]'),'S1 investigation hub');
   frame.width='390';
   try{
    await waitFor(()=>frame.contentWindow.innerWidth===390,'mobile investigation viewport');
    for(const lang of ['en','zh']){
     if(appDocument().documentElement.lang!==(lang==='en'?'en':'zh-Hant'))click('[data-action="language"]');
     for(const [i,route,value] of [[1,'expressions','3'],[2,'coordinates','5'],[3,'central-tendency','26']]){
      const id='IQ-L'+i;
      await go(route,`#main a[href="#lesson/${id}"]`);click(`#main a[href="#lesson/${id}"]`);
      await waitFor(()=>appDocument()?.querySelector(`#iq-case[data-iq-lesson="${id}"]`),'linked maths investigation');
      assert(el('.iq-explorer a').hash==='#'+route,'Wrong return topic');
      change('#iq-case',value);
      const caseResult=el('#iq-result');
      if(i===1)assert(caseResult.querySelector('[data-rows="3"][data-cols="4"]')&&caseResult.textContent.includes('14'),'Wrong outer-edge count');
      if(i===2)assert(caseResult.querySelector('[data-rows="5"][data-cols="5"]')&&caseResult.textContent.includes('25'),'Wrong area with fixed fencing');
      if(i===3)assert([...caseResult.querySelectorAll('td')].map(x=>x.textContent).join()==='9,5','Mean and median do not follow the changed observation');
      click('[data-action="language"]');assert(el('#iq-case').value===value,'Changed case lost across languages');click('[data-action="language"]');
      for(const details of el('#main').querySelectorAll('details'))details.open=true;
      assert(el('#main').querySelectorAll('.lesson-model [data-iq-table="record"]').length===3&&el('#main').querySelectorAll('.lesson-model [data-iq-table="worked"]').length===3,'Evidence sheets or worked cases missing');
      assert(appDocument().documentElement.scrollWidth<=391,'Investigation lesson overflows the mobile page');
     }
    }
    click('[data-action="inquiry-practice"][data-lesson="IQ-L3"]');
    await waitFor(()=>appDocument()?.querySelector('#reason-input')&&latestSession().items[0].id==='IQ05','lesson-level practice');
    assert(latestSession().items.map(q=>q.id).join()==='IQ05,IQ06,IQ09','Unexpected lesson tasks');
    await go('inquiry','#main [data-action="inquiry-check"]:not([data-lesson])');click('[data-action="inquiry-check"]');
    await waitFor(()=>appDocument()?.querySelector('#answer-form')&&latestSession().items[0].id==='IQ01','independent investigation');
    const items=latestSession().items;assert(items.map(q=>q.id).join()==='IQ01,IQ02,IQ03,IQ04,IQ05,IQ06,IQ07,IQ08,IQ09','Wrong investigation sequence');
    for(const [i,q] of items.entries()){
     const claim='My conjecture '+i,notes='I tested two cases.\nMy conclusion uses those conditions.';
     if(i===0){
      input('#answer-input',claim);input('#reason-input',notes);click('[data-action="language"]');await reloadApplication();
      assert(el('#answer-input').value===claim&&el('#reason-input').value===notes,'Investigation notes lost after language change and reload');
     }
     assert(el('.question-diagram [data-iq-table="record"]')&&!appDocument().querySelector('.question-diagram [data-iq-table="worked"]'),'Worked cases exposed in independent check');
     checkAnswer(claim,notes);
     assert(latestSession().responses[i].attempts.at(-1).status==='manual'&&latestSession().responses[i].manualReview===null,'Automatically graded an investigation');
     assert(appDocument().documentElement.scrollWidth<=391,'Investigation task overflows the mobile page');
     click('[data-action="next"]');
    }
    await waitFor(()=>appDocument()?.querySelector('#main a[href="#inquiry"]')&&latestSession().completedAt,'investigation results');
    assert([...el('.result-grid').querySelectorAll('.metric strong')].map(x=>x.textContent).join()==='—,—,0,9','A manual report received an automatic score');
   }finally{frame.width='1120';}
   return 'Three linked investigations in both languages at 390px, changed cases, three lesson tasks, retained multiline notes and nine reports pending human review.';
  });
  await step('A74',async()=>{
   await go('inquiry','[data-action="inquiry-paper"]:not([data-lesson])');click('[data-action="inquiry-paper"]');
   await waitFor(()=>appDocument()?.querySelector('#paper-lang')&&currentProfile().paper?.items[0]?.question.id==='IQ01','investigation worksheet');
   let pages=0;
   for(const lang of ['en','zh']){
    change('#paper-lang',lang);
    const spec=currentProfile().paper,digest=await identity(spec);
    await waitFor(()=>appDocument()?.querySelector('#paper-id')?.textContent===digest.slice(0,12),'investigation paper identity');
    const inspect=(doc,key)=>{
     const qs=[...doc.querySelectorAll('.paper-question')];
     assert(qs.length===9&&doc.querySelectorAll('.paper-work').length===(key?0:54),'Wrong investigation count or writing space');
     for(const [i,article] of qs.entries()){
      const q=spec.items[i].question;
      assert(article.textContent.includes(q.prompt[lang])&&article.textContent.includes(q.rule[lang]),'Data or conditions do not match the saved item');
      const sheet=article.querySelector(`[data-iq-table="${key?'worked':'record'}"]`);
      assert(sheet&&!article.querySelector(`[data-iq-table="${key?'record':'worked'}"]`),'Missing sheet or worked evidence leaked');
      assert(sheet.textContent.includes('________')!==key,'Incorrect blank or filled evidence table');
      assert(!!article.querySelector('.solution')===key,'Solution visibility is wrong');
      if(key)assert(article.textContent.includes(q.solution[lang])&&article.textContent.includes(q.reasonRubric[lang])&&article.textContent.includes(lang==='en'?'All 5 marks require manual review':'全題 5 分需人工評閱'),'Missing model or human review criteria');
      if(q.id==='IQ07')assert(article.querySelectorAll('.iq-cell-position').length===3,'Missing alternative positions on the seating plan');
      if(q.id==='IQ08'){
       const depth=article.querySelector('.iq-wall .iq-depth').getBBox(),fence=article.querySelector('.iq-wall .iq-fence').getBBox();
       assert(sheet.tHead.rows[0].cells.length===4&&depth.width>0&&depth.x+depth.width+6<=fence.x,'Depth label touches the fence or garden headings are missing');
      }
      if(q.id==='IQ09')assert(article.querySelector('[data-iq-table="periods"]').textContent.includes(q.model.b.busy.join(', ')),'Missing arrival-period observations');
      if(q.id==='IQ05'||q.id==='IQ06')assert(article.querySelector('[data-iq-table="records"]').textContent.includes(q.model.a.join(', ')),'Missing original observations');
     }
    };
    for(const key of [false,true]){
     if(!!appDocument().querySelector('#paper-pages .solution')!==key)click('[data-action="toggle-key"]');
     await waitFor(()=>appDocument()?.querySelectorAll(`#paper-pages [data-iq-table="${key?'worked':'record'}"]`).length===9,'investigation paper mode');
     inspect(el('#paper-pages'),key);
     const probe=document.createElement('iframe');probe.style.cssText='position:absolute;left:-3000px;width:1100px;height:1000px;border:0';probe.srcdoc=printableDocument(spec,digest,key);
     try{
      document.body.append(probe);await waitFor(()=>probe.contentDocument?.querySelector('.paper-footer'),'investigation printable document');
      const doc=probe.contentDocument;await doc.fonts.ready;inspect(doc,key);
      for(const page of doc.querySelectorAll('.paper-page')){
       const box=page.getBoundingClientRect(),footer=page.querySelector('.paper-footer');
       assert(Math.abs(box.height-297*96/25.4)<2&&Math.abs(box.width-210*96/25.4)<2&&page.scrollWidth<=page.clientWidth+1,'Investigation sheet exceeds A4');
       assert(footer.textContent.includes(digest.slice(0,12)),'Wrong worksheet identity');
       for(const q of page.querySelectorAll('.paper-question')){
        assert(footer.getBoundingClientRect().top-q.getBoundingClientRect().bottom>=3,'Investigation report overlaps footer');
        for(const table of q.querySelectorAll('table'))assert(table.getBoundingClientRect().right<=q.getBoundingClientRect().right+1&&table.rows[1].getBoundingClientRect().height>=18,'Evidence table clipped or too small');
       }
       pages++;
      }
     }finally{probe.remove();}
    }
   }
   return 'Nine investigations, original data, blank records and worked alternatives with manual criteria verified across '+pages+' English/Traditional Chinese A4 pupil and key pages.';
  });
  await step('A75',async()=>{
   await go('lesson/BC-L4','#bc-first');
   frame.width='390';
   try{
    await waitFor(()=>frame.contentWindow.innerWidth===390,'short-division mobile viewport');
    for(const lang of ['en','zh']){
     if(appDocument().documentElement.lang!==(lang==='en'?'en':'zh-Hant'))click('[data-action="language"]');
     for(const first of ['2','3']){
      change('#bc-first',first);
      const table=el('#bc-ladder-result table');
      assert(table.tBodies[0].rows[0].cells[0].textContent===first&&el('#bc-ladder-result').textContent.includes('180'),'The first divisor or final LCM is wrong');
      const next=[...table.tBodies[0].rows[1].cells].slice(1).map(cell=>cell.textContent).join();
      assert(next===(first==='3'?'4,6,20':'6,9,10'),'A divided or carried entry is wrong');
      click('[data-action="language"]');assert(el('#bc-first').value===first,'Changing language lost the selected divisor');click('[data-action="language"]');
     }
     assert(appDocument().documentElement.scrollWidth<=391,'The ladder overflows a phone screen');
    }
    click('[data-action="basic-lesson-check"]');
    await waitFor(()=>appDocument()?.querySelector('#answer-input')&&latestSession().items[0].id==='BC09','three method questions');
    const tasks=latestSession().items;
    assert(tasks.map(q=>q.id).join()==='BC09,BC10,BC11','Wrong lesson questions');
    const prime=tasks[0],raw=prime.answer.split(' × ').reverse().join(' * ');
    checkAnswer('1 × '+prime.model.n);
    assert(latestSession().responses[0].attempts.at(-1).status==='wrong-form','A factor of 1 was accepted');
    input('#answer-input',raw);click('[data-action="language"]');await reloadApplication();
    assert(el('#answer-input').value===raw,'Lost an unsubmitted prime product');
    checkAnswer(raw);assert(latestSession().responses[0].attempts.at(-1).status==='correct','A valid prime product was rejected');click('[data-action="next"]');
    for(const [i,q] of tasks.entries()){
     if(i===0)continue;
     assert(el('.question-diagram [data-ladder="record"]')&&!appDocument().querySelector('[data-ladder="worked"]'),'A completed ladder appeared before a solution');
     const reason='My short-division rows\nMy stopping rule';
     input('#reason-input',reason);click('[data-action="language"]');assert(el('#reason-input').value===reason,'Lost written working');
     checkAnswer(q.answer,reason);assert(latestSession().responses[i].manualReview===null,'Automatically approved a written method');
     click('[data-action="solution"]');assert(el('[data-ladder="worked"]'),'Solution lacks a filled ladder');click('[data-action="next"]');
    }
    assert(el('.result-grid').textContent.includes('3 / 3'),'Wrong numerical and product score');
   }finally{frame.width='1120';}
   await go('lesson/BC-L4','#bc-first');click('[data-action="basic-lesson-paper"]');
   await waitFor(()=>appDocument()?.querySelector('.paper-page')&&currentProfile().paper?.items[0].question.id==='BC09','lesson worksheet');
   for(const lang of ['en','zh']){
    change('#paper-lang',lang);const spec=currentProfile().paper,hash=await identity(spec);
    await waitFor(()=>appDocument()?.querySelector('#paper-id')?.textContent===hash.slice(0,12),'worksheet language and identity');
    assert(spec.items.map(i=>i.question.id).join()==='BC09,BC10,BC11','The lesson worksheet lost a method');
    for(const key of [false,true]){
     if(!!appDocument().querySelector('#paper-pages .solution')!==key)click('[data-action="toggle-key"]');
     const kind=key?'worked':'record',other=key?'record':'worked';
     await waitFor(()=>appDocument()?.querySelectorAll(`#paper-pages [data-ladder="${kind}"]`).length===2,'matching short-division paper view');
     const pages=el('#paper-pages');
     assert(!pages.querySelector(`[data-ladder="${other}"]`)&&pages.querySelectorAll('.solution').length===(key?3:0),'Wrong ladder or solutions in worksheet');
     for(const [i,article] of [...pages.querySelectorAll('.paper-question')].entries()){
      const q=spec.items[i].question;assert(article.textContent.includes(q.prompt[lang]),'Worksheet prompt differs from the saved question');
      if(key)assert(article.textContent.includes(q.solution[lang]),'Missing worked method');
     }
    }
   }
   return 'Verified both starting primes at 390px, carried entries, typed factorisation and draft recovery, separate review of working and matched bilingual lesson worksheets.';
  });
  await step('A76',async()=>{
   await go('lesson/SN-L4','input[name="sn-study-tick"]');
   frame.width='390';
   try{
    await waitFor(()=>frame.contentWindow.innerWidth===390,'mobile directed-number lesson');
    for(const lang of ['en','zh']){
     if(appDocument().documentElement.lang!==(lang==='en'?'en':'zh-Hant'))click('[data-action="language"]');
     click('[name="sn-study-tick"][value="F"]');assert(el('#sn-study-result').textContent.includes('1/2'),'Wrong feedback for half a unit right');
     click('[name="sn-study-tick"][value="B"]');assert(el('#sn-study-result').textContent.includes('-3/2'),'Wrong negative half-unit feedback');
     click('[data-action="language"]');assert(el('[name="sn-study-tick"]:checked').value==='B','Study point lost during language change');click('[data-action="language"]');
     assert(appDocument().documentElement.scrollWidth<=391,'Number line overflows a mobile lesson');
    }
    click('[data-action="lesson-check"]');await waitFor(()=>appDocument()?.querySelector('#answer-form .sn-point-field input[name="answer"]')&&latestSession().items[0].id==='SN07','new placement check');
    const tasks=latestSession().items;assert(tasks.map(q=>q.id).join()==='SN07,SN08,SN09','Wrong Unit 2 lesson sequence');
    const selected=tasks[0].answer,radio=el('input[name="answer"][value="'+selected+'"]');
    assert(!appDocument().querySelector('[data-sn-mark]')&&el('.sn-point-field').querySelectorAll('input[type="radio"]').length===9,'The answer is exposed or a tick is missing');
    radio.focus();assert(appDocument().activeElement===radio&&radio.getBoundingClientRect().width>=26,'Tick lacks a usable keyboard or pointer target');
    radio.click();click('[data-action="language"]');await reloadApplication();
    assert(el('input[name="answer"]:checked').value===selected&&latestSession().responses[0].input===selected,'The plotted point did not survive a reload');
    el('#answer-form').requestSubmit();assert(latestSession().responses[0].attempts.at(-1).status==='correct','Correct point missed');
    click('[data-action="solution"]');assert(el('[data-sn-mark]').dataset.snMark===selected,'Worked point does not match the tick');
    click('[data-action="next"]');checkAnswer(tasks[1].answer);assert(latestSession().responses[1].attempts.at(-1).status==='correct','Correct nested expression missed');
    click('[data-action="next"]');const notes='My signed moves\nMy inverse check';input('#reason-input',notes);click('[data-action="language"]');assert(el('#reason-input').value===notes,'Lift explanation lost');
    checkAnswer(tasks[2].answer,notes);assert(latestSession().responses[2].manualReview===null,'Automatically approved a lift explanation');
    click('[data-action="next"]');assert(el('.result-grid').textContent.includes('3 / 3'),'Wrong Unit 2 lesson score');
   }finally{frame.width='1120';}
   await go('lesson/SN-L4','[data-action="signed-lesson-paper"]');click('[data-action="signed-lesson-paper"]');
   await waitFor(()=>appDocument()?.querySelector('.paper-page')&&currentProfile().paper?.items[0].question.id==='SN07','lesson worksheet');
   assert(currentProfile().paper.items.length===3,'Lesson worksheet includes unrelated items');
   await go('signed','[data-action="signed-paper"]');click('[data-action="signed-paper"]');
   await waitFor(()=>appDocument()?.querySelector('.paper-page')&&currentProfile().paper?.items.length===9,'full directed-numbers paper');
   for(const lang of ['en','zh']){
    change('#paper-lang',lang);
    const spec=currentProfile().paper,hash=await identity(spec);
    await waitFor(()=>appDocument()?.querySelector('#paper-id')?.textContent===hash.slice(0,12),'Unit 2 paper identity');
    for(const key of [false,true]){
     if(!!appDocument().querySelector('#paper-pages .solution')!==key)click('[data-action="toggle-key"]');
     const mode=key?'worked':'blank';
     await waitFor(()=>appDocument()?.querySelector(`#paper-pages [data-sn-axis="${mode}"]`),'number-line paper mode');
     const pages=el('#paper-pages');
     assert(!!pages.querySelector('[data-sn-mark]')===key&&pages.querySelectorAll('.solution').length===(key?9:0),'Wrong printed point or key visibility');
     for(const [i,article] of [...pages.querySelectorAll('.paper-question')].entries()){
      const q=spec.items[i].question;assert(article.textContent.includes(q.prompt[lang]),'Directed Numbers prompt differs from the saved paper');
      if(key)assert(article.textContent.includes(q.solution[lang]),'Missing bilingual solution');
     }
    }
   }
   return 'Checked bilingual interactive plotting at 390px, saved radio selection, nested arithmetic, a lift explanation, and matched three-task and nine-task worksheets.';
  });
  await step('A77',async()=>{
   frame.width='390';
   try{
    for(const lang of ['en','zh']){
     if(appDocument().documentElement.lang!==(lang==='zh'?'zh-Hant':'en'))click('[data-action="language"]');
     await go('lesson/AP-L3','[data-ap-budgets]');
     const budgets=[...el('[data-ap-budgets]').querySelectorAll('details')];
     assert(budgets.length===3,'A budget comparison is missing');
     budgets[1].querySelector('summary').click();
     assert(budgets[1].open&&budgets[1].textContent.includes('28.70'),'Exact total is missing for the middle budget');
     assert(appDocument().documentElement.scrollWidth<=391,'Budget activity overflows the mobile lesson');
     click('[data-action="estimation-lesson-paper"][data-lesson="AP-L3"]');
     await waitFor(()=>appDocument()?.querySelector('.paper-page')&&currentProfile().paper?.items.map(i=>i.question.id).join()==='AP07,AP10','budget lesson worksheet');
     change('#paper-lang',lang);
     const spec=currentProfile().paper,hash=await identity(spec),q=spec.items[1].question;
     await waitFor(()=>appDocument()?.querySelector('#paper-id')?.textContent===hash.slice(0,12),'budget paper identity');
     for(const key of [false,true]){
      if(!!appDocument().querySelector('#paper-pages .solution')!==key)click('[data-action="toggle-key"]');
      const mode=key?'worked':'pupil';
      await waitFor(()=>appDocument()?.querySelector('#paper-pages [data-ap-receipt="'+mode+'"]'),'receipt presentation');
      const receipt=el('#paper-pages .ap-receipt');
      const cells=[...receipt.querySelectorAll('tfoot td')].map(td=>td.textContent);
      assert(cells.length===3&&cells.every(value=>key?value!=='':value===''),'Incorrect disclosure of receipt totals');
      assert(el('#paper-pages').textContent.includes(q.prompt[lang]),'Budget prompt has the wrong language');
      if(key)assert(el('#paper-pages').textContent.includes(q.solution[lang]),'Worked budget explanation missing');
     }
    }
    await go('lesson/AP-L1','[data-action="estimation-lesson-check"][data-lesson="AP-L1"]');
    click('[data-action="estimation-lesson-check"]');
    await waitFor(()=>appDocument()?.querySelector('#answer-form')&&latestSession().items.length===5,'five precision exercises');
    assert(latestSession().items.at(-1).id==='AP09','Precision lesson omitted the school plan');
    await go('lesson/AP-L4','[data-action="estimation-lesson-paper"][data-lesson="AP-L4"]');
    click('[data-action="estimation-lesson-paper"]');
    await waitFor(()=>appDocument()?.querySelector('.paper-page')&&currentProfile().paper?.items.length===1,'optional investigation worksheet');
    assert(currentProfile().paper.items[0].question.id==='AP08','Optional worksheet has a core task');
    await go('topic/js-3','[data-action="start-topic"][data-topic="js-3"]');
    click('[data-action="start-topic"][data-topic="js-3"]');
    await waitFor(()=>appDocument()?.querySelector('#answer-form')&&latestSession().items.length===9,'catalogue estimation practice');
    assert(latestSession().items.map(q=>q.id).join()==='AP01,AP02,AP03,AP04,AP05,AP06,AP07,AP09,AP10','Catalogue practice has the wrong core topics');
   }finally{frame.width='1120';}
   return 'Compared three budgets at 390px, opened five precision exercises, checked both receipt versions in English and Chinese, and verified the separate enrichment worksheet and nine-task catalogue route.';
  });
  await step('A78',async()=>{
   frame.width='390';
   try{
    for(const lang of ['en','zh']){
     if(appDocument().documentElement.lang!==(lang==='zh'?'zh-Hant':'en'))click('[data-action="language"]');
     await go('lesson/PC-L2','[data-pc-offer-study]');
     const signs=[...el('[data-pc-offer-study]').querySelectorAll('details')];
     assert(signs.length===3,'Three sale signs should be available');
     for(const sign of signs)sign.querySelector('summary').click();
     assert(signs[1].open&&signs[1].textContent.includes('八五折')&&signs[1].textContent.includes('170'),'The middle sign should charge 85% of $200');
     assert(appDocument().documentElement.scrollWidth<=391,'Shop activity overflows the mobile lesson');
     for(const lesson of ['PC-L2','PC-L3']){
      const button='[data-action="percentages-lesson-paper"][data-lesson="'+lesson+'"]';
      await go('lesson/'+lesson,button);
      click(button);
      const ids=lesson==='PC-L2'?'PC04,PC05,PC10':'PC06,PC07,PC11';
      await waitFor(()=>appDocument()?.querySelector('.paper-page')&&currentProfile().paper?.items.map(i=>i.question.id).join()===ids,'selected percentage lesson worksheet');
      change('#paper-lang',lang);
      const spec=currentProfile().paper,hash=await identity(spec),q=spec.items.at(-1).question;
      await waitFor(()=>appDocument()?.querySelector('#paper-id')?.textContent===hash.slice(0,12),'lesson worksheet identity');
      for(const key of [false,true]){
       if(!!appDocument().querySelector('#paper-pages .solution')!==key)click('[data-action="toggle-key"]');
       const selector='#paper-pages [data-pc-table="'+(key?'worked':'pupil')+'"]';
       await waitFor(()=>appDocument()?.querySelector(selector),'percentage working table');
       const table=el(selector),values=[...table.tBodies[0].rows].map(row=>row.cells[row.cells.length-1].textContent);
       if(q.id==='PC10'){
        const m=q.model,prices=[m.marked*m.paidA,m.marked*(100-m.offB)].map(cents=>(cents/100).toFixed(2));
        assert(values.length===2&&values.every((v,i)=>v===(key?prices[i]:'')),'Selling prices on worksheet or key are wrong');
        assert(table.querySelector('[lang="zh-Hant"]')&&table.querySelector('[lang="en"]'),'Missing language labels on shop signs');
       }else{
        const m=q.model,known=m.target==='start'?m.periods:0;
        assert(values.length===m.periods+1&&values[known]===String(m.given),'Known value missing in the time table');
        assert(values.filter(Boolean).length===(key?values.length:1),'Worksheet discloses the missing period values');
       }
       assert(el('#paper-pages').textContent.includes(q.prompt[lang]),'Wrong language in percentage question');
       if(key)assert(el('#paper-pages').textContent.includes(q.solution[lang]),'Worked explanation missing');
      }
     }
    }
    await go('topic/js-5','[data-action="start-topic"][data-topic="js-5"]');
    click('[data-action="start-topic"][data-topic="js-5"]');
    await waitFor(()=>appDocument()?.querySelector('#answer-form')&&latestSession().items.length===11,'catalogue percentage practice');
    assert(latestSession().items.map(q=>q.id).join()==='PC01,PC02,PC03,PC04,PC05,PC06,PC07,PC08,PC09,PC10,PC11','Catalogue practice omitted a percentage skill');
   }finally{frame.width='1120';}
   return 'Opened all three HK$200 offers at mobile width, checked pupil and worked tables in both languages, and started all eleven skills from the catalogue.';
  });
  await step('A79',async()=>{
   frame.width='390';
   try{
    await go('lesson/RP-L1','[data-action="ratios-lesson-check"][data-lesson="RP-L1"]');
    click('[data-action="ratios-lesson-check"]');
    await waitFor(()=>appDocument()?.querySelector('#answer-form')&&latestSession().items[0].id==='RP01','ratio lesson check');
    for(const expected of ['RP01','RP02']){
     const s=latestSession(),q=s.items[s.index];assert(q.id===expected,'Unexpected task before linked ratios');
     checkAnswer(q.answer,'I checked the units.');click('[data-action="next"]');
    }
    const s=latestSession(),q=s.items[s.index];assert(q.id==='RP09','Linked ratio missing');
    const unreduced=q.answer.split(':').map(v=>Number(v)*2).join(':');
    checkAnswer(unreduced,'I aligned the common term.');
    assert(latestSession().responses[s.index].attempts.at(-1).status==='wrong-form','Equivalent but unreduced ratio accepted');
    click('[data-action="language"]');await reloadApplication();
    await waitFor(()=>appDocument()?.querySelector('#answer-input')?.value===unreduced,'retained ratio across language and reload');
    const wide=q.answer.replace(/\d/g,v=>String.fromCharCode(0xff10+Number(v))).replaceAll(':','：');
    checkAnswer(wide,'I divided all three terms by the common factor.');
    assert(latestSession().responses[s.index].attempts.at(-1).status==='correct','Full-width ratio input was not accepted');
    assert(latestSession().responses[s.index].manualReview===null,'Written ratio explanation was graded automatically');
    for(const lang of ['en','zh']){
     if(appDocument().documentElement.lang!==(lang==='zh'?'zh-Hant':'en'))click('[data-action="language"]');
     await go('lesson/RP-L4','[data-rp-scale-study]');
     const choices=[...el('[data-rp-scale-study]').querySelectorAll('details')];assert(choices.length===3,'Missing scale choices');
     const correct=choices.find(d=>d.querySelector('summary').textContent==='1:500');correct.querySelector('summary').click();
     assert(correct.open&&correct.textContent.includes('12.5'),'The worked path length is missing');
     assert(appDocument().documentElement.scrollWidth<=391,'The scale activity overflows the mobile lesson');
     for(const lesson of ['RP-L1','RP-L4']){
      const button='[data-action="ratios-lesson-paper"][data-lesson="'+lesson+'"]';
      await go('lesson/'+lesson,button);click(button);
      const ids=lesson==='RP-L1'?'RP01,RP02,RP09':'RP08,RP11';
      await waitFor(()=>appDocument()?.querySelector('.paper-page')&&currentProfile().paper?.items.map(i=>i.question.id).join()===ids,'selected ratio worksheet');
      change('#paper-lang',lang);
      const spec=currentProfile().paper,hash=await identity(spec),task=spec.items.at(-1).question;
      await waitFor(()=>appDocument()?.querySelector('#paper-id')?.textContent===hash.slice(0,12),'worksheet identity in chosen language');
      for(const key of [false,true]){
       if(!!appDocument().querySelector('#paper-pages .solution')!==key)click('[data-action="toggle-key"]');
       const selector='#paper-pages [data-rp-table="'+(key?'worked':'pupil')+'"]';
       await waitFor(()=>appDocument()?.querySelector(selector),'ratio working table');
       const row=[...el(selector).tBodies[0].rows].at(-1),cells=[...row.querySelectorAll('td')].map(td=>td.textContent);
       if(task.id==='RP09')assert(cells.join(':')===(key?task.answer:'::'),'Shared-term table discloses the wrong information');
       else{
        const m=task.model,expected=[String(m.given),key?task.answer:''];if(m.mode==='plan')expected.reverse();
        assert(JSON.stringify(cells)===JSON.stringify(expected),'Park path has the wrong given or answer');
       }
       if(key)assert(el('#paper-pages').textContent.includes(task.solution[lang]),'Worked explanation missing');
      }
     }
    }
    await go('topic/js-6','[data-action="start-topic"][data-topic="js-6"]');click('[data-action="start-topic"][data-topic="js-6"]');
    await waitFor(()=>appDocument()?.querySelector('#answer-form')&&latestSession().items.length===11,'whole-unit catalogue practice');
    assert(latestSession().items.map(q=>q.id).join()==='RP01,RP02,RP03,RP04,RP05,RP06,RP07,RP08,RP09,RP10,RP11','Unit 6 catalogue coverage is incomplete');
   }finally{frame.width='1120';}
   return 'Checked a typed three-term ratio, its retained draft, full-width input, the mobile scale activity, bilingual pupil and worked tables, and all eleven catalogue tasks.';
  });
  await step('A80',async()=>{
   const groups={'EX-L1':'EX01,EX02,EX03,EX07','EX-L2':'EX04,EX05,EX08','EX-L3':'EX06,EX05,EX09'};
   const all='EX01,EX02,EX03,EX04,EX05,EX06,EX07,EX08,EX09';
   frame.width='390';
   try{
    for(const lang of ['en','zh']){
     if(appDocument().documentElement.lang!==(lang==='en'?'en':'zh-Hant'))click('[data-action="language"]');
     await go('lesson/EX-L3','[data-square-study]');
     const half=[...el('[data-square-study]').querySelectorAll('details')].find(card=>card.querySelector('summary').textContent==='x = 3/2');
     half.querySelector('summary').click();
     assert(half.open&&half.textContent.includes('9/4')&&half.textContent.includes(lang==='en'?'whole numbers':'正整數'),'Missing square-input comparison');
     assert(appDocument().documentElement.scrollWidth<=391,'Square-input study overflows at mobile width');
     for(const [id,expected] of Object.entries(groups)){
      const button='[data-action="expression-lesson-paper"][data-lesson="'+id+'"]';
      await go('lesson/'+id,button);
      const title=el('h1').textContent;
      click(button);
      await waitFor(()=>appDocument()?.querySelector('.paper-page')&&currentProfile().paper?.items.map(i=>i.question.id).join()===expected,'selected expression worksheet');
      const paper=currentProfile().paper,hash=await identity(paper);
      await waitFor(()=>appDocument()?.querySelector('#paper-id')?.textContent===hash.slice(0,12),'expression worksheet identity');
      assert(paper.title===title&&paper.lang===lang,'Lesson worksheet lost its title or language');
      for(const worked of [false,true]){
       if(!!appDocument().querySelector('#paper-pages .solution')!==worked)click('[data-action="toggle-key"]');
       await waitFor(()=>{
        const pages=appDocument()?.querySelector('#paper-pages');
        return pages?.querySelectorAll('.paper-question').length===paper.items.length&&
         !!pages.querySelector('.solution')===worked&&appDocument().querySelector('#paper-id')?.textContent===hash.slice(0,12);
       },'rendered expression worksheet and matching paper ID');
       const tasks=[...el('#paper-pages').querySelectorAll('.paper-question')];
       assert(tasks.length===paper.items.length,'Missing worksheet question');
       for(const [i,task] of tasks.entries()){
        const q=paper.items[i].question;
        if(worked)assert(task.querySelector('.solution')?.textContent.includes(q.solution[lang]),'Worked method missing');
        if(q.id==='EX05')assert(task.querySelector('tbody td:last-child').textContent===(worked?q.answer:'?'),'Unexpected term value in table');
        if(q.id==='EX08')assert(task.querySelectorAll('[data-bead-pattern] g[data-columns]').length===3,'Missing bead designs');
       }
      }
     }
    }
    await go('topic/js-7','[data-action="start-topic"][data-topic="js-7"]');click('[data-action="start-topic"]');
    await waitFor(()=>appDocument()?.querySelector('#answer-form')&&latestSession().items.map(q=>q.id).join()===all,'complete Unit 7 catalogue practice');
    await startSession(['EX08'],'check',4);
    const q=latestSession().items[0],m=q.model;
    assert(appDocument().querySelectorAll('#main [data-bead-pattern] circle').length===6*m.perColumn+6*m.perEnd,'Incorrect total bead count in the three drawings');
    checkAnswer(m.perColumn+'x+'+m.perEnd);
    assert(latestSession().responses[0].attempts.at(-1).status==='incorrect','Missing end beads accepted');
    checkAnswer(m.perEnd+'+'+m.perColumn+'*x+'+m.perEnd);
    assert(latestSession().responses[0].attempts.at(-1).status==='correct','Equivalent bead rule rejected');
    await go('expressions','[data-action="expressions-paper"]');click('[data-action="expressions-paper"]');
    await waitFor(()=>appDocument()?.querySelector('.paper-page')&&currentProfile().paper?.items.length===9,'nine-question topic worksheet');
    change('#paper-lang','en');
    await waitFor(()=>appDocument()?.querySelector('.paper-page h1')?.textContent==='Algebraic expressions','translated topic worksheet title');
   }finally{frame.width='1120';}
   return 'Verified nine catalogue tasks, three bilingual lesson worksheets, both square-input settings, bead counts, equivalent marking and worked tables.';
  });
  await step('A81',async()=>{
   const groups={'EQ-L1':'EQ01,EQ02','EQ-L2':'EQ03,EQ04,EQ07','EQ-L3':'EQ05,EQ06,EQ08,EQ09'};
   const all='EQ01,EQ02,EQ03,EQ04,EQ05,EQ06,EQ07,EQ08,EQ09';
   frame.width='390';
   try{
    for(const lang of ['en','zh']){
     if(appDocument().documentElement.lang!==(lang==='en'?'en':'zh-Hant'))click('[data-action="language"]');
     await go('lesson/EQ-L1','[data-equation-candidates]');
     const sample=el('[data-equation-candidates]').querySelectorAll('details')[1];sample.querySelector('summary').click();
     assert(sample.open&&sample.querySelector('math[aria-label="11 = 11"]'),'Missing equality for x = 4');
     for(const [id,expected] of Object.entries(groups)){
      const button='[data-action="equation-lesson-paper"][data-lesson="'+id+'"]';
      await go('lesson/'+id,button);const title=el('h1').textContent;
      assert(appDocument().documentElement.scrollWidth<=391,'Equation lesson overflows at mobile width');
      click(button);
      await waitFor(()=>currentProfile().paper?.title===title&&currentProfile().paper?.items.map(i=>i.question.id).join()===expected,'selected equation lesson paper');
      const spec=currentProfile().paper,hash=await identity(spec);
      for(const worked of [false,true]){
       await waitFor(()=>appDocument()?.querySelector('#paper-id')?.textContent===hash.slice(0,12)&&appDocument()?.querySelectorAll('#paper-pages .paper-question')?.length===spec.items.length,'equation paper identity');
       if(!!appDocument().querySelector('#paper-pages .solution')!==worked)click('[data-action="toggle-key"]');
       await waitFor(()=>appDocument()?.querySelector('#paper-id')?.textContent===hash.slice(0,12)&&appDocument()?.querySelectorAll('#paper-pages .paper-question')?.length===spec.items.length&&!!appDocument()?.querySelector('#paper-pages .solution')===worked,'rendered equation worksheet');
       const tasks=el('#paper-pages').querySelectorAll('.paper-question');
       for(const [i,item] of spec.items.entries()){
        const q=item.question,task=tasks[i];
        if(worked)assert(task.querySelector('.solution').textContent.includes(q.solution[lang]),'Missing equation solution');
        if(q.id==='EQ07')assert(task.querySelectorAll('math > mrow > mfrac').length===2,'Fraction numerator grouping lost');
        if(q.id==='EQ08')assert(task.querySelector('[data-shelf-transfer]').dataset.shelfTransfer===(worked?'worked':'pupil'),'Missing transfer table');
        if(q.id==='EQ09'){
         const figure=task.querySelector('[data-perimeter] svg'),box=figure.querySelector('rect').getBBox(),label=figure.querySelector('text:last-child').getBBox();
         assert(figure.textContent.includes((worked?q.answer:'?')+' cm'),'Rectangle length is wrong');
         assert(label.x>=box.x+box.width+4&&label.x+label.width<figure.viewBox.baseVal.width,'Width label touches the rectangle or leaves the diagram');
        }
       }
      }
     }
    }
    await go('topic/js-8','[data-action="start-topic"][data-topic="js-8"]');click('[data-action="start-topic"]');
    await waitFor(()=>appDocument()?.querySelector('#answer-form')&&latestSession().items.map(q=>q.id).join()===all,'complete equation catalogue practice');
    await startSession(['EQ08','EQ09'],'check',4);
    const book=latestSession().items[0],m=book.model,variant=(m.lower+m.moved)+' = x - '+m.moved;
    checkAnswer(variant,'The two sides count books after the move.');
    assert(latestSession().responses[0].attempts.at(-1).status==='manual','A written equation was graded automatically');
    click('[data-action="language"]');await reloadApplication();
    await waitFor(()=>appDocument()?.querySelector('#answer-input')?.value===variant,'retained written equation');
    click('[data-action="next"]');
    const rect=latestSession().items[1];checkAnswer(String((Number(rect.model.perimeter)-2*rect.model.extra)/4));
    assert(latestSession().responses[1].attempts.at(-1).status==='incorrect','Width accepted as the length');
    checkAnswer(rect.answer,'Checked the four sides.');assert(latestSession().responses[1].attempts.at(-1).status==='correct','Correct measured length rejected');
    await go('equations','[data-action="equations-paper"]');click('[data-action="equations-paper"]');
    await waitFor(()=>appDocument()?.querySelectorAll('#paper-pages .paper-question').length===9&&currentProfile().paper?.items.length===9,'nine-question equation worksheet');
    change('#paper-lang','zh');await waitFor(()=>appDocument()?.querySelector('.paper-page h1')?.textContent==='一元一次方程','localized equation title');
   }finally{frame.width='1120';}
   return 'All nine question types, retained written equations, length marking and three bilingual lesson papers with worked keys passed.';
  });
  await step('A82',async()=>{
   const groups={'GE-L1':'GE01,GE02,GE07','GE-L2':'GE03,GE04,GE08','GE-L3':'GE05,GE06,GE09'};
   frame.width='390';
   try{
    for(const lang of ['en','zh']){
     if(appDocument().documentElement.lang!==(lang==='en'?'en':'zh-Hant'))click('[data-action="language"]');
     for(const [id,expected] of Object.entries(groups)){
      const button='[data-action="angle-lesson-paper"][data-lesson="'+id+'"]';
      await go('lesson/'+id,button);
      if(id==='GE-L3'){
       const rows=el('[data-triangle-boundary]').querySelectorAll('details');
       assert(rows.length===3,'Missing triangle boundary cases');
       rows[1].querySelector('summary').click();
       assert(rows[1].open&&rows[1].textContent.includes(lang==='en'?'right-angled':'直角三角形'),'Missing right-angle boundary explanation');
      }
      const title=el('h1').textContent;
      click(button);
      await waitFor(()=>currentProfile().paper?.title===title&&currentProfile().paper?.items.map(i=>i.question.id).join()===expected,'selected angle worksheet');
      const spec=currentProfile().paper,hash=await identity(spec);
      for(const key of [false,true]){
       const ready=()=>appDocument()?.querySelector('#paper-id')?.textContent===hash.slice(0,12)&&appDocument()?.querySelectorAll('#paper-pages .paper-question')?.length===3;
       await waitFor(ready,'complete angle paper identity');
       if(!!appDocument().querySelector('#paper-pages .solution')!==key)click('[data-action="toggle-key"]');
       await waitFor(()=>ready()&&!!appDocument().querySelector('#paper-pages .solution')===key,'rendered angle paper and key');
       const items=el('#paper-pages').querySelectorAll('.paper-question');
       for(const [i,item] of spec.items.entries()){
        const q=item.question,part=items[i];
        if(key)assert(part.querySelector('.solution').textContent.includes(q.solution[lang]),'Missing worked angle method');
        if(q.options)assert(part.querySelectorAll('ol li').length===q.options.length,'Angle choices run together');
        if(q.id==='GE08')assert(!!part.querySelector('path[stroke-dasharray]')===key,'Wrong auxiliary parallel on angle paper');
        if(q.id==='GE09')assert(part.querySelectorAll('.geometry-angle-label').length===(key?4:2),'Unexpected interior-angle labels');
       }
      }
     }
    }
    await go('topic/js-19','[data-action="start-topic"][data-topic="js-19"]');click('[data-action="start-topic"]');
    const all='GE01,GE02,GE03,GE04,GE05,GE06,GE07,GE08,GE09';
    await waitFor(()=>appDocument()?.querySelector('#answer-form')&&latestSession().items.map(q=>q.id).join()===all,'complete Unit 19 catalogue practice');
    await go('angles','[data-action="angles-paper"]');click('[data-action="angles-paper"]');
    await waitFor(()=>appDocument()?.querySelectorAll('#paper-pages .paper-question').length===9&&currentProfile().paper?.items.length===9,'full angle worksheet');
    change('#paper-lang','en');
    await waitFor(()=>appDocument()?.querySelector('.paper-page h1')?.textContent==='Angles and parallel lines','English angle title');
    input('#paper-title','Class 1A geometry');change('#paper-lang','zh');
    await waitFor(()=>appDocument()?.querySelector('.paper-page h1')?.textContent==='Class 1A geometry'&&currentProfile().paper?.lang==='zh','custom geometry title');
   }finally{frame.width='1120';}
   return 'All nine catalogue questions, three bilingual lesson papers, pupil and worked diagrams, triangle boundary examples and custom worksheet titles checked.';
  });
  await step('A83',async()=>{
   const ids=angleFamilies.map(f=>f.id);
   for(const lang of ['en','zh']){
    const spec=createPaper(ids,'angles-review-19',ids.length,lang);spec.title=angleUnitTitle[lang];
    for(const item of spec.items)item.lines=6;
    const digest=await identity(spec);
    for(const key of [false,true]){
     const probe=document.createElement('iframe');
     probe.style.cssText='position:absolute;left:-3000px;width:1100px;height:1000px;border:0';
     probe.srcdoc=printableDocument(spec,digest,key);document.body.append(probe);
     try{
      await waitFor(()=>probe.contentDocument?.querySelectorAll('.angle-geometry').length===9,'printable angle diagrams');
      await probe.contentDocument.fonts.ready;
      for(const [index,svg] of [...probe.contentDocument.querySelectorAll('.angle-geometry')].entries()){
       const labels=[...svg.querySelectorAll('text')].map(text=>({text:text.textContent,box:text.getBBox()}));
       const desc=lang+' Q'+(index+1)+(key?' key':' pupil');
       if(spec.items[index].question.id==='GE06'){
        const [A,B,C]=[...svg.querySelectorAll('.geometry-line')].slice(0,3).map(side=>side.getPointAtLength(0));
        const owners={'α':A,p:A,q:A,'β':B,'γ':C,E:C};
        for(const {text,box} of labels.filter(l=>Object.hasOwn(owners,l.text))){
         const distance=p=>Math.hypot(box.x+box.width/2-p.x,box.y+box.height/2-p.y);
         assert(distance(owners[text])<=Math.min(...[A,B,C].map(distance))+1,desc+' angle label moved away from its vertex: '+text);
        }
       }
       for(const [i,{text,box}] of labels.entries()){
        for(const other of labels.slice(i+1)){
         const b=other.box;
         const w=Math.min(box.x+box.width,b.x+b.width)-Math.max(box.x,b.x);
         const h=Math.min(box.y+box.height,b.y+b.height)-Math.max(box.y,b.y);
         assert(w<=.5||h<=.5,desc+' labels overlap: '+text+' and '+other.text);
        }
        for(const path of svg.querySelectorAll('path')){
         const length=path.getTotalLength();
         for(let d=0;d<=length;d+=2){
          const pt=path.getPointAtLength(d);
          const inside=pt.x>box.x+.5&&pt.x<box.x+box.width-.5&&pt.y>box.y+1&&pt.y<box.y+box.height-1;
          assert(!inside,desc+' geometry stroke covers label '+text);
         }
        }
       }
      }
     }finally{probe.remove();}
    }
   }
   return 'All 36 printable geometry figures checked for overlapping labels and strokes on the pupil sheets and keys.';
  });
  await step('A84', async () => {
   frame.width = '390';
   try {
    for (const lang of ['en', 'zh']) {
     if (appDocument().documentElement.lang !== (lang === 'en' ? 'en' : 'zh-Hant')) click('[data-action="language"]');
     for (const lesson of polygonLessons) {
      const button = '[data-action="polygons-paper"][data-lesson="' + lesson.id + '"]';
      await go('lesson/' + lesson.id, button);
      if (lesson.id === 'PG-L3') {
       for (const [turn, evidence] of [[44, '352°'], [45, '8 × 45° = 360°'], [46, '368°']]) {
        change('#pg-turn', String(turn));
        assert(el('#pg-turn-result').textContent.includes(evidence), 'Missing full-turn comparison in ' + lang);
       }
       click('[data-action="language"]');
       assert(el('#pg-turn').value === '46' && el('#pg-turn-result').textContent.includes('368°'), 'Turn changed on language switch');
       click('[data-action="language"]');
      }
      click(button);
      const title = lesson.title[lang], expected = lesson.families.join();
      await waitFor(() => currentProfile().paper?.title === title && appDocument()?.querySelector('.paper-page h1')?.textContent === title, 'localized polygon lesson title');
      const spec = currentProfile().paper, hash = await identity(spec);
      assert(spec.items.map(item => item.question.id).join() === expected, 'Wrong polygon lesson worksheet');
      for (const key of [false, true]) {
       if (!!appDocument().querySelector('#paper-pages .solution') !== key) click('[data-action="toggle-key"]');
       await waitFor(() => appDocument()?.querySelector('#paper-id')?.textContent === hash.slice(0,12) &&
        !!appDocument().querySelector('#paper-pages .solution') === key, 'pupil or key version');
       const parts = el('#paper-pages').querySelectorAll('.paper-question');
       for (const [i, {question: q}] of spec.items.entries()) {
        const part = parts[i];
        assert(part.querySelector('h2').textContent.includes(q.prompt[lang]), 'Missing polygon wording');
        if (key) assert(part.querySelector('.solution').textContent.includes(q.solution[lang]), 'Missing worked solution ' + q.id);
        if (q.options) assert(part.querySelectorAll('ol li').length === q.options.length, 'Missing lettered choices');
        if (q.id === 'PG10') assert(!!part.querySelector('polygon[stroke-width]') === key, 'Counterexample revealed on the wrong sheet');
        if (q.id === 'PG11') assert(part.querySelectorAll('path[stroke-dasharray]').length === (key ? 2 : 0), 'Wrong triangulation on reflex question');
        if (q.id === 'PG07' || q.id === 'PG08') assert(part.querySelectorAll('.compass-arc').length === (key ? (q.id === 'PG07' ? 2 : 6) : 0), 'Incorrect compass arcs');
       }
      }
     }
    }
    await go('polygons', '[data-action="polygons-paper"]');
    click('[data-action="polygons-paper"]');
    await waitFor(() => appDocument()?.querySelector('.paper-page h1')?.textContent === polygonPaperTitles.foundation.zh, 'Foundation worksheet');
    assert(currentProfile().paper.items.map(i => i.question.id).join() === 'PG01,PG02,PG03,PG04,PG10,PG11,PG12', 'Foundation worksheet scope');
    await go('polygons', '[data-action="polygons-mixed-paper"]');
    click('[data-action="polygons-mixed-paper"]');
    await waitFor(() => currentProfile().paper?.items.length === 12 && appDocument()?.querySelectorAll('.paper-question').length === 12, 'mixed polygon worksheet');
    if (appDocument().querySelector('#paper-pages .solution')) click('[data-action="toggle-key"]');
    await waitFor(() => appDocument()?.querySelectorAll('.polygon-drawing-space').length === 4, 'mixed worksheet drawing areas');
    const spaces = [...el('#paper-pages').querySelectorAll('.polygon-drawing-space')];
    assert(spaces.every(box => Math.abs(parseFloat(frame.contentWindow.getComputedStyle(box).height) * 25.4 / 96 - 72) < 0.5), 'Preview and print drawing spaces differ');
    change('#paper-lang', 'en');
    await waitFor(() => appDocument()?.querySelector('.paper-page h1')?.textContent === polygonPaperTitles.all.en, 'mixed worksheet English title');
    input('#paper-title', 'Class 1B polygons'); change('#paper-lang', 'zh');
    await waitFor(() => appDocument()?.querySelector('.paper-page h1')?.textContent === 'Class 1B polygons', 'teacher-edited worksheet title');
    await go('lesson/PG-L2', '[data-action="polygons-check"][data-lesson="PG-L2"]');
    click('[data-action="polygons-check"][data-lesson="PG-L2"]');
    await waitFor(() => appDocument()?.querySelector('#answer-form') && latestSession().items[0]?.id === 'PG02', 'interior-angle check');
    for (let i = 0; i < 2; i++) { checkAnswer(latestSession().items[i].answer); click('[data-action="next"]'); }
    const q = latestSession().items[2];
    assert(q.id === 'PG11', 'Missing inward-corner question');
    checkAnswer(String(360 - Number(q.answer)));
    assert(el('.feedback').textContent.includes('缺口'), 'Missing smaller-angle feedback');
    checkAnswer(q.answer, '540° minus the four known angles.');
    await reloadApplication();
    assert(el('#answer-input').value === q.answer && el('#reason-input').value.includes('540°'), 'Reflex answer or reason lost on reload');
   } finally { frame.width = '1120'; }
   return 'Seven Foundation and twelve mixed families, six bilingual lesson papers, exact compass arcs, closing turns, saved reasons and custom titles checked.';
  });
  await step('A85', async () => {
   frame.width='390';
   try {
    for(const lang of ['en','zh']){
     if(appDocument().documentElement.lang!==(lang==='en'?'en':'zh-Hant'))click('[data-action="language"]');
     for(const lesson of coordinateLessons){
      const button='[data-action="coordinates-paper"][data-lesson="'+lesson.id+'"]';
      await go('lesson/'+lesson.id,button);
      if(lesson.id==='RC-L2'){
       assert(el('[data-kind="endpoint"]').textContent.includes('0.5'),'Missing worked half-unit example');
      }
      if(lesson.id==='RC-L5'){
       el('#rc-mirror-result').closest('details').open=true;
       for(const [line,x] of [[-2,-2],[-1,0],[0,2],[1,4]]){
        change('#rc-mirror',String(line));
        assert(el('#rc-mirror-result p').textContent.includes('P′ = ('+x+', 1)'), 'Incorrect mirror image');
        assert(el('#rc-mirror-result svg').querySelectorAll('[data-rc-label]').length===(line===-2?1:2),'Coincident mirror points mislabelled');
        assert(!el('#rc-mirror-prompt').querySelector('[data-rc-label="P′"]'),'Prompt reveals reflected point');
       }
       click('[data-action="language"]');
       assert(el('#rc-mirror').value==='1','Mirror line lost on language switch');
       click('[data-action="language"]');
      }
      click(button);
      await waitFor(()=>currentProfile().paper?.title===lesson.title[lang] && appDocument()?.querySelector('.paper-page h1')?.textContent===lesson.title[lang], 'coordinate lesson paper title');
      assert(currentProfile().paper.items.map(i=>i.question.id).join()===lesson.families.join(),'Wrong lesson worksheet contents');
      change('#paper-lang', lang==='zh'?'en':'zh');
      await waitFor(()=>appDocument()?.querySelector('.paper-page h1')?.textContent===lesson.title[lang==='zh'?'en':'zh'],'translated lesson title');
     }
    }
    await go('coordinates','[data-action="coordinates-paper"]');click('[data-action="coordinates-paper"]');
    await waitFor(()=>appDocument()?.querySelector('.paper-page h1')?.textContent===coordinateUnitTitle.zh,'Unit 26 worksheet title');
    input('#paper-title','Class 1B');change('#paper-lang','en');
    await waitFor(()=>appDocument()?.querySelector('.paper-page h1')?.textContent==='Class 1B','preserved teacher title');
    await go('topic/js-26','[data-action="start-topic"][data-topic="js-26"]');click('[data-action="start-topic"][data-topic="js-26"]');
    await waitFor(()=>appDocument()?.querySelector('#answer-form') && latestSession().items.length===11,'complete Unit 26 catalogue practice');
   } finally {frame.width='1120';}
   return 'Both languages, six lesson worksheets, teacher-entered titles, four movable mirrors and the full catalogue practice.';
  });
  await step('A86',async()=>{
   frame.width='390';
   try{
    for(const lang of ['en','zh']){
     if(appDocument().documentElement.lang!==(lang==='en'?'en':'zh-Hant'))click('[data-action="language"]');
     for(const lesson of organisationLessons){
      const button='[data-action="organisation-paper"][data-lesson="'+lesson.id+'"]';
      await go('lesson/'+lesson.id,button);
      if(lesson.id==='OD-L4'){
       el('#od-group-reason').closest('details').open=true;
       for(const [width,en,zh] of [[2,'3 + 5 = 8','3 + 5 = 8'],[3,'6 to 12','最少為 6，最多為 12'],[6,'0 to 12','最少為 0，最多為 12']]){
        change('#od-group-width',String(width));
        assert(el('#od-group-reason').textContent.includes(lang==='en'?en:zh),'The conclusion does not match the selected class width');
       }
      }
      click(button);
      await waitFor(()=>currentProfile().paper?.title===lesson.title[lang] && appDocument()?.querySelector('.paper-page h1')?.textContent===lesson.title[lang],'data lesson worksheet title');
      assert(currentProfile().paper.items.map(v=>v.question.id).join()===lesson.families.join(),'Wrong families on data lesson worksheet');
      const other=lang==='en'?'zh':'en';
      change('#paper-lang',other);
      await waitFor(()=>appDocument()?.querySelector('.paper-page h1')?.textContent===lesson.title[other],'translated data worksheet title');
     }
    }
    await go('organisation','[data-action="organisation-paper"]');click('[data-action="organisation-paper"]');
    await waitFor(()=>appDocument()?.querySelector('.paper-page h1')?.textContent===organisationUnitTitle.zh,'Unit 28 paper title');
    input('#paper-title','Class 1B');change('#paper-lang','en');
    await waitFor(()=>appDocument()?.querySelector('.paper-page h1')?.textContent==='Class 1B','preserved custom data worksheet title');
    await go('topic/js-28','[data-action="start-topic"][data-topic="js-28"]');click('[data-action="start-topic"][data-topic="js-28"]');
    await waitFor(()=>appDocument()?.querySelector('#answer-form') && latestSession().items.length===11,'full Unit 28 catalogue practice');
   }finally{frame.width='1120';}
   return 'Four bilingual lesson papers, eleven question types, custom titles and the lower and upper counts for all three class widths.';
  });
  await step('A87',async()=>{
   frame.width='390';
   try{
    for(const lang of ['en','zh']){
     if(appDocument().documentElement.lang!==(lang==='en'?'en':'zh-Hant'))click('[data-action="language"]');
     for(const lesson of presentationLessons){
      const button='[data-action="presentation-paper"][data-lesson="'+lesson.id+'"]';
      await go('lesson/'+lesson.id,button);
      if(lesson.id==='PD-L3'){
       for(const [series,axis,reading] of [['rain','left',lang==='zh'?'15 毫米':'15 mm'],['temperature','right','22 °C']]){
        change('#pd-weather',series);
        assert(el('#pd-weather-result [data-axis]').dataset.axis===axis&&el('#pd-weather-result .pd-reading').textContent.includes(reading),'Wrong guide or value on the halfway reading');
       }
       click('[data-action="language"]');
       assert(el('#pd-weather').value==='temperature'&&el('#pd-weather-result [data-axis]').dataset.axis==='right','Weather guide changed on language switch');
       click('[data-action="language"]');
      }
      click(button);
      await waitFor(()=>appDocument()?.querySelector('.paper-page h1')?.textContent===lesson.title[lang],'chart lesson worksheet');
      assert(currentProfile().paper.items.map(v=>v.question.id).join()===lesson.families.join(),'Incorrect chart lesson contents');
      const other=lang==='en'?'zh':'en';change('#paper-lang',other);
      await waitFor(()=>appDocument()?.querySelector('.paper-page h1')?.textContent===lesson.title[other],'translated chart worksheet title');
     }
    }
    await go('presentation','[data-action="presentation-paper"]');click('[data-action="presentation-paper"]');
    await waitFor(()=>appDocument()?.querySelector('.paper-page h1')?.textContent===presentationUnitTitle.zh,'Unit 29 worksheet title');
    input('#paper-title','Class 1C charts');change('#paper-lang','en');
    await waitFor(()=>appDocument()?.querySelector('.paper-page h1')?.textContent==='Class 1C charts','edited chart worksheet title');
    await go('topic/js-29','[data-action="start-topic"][data-topic="js-29"]');click('[data-action="start-topic"][data-topic="js-29"]');
    await waitFor(()=>appDocument()?.querySelector('#answer-form')&&latestSession().items.map(q=>q.id).at(-1)==='PD13'&&latestSession().items.length===13,'full Unit 29 catalogue practice');
   }finally{frame.width='1120';}
   return 'Both scale guides, five bilingual lesson papers, a teacher-edited title and all thirteen practice sets on the S1 route.';
  });
  await step('A88',async()=>{
   frame.width='390';
   try{
    for(const lang of ['en','zh']){
     if(appDocument().documentElement.lang!==(lang==='en'?'en':'zh-Hant'))click('[data-action="language"]');
     for(const lesson of centralLessons){
      const button='[data-action="central-tendency-paper"][data-lesson="'+lesson.id+'"]';
      await go('lesson/'+lesson.id,button);
      if(lesson.id==='CT-L2'){
       for(const [value,median] of [[3,4],[5,5],[8,7]]){
        change('#ct-candidate',String(value));
        assert(el('#ct-candidate-result .ct-middle strong').textContent===String(median),'Wrong third ordered value');
       }
       click('[data-action="language"]');
       assert(el('#ct-candidate').value==='8'&&el('#ct-candidate-result .ct-middle strong').textContent==='7','Median trial changed on language switch');
       click('[data-action="language"]');
      }
      click(button);
      await waitFor(()=>appDocument()?.querySelector('.paper-page h1')?.textContent===lesson.title[lang],'central tendency lesson worksheet');
      assert(currentProfile().paper.items.map(v=>v.question.id).join()===lesson.families.join(),'Incorrect lesson questions');
      const other=lang==='en'?'zh':'en';change('#paper-lang',other);
      await waitFor(()=>appDocument()?.querySelector('.paper-page h1')?.textContent===lesson.title[other],'translated lesson worksheet title');
     }
    }
    await go('central-tendency','[data-action="central-tendency-paper"]');click('[data-action="central-tendency-paper"]');
    await waitFor(()=>appDocument()?.querySelector('.paper-page h1')?.textContent===centralUnitTitle.zh,'Unit 30 worksheet title');
    input('#paper-title','Class 1D averages');change('#paper-lang','en');
    await waitFor(()=>appDocument()?.querySelector('.paper-page h1')?.textContent==='Class 1D averages','edited worksheet title');
    await go('topic/js-30','[data-action="start-topic"][data-topic="js-30"]');click('[data-action="start-topic"][data-topic="js-30"]');
    await waitFor(()=>appDocument()?.querySelector('#answer-form')&&latestSession().items.length===11&&latestSession().items.at(-1).id==='CT11','full Unit 30 catalogue practice');
   }finally{frame.width='1120';}
   return 'Fifth-wait explorer, four bilingual lesson papers, a teacher-edited title and all eleven question types on the S1 route.';
  });
  await step('A89',async()=>{
   frame.width='390';
   try{
    for(const lang of ['en','zh']){
     if(appDocument().documentElement.lang!==(lang==='en'?'en':'zh-Hant'))click('[data-action="language"]');
     for(const lesson of inquiryLessons){
      const button='[data-action="inquiry-paper"][data-lesson="'+lesson.id+'"]';
      await go('lesson/'+lesson.id,button);
      if(lesson.id==='IQ-L3'){
       for(const [period,values] of [['quiet','2,4,4,5'],['all','6,8,6,7'],['busy','4,10,2,11']]){
        change('#iq-period',period);
        assert([...el('#iq-period-result').querySelectorAll('td')].map(td=>td.textContent).join()===values,'Period counts or means differ from the records');
       }
       click('[data-action="language"]');
       assert(el('#iq-period').value==='busy'&&el('#iq-period-result td').textContent==='4','Arrival-period selection lost at language change');
       click('[data-action="language"]');
      }
      click(button);
      await waitFor(()=>appDocument()?.querySelector('.paper-page h1')?.textContent===lesson.title[lang],'investigation lesson worksheet');
      assert(currentProfile().paper.items.map(v=>v.question.id).join()===lesson.families.join(),'Incorrect lesson investigations');
      const other=lang==='en'?'zh':'en';change('#paper-lang',other);
      await waitFor(()=>appDocument()?.querySelector('.paper-page h1')?.textContent===lesson.title[other],'translated investigation worksheet title');
     }
    }
    await go('inquiry','[data-action="inquiry-paper"]');click('[data-action="inquiry-paper"]');
    await waitFor(()=>appDocument()?.querySelector('.paper-page h1')?.textContent===inquiryUnitTitle.zh,'Unit 32 worksheet title');
    input('#paper-title','Fair investigations · Class 1');change('#paper-lang','en');
    await waitFor(()=>appDocument()?.querySelector('.paper-page h1')?.textContent==='Fair investigations · Class 1','retained teacher title');
    await go('topic/js-32','[data-action="start-topic"][data-topic="js-32"]');click('[data-action="start-topic"][data-topic="js-32"]');
    await waitFor(()=>appDocument()?.querySelector('#answer-form')&&latestSession().items.length===9&&latestSession().items.at(-1).id==='IQ09','nine investigations from the catalogue');
   }finally{frame.width='1120';}
   return 'Compared quiet, busy and combined records, switched languages, checked three lesson papers and reached all nine investigations for human review from the S1 topic.';
  });
  await step('A90',async()=>{
   const original=currentProfile().id;
   if(appDocument().documentElement.lang!=='en')click('[data-action="language"]');
   await go('progress','#profile-form');
   el('#profile-form [name="name"]').value='Skill map learner';
   el('#profile-form').requestSubmit();
   await waitFor(()=>currentProfile().id!==original,'clean skill-map profile');
   frame.width='390';
   try {
    await go('skill-map','#map-query');
    assert(el('#map-result-count').textContent==='15 units · 55 skills','S1 skill or unit count differs.');
    click('summary[data-map-unit="js-1"]');
    click('#map-results a[href="#skill-map/JS-1-2"]');
    await waitFor(()=>appDocument().querySelector('[data-skill="JS-1-2"]'),'browsed skill');
    click('.back-link');
    await waitFor(()=>appDocument().querySelector('#map-query'),'return to unit list');
    assert(el('summary[data-map-unit="js-1"]').parentElement.open,'Returning from a skill collapsed the chosen unit.');
    input('#map-query','第１５單元');
    assert(el('#map-results').querySelectorAll('li a').length===4,'Exact bilingual unit lookup failed.');
    click('[data-action="language"]');
    assert(el('#map-query').value==='第１５單元'&&el('#map-result-count').textContent.includes('4 項技能'),'Switching language lost the map filter.');
    click('#map-results a[href="#skill-map/JS-15-1"]');
    await waitFor(()=>appDocument().querySelector('[data-skill="JS-15-1"]'),'measurement skill');
    click('.map-neighbours.before a[href="#skill-map/JS-3-1"]');
    await waitFor(()=>appDocument().querySelector('[data-skill="JS-3-1"]'),'linked rounding skill');
    assert(el('.map-neighbours.after').querySelector('a[href="#skill-map/JS-15-1"]'),'The reverse skill connection is missing.');
    await go('skill-map/JS-4-4','[data-skill="JS-4-4"]');
    assert(el('.map-neighbours.before').querySelector('a[href="#skill-map/JS-25-1"]'),'The Unit 4 construction skill must link to the Unit 25 theorem.');
    click('[data-action="language"]');
    await go('skill-map/JS-1-2','[data-skill="JS-1-2"]');
    assert(el('.map-activity').textContent.includes('no saved activity'),'New profile inherited skill activity.');
    click('.map-lessons a[href="#lesson/BC-L1"]');
    await waitFor(()=>appDocument().querySelector('.map-lesson-footer'),'linked lesson');
    click('.map-lesson-footer a[href="#skill-map/JS-1-2"]');
    await waitFor(()=>appDocument().querySelector('[data-skill="JS-1-2"]'),'return to skill from lesson');
    assert([...el('.map-activity').querySelectorAll('dd')].map(x=>x.textContent).join()==='1,0,0','Opening a lesson counted as an answer.');
    click('[data-action="skill-check"]');
    await waitFor(()=>appDocument().querySelector('#answer-form'),'focused independent check');
    const session=latestSession();
    assert(session.mode==='check'&&session.items.length===3&&session.items.every(q=>q.id==='BC02'),'Skill session used unrelated questions.');
    checkAnswer(session.items[0].answer);
    await go('skill-map/JS-1-2','[data-skill="JS-1-2"]');
    assert([...el('.map-activity').querySelectorAll('dd')].map(x=>x.textContent).join()==='1,1,1','Fresh answer evidence was not attributed to its skill.');
    await reloadApplication();
    await waitFor(()=>appDocument().querySelector('[data-skill="JS-1-2"]'),'reloaded skill detail');
    assert([...el('.map-activity').querySelectorAll('dd')].at(-1).textContent==='1','Reload lost skill evidence.');
    for(const route of ['skill-map/S1','skill-map/JS-1-6']){
     await go(route,route.endsWith('S1')?'#map-query':'[data-skill="JS-1-6"]');
     const doc=appDocument();
     assert(Math.max(doc.body.scrollWidth,doc.documentElement.scrollWidth)<=doc.documentElement.clientWidth+2,'Skill map overflows the phone viewport.');
    }
   } finally {
    frame.width='1120';
    change('#profile-select',original);
   }
   return 'Bilingual skill navigation, real prerequisites, focused independent evidence, profile isolation, reload and 390px layout.';
  });
  await step('A91',async()=>{
   frame.width='390';
   try {
    for(const lang of ['en','zh']){
     if(appDocument().documentElement.lang!==(lang==='en'?'en':'zh-Hant'))click('[data-action="language"]');
     await go('topic/js-17','a[href="#solids"]');click('a[href="#solids"]');
     await waitFor(()=>appDocument().querySelector('[data-action="solids-enrichment-paper"]'),'S2 topic hub');
     assert(el('.back-link').hash==='#year/S2','Unit 17 returns to the wrong year.');
     for(const lesson of solidLessons){
      const skill='JS-17-'+lesson.id.slice(-1),selector='[data-action="solids-paper"][data-lesson="'+lesson.id+'"]';
      await go('skill-map/'+skill,'[data-skill="'+skill+'"]');click('.map-lessons a[href="#lesson/'+lesson.id+'"]');
      await waitFor(()=>appDocument().querySelector(selector),'linked Unit 17 lesson');
      assert(el('.map-lesson-footer a').hash==='#skill-map/'+skill,'Missing lesson-to-skill link.');
      if(lesson.id==='SF-L2'){
       change('#solid-cut','5');assert(el('#solid-cut-result').textContent.includes(lang==='en'?'radius':'半徑'),'Sphere slice did not change.');
      }
      const doc=appDocument();assert(doc.documentElement.scrollWidth<=doc.documentElement.clientWidth+2,'3-D lesson exceeds phone width.');
      click(selector);
      await waitFor(()=>appDocument().querySelector('.paper-page h1')?.textContent===lesson.title[lang],'lesson paper');
      assert(currentProfile().paper.items.map(i=>i.question.id).join()===lesson.families.join(),'Wrong questions on the lesson paper.');
      if(lesson.id==='SF-L3')assert(el('.paper-page').querySelector('.polygon-drawing-space'),'Missing sketch space.');
     }
     for(const [action,scope] of [['solids-paper','foundation'],['solids-enrichment-paper','enrichment']]){
      await go('solids','[data-action="'+action+'"]');click('[data-action="'+action+'"]');
      await waitFor(()=>appDocument().querySelector('.paper-page h1')?.textContent===solidPaperTitles[scope][lang],'whole scope paper');
      assert(currentProfile().paper.items.every(i=>i.question.classification===scope),'Worksheet scope mixed.');
     }
    }
    await go('topic/js-17','[data-action="start-topic"][data-topic="js-17"]');
    click('[data-action="start-topic"][data-topic="js-17"]');
    await waitFor(()=>appDocument().querySelector('#answer-form')&&latestSession().items.length===6,'six Foundation question types from the catalogue');
    assert(latestSession().items.every(q=>q.classification==='foundation'),'Optional questions entered the Foundation session.');
    await go('skill-map/JS-17-3','[data-skill="JS-17-3"]');click('[data-action="skill-check"]');
    await waitFor(()=>appDocument().querySelector('#answer-input'),'record sketch note');
    checkAnswer('I marked the height perpendicular to the base.','My drawing shows the hidden boundary dashed.');
    assert(latestSession().responses[0].attempts.at(-1).status==='manual','A drawing was automatically graded.');
    await reloadApplication();
    assert(el('#answer-input').value.includes('perpendicular'),'Sketch note lost after reload.');
    assert(frame.contentWindow.performance.getEntriesByType('resource').filter(r=>/^https?:/.test(r.name)&&new URL(r.name).origin!==location.origin).length===0,'Offline app used an external resource.');
   } finally {frame.width='1120';}
   return 'Five bilingual S2 map and lesson paths, ten lesson papers, both whole-unit scopes, the section explorer and a retained manual sketch note.';
  });
  await step('A92',async()=>{
   frame.width='390';
   try {
    for(const lang of ['en','zh']){
     if(appDocument().documentElement.lang!==(lang==='en'?'en':'zh-Hant'))click('[data-action="language"]');
     await go('topic/js-21','a[href="#congruent"]');click('a[href="#congruent"]');
     await waitFor(()=>appDocument().querySelector('[data-action="congruent-paper"][data-scope="non-foundation"]'),'Unit 21 hub');
     assert(el('.back-link').hash==='#year/S2','Incorrect year route.');
     for(const lesson of congruentLessons){
      const skill='JS-21-'+lesson.id.slice(-1),paper='[data-action="congruent-paper"][data-lesson="'+lesson.id+'"]';
      await go('skill-map/'+skill,'[data-skill="'+skill+'"]');
      click('.map-lessons a[href="#lesson/'+lesson.id+'"]');
      await waitFor(()=>appDocument().querySelector(paper),'Unit 21 lesson '+lesson.id);
      assert(el('.map-lesson-footer a').hash==='#skill-map/'+skill,'Missing reverse skill link.');
      if(lesson.id==='CG-L1'){
       const slider=el('#cg-overlay');slider.value='100';slider.dispatchEvent(new frame.contentWindow.Event('input',{bubbles:true}));
       assert(el('#cg-overlay-result').textContent.includes(lang==='en'?'boundaries coincide':'邊界完全重合'),'Tracing did not superpose.');
      }
      if(lesson.id==='CG-L2'){change('#cg-rule','SSA');assert(el('#cg-rule-result').textContent.includes(lang==='en'?'twice':'兩點'),'Missing SSA counterexample.');}
      if(lesson.id==='CG-L5'){change('#cg-method','square');assert(el('#cg-method-result details').textContent.includes('ABCD')||el('#cg-method-result details').textContent.includes('AB'),'No square construction steps.');}
      const doc=appDocument();assert(doc.documentElement.scrollWidth<=doc.documentElement.clientWidth+2,'Unit 21 '+lesson.id+' '+lang+' exceeds phone width at '+doc.documentElement.scrollWidth+'px.');
      click(paper);
      await waitFor(()=>appDocument().querySelector('.paper-page h1')?.textContent===lesson.title[lang],lesson.id+' worksheet '+lang);
      assert(currentProfile().paper.items.map(i=>i.question.id).join()===lesson.families.join(),'Incorrect lesson question set.');
     }
     for(const scope of Object.keys(congruentPaperTitles)){
      const selectScope=scope==='foundation'?':not([data-scope])':'[data-scope="'+scope+'"]';
      const button='[data-action="congruent-paper"]'+selectScope;
      await go('congruent',button);click(button);
      await waitFor(()=>appDocument().querySelector('.paper-page h1')?.textContent===congruentPaperTitles[scope][lang],scope+' worksheet');
      assert(currentProfile().paper.items.every(i=>i.question.classification===scope),'Wrong curriculum group.');
     }
    }
    await go('skill-map/JS-21-5','[data-skill="JS-21-5"]');click('[data-action="skill-check"]');
    await waitFor(()=>appDocument().querySelector('#answer-input'),'Construction response');
    checkAnswer('Compass arcs on page 4.','');
    assert(latestSession().responses[0].attempts.at(-1).status==='manual','Auto-marked a compass construction.');
    await reloadApplication();assert(el('#answer-input').value.includes('page 4'),'Lost construction note.');
   } finally {frame.width='1120';}
   return 'Seven map-linked lessons and fourteen lesson papers, three paper groups in each language, a movable tracing, an SSA counterexample and a retained construction response.';
  });
  await step('A93',async()=>{
   frame.width='390';
   try {
    await waitFor(()=>frame.contentWindow.innerWidth===390,'Pythagoras phone viewport');
    for(const lang of ['en','zh']){
     if(appDocument().documentElement.lang!==(lang==='en'?'en':'zh-Hant'))click('[data-action="language"]');
     await go('topic/js-25','a[href="#pythagoras"]');click('a[href="#pythagoras"]');
     await waitFor(()=>appDocument().querySelector('[data-action="pythagoras-paper"][data-scope="enrichment"]'),'Unit 25 hub');
     assert(el('.back-link').hash==='#year/S2','Wrong year route.');
     for(const [i,lesson] of pythagorasLessons.entries()){
      const skill='JS-25-'+(i+1),paper='[data-action="pythagoras-paper"][data-lesson="'+lesson.id+'"]';
      await go('skill-map/'+skill,'[data-skill="'+skill+'"]');
      click('.map-lessons a[href="#lesson/'+lesson.id+'"]');
      await waitFor(()=>appDocument().querySelector(paper),'Unit 25 '+lesson.id);
      assert(el('.map-lesson-footer a').hash==='#skill-map/'+skill,'Wrong return skill.');
      change('#py-select',['6','10','3','2'][i]);
      assert(el('#py-output').textContent.includes(['36 + 25 = 61','∠B = 90°','AC = 15 cm','12² + 16²'][i]),lesson.id+' did not update the model.');
      if(i===1){
       assert(el('#py-output').querySelector('.py-right'),'Missing verified right angle.');
       change('#py-select','11');
       assert(!el('#py-output').querySelector('.py-right'),'Unproved right angle marked.');
      }
      const doc=appDocument();
      doc.querySelectorAll('.lesson-model details').forEach(d=>d.open=true);
      assert(doc.documentElement.scrollWidth<=doc.documentElement.clientWidth+2,lesson.id+' overflows a phone.');
      click(paper);
      await waitFor(()=>appDocument().querySelector('.paper-page h1')?.textContent===lesson.title[lang],'Unit 25 lesson worksheet');
      assert(currentProfile().paper.items.map(i=>i.question.id).join()===lesson.families.join(),'Wrong lesson paper.');
     }
     for(const [scope,title] of Object.entries(pythagorasPaperTitles)){
      const button='[data-action="pythagoras-paper"]'+(scope==='foundation'?':not([data-scope])':'[data-scope="enrichment"]');
      await go('pythagoras',button);click(button);
      await waitFor(()=>appDocument().querySelector('.paper-page h1')?.textContent===title[lang],'Unit 25 '+scope);
      const items=currentProfile().paper.items;
      assert(items.length===(scope==='foundation'?9:3)&&items.every(i=>i.question.classification===scope),'Pythagoras worksheet scope mixed.');
      if(appDocument().querySelector('#paper-pages .solution'))click('[data-action="toggle-key"]');
      await waitFor(()=>!appDocument().querySelector('#paper-pages .solution'),'pupil view');
      click('[data-action="toggle-key"]');
      await waitFor(()=>appDocument().querySelectorAll('#paper-pages .solution').length===items.length,'worked answers');
     }
    }
    await go('pythagoras','[data-action="pythagoras-practice"]');
    click('[data-action="pythagoras-practice"]:not([data-scope])');
    await waitFor(()=>appDocument().querySelector('#answer-form'),'Foundation practice');
    assert(latestSession().items.length===9&&latestSession().items.every(q=>q.classification==='foundation'),'Mixed optional triples into default practice.');
    checkAnswer(latestSession().items[0].answer,'The side opposite the right angle.');
    assert(latestSession().responses[0].attempts.at(-1).status==='correct','Equation marked incorrectly.');
    await startSession(['PY08'],'check',4);
    checkAnswer(latestSession().items[0].answer,'Both triangles share AD.');
    assert(latestSession().responses[0].attempts.at(-1).status==='correct','Incorrect shared-height grading.');
    await startSession(['PY03','PY04','PY05','PY06'],'practice',4);
    checkAnswer('Equal gaps','Remove the same four triangles.');
    assert(latestSession().responses[0].attempts.at(-1).status==='manual','An area proof was automatically scored.');
    click('[data-action="language"]');await reloadApplication();
    assert(el('#answer-input').value==='Equal gaps'&&el('#reason-input').value.includes('four triangles'),'Lost the proof on language change or reload.');
   } finally {frame.width='1120';}
   return 'Four interactive lessons and eight linked lesson papers, both worksheet groups and keys in both languages, mobile layout, numerical and choice marking and a saved proof.';
  });
  await step('A94',async()=>{
   frame.width='390';
   try{
    await waitFor(()=>frame.contentWindow.innerWidth===390,'Unit 30 phone viewport');
    for(const lang of ['en','zh']){
     if(appDocument().documentElement.lang!==(lang==='en'?'en':'zh-Hant'))click('[data-action="language"]');
     await go('home','#study-query');change('#study-year','S2');input('#study-query','30');
     const doc=appDocument();
     assert(doc.querySelectorAll('.study-topic').length===1&&el('.study-topic').hash==='#grouped','S2 number search returned an S1 lesson.');
     click('[data-action="clear-lessons"]');
     for(const route of ['setup/practice','paper']){
      const form=route==='paper'?'#paper-setup':'#session-setup';
      await go(route,form);
      for(const [scope,n1,n2] of [['S1',11,0],['S2',0,12],['js-30',11,0],['js-30-s2',0,12]]){
       change(form+' [data-picker="scope"]',scope);
       for(const [prefix,count] of [['CT',n1],['GM',n2]]){
        const boxes=[...el(form).querySelectorAll('[name="family"][value^="'+prefix+'"]')];
        assert(boxes.filter(b=>b.checked).length===count&&boxes.filter(b=>!b.closest('label').hidden).length===count,'Year filter mixed Unit 30 tasks in '+scope);
       }
      }
     }
     await go('topic/js-30','a[href="#grouped"]');
     assert(doc.querySelector('a[href="#central-tendency"]'),'S1 link lost.');
     click('a[href="#grouped"]');
     await waitFor(()=>doc.querySelector('[data-action="grouped-paper"]'),'Grouped data hub');
     assert(el('.back-link').hash==='#year/S2','Incorrect grouped data year.');
     for(const [i,lesson] of groupedLessons.entries()){
      const skill='JS-30-'+[3,3,6,7][i],paper='[data-action="grouped-paper"][data-lesson="'+lesson.id+'"]';
      await go('skill-map/'+skill,'[data-skill="'+skill+'"]');
      click('.map-lessons a[href="#lesson/'+lesson.id+'"]');
      await waitFor(()=>doc.querySelector(paper),'Unit 30 '+lesson.id);
      assert(el('.map-lesson-footer a').hash==='#skill-map/'+skill,'Wrong return skill.');
      const value=['3','4','2:6','80'][i];
      change('#gm-select',value);
      assert(el('#gm-output').textContent.includes(['66 ÷ 10 = 6.6','(1/1) × 4 = 8','÷ 8 = 78','75.2 ≥ 75'][i]),'Explorer failed for '+lesson.id);
      click('[data-action="language"]');
      assert(el('#gm-select').value===value,'Switching language reset an investigation.');
      click('[data-action="language"]');
      doc.querySelectorAll('.lesson-model details').forEach(d=>d.open=true);
      assert(doc.documentElement.scrollWidth<=doc.documentElement.clientWidth+2,lesson.id+' overflows the phone.');
      click(paper);
      await waitFor(()=>doc.querySelector('.paper-page h1')?.textContent===lesson.title[lang],'Unit 30 lesson title');
      assert(currentProfile().paper.items.map(i=>i.question.id).join()===lesson.families.join(),'Lesson paper mixed types.');
     }
     for(const [scope,title] of Object.entries(groupedTitles)){
      const selector='[data-action="grouped-paper"]'+(scope==='foundation'?':not([data-scope])':'[data-scope="'+scope+'"]');
      await go('grouped',selector);click(selector);
      await waitFor(()=>doc.querySelector('.paper-page h1')?.textContent===title[lang],'Unit 30 '+scope+' worksheet');
      const expected=groupedLessons.slice(scope==='weighted'?2:0,scope==='grouped'?2:4).flatMap(l=>l.families);
      assert(currentProfile().paper.items.map(i=>i.question.id).join()===expected.join(),'Mixed worksheet sections.');
      if(doc.querySelector('#paper-pages .solution'))click('[data-action="toggle-key"]');
      await waitFor(()=>!doc.querySelector('#paper-pages .solution'),'pupil sheet');
      assert(!doc.querySelector('#paper-pages .gm-guide'),'Median shown on pupil sheet.');
      click('[data-action="toggle-key"]');
      await waitFor(()=>doc.querySelectorAll('#paper-pages .solution').length===expected.length,'Unit 30 worked answers');
      assert(doc.querySelectorAll('#paper-pages .gm-guide').length===(scope==='weighted'?0:2),'Median guides missing.');
     }
    }
    await go('grouped','[data-action="grouped-check"]');
    click('[data-action="grouped-check"][data-scope="weighted"]');
    await waitFor(()=>appDocument().querySelector('#answer-form'),'weighted check');
    assert(latestSession().items.length===6&&latestSession().items[0].id==='GM07','Unexpected weighted question.');
    checkAnswer('weighted','Each weight counts that many copies.');
    assert(latestSession().responses[0].attempts.at(-1).status==='correct','Incorrect weight formula marking.');
    await startSession(['GM04'],'check',4);
    const q=latestSession().items[0];
    checkAnswer(q.answer,'Read the halfway level.');
    assert(latestSession().responses[0].attempts.at(-1).status==='correct','Median rejected.');
    click('[data-action="language"]');await reloadApplication();
    assert(el('#answer-input').value===q.answer&&el('#reason-input').value.includes('halfway'),'Lost estimate or explanation.');
   }finally{frame.width='1120';}
   return 'S1 and S2 stay separate. Both languages, four interactive lessons, topic and section sheets, worked graph guides, choices and saved numerical reasoning checked.';
  });
  await step('A95',async()=>{
   frame.width='390';
   try{
    await waitFor(()=>frame.contentWindow.innerWidth===390,'Unit 16 phone viewport');
    for(const lang of ['en','zh']){
     if(appDocument().documentElement.lang!==(lang==='en'?'en':'zh-Hant'))click('[data-action="language"]');
     await go('home','#study-query');change('#study-year','S2');input('#study-query',lang==='en'?'16':'弧長');
     const doc=appDocument();
     assert(doc.querySelectorAll('.study-topic').length===1&&el('.study-topic').hash==='#sectors','Sector search lost the S2 topic.');
     click('[data-action="clear-lessons"]');
     await go('topic/js-16','a[href="#sectors"]');
     click('a[href="#sectors"]');
     await waitFor(()=>doc.querySelector('[data-action="sectors-paper"]'),'Sector hub');
     assert(el('.back-link').hash==='#year/S2'&&doc.querySelectorAll('.lesson-card').length===5,'Wrong year or missing sector lesson.');
     for(const [i,lesson] of sectorLessons.entries()){
      const skill='JS-16-'+[1,2,3,3,4][i],paper='[data-action="sectors-paper"][data-lesson="'+lesson.id+'"]';
      await go('skill-map/'+skill,'[data-skill="'+skill+'"]');
      click('.map-lessons a[href="#lesson/'+lesson.id+'"]');
      await waitFor(()=>doc.querySelector(paper),'Unit 16 '+lesson.id);
      assert(el('.map-lesson-footer a').hash==='#skill-map/'+skill,'Wrong return skill for sectors.');
      const value=['8','12','25','21','192'][i];
      change('#as-select',value);
      assert(el('#as-output').textContent.includes(['= 8π cm','= 48π cm²','= 10 cm','= 118 m','= 3.141'][i]),'Explorer result for '+lesson.id);
      click('[data-action="language"]');
      assert(el('#as-select').value===value,'Changing language reset sector explorer.');
      click('[data-action="language"]');
      doc.querySelectorAll('.lesson-model details').forEach(d=>d.open=true);
      assert(doc.documentElement.scrollWidth<=doc.documentElement.clientWidth+2,lesson.id+' overflows a phone.');
      const diagrams=[...doc.querySelectorAll('.as-figure svg')];
      assert(diagrams.length>=lesson.families.length+1&&diagrams.every(svg=>svg.getAttribute('aria-label')&&svg.getBoundingClientRect().width>100),'Missing sector diagrams.');
      for(const svg of diagrams)for(const text of svg.querySelectorAll('text')){
       const b=text.getBBox();
       assert(b.x>=0&&b.x+b.width<=320&&b.y>=0&&b.y+b.height<=164,'Sector label clips in '+lesson.id);
      }
      click(paper);
      await waitFor(()=>doc.querySelector('.paper-page h1')?.textContent===lesson.title[lang],'Unit 16 lesson paper');
      assert(currentProfile().paper.items.map(i=>i.question.id).join()===lesson.families.join(),'Wrong single-lesson paper.');
     }
     for(const [scope,title] of Object.entries(sectorTitles)){
      const sel='[data-action="sectors-paper"]'+(scope==='foundation'?':not([data-scope])':'[data-scope="enrichment"]');
      await go('sectors',sel);click(sel);
      await waitFor(()=>doc.querySelector('.paper-page h1')?.textContent===title[lang],'Unit 16 '+scope+' paper');
      const expected=sectorLessons.filter(l=>l.classification===scope).flatMap(l=>l.families);
      assert(currentProfile().paper.items.map(i=>i.question.id).join()===expected.join(),'Mixed Foundation and enrichment.');
      if(doc.querySelector('#paper-pages .solution'))click('[data-action="toggle-key"]');
      // Rebuilding the preview clears the old sheets until the new fingerprint is ready.
      await waitFor(()=>doc.querySelectorAll('#paper-pages .as-figure[data-phase="question"]').length===expected.length,'Unit 16 pupil diagrams');
      assert(!doc.querySelector('#paper-pages .solution'),'Worked answers visible on pupil sheets.');
      click('[data-action="toggle-key"]');
      await waitFor(()=>doc.querySelectorAll('#paper-pages .solution').length===expected.length,'Unit 16 answers');
      assert(doc.querySelectorAll('#paper-pages .as-figure[data-phase="worked"]').length===expected.length,'Missing worked diagrams.');
     }
    }
    await go('sectors','[data-action="sectors-check"]');
    click('[data-action="sectors-check"]:not([data-scope])');
    await waitFor(()=>appDocument().querySelector('#answer-form'),'sector check');
    const q=latestSession().items[0],m=q.model;
    assert(latestSession().items.length===12&&q.id==='AS01','Unexpected Foundation mix.');
    checkAnswer(String(2*m.r*m.m/m.n),'Equal angles give equal arcs.');
    assert(latestSession().responses[0].attempts.at(-1).status==='correct','Coefficient rejected.');
    click('[data-action="language"]');await reloadApplication();
    assert(el('#answer-input').value===q.answer&&el('#reason-input').value.includes('arcs'),'Lost coefficient or reason.');
    await go('sectors','[data-action="sectors-practice"]');
    click('[data-action="sectors-practice"][data-scope="enrichment"]');
    await waitFor(()=>appDocument().querySelector('#answer-form')&&latestSession().items[0].id==='AS13','Liu Hui activity');
    assert(latestSession().items.length===4,'Wrong optional group.');
    checkAnswer('arc','New triangles fit inside the circle.');
    assert(latestSession().responses[0].attempts.at(-1).status==='correct','Arc midpoint choice rejected.');
   }finally{frame.width='1120';}
   return 'Both languages, five phone-width explorations, skill links, saved reasoning, exact arc coefficient, enrichment and paired sheets checked.';
  });
  await step('A96',async()=>{
   frame.width='390';
   try{
    await waitFor(()=>frame.contentWindow.innerWidth===390,'Unit 22 phone viewport');
    for(const lang of ['en','zh']){
     if(appDocument().documentElement.lang!==(lang==='en'?'en':'zh-Hant'))click('[data-action="language"]');
     await go('home','#study-query');change('#study-year','S2');input('#study-query',lang==='en'?'22':'相似三角形');
     const doc=appDocument();
     assert(doc.querySelectorAll('.study-topic').length===1&&el('.study-topic').hash==='#similar','Similar search lost the S2 topic.');
     click('[data-action="clear-lessons"]');
     await go('topic/js-22','a[href="#similar"]');
     click('a[href="#similar"]');
     await waitFor(()=>doc.querySelector('[data-action="similar-paper"]'),'Similar hub');
     assert(el('.back-link').hash==='#year/S2'&&doc.querySelectorAll('.lesson-card').length===5,'Wrong year or missing similar lesson.');
     for(const [i,lesson] of similarLessons.entries()){
      const skill='JS-22-'+[1,2,2,3,4][i],paper='[data-action="similar-paper"][data-lesson="'+lesson.id+'"]';
      await go('skill-map/'+skill,'[data-skill="'+skill+'"]');
      click('.map-lessons a[href="#lesson/'+lesson.id+'"]');
      await waitFor(()=>doc.querySelector(paper),'Unit 22 '+lesson.id);
      assert(el('.map-lesson-footer a').hash==='#skill-map/'+skill,'Wrong return skill for similar.');
      const value=['3','80','8','90','3'][i];
      change('#st-select',value);
      assert(el('#st-output').textContent.includes(['24 cm','80°','6 cm','90° + 90°','= 27'][i]),'Explorer result for '+lesson.id);
      click('[data-action="language"]');
      assert(el('#st-select').value===value,'Changing language reset similar explorer.');
      click('[data-action="language"]');
      doc.querySelectorAll('.lesson-model details').forEach(d=>d.open=true);
      assert(doc.documentElement.scrollWidth<=doc.documentElement.clientWidth+2,lesson.id+' overflows a phone.');
      const diagrams=[...doc.querySelectorAll('.st-figure svg')];
      assert(diagrams.length>=lesson.families.length+1&&diagrams.every(svg=>svg.getAttribute('aria-label')&&svg.getBoundingClientRect().width>100),'Missing similar diagrams.');
      for(const svg of diagrams)for(const text of svg.querySelectorAll('text')){
       const b=text.getBBox();
       assert(b.x>=0&&b.x+b.width<=320&&b.y>=0&&b.y+b.height<=164,'Similar label clips in '+lesson.id);
      }
      click(paper);
      await waitFor(()=>doc.querySelector('.paper-page h1')?.textContent===lesson.title[lang],'Unit 22 lesson paper');
      assert(currentProfile().paper.items.map(i=>i.question.id).join()===lesson.families.join(),'Wrong single-lesson paper.');
     }
     for(const [scope,title] of Object.entries(similarTitles)){
      const sel='[data-action="similar-paper"]'+(scope==='foundation'?':not([data-scope])':'[data-scope="enrichment"]');
      await go('similar',sel);click(sel);
      await waitFor(()=>doc.querySelector('.paper-page h1')?.textContent===title[lang],'Unit 22 '+scope+' paper');
      const expected=similarLessons.filter(l=>l.classification===scope).flatMap(l=>l.families);
      assert(currentProfile().paper.items.map(i=>i.question.id).join()===expected.join(),'Mixed Foundation and enrichment.');
      if(doc.querySelector('#paper-pages .solution'))click('[data-action="toggle-key"]');
      // Rebuilding the preview clears the old sheets until the new fingerprint is ready.
      await waitFor(()=>doc.querySelectorAll('#paper-pages .st-figure[data-phase="question"]').length===expected.length,'Unit 22 pupil diagrams');
      assert(!doc.querySelector('#paper-pages .solution'),'Worked answers visible on pupil sheets.');
      click('[data-action="toggle-key"]');
      await waitFor(()=>doc.querySelectorAll('#paper-pages .solution').length===expected.length,'Unit 22 answers');
      assert(doc.querySelectorAll('#paper-pages .st-figure[data-phase="worked"]').length===expected.length,'Missing worked diagrams.');
     }
    }
    await go('similar','[data-action="similar-check"]');
    click('[data-action="similar-check"]:not([data-scope])');
    await waitFor(()=>appDocument().querySelector('#answer-form'),'similar check');
    const q=latestSession().items[0],m=q.model;
    assert(latestSession().items.length===12&&q.id==='ST01','Unexpected Foundation mix.');
    checkAnswer(String(3*m.b),'Use corresponding sides.');
    assert(latestSession().responses[0].attempts.at(-1).status==='correct','Length rejected.');
    click('[data-action="language"]');await reloadApplication();
    assert(el('#answer-input').value===q.answer&&el('#reason-input').value.includes('sides'),'Lost length or reason.');
    await go('similar','[data-action="similar-practice"]');
    click('[data-action="similar-practice"][data-scope="enrichment"]');
    await waitFor(()=>appDocument().querySelector('#answer-form')&&latestSession().items[0].id==='ST13','Fractal activity');
    assert(latestSession().items.length===4,'Wrong optional group.');
    checkAnswer('valid','Three copies at half scale.');
    assert(latestSession().responses[0].attempts.at(-1).status==='correct','Fractal rule choice rejected.');
   }finally{frame.width='1120';}
   return 'Both languages, five phone-width explorations, skill links, saved reasoning, matching lengths, enrichment and paired sheets checked.';
  });
  await step('A97',async()=>{
   frame.width='390';
   try{
    await waitFor(()=>frame.contentWindow.innerWidth===390,'Unit 23 phone viewport');
    for(const lang of ['en','zh']){
     if(appDocument().documentElement.lang!==(lang==='en'?'en':'zh-Hant'))click('[data-action="language"]');
     await go('home','#study-query');change('#study-year','S2');input('#study-query',lang==='en'?'23':'四邊形');
     const doc=appDocument();
     assert(doc.querySelectorAll('.study-topic').length===1&&el('.study-topic').hash==='#quad','Quad search lost the S2 topic.');
     click('[data-action="clear-lessons"]');
     await go('topic/js-23','a[href="#quad"]');
     click('a[href="#quad"]');
     await waitFor(()=>doc.querySelector('[data-action="quad-paper"]'),'Quad hub');
     assert(el('.back-link').hash==='#year/S2'&&doc.querySelectorAll('.lesson-card').length===6,'Wrong year or missing quad lesson.');
     for(const [i,lesson] of quadLessons.entries()){
      const skill='JS-23-'+[1,2,3,4,5,6][i],paper='[data-action="quad-paper"][data-lesson="'+lesson.id+'"]';
      await go('skill-map/'+skill,'[data-skill="'+skill+'"]');
      click('.map-lessons a[href="#lesson/'+lesson.id+'"]');
      await waitFor(()=>doc.querySelector(paper),'Unit 23 '+lesson.id);
      assert(el('.map-lesson-footer a').hash==='#skill-map/'+skill,'Wrong return skill for quad.');
      const value=['2','2','1','1','3','3'][i];
      change('#qd-select',value);
      assert(el('#qd-output').textContent.includes(['△AOB','45°','115°','90°','10 cm','60°'][i]),'Explorer result for '+lesson.id);
      click('[data-action="language"]');
      assert(el('#qd-select').value===value,'Changing language reset quad explorer.');
      click('[data-action="language"]');
      doc.querySelectorAll('.lesson-model details').forEach(d=>d.open=true);
      assert(doc.documentElement.scrollWidth<=doc.documentElement.clientWidth+2,lesson.id+' overflows a phone.');
      const diagrams=[...doc.querySelectorAll('.qd-figure svg')];
      assert(diagrams.length>=lesson.families.length+1&&diagrams.every(svg=>svg.getAttribute('aria-label')&&svg.getBoundingClientRect().width>100),'Missing quad diagrams.');
      for(const svg of diagrams)for(const text of svg.querySelectorAll('text')){
       const b=text.getBBox();
       assert(b.x>=0&&b.x+b.width<=320&&b.y>=0&&b.y+b.height<=164,'Quad label clips in '+lesson.id);
      }
      click(paper);
      await waitFor(()=>doc.querySelector('.paper-page h1')?.textContent===lesson.title[lang],'Unit 23 lesson paper');
      assert(currentProfile().paper.items.map(i=>i.question.id).join()===lesson.families.join(),'Wrong single-lesson paper.');
     }
     for(const [scope,title] of Object.entries(quadTitles)){
      const sel='[data-action="quad-paper"]'+(scope==='foundation'?':not([data-scope])':'[data-scope="'+scope+'"]');
      await go('quad',sel);click(sel);
      await waitFor(()=>doc.querySelector('.paper-page h1')?.textContent===title[lang],'Unit 23 '+scope+' paper');
      const expected=quadLessons.filter(l=>l.classification===scope).flatMap(l=>l.families);
      assert(currentProfile().paper.items.map(i=>i.question.id).join()===expected.join(),'Mixed Foundation and enrichment.');
      if(doc.querySelector('#paper-pages .solution'))click('[data-action="toggle-key"]');
      // Rebuilding the preview clears the old sheets until the new fingerprint is ready.
      await waitFor(()=>doc.querySelectorAll('#paper-pages .qd-figure[data-phase="question"]').length===expected.length,'Unit 23 pupil diagrams');
      assert(!doc.querySelector('#paper-pages .solution'),'Worked answers visible on pupil sheets.');
      click('[data-action="toggle-key"]');
      await waitFor(()=>doc.querySelectorAll('#paper-pages .solution').length===expected.length,'Unit 23 answers');
      assert(doc.querySelectorAll('#paper-pages .qd-figure[data-phase="worked"]').length===expected.length,'Missing worked diagrams.');
     }
    }
    await go('quad','[data-action="quad-check"]');
    click('[data-action="quad-check"]:not([data-scope])');
    await waitFor(()=>appDocument().querySelector('#answer-form'),'quad check');
    const q=latestSession().items[0],m=q.model;
    assert(latestSession().items.length===6&&q.id==='QD01','Unexpected Foundation mix.');
    checkAnswer(String(m.b),'Use opposite sides.');
    assert(latestSession().responses[0].attempts.at(-1).status==='correct','Length rejected.');
    click('[data-action="language"]');await reloadApplication();
    assert(el('#answer-input').value===q.answer&&el('#reason-input').value.includes('sides'),'Lost length or reason.');
    await go('quad','[data-action="quad-practice"]');
    click('[data-action="quad-practice"][data-scope="enrichment"]');
    await waitFor(()=>appDocument().querySelector('#answer-form')&&latestSession().items[0].id==='QD17','Square activity');
    assert(latestSession().items.length===4,'Wrong optional group.');
    checkAnswer('match','Two congruent halves by ASA.');
    assert(latestSession().responses[0].attempts.at(-1).status==='correct','Square choice rejected.');
   }finally{frame.width='1120';}
   return 'Both languages, six phone-width explorations, skill links, saved reasoning, opposite sides, enrichment and paired sheets checked.';
  });
  await step('A98',async()=>{
   frame.width='390';
   try{
    await waitFor(()=>frame.contentWindow.innerWidth===390,'Unit 31 phone viewport');
    for(const lang of ['en','zh']){
     if(appDocument().documentElement.lang!==(lang==='en'?'en':'zh-Hant'))click('[data-action="language"]');
     await go('home','#study-query');change('#study-year','S2');input('#study-query',lang==='en'?'31':'概率');
     const doc=appDocument();
     assert(doc.querySelectorAll('.study-topic').length===1&&el('.study-topic').hash==='#probability','Probability search lost the S2 topic.');
     click('[data-action="clear-lessons"]');
     await go('topic/js-31','a[href="#probability"]');
     click('a[href="#probability"]');
     await waitFor(()=>doc.querySelector('[data-action="probability-paper"]'),'Probability hub');
     assert(el('.back-link').hash==='#year/S2'&&doc.querySelectorAll('.lesson-card').length===4,'Wrong year or missing probability lesson.');
     for(const [i,lesson] of probabilityLessons.entries()){
      const skill='JS-31-'+[1,2,3,4,5,6][i],paper='[data-action="probability-paper"][data-lesson="'+lesson.id+'"]';
      await go('skill-map/'+skill,'[data-skill="'+skill+'"]');
      click('.map-lessons a[href="#lesson/'+lesson.id+'"]');
      await waitFor(()=>doc.querySelector(paper),'Unit 31 '+lesson.id);
      assert(el('.map-lesson-footer a').hash==='#skill-map/'+skill,'Wrong return skill for probability.');
      const value=['2','3','1','2'][i];
      change('#pb-select',value);
      assert(el('#pb-output').textContent.includes(['6/6','/100','2/6','3/9'][i]),'Explorer result for '+lesson.id);
      click('[data-action="language"]');
      assert(el('#pb-select').value===value,'Changing language reset probability explorer.');
      click('[data-action="language"]');
      doc.querySelectorAll('.lesson-model details').forEach(d=>d.open=true);
      assert(doc.documentElement.scrollWidth<=doc.documentElement.clientWidth+2,lesson.id+' overflows a phone.');
      const diagrams=[...doc.querySelectorAll('.pb-figure svg')];
      assert(diagrams.length>=lesson.families.length+1&&diagrams.every(svg=>svg.getAttribute('aria-label')&&svg.getBoundingClientRect().width>100),'Missing probability diagrams.');
      for(const svg of diagrams)for(const text of svg.querySelectorAll('text')){
       const b=text.getBBox();
       assert(b.x>=0&&b.x+b.width<=320&&b.y>=0&&b.y+b.height<=svg.viewBox.baseVal.height,'Probability label clips in '+lesson.id);
      }
      click(paper);
      await waitFor(()=>doc.querySelector('.paper-page h1')?.textContent===lesson.title[lang],'Unit 31 lesson paper');
      assert(currentProfile().paper.items.map(i=>i.question.id).join()===lesson.families.join(),'Wrong single-lesson paper.');
     }
     for(const [scope,title] of Object.entries(probabilityTitles)){
      const sel='[data-action="probability-paper"]'+(scope==='foundation'?':not([data-scope])':'[data-scope="'+scope+'"]');
      await go('probability',sel);click(sel);
      await waitFor(()=>doc.querySelector('.paper-page h1')?.textContent===title[lang],'Unit 31 '+scope+' paper');
      const expected=probabilityLessons.filter(l=>l.classification===scope).flatMap(l=>l.families);
      assert(currentProfile().paper.items.map(i=>i.question.id).join()===expected.join(),'Mixed Foundation and enrichment.');
      if(doc.querySelector('#paper-pages .solution'))click('[data-action="toggle-key"]');
      // Rebuilding the preview clears the old sheets until the new fingerprint is ready.
      await waitFor(()=>doc.querySelectorAll('#paper-pages .pb-figure[data-phase="question"]').length===expected.length,'Unit 31 pupil diagrams');
      assert(!doc.querySelector('#paper-pages .solution'),'Worked answers visible on pupil sheets.');
      click('[data-action="toggle-key"]');
      await waitFor(()=>doc.querySelectorAll('#paper-pages .solution').length===expected.length,'Unit 31 answers');
      assert(doc.querySelectorAll('#paper-pages .pb-figure[data-phase="worked"]').length===expected.length,'Missing worked diagrams.');
     }
    }
    await go('probability','[data-action="probability-check"]');
    click('[data-action="probability-check"]:not([data-scope])');
    await waitFor(()=>appDocument().querySelector('#answer-form'),'probability check');
    const q=latestSession().items[0];
    assert(latestSession().items.length===12&&q.id==='PB01','Unexpected probability mix.');
    checkAnswer(q.answer,'Count the cards.');
    assert(latestSession().responses[0].attempts.at(-1).status==='correct','Classification rejected.');
    click('[data-action="language"]');await reloadApplication();
    assert(el('#reason-input').value.includes('cards'),'Lost reason.');
    await go('lesson/PB-L3','[data-action="probability-practice"]');
    click('[data-action="probability-practice"]');
    await waitFor(()=>appDocument().querySelector('#answer-form')&&latestSession().items[0].id==='PB07','Ordered pairs');
    const m=latestSession().items[0].model;
    checkAnswer((2*m.hits.length)+'/'+(2*m.grid.flat().length),'List the pairs.');
    assert(latestSession().responses[0].attempts.at(-1).status==='correct','Equivalent fraction rejected.');
   }finally{frame.width='1120';}
   return 'Four bilingual explorations, skill links, classification, equivalent fractions and paired sheets checked.';
  });
  await step('A99',async()=>{
   frame.width='390';
   try{
    await waitFor(()=>frame.contentWindow.innerWidth===390,'Unit 11 phone viewport');
    for(const lang of ['en','zh']){
     if(appDocument().documentElement.lang!==(lang==='en'?'en':'zh-Hant'))click('[data-action="language"]');
     await go('home','#study-query');change('#study-year','S2');input('#study-query',lang==='en'?'11':'多項式');
     const doc=appDocument();
     assert(doc.querySelectorAll('.study-topic').length===1&&el('.study-topic').hash==='#polynomials','Polynomials search lost the S2 topic.');
     click('[data-action="clear-lessons"]');
     await go('topic/js-11','a[href="#polynomials"]');
     click('a[href="#polynomials"]');
     await waitFor(()=>doc.querySelector('[data-action="polynomials-paper"]'),'Polynomials hub');
     assert(el('.back-link').hash==='#year/S2'&&doc.querySelectorAll('.lesson-card').length===3,'Wrong year or missing polynomials lesson.');
     for(const [i,lesson] of polynomialsLessons.entries()){
      const skill='JS-11-'+(i+1),paper='[data-action="polynomials-paper"][data-lesson="'+lesson.id+'"]';
      await go('skill-map/'+skill,'[data-skill="'+skill+'"]');
      click('.map-lessons a[href="#lesson/'+lesson.id+'"]');
      await waitFor(()=>doc.querySelector(paper),'Unit 11 '+lesson.id);
      assert(el('.map-lesson-footer a').hash==='#skill-map/'+skill,'Wrong return skill for polynomials.');
      const value=['2','2','1'][i];
      change('#pl-select',value);
      assert(el('#pl-output').textContent.includes(['3, 1, 0','2y','7x'][i]),'Explorer result for '+lesson.id);
      click('[data-action="language"]');
      assert(el('#pl-select').value===value,'Changing language reset polynomials explorer.');
      click('[data-action="language"]');
      doc.querySelectorAll('.lesson-model details').forEach(d=>d.open=true);
      assert(doc.documentElement.scrollWidth<=doc.documentElement.clientWidth+2,lesson.id+' overflows a phone.');
      const diagrams=[...doc.querySelectorAll('.pl-figure svg')];
      assert(diagrams.length>=lesson.families.length+1&&diagrams.every(svg=>svg.getAttribute('aria-label')&&svg.getBoundingClientRect().width>100),'Missing polynomials diagrams.');
      for(const svg of diagrams)for(const text of svg.querySelectorAll('text')){
       const b=text.getBBox();
       assert(b.x>=0&&b.x+b.width<=320&&b.y>=0&&b.y+b.height<=svg.viewBox.baseVal.height,'Polynomials label clips in '+lesson.id);
      }
      click(paper);
      await waitFor(()=>doc.querySelector('.paper-page h1')?.textContent===lesson.title[lang],'Unit 11 lesson paper');
      assert(currentProfile().paper.items.map(i=>i.question.id).join()===lesson.families.join(),'Wrong single-lesson paper.');
     }
     for(const [scope,title] of Object.entries(polynomialsTitles)){
      const sel='[data-action="polynomials-paper"]'+(scope==='foundation'?':not([data-scope])':'[data-scope="'+scope+'"]');
      await go('polynomials',sel);click(sel);
      await waitFor(()=>doc.querySelector('.paper-page h1')?.textContent===title[lang],'Unit 11 '+scope+' paper');
      const expected=polynomialsLessons.filter(l=>l.classification===scope).flatMap(l=>l.families);
      assert(currentProfile().paper.items.map(i=>i.question.id).join()===expected.join(),'Mixed Foundation and enrichment.');
      if(doc.querySelector('#paper-pages .solution'))click('[data-action="toggle-key"]');
      // Rebuilding the preview clears the old sheets until the new fingerprint is ready.
      await waitFor(()=>doc.querySelectorAll('#paper-pages .pl-figure[data-phase="question"]').length===expected.length,'Unit 11 pupil diagrams');
      assert(!doc.querySelector('#paper-pages .solution'),'Worked answers visible on pupil sheets.');
      click('[data-action="toggle-key"]');
      await waitFor(()=>doc.querySelectorAll('#paper-pages .solution').length===expected.length,'Unit 11 answers');
      assert(doc.querySelectorAll('#paper-pages .pl-figure[data-phase="worked"]').length===expected.length,'Missing worked diagrams.');
     }
    }
    await go('polynomials','[data-action="polynomials-check"]');
    click('[data-action="polynomials-check"]:not([data-scope])');
    await waitFor(()=>appDocument().querySelector('#answer-form'),'polynomials check');
    const q=latestSession().items[0];
    assert(latestSession().items.length===12&&q.id==='PL01','Unexpected polynomial mix.');
    checkAnswer(q.answer,'Keep the sign.');
    assert(latestSession().responses[0].attempts.at(-1).status==='correct','Coefficient rejected.');
    click('[data-action="language"]');await reloadApplication();
    assert(el('#reason-input').value.includes('sign'),'Lost reason.');
    await go('lesson/PL-L3','[data-action="polynomials-practice"]');
    click('[data-action="polynomials-practice"]');
    await waitFor(()=>appDocument().querySelector('#answer-form')&&latestSession().items[0].id==='PL09','Common factor');
    checkAnswer(latestSession().items[0].answer,'Extract the shared factor.');
    assert(latestSession().responses[0].attempts.at(-1).status==='manual','Unreviewed product auto-marked.');
   }finally{frame.width='1120';}
   return 'Three bilingual explorers, skill links, saved coefficient, manual factorisation and paired sheets checked.';
  });
  await step('A100',async()=>{
   frame.width='390';
   try{
    await waitFor(()=>frame.contentWindow.innerWidth===390,'Unit 12 phone viewport');
    for(const lang of ['en','zh']){
     if(appDocument().documentElement.lang!==(lang==='en'?'en':'zh-Hant'))click('[data-action="language"]');
     await go('home','#study-query');change('#study-year','S2');input('#study-query',lang==='en'?'12':'恆等式');
     const doc=appDocument();
     assert(doc.querySelectorAll('.study-topic').length===1&&el('.study-topic').hash==='#identities','Identities search lost the S2 topic.');
     click('[data-action="clear-lessons"]');
     await go('topic/js-12','a[href="#identities"]');
     click('a[href="#identities"]');
     await waitFor(()=>doc.querySelector('[data-action="identities-paper"]'),'Identities hub');
     assert(el('.back-link').hash==='#year/S2'&&doc.querySelectorAll('.lesson-card').length===3,'Wrong year or missing identities lesson.');
     for(const [i,lesson] of identitiesLessons.entries()){
      const skill='JS-12-'+(i+1),paper='[data-action="identities-paper"][data-lesson="'+lesson.id+'"]';
      await go('skill-map/'+skill,'[data-skill="'+skill+'"]');
      click('.map-lessons a[href="#lesson/'+lesson.id+'"]');
      await waitFor(()=>doc.querySelector(paper),'Unit 12 '+lesson.id);
      assert(el('.map-lesson-footer a').hash==='#skill-map/'+skill,'Wrong return skill for identities.');
      const value=['1','2','1'][i];
      change('#it-select',value);
      assert(el('#it-output').textContent.includes(['16 ≠ 10','12x','(3x + 2)²'][i]),'Explorer result for '+lesson.id);
      click('[data-action="language"]');
      assert(el('#it-select').value===value,'Changing language reset identities explorer.');
      click('[data-action="language"]');
      doc.querySelectorAll('.lesson-model details').forEach(d=>d.open=true);
      assert(doc.documentElement.scrollWidth<=doc.documentElement.clientWidth+2,lesson.id+' overflows a phone.');
      const diagrams=[...doc.querySelectorAll('.it-figure svg')];
      assert(diagrams.length>=lesson.families.length+1&&diagrams.every(svg=>svg.getAttribute('aria-label')&&svg.getBoundingClientRect().width>100),'Missing identities diagrams.');
      for(const svg of diagrams)for(const text of svg.querySelectorAll('text')){
       const b=text.getBBox();
       assert(b.x>=0&&b.x+b.width<=320&&b.y>=0&&b.y+b.height<=svg.viewBox.baseVal.height,'Identities label clips in '+lesson.id);
      }
      click(paper);
      await waitFor(()=>doc.querySelector('.paper-page h1')?.textContent===lesson.title[lang],'Unit 12 lesson paper');
      assert(currentProfile().paper.items.map(i=>i.question.id).join()===lesson.families.join(),'Wrong single-lesson paper.');
     }
     for(const [scope,title] of Object.entries(identitiesTitles)){
      const sel='[data-action="identities-paper"]'+(scope==='foundation'?':not([data-scope])':'[data-scope="'+scope+'"]');
      await go('identities',sel);click(sel);
      await waitFor(()=>doc.querySelector('.paper-page h1')?.textContent===title[lang],'Unit 12 '+scope+' paper');
      const expected=identitiesLessons.filter(l=>l.classification===scope).flatMap(l=>l.families);
      assert(currentProfile().paper.items.map(i=>i.question.id).join()===expected.join(),'Mixed Foundation and enrichment.');
      if(doc.querySelector('#paper-pages .solution'))click('[data-action="toggle-key"]');
      // Rebuilding the preview clears the old sheets until the new fingerprint is ready.
      await waitFor(()=>doc.querySelectorAll('#paper-pages .it-figure[data-phase="question"]').length===expected.length,'Unit 12 pupil diagrams');
      assert(!doc.querySelector('#paper-pages .solution'),'Worked answers visible on pupil sheets.');
      click('[data-action="toggle-key"]');
      await waitFor(()=>doc.querySelectorAll('#paper-pages .solution').length===expected.length,'Unit 12 answers');
      assert(doc.querySelectorAll('#paper-pages .it-figure[data-phase="worked"]').length===expected.length,'Missing worked diagrams.');
     }
    }
    await go('identities','[data-action="identities-check"]');
    click('[data-action="identities-check"]:not([data-scope])');
    await waitFor(()=>appDocument().querySelector('#answer-form'),'identities check');
    const q=latestSession().items[0];
    assert(latestSession().items.length===12&&q.id==='IT01','Unexpected polynomial mix.');
    checkAnswer(q.answer,'Check every value.');
    assert(latestSession().responses[0].attempts.at(-1).status==='correct','Classification rejected.');
    click('[data-action="language"]');await reloadApplication();
    assert(el('#reason-input').value.includes('every'),'Lost reason.');
    await go('lesson/IT-L3','[data-action="identities-practice"]');
    click('[data-action="identities-practice"]');
    await waitFor(()=>appDocument().querySelector('#answer-form')&&latestSession().items[0].id==='IT09','Difference of squares');
    checkAnswer(latestSession().items[0].answer,'Use the difference of squares.');
    assert(latestSession().responses[0].attempts.at(-1).status==='manual','Unreviewed product auto-marked.');
   }finally{frame.width='1120';}
   return 'Three bilingual explorers, skill links, saved classification, manual factorisation and paired sheets checked.';
  });
  await step('A101',async()=>{
   frame.width='390';
   try{
    await waitFor(()=>frame.contentWindow.innerWidth===390,'Unit 9 phone viewport');
    for(const lang of ['en','zh']){
     if(appDocument().documentElement.lang!==(lang==='en'?'en':'zh-Hant'))click('[data-action="language"]');
     await go('home','#study-query');change('#study-year','S2');input('#study-query',lang==='en'?'two unknowns':'二元一次方程');
     const doc=appDocument();
     assert(doc.querySelectorAll('.study-topic').length===1&&el('.study-topic').hash==='#simultaneous','Simultaneous search lost the S2 topic.');
     click('[data-action="clear-lessons"]');
     await go('topic/js-9','a[href="#simultaneous"]');
     click('a[href="#simultaneous"]');
     await waitFor(()=>doc.querySelector('[data-action="simultaneous-paper"]'),'Simultaneous hub');
     assert(el('.back-link').hash==='#year/S2'&&doc.querySelectorAll('.lesson-card').length===5,'Wrong year or missing simultaneous lesson.');
     for(const [i,lesson] of simultaneousLessons.entries()){
      const skill='JS-9-'+(i+1),paper='[data-action="simultaneous-paper"][data-lesson="'+lesson.id+'"]';
      await go('skill-map/'+skill,'[data-skill="'+skill+'"]');
      click('.map-lessons a[href="#lesson/'+lesson.id+'"]');
      await waitFor(()=>doc.querySelector(paper),'Unit 9 '+lesson.id);
      assert(el('.map-lesson-footer a').hash==='#skill-map/'+skill,'Wrong return skill for simultaneous.');
      const value=['1','2','1','2','1'][i];
      change('#se-select',value);
      assert(el('#se-output').textContent.includes(['x = 2','(3, 3)','0 = 1','13','7/3'][i]),'Explorer result for '+lesson.id);
      click('[data-action="language"]');
      assert(el('#se-select').value===value,'Changing language reset simultaneous explorer.');
      click('[data-action="language"]');
      doc.querySelectorAll('.lesson-model details').forEach(d=>d.open=true);
      assert(doc.documentElement.scrollWidth<=doc.documentElement.clientWidth+2,lesson.id+' overflows a phone.');
      const diagrams=[...doc.querySelectorAll('.se-figure svg')];
      assert(diagrams.length>=lesson.families.length+1&&diagrams.every(svg=>svg.getAttribute('aria-label')&&svg.getBoundingClientRect().width>100),'Missing simultaneous diagrams.');
      for(const svg of diagrams)for(const text of svg.querySelectorAll('text')){
       const b=text.getBBox();
       assert(b.x>=0&&b.x+b.width<=320&&b.y>=0&&b.y+b.height<=svg.viewBox.baseVal.height,'Simultaneous label clips in '+lesson.id);
      }
      click(paper);
      await waitFor(()=>doc.querySelector('.paper-page h1')?.textContent===lesson.title[lang],'Unit 9 lesson paper');
      assert(currentProfile().paper.items.map(i=>i.question.id).join()===lesson.families.join(),'Wrong single-lesson paper.');
     }
     for(const [scope,title] of Object.entries(simultaneousTitles)){
      const sel='[data-action="simultaneous-paper"]'+(scope==='foundation'?':not([data-scope])':'[data-scope="'+scope+'"]');
      await go('simultaneous',sel);click(sel);
      await waitFor(()=>doc.querySelector('.paper-page h1')?.textContent===title[lang],'Unit 9 '+scope+' paper');
      const expected=simultaneousLessons.filter(l=>l.classification===scope).flatMap(l=>l.families);
      assert(currentProfile().paper.items.map(i=>i.question.id).join()===expected.join(),'Mixed Foundation and enrichment.');
      if(doc.querySelector('#paper-pages .solution'))click('[data-action="toggle-key"]');
      // Rebuilding the preview clears the old sheets until the new fingerprint is ready.
      await waitFor(()=>doc.querySelectorAll('#paper-pages .se-figure[data-phase="question"]').length===expected.length,'Unit 9 pupil diagrams');
      assert(!doc.querySelector('#paper-pages .solution'),'Worked answers visible on pupil sheets.');
      click('[data-action="toggle-key"]');
      await waitFor(()=>doc.querySelectorAll('#paper-pages .solution').length===expected.length,'Unit 9 answers');
      assert(doc.querySelectorAll('#paper-pages .se-figure[data-phase="worked"]').length===expected.length,'Missing worked diagrams.');
     }
    }
    await go('simultaneous','[data-action="simultaneous-check"]');
    click('[data-action="simultaneous-check"]:not([data-scope])');
    await waitFor(()=>appDocument().querySelector('#answer-form'),'simultaneous check');
    const q=latestSession().items[0];
    assert(latestSession().items.length===12&&q.id==='SE01','Unexpected equations mix.');
    checkAnswer(q.answer,'Check every coordinate.');
    assert(latestSession().responses[0].attempts.at(-1).status==='correct','Classification rejected.');
    click('[data-action="language"]');await reloadApplication();
    assert(el('#reason-input').value.includes('every'),'Lost reason.');
    await go('lesson/SE-L4','[data-action="simultaneous-practice"]');
    click('[data-action="simultaneous-practice"]');
    await waitFor(()=>appDocument().querySelector('#answer-form')&&latestSession().items[0].id==='SE09','Bills');
    checkAnswer(latestSession().items[0].answer,'Define both prices.');
    assert(latestSession().responses[0].attempts.at(-1).status==='manual','Unreviewed model auto-marked.');
   }finally{frame.width='1120';}
   return 'Five bilingual explorers, skill links, saved classification, manual modelling and paired sheets checked.';
  });
  await step('A102',async()=>{
   frame.width='390';
   try{
    await waitFor(()=>frame.contentWindow.innerWidth===390,'Unit 32 phone viewport');
    for(const lang of ['en','zh']){
     if(appDocument().documentElement.lang!==(lang==='en'?'en':'zh-Hant'))click('[data-action="language"]');
     await go('home','#study-query');change('#study-year','S2');input('#study-query',lang==='en'?'32':'探索與研究');
     const doc=appDocument();
     assert(doc.querySelectorAll('.study-topic').length===1&&el('.study-topic').hash==='#investigations','Investigations search lost the S2 topic.');
     click('[data-action="clear-lessons"]');
     await go('topic/js-32','a[href="#investigations"]');
     click('a[href="#investigations"]');
     await waitFor(()=>doc.querySelector('[data-action="investigations-paper"]'),'Investigations hub');
     assert(el('.back-link').hash==='#year/S2'&&doc.querySelectorAll('.lesson-card').length===3,'Wrong year or missing investigations lesson.');
     for(const [i,lesson] of investigationsLessons.entries()){
      const skill='JS-UNIT32-STATEMENT',paper='[data-action="investigations-paper"][data-lesson="'+lesson.id+'"]';
      await go('skill-map/'+skill,'[data-skill="'+skill+'"]');
      click('.map-lessons a[href="#lesson/'+lesson.id+'"]');
      await waitFor(()=>doc.querySelector(paper),'Unit 32 '+lesson.id);
      assert(el('.map-lesson-footer a').hash==='#skill-map/'+skill,'Wrong return skill for investigations.');
      const value=['1','2','1'][i];
      change('#iv-select',value);
      assert(el('#iv-output').textContent.includes(['= 16','5/25','4.5'][i]),'Explorer result for '+lesson.id);
      click('[data-action="language"]');
      assert(el('#iv-select').value===value,'Changing language reset investigations explorer.');
      click('[data-action="language"]');
      doc.querySelectorAll('.lesson-model details').forEach(d=>d.open=true);
      assert(doc.documentElement.scrollWidth<=doc.documentElement.clientWidth+2,lesson.id+' overflows a phone.');
      const diagrams=[...doc.querySelectorAll('.iv-figure svg')];
      assert(diagrams.length>=lesson.families.length+1&&diagrams.every(svg=>svg.getAttribute('aria-label')&&svg.getBoundingClientRect().width>100),'Missing investigations diagrams.');
      for(const svg of diagrams)for(const text of svg.querySelectorAll('text')){
       const b=text.getBBox();
       assert(b.x>=0&&b.x+b.width<=320&&b.y>=0&&b.y+b.height<=svg.viewBox.baseVal.height,'Investigations label clips in '+lesson.id);
      }
      click(paper);
      await waitFor(()=>doc.querySelector('.paper-page h1')?.textContent===lesson.title[lang],'Unit 32 lesson paper');
      assert(currentProfile().paper.items.map(i=>i.question.id).join()===lesson.families.join(),'Wrong single-lesson paper.');
     }
     for(const [scope,title] of Object.entries(investigationsTitles)){
      const sel='[data-action="investigations-paper"]'+(scope==='integrated'?':not([data-scope])':'[data-scope="'+scope+'"]');
      await go('investigations',sel);click(sel);
      await waitFor(()=>doc.querySelector('.paper-page h1')?.textContent===title[lang],'Unit 32 '+scope+' paper');
      const expected=investigationsLessons.flatMap(l=>l.families);
      assert(currentProfile().paper.items.map(i=>i.question.id).join()===expected.join(),'Mixed investigation years.');
      if(doc.querySelector('#paper-pages .solution'))click('[data-action="toggle-key"]');
      // Rebuilding the preview clears the old sheets until the new fingerprint is ready.
      await waitFor(()=>doc.querySelectorAll('#paper-pages .iv-figure[data-phase="question"]').length===expected.length,'Unit 32 pupil diagrams');
      assert(!doc.querySelector('#paper-pages .solution'),'Worked answers visible on pupil sheets.');
      click('[data-action="toggle-key"]');
      await waitFor(()=>doc.querySelectorAll('#paper-pages .solution').length===expected.length,'Unit 32 answers');
      assert(doc.querySelectorAll('#paper-pages .iv-figure[data-phase="worked"]').length===expected.length,'Missing worked diagrams.');
     }
    }
    await go('investigations','[data-action="investigations-check"]');
    click('[data-action="investigations-check"]:not([data-scope])');
    await waitFor(()=>appDocument().querySelector('#answer-form'),'investigations check');
    const q=latestSession().items[0];
    assert(latestSession().items.length===6&&q.id==='IV01','Wrong investigation set.');
    checkAnswer('My prediction','I checked every corner.');
    assert(latestSession().responses[0].attempts.at(-1).status==='manual','A conjecture received an automatic grade.');
    click('[data-action="language"]');await reloadApplication();
    assert(el('#reason-input').value.includes('every'),'Lost written evidence.');
    await go('skill-map/JS-UNIT32-STATEMENT','.map-lessons');
    assert(appDocument().querySelectorAll('.map-resources .map-lessons a').length===9,'Shared map lost a lesson.');
    click('[data-action="skill-practice"][data-group="js-32-s2"]');
    await waitFor(()=>appDocument().querySelector('#answer-form')&&latestSession().items.every(q=>q.id.startsWith('IV')),'S2 inquiry practice');
   }finally{frame.width='1120';}
   return 'Shared skill, three bilingual activities, written evidence and paired sheets checked.';
  });
  await step('A103',async()=>{
   frame.width='390';
   try{
    await waitFor(()=>frame.contentWindow.innerWidth===390,'Unit 24 phone viewport');
    for(const lang of ['en','zh']){
     if(appDocument().documentElement.lang!==(lang==='en'?'en':'zh-Hant'))click('[data-action="language"]');
     await go('home','#study-query');change('#study-year','S3');input('#study-query',lang==='en'?'24':'三角形的心');
     const doc=appDocument();
     assert(doc.querySelectorAll('.study-topic').length===1&&el('.study-topic').hash==='#centres','Centres search lost the S3 topic.');
     click('[data-action="clear-lessons"]');
     await go('topic/js-24','a[href="#centres"]');
     click('a[href="#centres"]');
     await waitFor(()=>doc.querySelector('[data-action="centres-paper"]'),'Centres hub');
     assert(el('.back-link').hash==='#year/S3'&&doc.querySelectorAll('.lesson-card').length===3,'Wrong year or missing centres lesson.');
     for(const [i,lesson] of centresLessons.entries()){
      const skill='JS-24-'+[1,2,3][i],paper='[data-action="centres-paper"][data-lesson="'+lesson.id+'"]';
      await go('skill-map/'+skill,'[data-skill="'+skill+'"]');
      click('.map-lessons a[href="#lesson/'+lesson.id+'"]');
      await waitFor(()=>doc.querySelector(paper),'Unit 24 '+lesson.id);
      assert(el('.map-lesson-footer a').hash==='#skill-map/'+skill,'Wrong return skill for centres.');
      const value=['1','2','3'][i];
      change('#tc-select',value);
      assert(el('#tc-output').textContent.includes(['PB = PC','OA = OB','H'][i]),'Explorer result for '+lesson.id);
      click('[data-action="language"]');
      assert(el('#tc-select').value===value,'Changing language reset centres explorer.');
      click('[data-action="language"]');
      doc.querySelectorAll('.lesson-model details').forEach(d=>d.open=true);
      assert(doc.documentElement.scrollWidth<=doc.documentElement.clientWidth+2,lesson.id+' overflows a phone.');
      const diagrams=[...doc.querySelectorAll('.tc-figure svg')];
      assert(diagrams.length>=lesson.families.length+1&&diagrams.every(svg=>svg.getAttribute('aria-label')&&svg.getBoundingClientRect().width>100),'Missing centres diagrams.');
      for(const svg of diagrams)for(const text of svg.querySelectorAll('text')){
       const b=text.getBBox();
       assert(b.x>=0&&b.x+b.width<=320&&b.y>=0&&b.y+b.height<=164,'Centres label clips in '+lesson.id);
      }
      click(paper);
      await waitFor(()=>doc.querySelector('.paper-page h1')?.textContent===lesson.title[lang],'Unit 24 lesson paper');
      assert(currentProfile().paper.items.map(i=>i.question.id).join()===lesson.families.join(),'Wrong single-lesson paper.');
     }
     for(const [scope,title] of Object.entries(centresTitles)){
      const sel='[data-action="centres-paper"]'+(scope==='foundation'?':not([data-scope])':'[data-scope="'+scope+'"]');
      await go('centres',sel);click(sel);
      await waitFor(()=>doc.querySelector('.paper-page h1')?.textContent===title[lang],'Unit 24 '+scope+' paper');
      const expected=centresLessons.filter(l=>l.classification===scope).flatMap(l=>l.families);
      assert(currentProfile().paper.items.map(i=>i.question.id).join()===expected.join(),'Mixed Foundation and Non-foundation.');
      if(doc.querySelector('#paper-pages .solution'))click('[data-action="toggle-key"]');
      // Rebuilding the preview clears the old sheets until the new fingerprint is ready.
      await waitFor(()=>doc.querySelectorAll('#paper-pages .tc-figure[data-phase="question"]').length===expected.length,'Unit 24 pupil diagrams');
      assert(!doc.querySelector('#paper-pages .solution'),'Worked answers visible on pupil sheets.');
      click('[data-action="toggle-key"]');
      await waitFor(()=>doc.querySelectorAll('#paper-pages .solution').length===expected.length,'Unit 24 answers');
      assert(doc.querySelectorAll('#paper-pages .tc-figure[data-phase="worked"]').length===expected.length,'Missing worked diagrams.');
     }
    }
    await go('centres','[data-action="centres-check"]');
    click('[data-action="centres-check"]:not([data-scope])');
    await waitFor(()=>appDocument().querySelector('#answer-form'),'centres check');
    const q=latestSession().items[0],m=q.model;
    assert(latestSession().items.length===4&&q.id==='TC01','Unexpected Foundation mix.');
    checkAnswer(String(m.a),'Equal distances to sides.');
    assert(latestSession().responses[0].attempts.at(-1).status==='correct','Length rejected.');
    click('[data-action="language"]');await reloadApplication();
    assert(el('#answer-input').value===q.answer&&el('#reason-input').value.includes('sides'),'Lost length or reason.');
   }finally{frame.width='1120';}
   return 'Triangle centres, bisector reasoning, bilingual diagrams and separate worksheet scopes checked.';
  });
  await step('A104',async()=>{
   frame.width='390';
   try{
    await waitFor(()=>frame.contentWindow.innerWidth===390,'Unit 26 phone viewport');
    for(const lang of ['en','zh']){
     if(appDocument().documentElement.lang!==(lang==='en'?'en':'zh-Hant'))click('[data-action="language"]');
     await go('home','#study-query');change('#study-year','S3');input('#study-query',lang==='en'?'26':'直角坐標系');
     const doc=appDocument();
     assert(doc.querySelectorAll('.study-topic').length===1&&el('.study-topic').hash==='#section','Section search lost the S3 topic.');
     click('[data-action="clear-lessons"]');
     await go('topic/js-26','a[href="#section"]');
     click('a[href="#section"]');
     await waitFor(()=>doc.querySelector('[data-action="section-paper"]'),'Section hub');
     assert(el('.back-link').hash==='#year/S3'&&doc.querySelectorAll('.lesson-card').length===7,'Wrong year or missing section lesson.');
     for(const [i,lesson] of sectionLessons.entries()){
      const skill='JS-26-'+[5,6,7,8,9,6,10][i],paper='[data-action="section-paper"][data-lesson="'+lesson.id+'"]';
      await go('skill-map/'+skill,'[data-skill="'+skill+'"]');
      click('.map-lessons a[href="#lesson/'+lesson.id+'"]');
      await waitFor(()=>doc.querySelector(paper),'Unit 26 '+lesson.id);
      assert(el('.map-lesson-footer a').hash==='#skill-map/'+skill,'Wrong return skill for section.');
      const value=['1','2','1','1','2','1','2'][i];
      change('#sd-select',value);
      assert(el('#sd-output').textContent.includes(['AB =','M =','m =','−1/2','M(AC)','t =','t ='][i]),'Explorer result for '+lesson.id);
      click('[data-action="language"]');
      assert(el('#sd-select').value===value,'Changing language reset section explorer.');
      click('[data-action="language"]');
      doc.querySelectorAll('.lesson-model details').forEach(d=>d.open=true);
      assert(doc.documentElement.scrollWidth<=doc.documentElement.clientWidth+2,lesson.id+' overflows a phone.');
      const diagrams=[...doc.querySelectorAll('.sd-figure svg')];
      assert(diagrams.length>=lesson.families.length+1&&diagrams.every(svg=>svg.getAttribute('aria-label')&&svg.getBoundingClientRect().width>100),'Missing section diagrams.');
      for(const svg of diagrams)for(const text of svg.querySelectorAll('text')){
       const b=text.getBBox();
       assert(b.x>=0&&b.x+b.width<=320&&b.y>=0&&b.y+b.height<=164,'Section label clips in '+lesson.id);
      }
      click(paper);
      await waitFor(()=>doc.querySelector('.paper-page h1')?.textContent===lesson.title[lang],'Unit 26 lesson paper');
      assert(currentProfile().paper.items.map(i=>i.question.id).join()===lesson.families.join(),'Wrong single-lesson paper.');
     }
     for(const [scope,title] of Object.entries(sectionTitles)){
      const sel='[data-action="section-paper"]'+(scope==='foundation'?':not([data-scope])':'[data-scope="'+scope+'"]');
      await go('section',sel);click(sel);
      await waitFor(()=>doc.querySelector('.paper-page h1')?.textContent===title[lang],'Unit 26 '+scope+' paper');
      const expected=sectionLessons.filter(l=>l.classification===scope).flatMap(l=>l.families);
      assert(currentProfile().paper.items.map(i=>i.question.id).join()===expected.join(),'Mixed Foundation and Non-foundation.');
      if(doc.querySelector('#paper-pages .solution'))click('[data-action="toggle-key"]');
      // Rebuilding the preview clears the old sheets until the new fingerprint is ready.
      await waitFor(()=>doc.querySelectorAll('#paper-pages .sd-figure[data-phase="question"]').length===expected.length,'Unit 26 pupil diagrams');
      assert(!doc.querySelector('#paper-pages .solution'),'Worked answers visible on pupil sheets.');
      click('[data-action="toggle-key"]');
      await waitFor(()=>doc.querySelectorAll('#paper-pages .solution').length===expected.length,'Unit 26 answers');
      assert(doc.querySelectorAll('#paper-pages .sd-figure[data-phase="worked"]').length===expected.length,'Missing worked diagrams.');
     }
    }
    await go('section','[data-action="section-check"]');
    click('[data-action="section-check"]:not([data-scope])');
    await waitFor(()=>appDocument().querySelector('#answer-form'),'section check');
    const q=latestSession().items[0],m=q.model;
    assert(latestSession().items.length===10&&q.id==='SD01','Unexpected Foundation mix.');
    checkAnswer(String(Math.hypot(m.x-m.a,m.y-m.b)),'Use both sides.');
    assert(latestSession().responses[0].attempts.at(-1).status==='correct','Length rejected.');
    click('[data-action="language"]');await reloadApplication();
    assert(el('#answer-input').value===q.answer&&el('#reason-input').value.includes('sides'),'Lost length or reason.');
   }finally{frame.width='1120';}
   return 'Distance, midpoint, division ratios, bilingual diagrams and separate worksheet scopes checked.';
  });
  await step('A105',async()=>{
   frame.width='390';
   try{
    await waitFor(()=>frame.contentWindow.innerWidth===390,'Unit 30 phone viewport');
    for(const lang of ['en','zh']){
     if(appDocument().documentElement.lang!==(lang==='en'?'en':'zh-Hant'))click('[data-action="language"]');
     await go('home','#study-query');change('#study-year','S3');input('#study-query',lang==='en'?'30':'改變每一項數據');
     const doc=appDocument();
     assert(doc.querySelectorAll('.study-topic').length===1&&el('.study-topic').hash==='#changes','Changes search lost the S3 topic.');
     click('[data-action="clear-lessons"]');
     for(const route of ['setup/practice','paper']){
      const form=route==='paper'?'#paper-setup':'#session-setup';
      await go(route,form);
      for(const scope of ['js-30','js-30-s2','S3','js-30-s3']){
       change(form+' [data-picker="scope"]',scope);
       const shown=[...el(form).querySelectorAll('[name="family"][value^="DC"]')].filter(b=>!b.closest('label').hidden);
       assert(shown.length===(scope==='S3'||scope==='js-30-s3'?12:0),'Wrong S3 statistics visibility.');
       assert(shown.filter(b=>b.checked).length===(scope==='js-30-s3'?12:0),'Non-foundation defaults mixed with Foundation.');
      }
     }
     await go('topic/js-30','a[href="#changes"]');
     click('a[href="#changes"]');
     await waitFor(()=>doc.querySelector('[data-action="changes-paper"]'),'Changes hub');
     assert(!doc.querySelector('[data-action="changes-check"]:not([data-scope])'),'Empty Foundation group on a non-foundation topic.');
     assert(el('.back-link').hash==='#year/S3'&&doc.querySelectorAll('.lesson-card').length===3,'Wrong year or missing changes lesson.');
     for(const [i,lesson] of changesLessons.entries()){
      const skill='JS-30-5',paper='[data-action="changes-paper"][data-lesson="'+lesson.id+'"]';
      await go('skill-map/'+skill,'[data-skill="'+skill+'"]');
      click('.map-lessons a[href="#lesson/'+lesson.id+'"]');
      await waitFor(()=>doc.querySelector(paper),'Unit 30 '+lesson.id);
      assert(el('.map-lesson-footer a').hash==='#skill-map/'+skill,'Wrong return skill for changes.');
      const value=['1','1','2'][i];
      change('#dc-select',value);
      assert(el('#dc-output').textContent.includes('→'),'Explorer result for '+lesson.id);
      click('[data-action="language"]');
      assert(el('#dc-select').value===value,'Changing language reset changes explorer.');
      click('[data-action="language"]');
      doc.querySelectorAll('.lesson-model details').forEach(d=>d.open=true);
      assert(doc.documentElement.scrollWidth<=doc.documentElement.clientWidth+2,lesson.id+' overflows a phone.');
      const diagrams=[...doc.querySelectorAll('.dc-figure svg')];
      assert(diagrams.length>=lesson.families.length+1&&diagrams.every(svg=>svg.getAttribute('aria-label')&&svg.getBoundingClientRect().width>100),'Missing changes diagrams.');
      for(const svg of diagrams)for(const text of svg.querySelectorAll('text')){
       const b=text.getBBox();
       assert(b.x>=0&&b.x+b.width<=320&&b.y>=0&&b.y+b.height<=svg.viewBox.baseVal.height,'Changes label clips in '+lesson.id);
      }
      click(paper);
      await waitFor(()=>doc.querySelector('.paper-page h1')?.textContent===lesson.title[lang],'Unit 30 lesson paper');
      assert(currentProfile().paper.items.map(i=>i.question.id).join()===lesson.families.join(),'Wrong single-lesson paper.');
     }
     for(const [scope,title] of Object.entries(changesTitles)){
      const sel='[data-action="changes-paper"]'+(scope==='foundation'?'[data-scope="non-foundation"]':'[data-scope="'+scope+'"]');
      await go('changes',sel);click(sel);
      await waitFor(()=>doc.querySelector('.paper-page h1')?.textContent===title[lang],'Unit 30 '+scope+' paper');
      const expected=changesLessons.filter(l=>l.classification===scope).flatMap(l=>l.families);
      assert(currentProfile().paper.items.map(i=>i.question.id).join()===expected.join(),'Wrong S3 Unit 30 selection.');
      if(doc.querySelector('#paper-pages .solution'))click('[data-action="toggle-key"]');
      // Rebuilding the preview clears the old sheets until the new fingerprint is ready.
      await waitFor(()=>doc.querySelectorAll('#paper-pages .dc-figure[data-phase="question"]').length===expected.length,'Unit 30 pupil diagrams');
      assert(!doc.querySelector('#paper-pages .solution'),'Worked answers visible on pupil sheets.');
      click('[data-action="toggle-key"]');
      await waitFor(()=>doc.querySelectorAll('#paper-pages .solution').length===expected.length,'Unit 30 answers');
      assert(doc.querySelectorAll('#paper-pages .dc-figure[data-phase="worked"]').length===expected.length,'Missing worked diagrams.');
     }
    }
    await go('changes','[data-action="changes-check"]');
    click('[data-action="changes-check"][data-scope="non-foundation"]');
    await waitFor(()=>appDocument().querySelector('#answer-form'),'changes check');
    const q=latestSession().items[0],m=q.model;
    assert(latestSession().items.length===12&&q.id==='DC01','Unexpected non-foundation mix.');
    checkAnswer(String(m.values.reduce((a,b)=>a+b,0)/m.values.length+m.shift),'All readings change.');
    assert(latestSession().responses[0].attempts.at(-1).status==='correct','Mean rejected.');
    click('[data-action="language"]');await reloadApplication();
    assert(el('#answer-input').value===q.answer&&el('#reason-input').value.includes('readings'),'Lost mean or reason.');
   }finally{frame.width='1120';}
   return 'Changes to every reading, bilingual models, written reasons and worksheets checked.';
  });
  await step('A106',async()=>{
   frame.width='390';
   try{
    await waitFor(()=>frame.contentWindow.innerWidth===390,'Unit 18 phone viewport');
    for(const lang of ['en','zh']){
     if(appDocument().documentElement.lang!==(lang==='en'?'en':'zh-Hant'))click('[data-action="language"]');
     await go('home','#study-query');change('#study-year','S3');input('#study-query',lang==='en'?'18':'求積法');
     const doc=appDocument();
     assert(doc.querySelectorAll('.study-topic').length===1&&el('.study-topic').hash==='#mensuration','Mensuration search lost the S3 topic.');
     click('[data-action="clear-lessons"]');
     await go('topic/js-18','a[href="#mensuration"]');
     click('a[href="#mensuration"]');
     await waitFor(()=>doc.querySelector('[data-action="mensuration-paper"]'),'Mensuration hub');
     assert(el('.back-link').hash==='#year/S3'&&doc.querySelectorAll('.lesson-card').length===5,'Wrong year or missing mensuration lesson.');
     for(const [i,lesson] of mensurationLessons.entries()){
      const skill='JS-18-'+[1,2,3,4,5][i],paper='[data-action="mensuration-paper"][data-lesson="'+lesson.id+'"]';
      await go('skill-map/'+skill,'[data-skill="'+skill+'"]');
      click('.map-lessons a[href="#lesson/'+lesson.id+'"]');
      await waitFor(()=>doc.querySelector(paper),'Unit 18 '+lesson.id);
      assert(el('.map-lesson-footer a').hash==='#skill-map/'+skill,'Wrong return skill for mensuration.');
      const value=['1','1','1','1','1'][i];
      change('#ms-select',value);
      assert(el('#ms-output').textContent.includes(['12π','24π','27','51π','1128.4'][i]),'Explorer result for '+lesson.id);
      click('[data-action="language"]');
      assert(el('#ms-select').value===value,'Changing language reset mensuration explorer.');
      click('[data-action="language"]');
      doc.querySelectorAll('.lesson-model details').forEach(d=>d.open=true);
      assert(doc.documentElement.scrollWidth<=doc.documentElement.clientWidth+2,lesson.id+' overflows a phone.');
      const diagrams=[...doc.querySelectorAll('.ms-figure svg')];
      assert(diagrams.length>=lesson.families.length+1&&diagrams.every(svg=>svg.getAttribute('aria-label')&&svg.getBoundingClientRect().width>100),'Missing mensuration diagrams.');
      for(const svg of diagrams)for(const text of svg.querySelectorAll('text')){
       const b=text.getBBox();
       assert(b.x>=0&&b.x+b.width<=320&&b.y>=0&&b.y+b.height<=164,'Mensuration label clips in '+lesson.id);
      }
      click(paper);
      await waitFor(()=>doc.querySelector('.paper-page h1')?.textContent===lesson.title[lang],'Unit 18 lesson paper');
      assert(currentProfile().paper.items.map(i=>i.question.id).join()===lesson.families.join(),'Wrong single-lesson paper.');
     }
     for(const [scope,title] of Object.entries(mensurationTitles)){
      const sel='[data-action="mensuration-paper"]'+(scope==='foundation'?':not([data-scope])':'[data-scope="'+scope+'"]');
      await go('mensuration',sel);click(sel);
      await waitFor(()=>doc.querySelector('.paper-page h1')?.textContent===title[lang],'Unit 18 '+scope+' paper');
      const expected=mensurationLessons.filter((l,i)=>scope==='foundation'?i<2:scope==='applications'?i===2||i===3:i===4).flatMap(l=>l.families);
      assert(currentProfile().paper.items.map(i=>i.question.id).join()===expected.join(),'Mixed Foundation and enrichment.');
      if(doc.querySelector('#paper-pages .solution'))click('[data-action="toggle-key"]');
      // Rebuilding the preview clears the old sheets until the new fingerprint is ready.
      await waitFor(()=>doc.querySelectorAll('#paper-pages .ms-figure[data-phase="question"]').length===expected.length,'Unit 18 pupil diagrams');
      assert(!doc.querySelector('#paper-pages .solution'),'Worked answers visible on pupil sheets.');
      click('[data-action="toggle-key"]');
      await waitFor(()=>doc.querySelectorAll('#paper-pages .solution').length===expected.length,'Unit 18 answers');
      assert(doc.querySelectorAll('#paper-pages .ms-figure[data-phase="worked"]').length===expected.length,'Missing worked diagrams.');
     }
    }
    await go('mensuration','[data-action="mensuration-check"]');
    click('[data-action="mensuration-check"]:not([data-scope])');
    await waitFor(()=>appDocument().querySelector('#answer-form'),'mensuration check');
    const q=latestSession().items[0],m=q.model;
    assert(latestSession().items.length===10&&q.id==='MS01','Unexpected Foundation mix.');
    checkAnswer(String(36*m.a**3),'Base area times length.');
    assert(latestSession().responses[0].attempts.at(-1).status==='correct','Volume rejected.');
    click('[data-action="language"]');await reloadApplication();
    assert(el('#answer-input').value===q.answer&&el('#reason-input').value.includes('length'),'Lost volume or reason.');
   }finally{frame.width='1120';}
   return 'Mensuration, volume and area, bilingual diagrams and separate worksheet scopes checked.';
  });
  await step('A107',async()=>{
   frame.width='390';
   try{
    await waitFor(()=>frame.contentWindow.innerWidth===390,'Unit 27 phone viewport');
    for(const lang of ['en','zh']){
     if(appDocument().documentElement.lang!==(lang==='en'?'en':'zh-Hant'))click('[data-action="language"]');
     await go('home','#study-query');change('#study-year','S3');input('#study-query',lang==='en'?'27':'三角學');
     const doc=appDocument();
     assert(doc.querySelectorAll('.study-topic').length===1&&el('.study-topic').hash==='#trigonometry','Trigonometry search lost the S3 topic.');
     click('[data-action="clear-lessons"]');
     await go('topic/js-27','a[href="#trigonometry"]');
     click('a[href="#trigonometry"]');
     await waitFor(()=>doc.querySelector('[data-action="trigonometry-paper"]'),'Trigonometry hub');
     assert(el('.back-link').hash==='#year/S3'&&doc.querySelectorAll('.lesson-card').length===5,'Wrong year or missing trigonometry lesson.');
     for(const [i,lesson] of trigonometryLessons.entries()){
      const skill='JS-27-'+[1,2,3,4,5][i],paper='[data-action="trigonometry-paper"][data-lesson="'+lesson.id+'"]';
      await go('skill-map/'+skill,'[data-skill="'+skill+'"]');
      click('.map-lessons a[href="#lesson/'+lesson.id+'"]');
      await waitFor(()=>doc.querySelector(paper),'Unit 27 '+lesson.id);
      assert(el('.map-lesson-footer a').hash==='#skill-map/'+skill,'Wrong return skill for trigonometry.');
      const value=['1','1','1','1','1'][i];
      change('#tg-select',value);
      assert(el('#tg-output').textContent.includes(['4/5','0.707','√2','12','150°'][i]),'Explorer result for '+lesson.id);
      click('[data-action="language"]');
      assert(el('#tg-select').value===value,'Changing language reset trigonometry explorer.');
      click('[data-action="language"]');
      doc.querySelectorAll('.lesson-model details').forEach(d=>d.open=true);
      assert(doc.documentElement.scrollWidth<=doc.documentElement.clientWidth+2,lesson.id+' overflows a phone.');
      const diagrams=[...doc.querySelectorAll('.tg-figure svg')];
      assert(diagrams.length>=lesson.families.length+1&&diagrams.every(svg=>svg.getAttribute('aria-label')&&svg.getBoundingClientRect().width>100),'Missing trigonometry diagrams.');
      for(const svg of diagrams)for(const text of svg.querySelectorAll('text')){
       const b=text.getBBox();
       assert(b.x>=0&&b.x+b.width<=320&&b.y>=0&&b.y+b.height<=164,'Trigonometry label clips in '+lesson.id);
      }
      click(paper);
      await waitFor(()=>doc.querySelector('.paper-page h1')?.textContent===lesson.title[lang],'Unit 27 lesson paper');
      assert(currentProfile().paper.items.map(i=>i.question.id).join()===lesson.families.join(),'Wrong single-lesson paper.');
     }
     for(const [scope,title] of Object.entries(trigonometryTitles)){
      const sel='[data-action="trigonometry-paper"]'+(scope==='foundation'?':not([data-scope])':'[data-scope="'+scope+'"]');
      await go('trigonometry',sel);click(sel);
      await waitFor(()=>doc.querySelector('.paper-page h1')?.textContent===title[lang],'Unit 27 '+scope+' paper');
      const expected=trigonometryLessons.filter((l,i)=>scope==='foundation'?i<3:i>=3).flatMap(l=>l.families);
      assert(currentProfile().paper.items.map(i=>i.question.id).join()===expected.join(),'Mixed worksheet groups.');
      if(doc.querySelector('#paper-pages .solution'))click('[data-action="toggle-key"]');
      // Rebuilding the preview clears the old sheets until the new fingerprint is ready.
      await waitFor(()=>doc.querySelectorAll('#paper-pages .tg-figure[data-phase="question"]').length===expected.length,'Unit 27 pupil diagrams');
      assert(!doc.querySelector('#paper-pages .solution'),'Worked answers visible on pupil sheets.');
      click('[data-action="toggle-key"]');
      await waitFor(()=>doc.querySelectorAll('#paper-pages .solution').length===expected.length,'Unit 27 answers');
      assert(doc.querySelectorAll('#paper-pages .tg-figure[data-phase="worked"]').length===expected.length,'Missing worked diagrams.');
     }
    }
    await go('trigonometry','[data-action="trigonometry-check"]');
    click('[data-action="trigonometry-check"]:not([data-scope])');
    await waitFor(()=>appDocument().querySelector('#answer-form'),'trigonometry check');
    const q=latestSession().items[0],m=q.model;
    assert(latestSession().items.length===12&&q.id==='TG01','Unexpected Foundation mix.');
    checkAnswer(m.u+'/'+m.w,'Opposite over hypotenuse.');
    assert(latestSession().responses[0].attempts.at(-1).status==='correct','Ratio rejected.');
    click('[data-action="language"]');await reloadApplication();
    assert(el('#answer-input').value===m.u+'/'+m.w&&el('#reason-input').value.includes('hypotenuse'),'Lost ratio or reason.');
   }finally{frame.width='1120';}
   return 'Trigonometry, acute ratios and bearings, bilingual diagrams and separate worksheet scopes checked.';
  });
  await step('A108',async()=>{
   frame.width='390';
   try{
    await waitFor(()=>frame.contentWindow.innerWidth===390,'Unit 29 phone viewport');
    for(const lang of ['en','zh']){
     if(appDocument().documentElement.lang!==(lang==='en'?'en':'zh-Hant'))click('[data-action="language"]');
     await go('home','#study-query');change('#study-year','S3');input('#study-query',lang==='en'?'29':'頻數圖');
     const doc=appDocument();
     assert(doc.querySelectorAll('.study-topic').length===1&&el('.study-topic').hash==='#frequency','Chart search lost the S3 topic.');
     click('[data-action="clear-lessons"]');
     for(const route of ['setup/practice','paper']){
      const form=route==='paper'?'#paper-setup':'#session-setup';
      await go(route,form);
      for(const scope of ['js-29','S3','js-29-s3']){
       change(form+' [data-picker="scope"]',scope);
       const shown=[...el(form).querySelectorAll('[name="family"][value^="FC"]')].filter(b=>!b.closest('label').hidden);
       assert(shown.length===(scope==='js-29'?0:16)&&shown.every(b=>b.checked),'Wrong S3 chart selection.');
      }
     }
     await go('topic/js-29','a[href="#frequency"]');
     click('a[href="#frequency"]');
     await waitFor(()=>doc.querySelector('[data-action="frequency-paper"]'),'Frequency hub');
     assert(el('.back-link').hash==='#year/S3'&&doc.querySelectorAll('.lesson-card').length===4,'Wrong year or missing frequency lesson.');
     for(const [i,lesson] of frequencyLessons.entries()){
      const skill='JS-29-'+[4,4,5,5][i],paper='[data-action="frequency-paper"][data-lesson="'+lesson.id+'"]';
      await go('skill-map/'+skill,'[data-skill="'+skill+'"]');
      click('.map-lessons a[href="#lesson/'+lesson.id+'"]');
      await waitFor(()=>doc.querySelector(paper),'Unit 29 '+lesson.id);
      assert(el('.map-lesson-footer a').hash==='#skill-map/'+skill,'Wrong return skill for frequency.');
      const value=['1','1','1','1','1'][i];
      change('#fc-select',value);
      assert(el('#fc-output').textContent.includes(['35','14','30%','50%'][i]),'Explorer result for '+lesson.id);
      click('[data-action="language"]');
      assert(el('#fc-select').value===value,'Changing language reset frequency explorer.');
      click('[data-action="language"]');
      doc.querySelectorAll('.lesson-model details').forEach(d=>d.open=true);
      assert(doc.documentElement.scrollWidth<=doc.documentElement.clientWidth+2,lesson.id+' overflows a phone.');
      const diagrams=[...doc.querySelectorAll('.fc-figure svg')];
      assert(diagrams.length>=lesson.families.length+1&&diagrams.every(svg=>svg.getAttribute('aria-label')&&svg.getBoundingClientRect().width>100),'Missing frequency diagrams.');
      for(const svg of diagrams)for(const text of svg.querySelectorAll('text')){
       const b=text.getBBox();
       assert(b.x>=0&&b.x+b.width<=380&&b.y>=0&&b.y+b.height<=254,'Frequency label clips in '+lesson.id);
      }
      click(paper);
      await waitFor(()=>doc.querySelector('.paper-page h1')?.textContent===lesson.title[lang],'Unit 29 lesson paper');
      assert(currentProfile().paper.items.map(i=>i.question.id).join()===lesson.families.join(),'Wrong single-lesson paper.');
     }
     for(const [scope,title] of Object.entries(frequencyTitles)){
      const sel='[data-action="frequency-paper"]'+(scope==='foundation'?':not([data-scope])':'[data-scope="'+scope+'"]');
      await go('frequency',sel);click(sel);
      await waitFor(()=>doc.querySelector('.paper-page h1')?.textContent===title[lang],'Unit 29 '+scope+' paper');
      const expected=frequencyLessons.filter((l,i)=>scope==='foundation'?i<2:i>=2).flatMap(l=>l.families);
      assert(currentProfile().paper.items.map(i=>i.question.id).join()===expected.join(),'Mixed worksheet groups.');
      if(doc.querySelector('#paper-pages .solution'))click('[data-action="toggle-key"]');
      // Rebuilding the preview clears the old sheets until the new fingerprint is ready.
      await waitFor(()=>doc.querySelectorAll('#paper-pages .fc-figure[data-phase="question"]').length===expected.length,'Unit 29 pupil diagrams');
      assert(!doc.querySelector('#paper-pages .solution'),'Worked answers visible on pupil sheets.');
      click('[data-action="toggle-key"]');
      await waitFor(()=>doc.querySelectorAll('#paper-pages .solution').length===expected.length,'Unit 29 answers');
      assert(doc.querySelectorAll('#paper-pages .fc-figure[data-phase="worked"]').length===expected.length,'Missing worked diagrams.');
     }
    }
    await go('frequency','[data-action="frequency-check"]');
    click('[data-action="frequency-check"]:not([data-scope])');
    await waitFor(()=>appDocument().querySelector('#answer-form'),'frequency check');
    const q=latestSession().items[0],m=q.model;
    assert(latestSession().items.length===8&&q.id==='FC01','Unexpected Foundation mix.');
    checkAnswer(String(m.f[m.j]),'Tally the class.');
    assert(latestSession().responses[0].attempts.at(-1).status==='correct','Count rejected.');
    click('[data-action="language"]');await reloadApplication();
    assert(el('#answer-input').value===String(m.f[m.j])&&el('#reason-input').value.includes('class'),'Lost count or reason.');
   }finally{frame.width='1120';}
   return 'Frequency, chart construction and interpretation, bilingual diagrams and separate worksheet scopes checked.';
  });
  await step('A109',async()=>{
   frame.width='390';
   try{
    await waitFor(()=>frame.contentWindow.innerWidth===390,'Unit 31 phone viewport');
    for(const lang of ['en','zh']){
     if(appDocument().documentElement.lang!==(lang==='en'?'en':'zh-Hant'))click('[data-action="language"]');
     await go('home','#study-query');change('#study-year','S3');input('#study-query',lang==='en'?'31':'期望值');
     const doc=appDocument();
     assert(doc.querySelectorAll('.study-topic').length===1&&el('.study-topic').hash==='#expectation','Expectation search lost the S3 topic.');
     click('[data-action="clear-lessons"]');
     for(const route of ['setup/practice','paper']){
      const form=route==='paper'?'#paper-setup':'#session-setup';
      await go(route,form);
      for(const scope of ['js-31','S3','js-31-s3']){
       change(form+' [data-picker="scope"]',scope);
       const shown=[...el(form).querySelectorAll('[name="family"][value^="EV"]')].filter(b=>!b.closest('label').hidden);
       assert(shown.length===(scope==='S3'||scope==='js-31-s3'?8:0),'Wrong S3 expectation visibility.');
       assert(shown.filter(b=>b.checked).length===(scope==='js-31-s3'?8:0),'Non-foundation defaults mixed with Foundation.');
      }
     }
     await go('topic/js-31','a[href="#expectation"]');
     click('a[href="#expectation"]');
     await waitFor(()=>doc.querySelector('[data-action="expectation-paper"]'),'Expectation hub');
     assert(!doc.querySelector('[data-action="expectation-check"]:not([data-scope])'),'Empty Foundation group on a non-foundation topic.');
     assert(el('.back-link').hash==='#year/S3'&&doc.querySelectorAll('.lesson-card').length===2,'Wrong year or missing expectation lesson.');
     for(const [i,lesson] of expectationLessons.entries()){
      const skill='JS-31-'+(5+i),paper='[data-action="expectation-paper"][data-lesson="'+lesson.id+'"]';
      await go('skill-map/'+skill,'[data-skill="'+skill+'"]');
      click('.map-lessons a[href="#lesson/'+lesson.id+'"]');
      await waitFor(()=>doc.querySelector(paper),'Unit 31 '+lesson.id);
      assert(el('.map-lesson-footer a').hash==='#skill-map/'+skill,'Wrong return skill for expectation.');
      const value=['1','1','2'][i];
      change('#ev-select',value);
      assert(el('#ev-output').textContent.includes('→'),'Explorer result for '+lesson.id);
      click('[data-action="language"]');
      assert(el('#ev-select').value===value,'Changing language reset expectation explorer.');
      click('[data-action="language"]');
      doc.querySelectorAll('.lesson-model details').forEach(d=>d.open=true);
      assert(doc.documentElement.scrollWidth<=doc.documentElement.clientWidth+2,lesson.id+' overflows a phone.');
      const diagrams=[...doc.querySelectorAll('.ev-figure svg')];
      assert(diagrams.length>=lesson.families.length+1&&diagrams.every(svg=>svg.getAttribute('aria-label')&&svg.getBoundingClientRect().width>100),'Missing expectation diagrams.');
      for(const svg of diagrams)for(const text of svg.querySelectorAll('text')){
       const b=text.getBBox();
       assert(b.x>=0&&b.x+b.width<=320&&b.y>=0&&b.y+b.height<=svg.viewBox.baseVal.height,'Expectation label clips in '+lesson.id);
      }
      click(paper);
      await waitFor(()=>doc.querySelector('.paper-page h1')?.textContent===lesson.title[lang],'Unit 31 lesson paper');
      assert(currentProfile().paper.items.map(i=>i.question.id).join()===lesson.families.join(),'Wrong single-lesson paper.');
     }
     for(const [scope,title] of Object.entries(expectationTitles)){
      const sel='[data-action="expectation-paper"]'+(scope==='foundation'?'[data-scope="non-foundation"]':'[data-scope="'+scope+'"]');
      await go('expectation',sel);click(sel);
      await waitFor(()=>doc.querySelector('.paper-page h1')?.textContent===title[lang],'Unit 31 '+scope+' paper');
      const expected=expectationLessons.filter(l=>l.classification===scope).flatMap(l=>l.families);
      assert(currentProfile().paper.items.map(i=>i.question.id).join()===expected.join(),'Wrong S3 Unit 31 selection.');
      if(doc.querySelector('#paper-pages .solution'))click('[data-action="toggle-key"]');
      // Rebuilding the preview clears the old sheets until the new fingerprint is ready.
      await waitFor(()=>doc.querySelectorAll('#paper-pages .ev-figure[data-phase="question"]').length===expected.length,'Unit 31 pupil diagrams');
      assert(!doc.querySelector('#paper-pages .solution'),'Worked answers visible on pupil sheets.');
      click('[data-action="toggle-key"]');
      await waitFor(()=>doc.querySelectorAll('#paper-pages .solution').length===expected.length,'Unit 31 answers');
      assert(doc.querySelectorAll('#paper-pages .ev-figure[data-phase="worked"]').length===expected.length,'Missing worked diagrams.');
     }
    }
    await go('expectation','[data-action="expectation-check"]');
    click('[data-action="expectation-check"][data-scope="non-foundation"]');
    await waitFor(()=>appDocument().querySelector('#answer-form'),'expectation check');
    const q=latestSession().items[0],m=q.model;
    assert(latestSession().items.length===8&&q.id==='EV01','Unexpected non-foundation mix.');
    checkAnswer(String(m.values.reduce((a,b)=>a+b,0)/m.values.length),'Weight four cards equally.');
    assert(latestSession().responses[0].attempts.at(-1).status==='correct','Mean rejected.');
    click('[data-action="language"]');await reloadApplication();
    assert(el('#answer-input').value===q.answer&&el('#reason-input').value.includes('cards'),'Lost mean or reason.');
   }finally{frame.width='1120';}
   return 'Expected value, bilingual models, written reasons and worksheets checked.';
  });
  await step('A110',async()=>{
   frame.width='390';
   try{
    await waitFor(()=>frame.contentWindow.innerWidth===390,'Unit 13 phone viewport');
    for(const lang of ['en','zh']){
     if(appDocument().documentElement.lang!==(lang==='en'?'en':'zh-Hant'))click('[data-action="language"]');
     await go('home','#study-query');change('#study-year','S3');input('#study-query',lang==='en'?'13':'公式');
     const doc=appDocument();
     assert([...doc.querySelectorAll('.study-topic')].some(a=>a.hash==='#formulae'),'Formulae search lost the S3 topic.');
     click('[data-action="clear-lessons"]');
     await go('topic/js-13','a[href="#formulae"]');
     click('a[href="#formulae"]');
     await waitFor(()=>doc.querySelector('[data-action="formulae-paper"]'),'Formulae hub');
     assert(el('.back-link').hash==='#year/S3'&&doc.querySelectorAll('.lesson-card').length===3,'Wrong year or missing formulae lesson.');
     for(const [i,lesson] of formulaeLessons.entries()){
      const skill='JS-13-'+(1+i),paper='[data-action="formulae-paper"][data-lesson="'+lesson.id+'"]';
      await go('skill-map/'+skill,'[data-skill="'+skill+'"]');
      click('.map-lessons a[href="#lesson/'+lesson.id+'"]');
      await waitFor(()=>doc.querySelector(paper),'Unit 13 '+lesson.id);
      assert(el('.map-lesson-footer a').hash==='#skill-map/'+skill,'Wrong return skill for formulae.');
      const value=['1','1','2'][i];
      change('#fm-select',value);
      assert(el('#fm-output').textContent.includes('→'),'Explorer result for '+lesson.id);
      click('[data-action="language"]');
      assert(el('#fm-select').value===value,'Changing language reset formulae explorer.');
      click('[data-action="language"]');
      doc.querySelectorAll('.lesson-model details').forEach(d=>d.open=true);
      assert(doc.documentElement.scrollWidth<=doc.documentElement.clientWidth+2,lesson.id+' overflows a phone.');
      const diagrams=[...doc.querySelectorAll('.fm-figure svg')];
      assert(diagrams.length>=lesson.families.length+1&&diagrams.every(svg=>svg.getAttribute('aria-label')&&svg.getBoundingClientRect().width>100),'Missing formulae diagrams.');
      for(const svg of diagrams)for(const text of svg.querySelectorAll('text')){
       const b=text.getBBox();
       assert(b.x>=0&&b.x+b.width<=320&&b.y>=0&&b.y+b.height<=svg.viewBox.baseVal.height,'Formulae label clips in '+lesson.id);
      }
      click(paper);
      await waitFor(()=>doc.querySelector('.paper-page h1')?.textContent===lesson.title[lang],'Unit 13 lesson paper');
      assert(currentProfile().paper.items.map(i=>i.question.id).join()===lesson.families.join(),'Wrong single-lesson paper.');
     }
     for(const [scope,title] of Object.entries(formulaeTitles)){
      const sel='[data-action="formulae-paper"]'+(scope==='foundation'?':not([data-scope])':'[data-scope="'+scope+'"]');
      await go('formulae',sel);click(sel);
      await waitFor(()=>doc.querySelector('.paper-page h1')?.textContent===title[lang],'Unit 13 '+scope+' paper');
      const expected=formulaeLessons.filter(l=>l.classification===scope).flatMap(l=>l.families);
      assert(currentProfile().paper.items.map(i=>i.question.id).join()===expected.join(),'Wrong S3 Unit 13 selection.');
      if(doc.querySelector('#paper-pages .solution'))click('[data-action="toggle-key"]');
      // Rebuilding the preview clears the old sheets until the new fingerprint is ready.
      await waitFor(()=>doc.querySelectorAll('#paper-pages .fm-figure[data-phase="question"]').length===expected.length,'Unit 13 pupil diagrams');
      assert(!doc.querySelector('#paper-pages .solution'),'Worked answers visible on pupil sheets.');
      click('[data-action="toggle-key"]');
      await waitFor(()=>doc.querySelectorAll('#paper-pages .solution').length===expected.length,'Unit 13 answers');
      assert(doc.querySelectorAll('#paper-pages .fm-figure[data-phase="worked"]').length===expected.length,'Missing worked diagrams.');
     }
    }
    await go('formulae','[data-action="formulae-check"]');
    click('[data-action="formulae-check"]:not([data-scope])');
    await waitFor(()=>appDocument().querySelector('#answer-form'),'formulae check');
    const q=latestSession().items[0],m=q.model;
    assert(latestSession().items.length===12&&q.id==='FM01','Unexpected Foundation mix.');
    checkAnswer(String(parseInt(m.given.slice(1),10)),'Cancel common factors.');
    assert(latestSession().responses[0].attempts.at(-1).status==='correct','Coefficient rejected.');
    click('[data-action="language"]');await reloadApplication();
    assert(el('#answer-input').value===q.answer&&el('#reason-input').value.includes('factors'),'Lost coefficient or reason.');
   }finally{frame.width='1120';}
   return 'Formulae, bilingual models, written reasons and worksheets checked.';
  });
  await step('A111',async()=>{
   frame.width='390';
   try{
    await waitFor(()=>frame.contentWindow.innerWidth===390,'Unit 32 phone viewport');
    for(const lang of ['en','zh']){
     if(appDocument().documentElement.lang!==(lang==='en'?'en':'zh-Hant'))click('[data-action="language"]');
     await go('home','#study-query');change('#study-year','S3');input('#study-query',lang==='en'?'32':'探索與研究');
     const doc=appDocument();
     assert(doc.querySelectorAll('.study-topic').length===1&&el('.study-topic').hash==='#fieldwork','Fieldwork search lost the S3 topic.');
     click('[data-action="clear-lessons"]');
     await go('topic/js-32','a[href="#fieldwork"]');
     click('a[href="#fieldwork"]');
     await waitFor(()=>doc.querySelector('[data-action="fieldwork-paper"]'),'Fieldwork hub');
     assert(el('.back-link').hash==='#year/S3'&&doc.querySelectorAll('.lesson-card').length===3,'Wrong year or missing fieldwork lesson.');
     for(const [i,lesson] of fieldworkLessons.entries()){
      const skill='JS-UNIT32-STATEMENT',paper='[data-action="fieldwork-paper"][data-lesson="'+lesson.id+'"]';
      await go('skill-map/'+skill,'[data-skill="'+skill+'"]');
      click('.map-lessons a[href="#lesson/'+lesson.id+'"]');
      await waitFor(()=>doc.querySelector(paper),'Unit 32 '+lesson.id);
      assert(el('.map-lesson-footer a').hash==='#skill-map/'+skill,'Wrong return skill for fieldwork.');
      const value=['1','2','1'][i];
      change('#fw-select',value);
      assert(el('#fw-output').textContent.includes(['= 36','2u + 5','jp = 36'][i]),'Explorer result for '+lesson.id);
      click('[data-action="language"]');
      assert(el('#fw-select').value===value,'Changing language reset fieldwork explorer.');
      click('[data-action="language"]');
      doc.querySelectorAll('.lesson-model details').forEach(d=>d.open=true);
      assert(doc.documentElement.scrollWidth<=doc.documentElement.clientWidth+2,lesson.id+' overflows a phone.');
      const diagrams=[...doc.querySelectorAll('.fw-figure svg')];
      assert(diagrams.length>=lesson.families.length+1&&diagrams.every(svg=>svg.getAttribute('aria-label')&&svg.getBoundingClientRect().width>100),'Missing fieldwork diagrams.');
      for(const svg of diagrams)for(const text of svg.querySelectorAll('text')){
       const b=text.getBBox();
       assert(b.x>=0&&b.x+b.width<=320&&b.y>=0&&b.y+b.height<=svg.viewBox.baseVal.height,'Fieldwork label clips in '+lesson.id);
      }
      click(paper);
      await waitFor(()=>doc.querySelector('.paper-page h1')?.textContent===lesson.title[lang],'Unit 32 lesson paper');
      assert(currentProfile().paper.items.map(i=>i.question.id).join()===lesson.families.join(),'Wrong single-lesson paper.');
     }
     for(const [scope,title] of Object.entries(fieldworkTitles)){
      const sel='[data-action="fieldwork-paper"]'+(scope==='integrated'?':not([data-scope])':'[data-scope="'+scope+'"]');
      await go('fieldwork',sel);click(sel);
      await waitFor(()=>doc.querySelector('.paper-page h1')?.textContent===title[lang],'Unit 32 '+scope+' paper');
      const expected=fieldworkLessons.flatMap(l=>l.families);
      assert(currentProfile().paper.items.map(i=>i.question.id).join()===expected.join(),'Mixed investigation years.');
      if(doc.querySelector('#paper-pages .solution'))click('[data-action="toggle-key"]');
      // Rebuilding the preview clears the old sheets until the new fingerprint is ready.
      await waitFor(()=>doc.querySelectorAll('#paper-pages .fw-figure[data-phase="question"]').length===expected.length,'Unit 32 pupil diagrams');
      assert(!doc.querySelector('#paper-pages .solution'),'Worked answers visible on pupil sheets.');
      click('[data-action="toggle-key"]');
      await waitFor(()=>doc.querySelectorAll('#paper-pages .solution').length===expected.length,'Unit 32 answers');
      assert(doc.querySelectorAll('#paper-pages .fw-figure[data-phase="worked"]').length===expected.length,'Missing worked diagrams.');
     }
    }
    await go('fieldwork','[data-action="fieldwork-check"]');
    click('[data-action="fieldwork-check"]:not([data-scope])');
    await waitFor(()=>appDocument().querySelector('#answer-form'),'fieldwork check');
    const q=latestSession().items[0];
    assert(latestSession().items.length===6&&q.id==='FW01','Wrong investigation set.');
    checkAnswer('My prediction','I checked every area.');
    assert(latestSession().responses[0].attempts.at(-1).status==='manual','A conjecture received an automatic grade.');
    click('[data-action="language"]');await reloadApplication();
    assert(el('#reason-input').value.includes('every'),'Lost written evidence.');
    await go('skill-map/JS-UNIT32-STATEMENT','.map-lessons');
    assert(appDocument().querySelectorAll('.map-resources .map-lessons a').length===9,'Shared map lost a lesson.');
    click('[data-action="skill-practice"][data-group="js-32-s3"]');
    await waitFor(()=>appDocument().querySelector('#answer-form')&&latestSession().items.every(q=>q.id.startsWith('FW')),'S3 inquiry practice');
   }finally{frame.width='1120';}
   return 'Shared skill, three bilingual activities, written evidence and paired sheets checked.';
  });
 }catch(error){document.querySelector('#summary').textContent='Runner could not finish: '+error.message;}
 finally{setBusy(false);drawResults();summary();}
});
document.querySelector('#width').addEventListener('change',e=>{frame.width=e.target.value;});
document.querySelectorAll('[data-route]').forEach(button=>button.addEventListener('click',()=>{if(run&&!busy)frame.contentWindow.location.hash=button.dataset.route;}));
document.querySelector('#language').addEventListener('click',()=>{if(run&&!busy)try{click('[data-action="language"]');}catch(error){document.querySelector('#summary').textContent=error.message;}});
document.querySelector('#reload').addEventListener('click',()=>{if(run&&!busy)frame.contentWindow.location.reload();});
document.querySelector('#clear').addEventListener('click',()=>{if(!run||busy)return;try{frame.src='about:blank';clearOwnStorage();document.querySelector('#summary').textContent='This run’s isolated test data was cleared. Recorded observations remain available for export.';}catch(error){document.querySelector('#summary').textContent='Could not clear this run’s data: '+error.message;}});
document.querySelector('#export').addEventListener('click',()=>{if(!run||busy){document.querySelector('#summary').textContent='Run the checks before exporting an evidence record.';return;}const url=URL.createObjectURL(new Blob([JSON.stringify(report(),null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='Secondary_MathQuiz_Acceptance_'+run+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
