import fs from 'node:fs';
import {createPaper,identity} from '../src/papers/paper.mjs';
import {printableDocument,paginate} from '../src/papers/render.mjs';
const liSampleDir=new URL('../samples/inequality-concepts/',import.meta.url);fs.mkdirSync(liSampleDir,{recursive:true});const liSampleResults=[];
for(const lang of ['en','zh']){
 const spec=createPaper(['LI01','LI02','LI03','LI04'],'inequality-concepts-print-v1',8,lang);spec.title=lang==='en'?'Inequalities: meaning, number lines and order':'不等式：含義、數線與大小關係';spec.items.forEach(i=>i.lines=6);const hash=await identity(spec);
 fs.writeFileSync(new URL(lang+'_Specification.json',liSampleDir),JSON.stringify(spec,null,2));
 for(const [key,label] of [[false,'Student'],[true,'Solutions']]){fs.writeFileSync(new URL(lang+'_'+label+'.html',liSampleDir),printableDocument(spec,hash,key));liSampleResults.push({lang,document:label,pages:paginate(spec,key).length,specification_sha256:hash,actual_browser_layout:'pending',actual_pdf:'pending'});}
}
fs.writeFileSync(new URL('generation.json',liSampleDir),JSON.stringify({state:'generated HTML; browser/PDF review separate',results:liSampleResults},null,2));console.log(JSON.stringify(liSampleResults));
