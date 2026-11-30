import fs from 'node:fs';
import {createPaper,identity} from '../src/papers/paper.mjs';
import {printableDocument,paginate} from '../src/papers/render.mjs';
const liContextSampleDir=new URL('../samples/inequality-contexts/',import.meta.url);fs.mkdirSync(liContextSampleDir,{recursive:true});const liContextResults=[];
let liContextSeed;
for(let i=0;i<10000;i++){
 const seed='inequality-contexts-print-'+i,p=createPaper(['LI07','LI08'],seed,8),models=p.items.map(i=>i.question.model);
 if(new Set(models.map(m=>m.kind)).size===3&&new Set(models.map(m=>m.solvedRelation)).size===4&&models.some(m=>m.extreme.count==='0')&&models.some(m=>m.boundary.d!=='1')&&models.some(m=>m.boundary.d==='1'&&['<','>'].includes(m.solvedRelation))){liContextSeed=seed;break;}
}
if(!liContextSeed)throw Error('Could not build balanced context samples.');
for(const lang of ['en','zh']){
 const spec=createPaper(['LI07','LI08'],liContextSeed,8,lang);spec.title=lang==='en'?'Contextual inequalities: models and feasible counts':'情境不等式：模型與可行數量';const hash=await identity(spec);
 fs.writeFileSync(new URL(lang+'_Specification.json',liContextSampleDir),JSON.stringify(spec,null,2));
 for(const [key,label] of [[false,'Student'],[true,'Solutions']]){fs.writeFileSync(new URL(lang+'_'+label+'.html',liContextSampleDir),printableDocument(spec,hash,key));liContextResults.push({lang,document:label,pages:paginate(spec,key).length,specification_sha256:hash,actual_browser_layout:'pending',actual_pdf:'pending'});}
}
fs.writeFileSync(new URL('generation.json',liContextSampleDir),JSON.stringify({state:'generated HTML; browser/PDF review separate',seed:liContextSeed,results:liContextResults},null,2));console.log(JSON.stringify(liContextResults));
