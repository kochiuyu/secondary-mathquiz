import fs from 'node:fs';
import {createPaper,identity} from '../src/papers/paper.mjs';
import {printableDocument,paginate} from '../src/papers/render.mjs';
const liSolveSampleDir=new URL('../samples/inequality-solving/',import.meta.url);fs.mkdirSync(liSolveSampleDir,{recursive:true});const liSolveResults=[];
let liSolveSeed;
for(let i=0;i<10000;i++){
 const seed='inequality-solving-print-'+i,p=createPaper(['LI05','LI06'],seed,8),counts=new Map();
 for(const item of p.items){const r=item.question.contract.relation;counts.set(r,(counts.get(r)||0)+1);}
 if(counts.size===4&&[...counts.values()].every(n=>n===2)&&new Set(p.items.map(i=>i.question.model.kind)).size===3){liSolveSeed=seed;break;}
}
if(!liSolveSeed)throw Error('Could not build balanced solving samples.');
for(const lang of ['en','zh']){
 const spec=createPaper(['LI05','LI06'],liSolveSeed,8,lang);spec.title=lang==='en'?'Solve inequalities: exact answers and number lines':'解不等式：準確答案與數線';const hash=await identity(spec);
 fs.writeFileSync(new URL(lang+'_Specification.json',liSolveSampleDir),JSON.stringify(spec,null,2));
 for(const [key,label] of [[false,'Student'],[true,'Solutions']]){fs.writeFileSync(new URL(lang+'_'+label+'.html',liSolveSampleDir),printableDocument(spec,hash,key));liSolveResults.push({lang,document:label,pages:paginate(spec,key).length,specification_sha256:hash,actual_browser_layout:'pending',actual_pdf:'pending'});}
}
fs.writeFileSync(new URL('generation.json',liSolveSampleDir),JSON.stringify({state:'generated HTML; browser/PDF review separate',seed:liSolveSeed,results:liSolveResults},null,2));console.log(JSON.stringify(liSolveResults));
